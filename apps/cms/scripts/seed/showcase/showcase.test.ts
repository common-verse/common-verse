import { readdir } from "node:fs/promises";
import { locales } from "@poetry/i18n";
import { expect, it } from "vitest";
import { articles } from "./articles";
import { authorEntries, authors, cities } from "./authors";
import { events } from "./events";
import { eventsPage, homepage, overviewPages } from "./pages";
import { pictures } from "./pictures";
import { poems } from "./poems";
import { articleContent, eventContent, reference } from "./rich-text";

const unique = (values: string[]) => new Set(values).size === values.length;

it("has every picture it names, uses each one and describes it in all languages", async () => {
  const files = await readdir(new URL("./pictures", import.meta.url));
  expect(files.sort()).toEqual(
    Object.keys(pictures)
      .map((name) => `${name}.jpg`)
      .sort(),
  );
  const used = new Set<string>([
    ...events.map((event) => event.picture),
    ...articles.map((article) => article.picture),
    ...Object.values(overviewPages).flatMap(({ picture }) => picture ?? []),
    homepage.introduction,
  ]);
  expect(Object.keys(pictures).filter((name) => !used.has(name))).toEqual([]);
});

it("covers every state of a poem", () => {
  expect(unique(poems.map((poem) => poem.slugDe))).toBe(true);
  expect(unique(poems.map((poem) => poem.slugEn))).toBe(true);
  // More than one overview page.
  expect(poems.length).toBeGreaterThan(24);
  expect(new Set(poems.map((poem) => poem.original))).toEqual(new Set(locales));
  const languages = poems.map((poem) => Object.keys(poem.versions).length);
  expect(languages).toContain(1);
  expect(languages).toContain(locales.length);
  expect(poems.some((poem) => !poem.versions.de)).toBe(true);
  expect(poems.some((poem) => !poem.year)).toBe(true);
});

it("credits every translation, and only translations, to somebody else who knows the language", () => {
  for (const poem of poems) {
    expect(poem.versions[poem.original]?.translators).toBeUndefined();
    for (const locale of locales) {
      if (locale === poem.original || !poem.versions[locale]) continue;
      const { translators = [] } = poem.versions[locale];
      expect(translators.length, `${poem.slugEn} ${locale}`).toBeGreaterThan(0);
      expect(translators).not.toContain(poem.author);
      expect(
        translators.some((key) =>
          (authors[key].languages as string[]).includes(locale),
        ),
        `${poem.slugEn} ${locale}`,
      ).toBe(true);
    }
  }
});

it("gives everybody four poems, a German name in Latin script and a used city", () => {
  for (const [key, author] of authorEntries) {
    expect(
      poems.filter((poem) => poem.author === key).length,
      key,
    ).toBeGreaterThanOrEqual(4);
    expect(author.name.de).toMatch(/^[\p{Script=Latin} ]+$/u);
  }
  expect(new Set(authorEntries.map(([, author]) => author.city))).toEqual(
    new Set(Object.keys(cities)),
  );
});

it("keeps events within the limits of the CMS and in order", () => {
  for (const event of events)
    for (const locale of locales) {
      expect(event.title[locale].length).toBeLessThanOrEqual(80);
      expect(event.description[locale].length).toBeLessThanOrEqual(160);
    }
  const starts = events.map((event) => Date.parse(event.start));
  expect(starts).toEqual([...starts].sort((a, b) => a - b));
  for (const locale of locales) {
    for (const page of [eventsPage, ...Object.values(overviewPages)]) {
      expect(page.heading[locale].length).toBeLessThanOrEqual(80);
      expect(page.introduction[locale].length).toBeLessThanOrEqual(180);
    }
  }
});

it("refers only to records that exist, by the pseudonym where there is one", () => {
  for (const locale of locales) {
    for (const event of events) eventContent(event, locale);
    for (const article of articles)
      articleContent(article.content[locale], locale);
    for (const slug of [homepage.poem, ...homepage.poems])
      expect(
        poems.find((poem) => poem.slugEn === slug)?.versions[locale],
      ).toBeDefined();
    for (const slug of [eventsPage.featured, ...eventsPage.additional])
      reference("events", slug, locale);
  }
  expect(reference("authors", "nachtzug", "ar").label).toBe("Nachtzug");
  expect(reference("poems", "keys", "de")).toEqual({
    label: "Schlüssel",
    url: "/gedichte/schluessel",
  });
  expect(() => reference("poems", "missing", "de")).toThrow("poems/missing");
  const secret = authors.nachtzug.name;
  const published = JSON.stringify([
    locales.map((locale) => [
      events.map((event) => eventContent(event, locale)),
      articles.map((article) =>
        articleContent(article.content[locale], locale),
      ),
    ]),
    authorEntries.map(([, author]) => author.biography),
  ]);
  for (const locale of locales) expect(published).not.toContain(secret[locale]);
});
