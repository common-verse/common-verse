import { afterEach, expect, it, vi } from "vitest";
import type { RelationshipField } from "payload";
import { featuredList } from "./featured";
import { EventsPage, OverviewPages, overviewPreviewUrl } from "./OverviewPages";

afterEach(() => vi.unstubAllEnvs());

it("protects unpublished page copy and populated event drafts", async () => {
  vi.stubEnv("PREVIEW_SECRET", "secret");
  const endpoints = Array.isArray(EventsPage.endpoints)
    ? EventsPage.endpoints
    : [];
  const publicEndpoint = endpoints.find(
    (endpoint) => endpoint.path === "/public",
  )!;
  const preview = endpoints.find((endpoint) => endpoint.path === "/preview")!;
  const findGlobal = vi
    .fn()
    .mockResolvedValue({ _status: "draft", introduction: "Private" });
  const req = {
    url: "http://cms/page?locale=ar",
    headers: new Headers(),
    payload: { findGlobal },
  };
  expect((await preview.handler!(req as never)).status).toBe(401);
  expect(findGlobal).not.toHaveBeenCalled();
  expect(await (await publicEndpoint.handler!(req as never)).json()).toBeNull();
  findGlobal.mockResolvedValue({
    _status: "published",
    introduction: "Public",
    featured: [
      { _status: "draft", title: "Private event" },
      { _status: "published", title: "Public event" },
    ],
  });
  expect(
    await (await publicEndpoint.handler!(req as never)).json(),
  ).toMatchObject({
    introduction: "Public",
    featured: [{ title: "Public event" }],
  });
  expect(findGlobal).toHaveBeenLastCalledWith(
    expect.objectContaining({
      locale: "ar",
      fallbackLocale: false,
      draft: false,
    }),
  );
  req.headers.set("x-preview-secret", "secret");
  expect((await preview.handler!(req as never)).status).toBe(200);
  expect(findGlobal).toHaveBeenLastCalledWith(
    expect.objectContaining({ draft: true }),
  );
  req.url = "http://cms/page?locale=invalid";
  expect((await publicEndpoint.handler!(req as never)).status).toBe(400);
});

it("previews the localized listing and keeps the editor language independent", () => {
  vi.stubEnv("PREVIEW_SECRET", "secret");
  const url = new URL(overviewPreviewUrl("events", "de", "uk")!);
  expect(url.pathname).toBe("/veranstaltungen");
  expect(url.searchParams.get("editorLanguage")).toBe("uk");
  expect(new URL(overviewPreviewUrl("authors", "de")!).pathname).toBe(
    "/autoren",
  );
  expect(overviewPreviewUrl("events", "unknown")).toBeNull();
});

it("keeps one featured list of up to four entries on every overview but the shop", () => {
  for (const page of OverviewPages) {
    const collection = page.slug.replace("-page", "");
    const list = page.fields.find(
      (field) => "name" in field && field.name === "featured",
    );
    if (collection === "shop") {
      expect(list).toBeUndefined();
      continue;
    }
    expect(list).toMatchObject({
      type: "relationship",
      relationTo: collection,
      hasMany: true,
      maxRows: 4,
    });
  }
});

it("offers no further entries once a featured list is full", () => {
  const { filterOptions } = featuredList("poems") as RelationshipField;
  if (typeof filterOptions !== "function") throw new Error("No filter");
  const offered = (featured?: number[]) =>
    filterOptions({ data: { featured } } as never);
  expect(offered()).toBe(true);
  expect(offered([1, 2, 3])).toBe(true);
  expect(offered([1, 2, 3, 4])).toEqual({ id: { in: [1, 2, 3, 4] } });
});

it("gives every overview the same bounded heading and introduction", () => {
  expect(OverviewPages.map(({ slug }) => slug)).toEqual([
    "poems-page",
    "authors-page",
    "events-page",
    "articles-page",
    "shop-page",
  ]);
  for (const page of OverviewPages) {
    const field = (name: string) =>
      page.fields.find((field) => "name" in field && field.name === name);
    expect(field("heading")).toMatchObject({ localized: true, maxLength: 80 });
    expect(field("introduction")).toMatchObject({
      localized: true,
      maxLength: 180,
    });
    if (page !== EventsPage)
      expect(field("image")).toMatchObject({ relationTo: "media" });
  }
});
