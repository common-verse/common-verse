import { expect, test } from "@playwright/test";
import { expectFocusNeverObscured } from "./focus";

test("poems list pages newest first and shows originals with a note", async ({
  page,
}) => {
  await page.goto("/gedichte");
  const cards = page.locator(".poem-card");
  await expect(cards).toHaveCount(24);
  await expect(cards.first().getByRole("heading")).toHaveText(
    "Gemeinsamer Morgen",
  );
  const arabic = cards.nth(1);
  await expect(arabic).toHaveAttribute("lang", "ar");
  await expect(arabic).toHaveAttribute("dir", "rtl");
  // Every fact, the missing translation included, sits at the foot of the card.
  await expect(arabic.locator(".poem-card-meta li")).toHaveText([
    "Nour Haddad",
    "2022",
    "Arabisch Nicht auf Deutsch verfügbar",
  ]);
  // No tooltip, and all facts share one line.
  await expect(arabic.getByRole("button")).toHaveCount(0);
  const rows = await arabic
    .locator(".poem-card-meta li")
    .evaluateAll((facts) =>
      facts.map((fact) => fact.getBoundingClientRect().top),
    );
  expect(Math.max(...rows) - Math.min(...rows)).toBeLessThan(1);
  await expect(cards.first().locator(".poem-card-meta li")).toHaveText([
    "Nour Haddad",
    "2024",
  ]);
  await expect(page.locator(".pagination a[aria-current=page]")).toHaveText(
    "1",
  );

  await page
    .locator(".pagination")
    .getByRole("link", { name: "Seite 2" })
    .click();
  await expect(page).toHaveURL(/\/gedichte\?page=2$/);
  await expect(cards).toHaveCount(3);
  await expect(cards.last().getByRole("heading")).toHaveText("Elbe, Februar");
  for (const query of ["?page=3", "?page=0", "?page=x"])
    expect((await page.request.get(`/gedichte${query}`)).status()).toBe(404);
});

test("Arabic poems list shows the original, never another translation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/ar/poems");
  const card = page.locator(".poem-card").first();
  await expect(card).toHaveAttribute("lang", "fa");
  await expect(card.getByRole("heading")).toHaveText("صبح مشترک");
  await expect(card).toContainText("نور حداد");
  await expect(card).toContainText("غير متوفرة بالعربية");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("a poem shows in the page language, the general switch opens other versions", async ({
  page,
  baseURL,
}) => {
  await page.goto("/gedichte/test-poem");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Gemeinsamer Morgen",
  );
  await expect(page.locator(".poem-facts li").last()).toHaveText(
    /^Original auf /,
  );
  const path = page.getByRole("navigation", { name: "Seitenpfad" });
  await expect(path.getByRole("listitem")).toHaveText([
    "Gedichte",
    "Gemeinsamer Morgen",
  ]);
  await expect(path.getByRole("link", { name: "Gedichte" })).toHaveAttribute(
    "href",
    "/gedichte",
  );
  const facts = page.getByRole("region", { name: "Über das Gedicht" });
  await expect(facts.getByRole("listitem")).toHaveText([
    "Nour Haddad",
    "Latakia, Syrien",
    "2024 geschrieben",
    // By pseudonym where there is one, without the unpublished third translator.
    "Übersetzt von Samira Taleb und Nachtfalter",
    "Original auf Persisch",
  ]);
  await expect(
    facts.getByRole("link", { name: "Nour Haddad" }),
  ).toHaveAttribute("href", "/autoren/nour-haddad");
  await expect(
    facts.getByRole("link", { name: "Nachtfalter" }),
  ).toHaveAttribute("href", "/autoren/nachtfalter");
  await expect(page.locator(".poem-card")).toHaveCount(1);
  await expect(page.locator('link[hreflang="ar"]')).toHaveAttribute(
    "href",
    `${baseURL}/ar/poems/test-poem`,
  );

  await page.getByRole("button", { name: "Sprache: Deutsch" }).click();
  await page.getByRole("link", { name: /^فارسی/ }).click();
  await expect(page).toHaveURL(/\/fa\/poems\/test-poem$/);
  await expect(page.locator(".poem [lang=fa][dir=rtl]")).toContainText(
    "صبح مشترک",
  );
  // The original names no translator.
  await expect(page.locator(".poem-facts")).not.toContainText("Nachtfalter");
});

test("a poem without the page language shows its original with a note in the facts card", async ({
  page,
}) => {
  await page.goto("/gedichte/regeln-des-ankommens");
  await expect(page.locator(".poem-facts li").last()).toHaveText(
    "Original auf Arabisch",
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "قواعد الوصول",
  );
  await page.goto("/ar/poems/test-poem");
  await expect(page.locator(".poem-facts li").last()).toContainText(
    "النص الأصلي: ",
  );
  await expect(page.locator(".poem h1")).toHaveText("صبح مشترک");
  await expect(page.locator(".poem-author")).toContainText(
    "تكتب نور حداد بالعربية",
  );
  for (const path of ["/en/poems/regeln-des-ankommens", "/gedichte/missing"])
    expect((await page.request.get(path)).status()).toBe(404);
});

test("a poem preview shows the same versions in every locale", async ({
  page,
}) => {
  expect((await page.request.get("/gedichte/entwurf-gedicht")).status()).toBe(
    404,
  );
  for (const path of ["/gedichte/entwurf-gedicht", "/ar/poems/draft-poem"]) {
    const response = await page.goto(`${path}?previewSecret=test-preview`);
    expect(response?.status()).toBe(200);
    await expect(page.locator(".poem h1")).toHaveText("مسودة");
    await expect(
      page.locator(`[data-slot="banner"]:not([data-update-banner])`),
    ).toBeVisible();
  }
});

test("the language switch keeps the poem across different German and English slugs", async ({
  page,
}) => {
  await page.goto("/gedichte/regeln-des-ankommens");
  await page.getByRole("button", { name: "Sprache: Deutsch" }).click();
  await page.getByRole("link", { name: /^العربية/ }).click();
  await expect(page).toHaveURL(/\/ar\/poems\/rules-of-arrival$/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator(".poem-facts li").last()).toHaveText(
    "النص الأصلي: العربية",
  );
  await expect(page.locator(".poem [lang=ar][dir=rtl] h1")).toHaveText(
    "قواعد الوصول",
  );
  await page.getByRole("button", { name: /^اللغة: العربية$/ }).click();
  await page.getByRole("link", { name: /^Deutsch/ }).click();
  await expect(page).toHaveURL(/\/gedichte\/regeln-des-ankommens$/);
});

test("Persian poem page works at 375 px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/fa/poems/test-poem");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator(".poem h1")).toHaveText("صبح مشترک");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("poems and pages can be chosen with the keyboard", async ({ page }) => {
  await page.goto("/gedichte");
  await expectFocusNeverObscured(page, ".poem-cards > li:first-child a");
  // The focus ring surrounds the whole card, not only its title link.
  await expect(page.locator(".poem-card").first()).toHaveCSS(
    "outline-style",
    "solid",
  );
  await expectFocusNeverObscured(
    page,
    '.pagination a[href="/gedichte?page=2"]',
  );
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/gedichte\?page=2$/);
});

test("the facts card stays in view beside the poem and its author", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1200, height: 500 });
  await page.goto("/gedichte/test-poem");
  const facts = (await page.locator(".poem-facts").boundingBox())!;
  const author = (await page.locator(".poem-author").boundingBox())!;
  const layout = (await page.locator(".poem-layout").boundingBox())!;
  expect(author.x + author.width).toBeLessThan(facts.x);
  expect(author.y + author.height).toBeLessThanOrEqual(
    layout.y + layout.height + 1,
  );
  await expect(page.locator(".poem-layout + section h2")).toHaveText(
    "Weitere Gedichte von Nour Haddad",
  );
});

for (const [locale, path] of [
  ["de", "/gedichte/elbe-februar"],
  ["ar", "/ar/poems/elbe-february"],
] as const) {
  test(`${locale}: more poems form a carousel without an end`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(path);
    const carousel = page.locator(".carousel");
    await carousel.scrollIntoViewIfNeeded();
    // Whole cards between the content edges, in the order they are seen.
    const shown = () =>
      carousel.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const cards = [...element.querySelectorAll(".track > li")]
          .map((card) => ({
            text: card.querySelector("h3")!.textContent!.trim(),
            box: card.getBoundingClientRect(),
          }))
          .filter(
            (card) =>
              card.box.left > box.left - 2 && card.box.right < box.right + 2,
          )
          .sort((a, b) => a.box.left - b.box.left)
          .map((card) => card.text);
        return getComputedStyle(element).direction === "rtl"
          ? cards.reverse()
          : cards;
      });
    // The middle of three equal sets holds the poems themselves.
    const poems = (
      await carousel.locator(".track > li h3").allInnerTexts()
    ).slice(9, 18);
    expect(poems).toHaveLength(9);
    await expect.poll(shown).toEqual(poems.slice(0, 3));

    // One dot per poem; forward past the last poem to the first, one step at a time.
    const dots = carousel.locator(".dots button");
    await expect(dots).toHaveCount(9);
    const status = carousel.getByRole("status");
    await expect(status).toBeEmpty();
    await expect(dots.nth(1)).toHaveAttribute("aria-current", "true");
    for (let step = 2; step <= 11; step++) {
      await dots.nth(step % 9).click();
      await expect(dots.nth(step % 9)).toHaveAttribute("aria-current", "true");
      await expect(carousel.locator("[aria-current]")).toHaveCount(1);
      await expect
        .poll(shown)
        .toEqual([-1, 0, 1].map((offset) => poems[(step + offset) % 9]));
      // The dots of all cards in view are active, the middle one is the current one.
      expect(
        await dots.evaluateAll((all) =>
          all.flatMap((dot, index) =>
            dot.hasAttribute("data-shown") ? [index] : [],
          ),
        ),
      ).toEqual(
        [-1, 0, 1].map((offset) => (step + offset) % 9).sort((a, b) => a - b),
      );
      await expect(status).toHaveText(poems[step % 9]);
    }
    // The neighbours are buttons over the full height of the cards.
    const card = (await carousel.locator(".track > li").first().boundingBox())!;
    const next = carousel.locator(".next");
    expect((await next.boundingBox())!.height).toBeCloseTo(card.height, 0);
    // Pointing at a side strengthens the page colour under its centred icon; the row's own fade stays.
    const fade = () =>
      carousel
        .locator(".track")
        .evaluate((track) => getComputedStyle(track).maskImage);
    const still = await fade();
    expect(still).toContain("gradient");
    const strength = () =>
      next.evaluate((side) => getComputedStyle(side, "::before").opacity);
    expect(await strength()).toBe("0.4");
    await next.hover();
    await expect.poll(strength).toBe("0.9");
    const button = (await next.boundingBox())!;
    const icon = (await next.locator("svg").boundingBox())!;
    expect(icon.x + icon.width / 2).toBeCloseTo(button.x + button.width / 2, 0);
    expect(await fade()).toBe(still);
    await next.click({ position: { x: 8, y: 8 } });
    await expect.poll(shown).toEqual([poems[2], poems[3], poems[4]]);
    await carousel.locator(".previous").click();
    await expect.poll(shown).toEqual([poems[1], poems[2], poems[3]]);
    // Quick clicks add up, also the short way back past the first poem.
    for (const poem of [0, 8, 7, 6]) await dots.nth(poem).click();
    await expect.poll(shown).toEqual([poems[5], poems[6], poems[7]]);
    await expect(
      carousel.getByRole("button", { name: poems[6], exact: true }).last(),
    ).toHaveAttribute("aria-current", "true");

    // Keyboards and screen readers get the cards in view, then the buttons, then the dots.
    await expect(
      carousel.locator(".track > li:not([aria-hidden])"),
    ).toHaveCount(3);
    await carousel.locator("li:not([aria-hidden]) h3 a").first().focus();
    const order: string[] = [];
    while (!order.includes("dot") && order.length < 20) {
      order.push(
        await page.evaluate(() => {
          const element = document.activeElement!;
          return element.closest(".dots")
            ? "dot"
            : element.matches(".side")
              ? element.className.includes("next")
                ? "next"
                : "previous"
              : (
                  element.closest("li")?.querySelector("h3")?.textContent ?? ""
                ).trim();
        }),
      );
      await page.keyboard.press("Tab");
    }
    expect([...new Set(order)]).toEqual([
      ...poems.slice(5, 8),
      "previous",
      "next",
      "dot",
    ]);
    // Tabbing through the cards does not move the row.
    expect(await shown()).toEqual(poems.slice(5, 8));
    expect(
      await carousel
        .locator("li[aria-hidden] :is(a, button):not([tabindex='-1'])")
        .count(),
    ).toBe(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(0);
  });
}

for (const width of [320, 390, 768, 1280])
  test(`at ${width}px the carousel shows a piece of its neighbours on both sides`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/gedichte/elbe-februar");
    const boxes = await page
      .locator(".carousel .track > li")
      .evaluateAll((cards) =>
        cards.map((card) => card.firstElementChild!.getBoundingClientRect()),
      );
    const cut = (edge: number) =>
      boxes.find((box) => box.left < edge && box.right > edge)!;
    expect(cut(1).right).toBeGreaterThanOrEqual(32);
    expect(cut(width - 1).left).toBeLessThanOrEqual(width - 32);
  });

test("on a phone the carousel shows one poem at a time, with dots and swipes instead of side buttons", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 800 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto("/gedichte/elbe-februar");
  const poems = await page.locator(".carousel .dots button").count();
  // The middle of three equal sets.
  const all = page.locator(".carousel .track > li");
  const cards = { nth: (index: number) => all.nth(poems + index) };
  const center = async (index: number) => {
    const box = (await cards.nth(index).boundingBox())!;
    return box.x + box.width / 2;
  };
  expect(await center(0)).toBeCloseTo(195, 0);
  await expect(page.locator(".carousel .side:visible")).toHaveCount(0);
  await page.locator(".carousel .dots button").nth(1).click();
  await expect.poll(() => center(1)).toBeCloseTo(195, 0);

  const y = (await cards.nth(1).boundingBox())!.y + 60;
  const touch = await context.newCDPSession(page);
  const send = (type: "touchStart" | "touchMove" | "touchEnd", x?: number) =>
    touch.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: x === undefined ? [] : [{ x, y }],
    });
  await send("touchStart", 300);
  for (let x = 280; x >= 120; x -= 20) await send("touchMove", x);
  await send("touchEnd");
  await expect.poll(() => center(2)).toBeCloseTo(195, 0);
  await context.close();
});

test("a long poem title stays on one line and ends in an ellipsis", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/en/poems");
  const title = page.locator(".poem-card-title").first();
  const height = (await title.boundingBox())!.height;
  await title
    .getByRole("link")
    .evaluate((link) => (link.textContent = "A very long title ".repeat(8)));
  expect((await title.boundingBox())!.height).toBe(height);
  await expect(title).toHaveCSS("text-overflow", "ellipsis");
  // Pink titles reach WCAG AA only as large text.
  expect(
    await title.evaluate((node) => parseFloat(getComputedStyle(node).fontSize)),
  ).toBeGreaterThanOrEqual(24);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    ),
  ).toBe(0);
});

for (const width of [390, 768, 1280])
  test(`at ${width}px a poem card's facts share one line, each icon level with its text`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/gedichte");
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const facts = await page
      .locator(".poem-card-meta")
      .first()
      .locator("li")
      .evaluateAll((items) =>
        items.map((item) => {
          const [icon, text] = [...item.firstElementChild!.children].map(
            (child) => child.getBoundingClientRect(),
          );
          return {
            top: item.getBoundingClientRect().top,
            offset: (icon.top + icon.bottom - text.top - text.bottom) / 2,
          };
        }),
      );
    expect(facts.length).toBeGreaterThan(1);
    for (const { top, offset } of facts) {
      expect(top).toBeCloseTo(facts[0].top, 0);
      expect(Math.abs(offset)).toBeLessThanOrEqual(1);
    }
  });
