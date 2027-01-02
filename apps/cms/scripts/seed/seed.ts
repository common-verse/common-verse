import { randomUUID } from "node:crypto";
import { readFile, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { locales, type Locale } from "@poetry/i18n";
import type { Payload } from "payload";
import { plainTextToRichText } from "../../src/utilities/plainTextToRichText";
import { homepageContent } from "./homepage-content";
import { articles } from "./showcase/articles";
import { authorEntries, cities, type AuthorKey } from "./showcase/authors";
import { events, places } from "./showcase/events";
import {
  eventsPage,
  featured,
  homepage,
  overviewPages,
} from "./showcase/pages";
import { pictures, type PictureName } from "./showcase/pictures";
import { poems } from "./showcase/poems";
import { articleContent, eventContent } from "./showcase/rich-text";

export const pictureCredit = "Beispielbild, mit KI erzeugt";
const translations = locales.filter((locale) => locale !== "de");
const editorial = ["poems", "authors", "events", "articles", "cities"] as const;

/**
 * Fills an empty CMS with the showcase: invented authors, poems, events and articles that
 * refer to each other. With `replace`, all of these and every picture that no product uses
 * go first; users, shop, fixed pages and saved locations stay.
 */
export async function seed(payload: Payload, { replace = false } = {}) {
  const upload = payload.collections.media.config.upload;
  if (!upload || typeof upload === "boolean")
    throw new Error("Local media storage is required for the showcase.");
  const directory = path.resolve(upload.staticDir ?? "media");
  const attempt = `showcase-${randomUUID().slice(0, 8)}`;
  const transactionID = await payload.db.beginTransaction();
  if (transactionID === null)
    throw new Error("Seeding requires PostgreSQL transactions.");
  const common = {
    req: { transactionID },
    overrideAccess: true,
    depth: 0,
  } as const;
  let outdatedMedia: number[] = [];
  try {
    if (!replace) {
      if (await hasContent(payload, common)) {
        await payload.db.commitTransaction(transactionID);
        payload.logger.info("Editorial content exists; nothing was seeded.");
        return false;
      }
    } else {
      outdatedMedia = await mediaWithoutProduct(payload, common);
      for (const collection of editorial) {
        const { errors } = await payload.delete({
          ...common,
          collection,
          where: { id: { exists: true } },
        });
        if (errors.length)
          throw new Error(
            `Could not empty ${collection}: ${errors[0]!.message}`,
          );
      }
    }
    await createShowcase(payload, common, attempt);
    await payload.db.commitTransaction(transactionID);
  } catch (error) {
    try {
      await payload.db.rollbackTransaction(transactionID);
    } finally {
      // Database rollback does not remove uploads. Only remove this attempt's files.
      const files = await readdir(directory).catch(
        (cause: NodeJS.ErrnoException) => {
          if (cause.code === "ENOENT") return [];
          throw cause;
        },
      );
      await Promise.all(
        files
          .filter((filename) => filename.startsWith(attempt))
          .map((filename) => rm(path.join(directory, filename))),
      );
    }
    throw error;
  }
  // Deleting a picture also deletes its files, which no rollback brings back: so last.
  if (outdatedMedia.length)
    await payload.delete({
      collection: "media",
      overrideAccess: true,
      where: { id: { in: outdatedMedia } },
    });
  payload.logger.info(
    `Showcase ready: ${authorEntries.length} authors, ${poems.length} poems, ${events.length} events and ${articles.length} articles.`,
  );
  return true;
}

interface Common {
  req: { transactionID: string | number };
  overrideAccess: true;
  depth: 0;
}

async function hasContent(payload: Payload, common: Common) {
  for (const collection of [...editorial, "media"] as const)
    if ((await payload.count({ ...common, collection })).totalDocs) return true;
  for (const slug of [
    "homepage",
    "poems-page",
    "authors-page",
    "events-page",
    "articles-page",
    "shop-page",
  ] as const)
    if ((await payload.findGlobal({ ...common, slug, draft: true })).createdAt)
      return true;
  return false;
}

async function mediaWithoutProduct(payload: Payload, common: Common) {
  const [products, media] = await Promise.all([
    payload.find({
      ...common,
      collection: "products",
      trash: true,
      draft: true,
      pagination: false,
      select: { image: true },
    }),
    payload.find({
      ...common,
      collection: "media",
      pagination: false,
      select: {},
    }),
  ]);
  const covers = new Set(products.docs.map(({ image }) => image));
  return media.docs.map(({ id }) => id).filter((id) => !covers.has(id));
}

async function createShowcase(
  payload: Payload,
  common: Common,
  attempt: string,
) {
  const cityIDs = {} as Record<keyof typeof cities, number>;
  for (const [key, city] of Object.entries(cities))
    cityIDs[key as keyof typeof cities] = (
      await payload.create({ ...common, collection: "cities", data: city })
    ).id;

  const pictureIDs = {} as Record<PictureName, number>;
  for (const [name, alt] of Object.entries(pictures)) {
    const data = await readFile(
      new URL(`./showcase/pictures/${name}.jpg`, import.meta.url),
    );
    const { id } = await payload.create({
      ...common,
      collection: "media",
      locale: "de",
      data: { alt: alt.de, credit: pictureCredit },
      file: {
        data,
        name: `${attempt}-${name}.jpg`,
        mimetype: "image/jpeg",
        size: data.byteLength,
      },
    });
    for (const locale of translations)
      await payload.update({
        ...common,
        collection: "media",
        id,
        locale,
        data: { alt: alt[locale] },
      });
    pictureIDs[name as PictureName] = id;
  }

  const authorIDs = {} as Record<AuthorKey, number>;
  for (const [key, author] of authorEntries) {
    const localized = (locale: Locale) => ({
      name: author.name[locale],
      biography: plainTextToRichText(author.biography[locale]),
      _status: "published" as const,
    });
    const { id } = await payload.create({
      ...common,
      collection: "authors",
      locale: "de",
      data: {
        ...localized("de"),
        slugDe: key,
        slugEn: key,
        pseudonym: author.pseudonym,
        country: cities[author.city].country,
        city: cityIDs[author.city],
        avatar: author.avatar,
        birthYear: author.birthYear,
        languages: author.languages,
        awards: author.awards,
      },
    });
    for (const locale of translations)
      await payload.update({
        ...common,
        collection: "authors",
        id,
        locale,
        data: localized(locale),
      });
    authorIDs[key] = id;
  }

  const poemIDs: Record<string, number> = {};
  for (const poem of poems) {
    const version = (locale: Locale) => {
      const { translators, ...texts } = poem.versions[locale]!;
      return {
        ...texts,
        translators: translators?.map((key) => authorIDs[key]),
        _status: "published" as const,
      };
    };
    const { id } = await payload.create({
      ...common,
      collection: "poems",
      locale: poem.original,
      data: {
        ...version(poem.original),
        slugDe: poem.slugDe,
        slugEn: poem.slugEn,
        originalLanguage: poem.original,
        author: authorIDs[poem.author],
        year: poem.year,
      },
    });
    for (const locale of locales)
      if (locale !== poem.original && poem.versions[locale])
        await payload.update({
          ...common,
          collection: "poems",
          id,
          locale,
          data: version(locale),
        });
    poemIDs[poem.slugEn] = id;
  }

  const eventIDs: Record<string, number> = {};
  for (const event of events) {
    const localized = (locale: Locale) => ({
      title: event.title[locale],
      description: event.description[locale],
      content: eventContent(event, locale),
      _status: "published" as const,
    });
    const { id } = await payload.create({
      ...common,
      collection: "events",
      locale: "de",
      data: {
        ...localized("de"),
        slugDe: event.slugDe,
        slugEn: event.slugEn,
        image: pictureIDs[event.picture],
        registrationUrl: "/contact",
        startDate: new Date(event.start).toISOString(),
        location: places[event.place],
      },
    });
    for (const locale of translations)
      await payload.update({
        ...common,
        collection: "events",
        id,
        locale,
        data: localized(locale),
      });
    eventIDs[event.slugEn] = id;
  }

  const entryID = (route: "authors" | "poems" | "events", slug: string) => {
    const id = {
      authors: authorIDs as Record<string, number>,
      poems: poemIDs,
      events: eventIDs,
    }[route][slug];
    if (!id) throw new Error(`Unknown highlight: ${route}/${slug}`);
    return id;
  };
  for (const article of articles) {
    const localized = (locale: Locale) => ({
      title: article.title[locale],
      description: article.description[locale],
      content: articleContent(article.content[locale], locale, entryID),
      _status: "published" as const,
    });
    const { id } = await payload.create({
      ...common,
      collection: "articles",
      locale: "de",
      data: {
        ...localized("de"),
        slug: article.slug,
        image: pictureIDs[article.picture],
        publishedAt: article.publishedAt,
      },
    });
    for (const locale of translations)
      await payload.update({
        ...common,
        collection: "articles",
        id,
        locale,
        data: localized(locale),
      });
  }

  for (const locale of locales) {
    const { feature, sections } = homepageContent[locale];
    await payload.updateGlobal({
      ...common,
      slug: "homepage",
      locale,
      data: {
        _status: "published",
        feature: {
          ...feature,
          item: { relationTo: "poems", value: poemIDs[homepage.highlight]! },
        },
        sections: sections.map((section) => ({
          ...section,
          ...(section.blockType === "introduction" && {
            image: pictureIDs[homepage.introduction],
          }),
          ...(section.blockType === "participation" && {
            // Without fixed IDs, each language would replace the links of the one before.
            links: section.links.map((link, index) => ({
              ...link,
              id: `homepage-link-${index + 1}`,
            })),
          }),
        })),
      },
    });
    await payload.updateGlobal({
      ...common,
      slug: "events-page",
      locale,
      data: {
        heading: eventsPage.heading[locale],
        introduction: eventsPage.introduction[locale],
        featured: featured.events.map((slug) => eventIDs[slug]!),
        _status: "published",
      },
    });
    for (const route of ["poems", "authors", "articles", "shop"] as const) {
      const { heading, introduction, picture } = overviewPages[route];
      await payload.updateGlobal({
        ...common,
        slug: `${route}-page`,
        locale,
        data: {
          heading: heading[locale],
          introduction: introduction[locale],
          image: picture && pictureIDs[picture],
          ...(route === "poems" && {
            featured: featured.poems.map((slug) => poemIDs[slug]!),
          }),
          ...(route === "authors" && {
            featured: featured.authors.map((key) => authorIDs[key]),
          }),
          _status: "published",
        },
      });
    }
  }
}
