import { afterEach, expect, it, vi } from "vitest";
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
    featuredEvent: { _status: "draft", title: "Private event" },
  });
  expect(
    await (await publicEndpoint.handler!(req as never)).json(),
  ).toMatchObject({ introduction: "Public", featuredEvent: null });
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

it("bounds the hero selection and introductory copy without replacing the primary event field", () => {
  const named = EventsPage.fields.filter((field) => "name" in field);
  expect(named.find((field) => field.name === "featuredEvent")).toMatchObject({
    type: "relationship",
    relationTo: "events",
  });
  expect(
    named.find((field) => field.name === "additionalFeaturedEvents"),
  ).toMatchObject({ type: "relationship", hasMany: true, maxRows: 4 });
  expect(named.find((field) => field.name === "introduction")).toMatchObject({
    maxLength: 180,
  });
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
