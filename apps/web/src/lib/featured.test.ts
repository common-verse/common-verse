import type { Article, Author, Event, Poem } from "@poetry/types";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { plainTextToRichText } from "../../../../apps/cms/src/utilities/plainTextToRichText";
import * as cms from "./cms";
import { contentLoader, loadRichText } from "./featured";
import { fillList } from "./featured-list";

// Every export becomes a spy, also where the module under test keeps a reference to it.
vi.mock("./cms", { spy: true });

const slugs = (slug: string) => ({ slugDe: slug, slugEn: slug });
const event = (
  id: number,
  days: number,
  extra: Partial<Event> = {},
): Event => ({
  id,
  ...slugs(`event-${id}`),
  title: `Event ${id}`,
  startDate: new Date(Date.now() + days * 86_400_000).toISOString(),
  ...extra,
});
const poem = (id: number, extra: Partial<Poem> = {}): Poem => ({
  id,
  ...slugs(`poem-${id}`),
  title: `Poem ${id}`,
  content: "Line",
  originalLanguage: "en",
  author: 1,
  ...extra,
});
const author = (id: number): Author => ({
  id,
  ...slugs(`author-${id}`),
  name: `Author ${id}`,
  country: "SY",
  awards: [],
});
const article = (id: number, text = "Text"): Article => ({
  id,
  slug: `article-${id}`,
  title: `Article ${id}`,
  content: plainTextToRichText(text),
});
const list = (featured: unknown[]) => ({ featured }) as never;
const ids = (shown: { entries: { id: number | string }[] } | null) =>
  shown?.entries.map(({ id }) => id);

const overview = vi.mocked(cms.getOverviewPage);
beforeEach(() => {
  overview.mockResolvedValue(null);
});
afterEach(() => vi.clearAllMocks());

it("puts chosen entries first and fills up without repeating one", () => {
  const newest = [1, 2, 3, 4, 5].map((id) => event(id, id));
  const draft = event(9, 1, { _status: "draft" });
  const fill = (chosen: Parameters<typeof fillList<Event>>[0]) =>
    fillList(chosen, newest, (entry) => Boolean(entry.title)).map(
      ({ id }) => id,
    );
  expect(fill(null)).toEqual([1, 2, 3, 4]);
  expect(fill([event(8, 1), newest[2]!])).toEqual([8, 3, 1, 2]);
  // An ID only, a repetition and an entry without a title.
  expect(fill([7, newest[2]!, newest[2]!, event(6, 1, { title: "" })])).toEqual(
    [3, 1, 2, 4],
  );
  expect(fill([draft])).toEqual([1, 2, 3, 4]);
});

it("replaces a chosen event once it is over", async () => {
  vi.mocked(cms.getUpcomingEvents).mockResolvedValue([
    event(1, 1),
    event(4, 4),
  ]);
  const events = { kind: "featured", collection: "events" } as const;
  expect(ids(await contentLoader("en")(events))).toEqual([1, 4]);
  overview.mockResolvedValue(list([event(3, 2), event(2, -2)]));
  expect(ids(await contentLoader("en")(events))).toEqual([3, 1, 4]);
});

it("lists the newest authors with poems and the newest articles with a text", async () => {
  vi.mocked(cms.getPublishedAuthors).mockResolvedValue(
    [1, 2, 3, 4, 5, 6].map(author),
  );
  vi.mocked(cms.getPoemCounts).mockResolvedValue(
    new Map([1, 3, 4, 5, 6].map((id) => [id, 1])),
  );
  vi.mocked(cms.getArticles).mockResolvedValue(
    [1, 2, 3, 4, 5].map((id) => article(id)),
  );
  const load = contentLoader("en");
  expect(ids(await load({ kind: "featured", collection: "authors" }))).toEqual([
    1, 3, 4, 5,
  ]);
  expect(ids(await load({ kind: "featured", collection: "articles" }))).toEqual(
    [1, 2, 3, 4],
  );
});

it("previews the published version of an edited entry and nothing for an unpublished one", async () => {
  const fetched = vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async (url) =>
      Response.json({
        docs:
          new URL(String(url)).searchParams.get("where[id][equals]") === "3"
            ? [event(3, 1, { title: "Published", _status: "published" })]
            : [],
      }),
    );
  const load = (id: number) =>
    contentLoader(
      "en",
      "secret",
    )({
      kind: "highlight",
      item: {
        relationTo: "events",
        value: event(id, 1, { _status: "draft" }),
      } as never,
    });
  expect((await load(3))?.entries).toMatchObject([{ title: "Published" }]);
  expect(ids(await load(4))).toEqual([]);
  fetched.mockRestore();
});

it("previews the published original of a poem without a translation", async () => {
  const base = { ...poem(1), title: undefined, originalLanguage: "de" };
  const fetched = vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async (input) => {
      const { pathname, searchParams } = new URL(String(input));
      const title = pathname.endsWith("/preview") ? "Pending" : "Public";
      const german = searchParams.get("locale") === "de";
      return Response.json({ docs: [german ? { ...base, title } : base] });
    });
  const shown = await contentLoader(
    "en",
    "secret",
  )({
    kind: "highlight",
    item: {
      relationTo: "poems",
      value: { ...base, _status: "draft" },
    } as never,
  });
  expect(shown?.entries).toMatchObject([{ title: "Public" }]);
  fetched.mockRestore();
});

it("loads a list once, however many places show it", async () => {
  vi.mocked(cms.getRecentPoems).mockResolvedValue([]);
  overview.mockResolvedValue(list([poem(1)]));
  const load = contentLoader("en");
  const poems = { kind: "featured", collection: "poems" } as const;
  expect(await load(poems)).toBe(await load(poems));
  expect(overview).toHaveBeenCalledTimes(1);
});

it("highlights one entry of every kind, but nothing private, past or untranslated", async () => {
  const load = contentLoader("en");
  const highlight = (relationTo: string, value: unknown) =>
    load({ kind: "highlight", item: { relationTo, value } as never }).then(ids);
  expect(await highlight("poems", poem(1))).toEqual([1]);
  expect(await highlight("authors", author(2))).toEqual([2]);
  expect(await highlight("events", event(3, 1))).toEqual([3]);
  expect(await highlight("articles", article(4))).toEqual([4]);
  expect(await highlight("poems", 5)).toEqual([]);
  expect(await highlight("poems", null)).toEqual([]);
  expect(await highlight("events", event(3, -2))).toEqual([]);
  expect(await highlight("events", event(3, 1, { title: "" }))).toEqual([]);
  expect(await highlight("articles", article(4, ""))).toEqual([]);
  expect(await highlight("poems", poem(1, { _status: "draft" }))).toEqual([]);
  expect(await load({ kind: "announcement" })).toBeNull();
});

it("splits a text at its blocks and leaves out empty and failing ones", async () => {
  const text = (value: string) => plainTextToRichText(value).root.children;
  const block = (fields: object) => ({ type: "block", version: 2, fields });
  const content = (...children: object[]) =>
    ({ root: { ...plainTextToRichText("").root, children } }) as never;
  const highlight = (value: Event) =>
    block({
      blockType: "highlight",
      item: { relationTo: "events", value },
    });
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  overview.mockRejectedValue(new Error("offline"));
  const parts = await loadRichText(
    content(
      ...text("Before"),
      highlight(event(1, 1)),
      highlight(event(2, -2)),
      block({ blockType: "featured", collection: "poems" }),
      ...text("After"),
    ),
    "en",
  );
  expect(parts).toEqual([
    { html: "<p>Before</p>" },
    {
      kind: "highlight",
      shown: expect.objectContaining({ collection: "events" }),
    },
    { html: "<p>After</p>" },
  ]);
  expect(error).toHaveBeenCalledTimes(1);
  expect(
    await loadRichText(
      content({ type: "paragraph", version: 1, children: [] }),
      "en",
    ),
  ).toEqual([]);
  expect(await loadRichText(null, "en")).toEqual([]);
});
