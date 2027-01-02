import type { Locale } from "@poetry/i18n";
import type {
  Article,
  Event,
  FeaturedCollection,
  FeaturedEntry,
  FeaturedPage,
  HighlightItem,
} from "@poetry/types";
import {
  authorCards,
  cmsUrl,
  completeArticle,
  getArticles,
  getOverviewPage,
  getPoemCounts,
  getPublishedAuthors,
  getRecentPoems,
  getUpcomingEvents,
  poemTeasers,
  poemVersions,
  publishedVersion,
  type AuthorCardData,
} from "./cms";
import { isUpcoming } from "./event-programme";
import { chosenEntry, fillList } from "./featured-list";
import type { PoemTeaser } from "./poems";
import { richTextHTML, type RichText } from "./rich-text";

/** Entries ready for their cards, in the language that visitors read. */
export type Shown =
  | { collection: "poems"; entries: PoemTeaser[] }
  | { collection: "authors"; entries: AuthorCardData[] }
  | { collection: "events"; entries: Event[] }
  | { collection: "articles"; entries: Article[] };

/** A featured list or a highlight, as homepage sections, the hero and blocks in texts choose it. */
export interface ContentChoice {
  kind?: string | null;
  collection?: FeaturedCollection | null;
  item?: HighlightItem | null;
}

/** Twice the length of a list: chosen entries may be among the newest. */
const automatic: {
  [Collection in FeaturedCollection]: (
    locale: Locale,
  ) => Promise<FeaturedEntry[Collection][]>;
} = {
  poems: getRecentPoems,
  // The newest profiles with at least one published poem.
  authors: async (locale) => {
    const [counts, authors] = await Promise.all([
      getPoemCounts(),
      getPublishedAuthors(locale),
    ]);
    return authors.filter(({ id }) => counts.has(id)).slice(0, 8);
  },
  events: getUpcomingEvents,
  articles: async (locale) => (await getArticles(locale)).slice(0, 8),
};

/** An event that is not over, or an article with a text, in this language. */
const visible: {
  [Collection in FeaturedCollection]: (
    record: FeaturedEntry[Collection],
  ) => boolean;
} = {
  poems: () => true,
  authors: () => true,
  events: (event) => isUpcoming(event),
  articles: completeArticle,
};

const show: {
  [Collection in FeaturedCollection]: (
    records: FeaturedEntry[Collection][],
    locale: Locale,
    secret?: string,
  ) => Promise<Shown>;
} = {
  poems: async (records, locale, secret) => ({
    collection: "poems",
    entries: await poemTeasers(
      await poemVersions(records, locale, secret),
      locale,
    ),
  }),
  authors: async (records, locale) => ({
    collection: "authors",
    entries: await authorCards(records, locale),
  }),
  events: async (entries) => ({ collection: "events", entries }),
  articles: async (entries) => ({ collection: "articles", entries }),
};

async function loadFeatured<Collection extends FeaturedCollection>(
  collection: Collection,
  locale: Locale,
  secret?: string,
) {
  const [page, newest] = await Promise.all([
    getOverviewPage(collection, locale, secret),
    automatic[collection](locale),
  ]);
  const records = fillList<FeaturedEntry[Collection]>(
    page?.featured as FeaturedPage<Collection>["featured"],
    newest,
    visible[collection],
  );
  return show[collection](records, locale, secret);
}

async function loadHighlight<Collection extends FeaturedCollection>(
  collection: Collection,
  value: FeaturedEntry[Collection] | number | string | null,
  locale: Locale,
  secret?: string,
) {
  const record = secret
    ? await publishedVersion(collection, value, locale)
    : chosenEntry(value);
  const records = record && visible[collection](record) ? [record] : [];
  return show[collection](records, locale, secret);
}

/** Loads what a page shows; a list that stands in several places is loaded once. */
export function contentLoader(locale: Locale, secret?: string) {
  const lists = new Map<FeaturedCollection, Promise<Shown>>();
  return async ({
    kind,
    collection,
    item,
  }: ContentChoice): Promise<Shown | null> => {
    if (kind === "highlight" && item)
      return loadHighlight(item.relationTo, item.value, locale, secret);
    if (kind !== "featured" || !collection) return null;
    const list =
      lists.get(collection) ?? loadFeatured(collection, locale, secret);
    lists.set(collection, list);
    return list;
  };
}

export type RichTextPart =
  | { html: string }
  | { kind: "featured" | "highlight"; shown: Shown };

const isEmptyParagraph = (node: { type: string }) =>
  node.type === "paragraph" &&
  !(node as { children?: unknown[] }).children?.length;

/**
 * An editor's text in the order it is shown: HTML, and between it the featured lists and
 * highlights. Empty for a text without content. Lists and highlights that are empty or
 * cannot be loaded are left out, so that the text stays readable.
 */
export async function loadRichText(
  content: RichText | undefined,
  locale: Locale,
  secret?: string,
): Promise<RichTextPart[]> {
  if (!content) return [];
  const load = contentLoader(locale, secret);
  const { root } = content;
  const runs: (typeof root.children | ContentChoice)[] = [];
  for (const node of root.children) {
    const last = runs.at(-1);
    if (node.type === "block") {
      const { blockType, ...choice } = (
        node as unknown as { fields: ContentChoice & { blockType: string } }
      ).fields;
      runs.push({ ...choice, kind: blockType });
    } else if (Array.isArray(last)) last.push(node);
    else runs.push([node]);
  }
  const parts = await Promise.all(
    runs.map(async (run): Promise<RichTextPart | null> => {
      if (Array.isArray(run))
        return run.every(isEmptyParagraph)
          ? null
          : {
              html: richTextHTML({ root: { ...root, children: run } }, cmsUrl),
            };
      const shown = await load(run).catch((error: unknown) => {
        console.error("Content in a text could not be loaded", error);
        return null;
      });
      return shown?.entries.length
        ? { kind: run.kind as "featured" | "highlight", shown }
        : null;
    }),
  );
  return parts.filter((part) => part !== null);
}
