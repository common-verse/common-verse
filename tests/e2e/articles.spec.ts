import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const locale of ["de", "en", "ar"] as const) {
  const base = locale === "de" ? "/artikel" : `/${locale}/articles`;
  test(`${locale} article archive and detail use localized native content`, async ({
    page,
  }) => {
    const response = await page.goto(base);
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute(
      "dir",
      locale === "ar" ? "rtl" : "ltr",
    );
    await page
      .getByRole("link", { name: `Article ${locale}`, exact: true })
      .click();
    await expect(page).toHaveURL(new RegExp(`${base}/project-news$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      `Article ${locale}`,
    );
    await expect(page.locator(".rich-text > p")).toHaveText([
      `Article content ${locale}`,
      `Article ending ${locale}`,
    ]);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      new RegExp(`${base}/project-news$`),
    );
    await expect(page.locator('link[hreflang="fa"]')).toHaveCount(0);
    await page.setViewportSize({ width: 390, height: 844 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  });
}

test("article preview requires the runtime secret and missing translations stay missing", async ({
  page,
}) => {
  expect(
    (
      await page.goto("/en/articles/project-news?previewSecret=wrong")
    )?.status(),
  ).toBe(401);
  expect(
    (
      await page.goto("/en/articles/project-news?previewSecret=test-preview")
    )?.status(),
  ).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Article en — draft",
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex,nofollow",
  );
  expect((await page.goto("/fa/articles/project-news"))?.status()).toBe(404);
  expect((await page.goto("/en/articles/missing"))?.status()).toBe(404);
});

test("links a record had before lead to its current one", async ({
  request,
}) => {
  for (const [path, target] of [
    ["/veranstaltungen/old-reading", "/veranstaltungen/fluss-lesung"],
    ["/en/events/old-reading", "/en/events/river-reading"],
    ["/gedichte/old-rules-of-arrival", "/gedichte/regeln-des-ankommens"],
    ["/en/authors/old-moth", "/en/authors/moth"],
    ["/artikel/old-news", "/artikel/project-news"],
    ["/en/shop/old-beside-me", "/en/shop/beside-me"],
  ]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(301);
    expect(response.headers().location, path).toBe(target);
  }
  // A record without a text in this language does not redirect to itself.
  const untranslated = await request.get("/fa/articles/project-news", {
    maxRedirects: 0,
  });
  expect(untranslated.status()).toBe(404);
});

test("old collection URLs return 404 without redirects", async ({
  request,
}) => {
  for (const path of [
    "/blog",
    "/posts",
    "/workshops",
    "/poets",
    "/poeten",
    "/de/articles/project-news",
    "/en/blog",
    "/en/posts",
    "/en/workshops",
    "/en/poets",
  ]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(404);
    expect(response.headers().location, path).toBeUndefined();
  }
});

test("main-page aliases redirect once to canonical locale URLs", async ({
  request,
  page,
}) => {
  for (const [source, target] of [
    ["/de", "/"],
    ["/de/about", "/ueber-uns"],
    ["/de/contact?from=language", "/kontakt?from=language"],
    ["/de/privacy", "/datenschutz"],
    ["/de/legal", "/impressum"],
    ["/de/articles", "/artikel"],
    ["/de/events", "/veranstaltungen"],
    ["/de/authors", "/autoren"],
    ["/de/poems", "/gedichte"],
    ["/ar/kontakt", "/ar/contact"],
  ]) {
    const response = await request.get(source, { maxRedirects: 0 });
    expect(response.status(), source).toBe(301);
    expect(response.headers().location, source).toBe(target);
    expect(
      (await request.get(target, { maxRedirects: 0 })).status(),
      target,
    ).toBe(200);
  }
  await page.goto("/de/contact?from=language#content");
  await expect(page).toHaveURL(/\/kontakt\?from=language#content$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/kontakt$/,
  );
  await page.goto("/ar/kontakt");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/ar\/contact$/,
  );
});

for (const locale of ["en", "ar"]) {
  test(`${locale} text shows featured lists and highlights between its paragraphs`, async ({
    page,
  }) => {
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/${locale}/articles/project-news`);
      const text = page.locator(".rich-text");
      expect(
        await text
          .locator(":scope > *")
          .evaluateAll((parts) => parts.map((part) => part.localName)),
      ).toEqual(["p", "div", "div", "p"]);
      await expect(text.locator(".author-card")).toHaveCount(3);
      await expect(
        text.locator(`.poem-card a[href="/${locale}/poems/test-poem"]`),
      ).toBeVisible();
      // Past events are left out.
      await expect(page.getByText("Past event in the text")).toHaveCount(0);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
    }
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(violations).toEqual([]);
  });
}
