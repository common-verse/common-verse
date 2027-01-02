import { localizedPath, recordPath, type Locale } from "@poetry/i18n";
import { plainTextToRichText } from "../../../src/utilities/plainTextToRichText";
import { authors, type AuthorKey } from "./authors";
import { events } from "./events";
import { poems } from "./poems";
import { text } from "./text";

const labels = {
  programme: text(
    "So läuft es ab",
    "What to expect",
    "البرنامج",
    "برنامه",
    "Програма",
    "Bername",
  ),
  people: text(
    "Wer dabei ist",
    "Who is taking part",
    "المشاركون",
    "چه کسانی هستند",
    "Хто бере участь",
    "Kî beşdar dibe",
  ),
  poems: text(
    "Zum Reinlesen",
    "Read ahead",
    "للقراءة قبل اللقاء",
    "برای خواندن پیش از دیدار",
    "Почитати заздалегідь",
    "Ji bo xwendina berî hevdîtinê",
  ),
  practical: text(
    "Der Eintritt ist frei. Fragen zu Sprache, Anreise oder Barrierefreiheit beantworten wir gern über die ",
    "Admission is free. For questions about language, travel or access, please use the ",
    "الدخول مجاني. للأسئلة عن اللغة أو الوصول أو إمكانية التنقل استخدموا ",
    "ورود رایگان است. پرسش‌های خود دربارهٔ زبان، مسیر یا دسترسی را از اینجا بفرستید: ",
    "Вхід вільний. Із запитаннями про мову, дорогу чи доступність звертайтеся через ",
    "Ketin belaş e. Ji bo pirsên li ser ziman, rê an gihîştinê, vê rûpelê bi kar bînin: ",
  ),
  contact: text(
    "Kontaktseite",
    "contact page",
    "صفحة التواصل",
    "صفحهٔ تماس",
    "сторінку контактів",
    "rûpela têkiliyê",
  ),
};

const routes = ["authors", "poems", "events"] as const;
type Route = (typeof routes)[number];

/** The record a `{route/slug}` in a text stands for: its name and path in `locale`. */
export function reference(route: Route, slug: string, locale: Locale) {
  const link = (label: string, slugs: { slugDe: string; slugEn: string }) => ({
    label,
    url: localizedPath(locale, recordPath(route, slugs, locale)),
  });
  if (route === "authors") {
    const author = authors[slug as AuthorKey];
    if (author)
      return link(
        // The website shows the pseudonym only, and so do the texts.
        "pseudonym" in author ? author.pseudonym : author.name[locale],
        { slugDe: slug, slugEn: slug },
      );
  } else if (route === "events") {
    const event = events.find((event) => event.slugEn === slug);
    if (event) return link(event.title[locale], event);
  } else {
    const poem = poems.find((poem) => poem.slugEn === slug);
    if (poem)
      return link(
        (poem.versions[locale] ?? poem.versions[poem.original])!.title,
        poem,
      );
  }
  throw new Error(`Unknown reference in the showcase: ${route}/${slug}`);
}

const [paragraph] = plainTextToRichText("").root.children;
export const textNodes = (value: string) =>
  value ? plainTextToRichText(value).root.children[0]!.children : [];

export const linkNode = (label: string, url: string) => ({
  type: "link",
  version: 3,
  direction: null,
  format: "" as const,
  indent: 0,
  fields: { linkType: "custom", url, newTab: false },
  children: textNodes(label),
});

/** Text with `{route/slug}` references as links. */
const inline = (value: string, locale: Locale): object[] =>
  value.split(/\{([^}]+)\}/).flatMap<object>((part, index) => {
    if (index % 2 === 0) return textNodes(part);
    const [route, slug] = part.split("/") as [Route, string];
    const { label, url } = reference(route, slug, locale);
    return [linkNode(label, url)];
  });

const list = (items: string[], locale: Locale, ordered = false) => ({
  ...paragraph,
  type: "list",
  tag: ordered ? "ol" : "ul",
  listType: ordered ? "number" : "bullet",
  start: 1,
  children: items.map((item, index) => ({
    ...paragraph,
    type: "listitem",
    value: index + 1,
    children: inline(item, locale),
  })),
});

const heading = (value: string) => ({
  ...paragraph,
  type: "heading",
  tag: "h2",
  children: textNodes(value),
});

const richText = (children: object[]) => ({
  root: {
    ...plainTextToRichText("").root,
    children: children as { type: string; version: number }[],
  },
});

/** The blocks `{highlight route/slug}` and `{featured route}`. */
const contentBlock = (
  [, blockType, route, slug]: string[],
  entryID: (route: Route, slug: string) => number,
) => ({
  type: "block",
  version: 2,
  format: "",
  fields: {
    id: `showcase-${blockType}-${route}`,
    blockName: "",
    blockType,
    ...(blockType === "featured"
      ? { collection: route }
      : { item: { relationTo: route, value: entryID(route as Route, slug!) } }),
  },
});

/**
 * Paragraphs, `## ` headings, `- ` lists and content blocks, separated by empty lines.
 * `entryID` finds the record that a highlight shows.
 */
export const articleContent = (
  content: string,
  locale: Locale,
  entryID: (route: Route, slug: string) => number,
) =>
  richText(
    content.split(/\n\n/).map((block) => {
      const contentMatch = block.match(
        /^\{(highlight|featured) (\w+)(?:\/([^}]+))?\}$/,
      );
      if (contentMatch) return contentBlock(contentMatch, entryID);
      return block.startsWith("## ")
        ? // A heading may name a record; it stays plain, because headings are not links.
          heading(
            block
              .slice(3)
              .replace(
                /\{(\w+)\/([^}]+)\}/g,
                (_, route: Route, slug: string) =>
                  reference(route, slug, locale).label,
              ),
          )
        : block.startsWith("- ")
          ? list(
              block.split("\n").map((line) => line.slice(2)),
              locale,
            )
          : { ...paragraph, children: inline(block, locale) };
    }),
  );

export const eventContent = (event: (typeof events)[number], locale: Locale) =>
  richText([
    { ...paragraph, children: textNodes(event.introduction[locale]) },
    heading(labels.programme[locale]),
    list(
      event.programme.map((item) => item[locale]),
      locale,
      true,
    ),
    heading(labels.people[locale]),
    list(
      event.people.map((key) => `{authors/${key}}`),
      locale,
    ),
    heading(labels.poems[locale]),
    list(
      event.poems.map((slug) => `{poems/${slug}}`),
      locale,
    ),
    {
      ...paragraph,
      children: [
        ...textNodes(labels.practical[locale]),
        linkNode(labels.contact[locale], localizedPath(locale, "contact")),
        ...textNodes("."),
      ],
    },
  ]);
