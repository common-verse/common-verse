import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("authors overview lists every author alphabetically, with a portrait or a drawn figure", async ({
  page,
}) => {
  await page.goto("/autoren");
  const cards = page.locator(".author-card");
  await expect(cards.getByRole("heading")).toHaveText([
    "Nachtfalter",
    "Nour Haddad",
    "Samira Taleb",
  ]);
  await expect(cards.locator(".author-card-meta li")).toHaveText([
    "Afghanistan",
    "Latakia, Syrien",
    "Arabisch und Deutsch",
    "Syrien",
  ]);
  // Only Samira Taleb has an uploaded portrait.
  const figure = cards.first().locator("img");
  await expect(figure).toHaveAttribute(
    "src",
    "/api/avatars/neutral-masked/13.svg",
  );
  const response = await page.request.get("/api/avatars/neutral-masked/13.svg");
  expect(response.headers()["content-type"]).toBe("image/svg+xml");
  expect((await page.request.get("/api/avatars/other/13.svg")).status()).toBe(
    404,
  );
  await expect(cards.last().locator("img")).not.toHaveAttribute(
    "src",
    /avatars/,
  );
  // The picture touches the card's edge.
  const [picture, card] = await Promise.all([
    figure.boundingBox(),
    cards.first().boundingBox(),
  ]);
  expect(picture!.x - card!.x).toBeLessThanOrEqual(1);
  expect(picture!.y - card!.y).toBeLessThanOrEqual(1);
  await expect(
    page.getByRole("link", { name: "Nour Haddad", exact: true }),
  ).toHaveAttribute("href", "/autoren/nour-haddad");
});

test("Arabic authors overview sorts Arabic names first and runs right to left", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/ar/authors");
  const cards = page.locator(".author-card");
  await expect(cards.getByRole("heading")).toHaveText([
    "سميرة طالب",
    "نور حداد",
    "Nachtfalter",
  ]);
  await expect(cards.nth(1)).toContainText("اللاذقية");
  await expect(
    cards.nth(2).getByRole("heading").locator("bdi"),
  ).toHaveAttribute("lang", "de");
  const [first, second] = await Promise.all([
    cards.nth(0).boundingBox(),
    cards.nth(1).boundingBox(),
  ]);
  expect(first!.x).toBeGreaterThan(second!.x);
  await page.setViewportSize({ width: 375, height: 812 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("overview pages show their introduction beside a picture", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  for (const path of ["/gedichte", "/autoren"]) {
    await page.goto(path);
    const text = await page.locator(".collection-intro p").boundingBox();
    const picture = await page.locator(".collection-intro img").boundingBox();
    expect(picture!.x).toBeGreaterThan(text!.x + text!.width);
    expect(Math.abs(picture!.y - text!.y)).toBeLessThan(2);
  }
  await page.goto("/uk/authors");
  await expect(page.locator(".collection-intro p")).toBeVisible();
  await expect(page.locator(".collection-intro img")).toHaveCount(0);
});

test("overview introductions come from the CMS, with protected draft previews", async ({
  page,
}) => {
  for (const route of ["poems", "authors", "articles", "shop"]) {
    const introduction = page.locator(".collection-intro p");
    await page.goto(`/en/${route}`);
    await expect(introduction).toHaveText(`Introduction ${route} en`);
    expect(
      (await page.goto(`/en/${route}?previewSecret=wrong`))?.status(),
    ).toBe(401);
    await page.goto(`/en/${route}?previewSecret=test-preview`);
    await expect(introduction).toHaveText(`Introduction ${route} en — draft`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      `Heading ${route} en`,
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex,nofollow",
    );
  }
  await page.goto("/fa/poems");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("شعرها");
  await expect(page.locator(".collection-intro p")).toHaveCount(0);
  // There are no Persian articles: the introduction also shows above an empty list.
  await page.goto("/fa/articles?previewSecret=test-preview");
  await expect(page.locator(".collection-intro p")).toHaveText(
    "Introduction articles fa — draft",
  );
  await expect(page.locator(".article-cards")).toHaveCount(0);
});

test("author page shows place, biography, awards and every poem", async ({
  page,
}) => {
  await page.goto("/autoren/nour-haddad");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Nour Haddad",
  );
  await expect(page.locator(".author-facts .facts li")).toHaveText([
    "Nour Haddad",
    "Latakia, Syrien",
    "1998 Geburtsjahr",
    "Schreibt auf Arabisch und Deutsch",
    "example.org",
  ]);
  await expect(page.locator(".author-facts h3")).toHaveText("Auszeichnungen");
  await expect(
    page.getByRole("region", { name: "Biografie" }).locator("p"),
  ).toHaveCount(1);
  await expect(page.locator("main img")).toHaveCount(0);
  await expect(page.locator(".awards li")).toHaveText([
    "2024Preis für junge Lyrik",
    "2021Schreibstipendium Wasserzeichen",
  ]);
  const tile = (await page.locator(".award-year").first().boundingBox())!;
  expect(tile.width).toBeCloseTo(tile.height, 0);
  await expect(page.locator(".poem-card h3")).toHaveText([
    "Gemeinsamer Morgen",
    "قواعد الوصول",
  ]);

  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.goto("/autoren/samira-taleb");
  await expect(page.locator("main img")).toHaveAttribute(
    "alt",
    "Layered colourful paper shapes",
  );
  await expect(
    page.getByRole("heading", { name: "Auszeichnungen" }),
  ).toHaveCount(0);
  await expect(page.locator(".author-bio")).toHaveCount(0);
  await expect(page.locator(".poem-card")).toHaveCount(25);
  await expect(page.locator(".poem-card h3").last()).toHaveText(
    "Elbe, Februar",
  );
});

test("a pseudonym without portrait, city or poems in Arabic", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/ar/authors/moth");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Nachtfalter",
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveAttribute(
    "lang",
    "de",
  );
  await expect(page.locator(".author-facts .facts li")).toHaveText([
    "Nachtfalter",
    "أفغانستان",
  ]);
  await expect(page.locator("main img")).toHaveCount(0);
  await expect(page.locator(".author-no-poems")).toContainText("Nachtfalter");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  // The English slug leads to the German page.
  expect((await page.request.get("/autoren/moth")).url()).toMatch(
    /\/autoren\/nachtfalter$/,
  );
});

test("the language switch keeps the author across different German and English slugs", async ({
  page,
}) => {
  await page.goto("/autoren/nachtfalter");
  await page.getByRole("button", { name: "Sprache: Deutsch" }).click();
  await page.getByRole("link", { name: /^English/ }).click();
  await expect(page).toHaveURL(/\/en\/authors\/moth$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Nachtfalter",
  );
  await page.getByRole("button", { name: /English$/ }).click();
  await page.getByRole("link", { name: /^Deutsch/ }).click();
  await expect(page).toHaveURL(/\/autoren\/nachtfalter$/);
});

test("author drafts render only in an authorized preview", async ({ page }) => {
  expect((await page.goto("/en/authors/draft-author"))?.status()).toBe(404);
  expect(
    (await page.goto("/en/authors/draft-author?previewSecret=wrong"))?.status(),
  ).toBe(401);
  const response = await page.goto(
    "/en/authors/draft-author?previewSecret=test-preview&editorLanguage=uk",
  );
  expect(response?.status()).toBe(200);
  expect(response?.headers()["cache-control"]).toBe("no-store");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Draft Author",
  );
  await expect(
    page.locator(`[data-slot="banner"]:not([data-update-banner])`),
  ).toHaveAttribute("lang", "uk");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex,nofollow",
  );
});
