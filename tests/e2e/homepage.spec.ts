import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("automatic authors show the newest profiles with published poems", async ({
  page,
}) => {
  await page.goto("/uk");
  await expect(
    page.locator("#home-authors-1 .author-card").getByRole("heading"),
  ).toHaveText(["Nour Haddad", "Samira Taleb"]);
});

test("embedded draft preview refreshes on a trusted CMS document event", async ({
  page,
  baseURL,
}) => {
  const cmsURL = `http://127.0.0.1:${process.env.PLAYWRIGHT_CMS_PORT ?? "3001"}`;
  const preview = new URL("/en?previewSecret=test-preview", baseURL);
  // Use one loopback hostname, as the real local CMS and web configuration does.
  // Chromium blocks an iframe that crosses from 127.0.0.1 to localhost.
  preview.hostname = "127.0.0.1";
  const previewURL = preview.href;
  await page.goto(`${cmsURL}/preview-host`);
  await expect(
    page.frameLocator("iframe").getByRole("heading", { level: 1 }),
  ).toHaveText("Draft homepage");
  const frame = page.frames().find((entry) => entry.url() === previewURL)!;
  await expect(frame.getByRole("heading", { level: 1 })).toHaveText(
    "Draft homepage",
  );
  await expect(page.locator("body")).toHaveAttribute("data-ready", "true");
  const refreshed = frame.waitForNavigation();
  await page
    .locator("iframe")
    .evaluate((iframe: HTMLIFrameElement) =>
      iframe.contentWindow?.postMessage(
        { type: "payload-document-event" },
        "*",
      ),
    );
  await refreshed;
  await expect(frame.getByRole("heading", { level: 1 })).toHaveText(
    "Draft homepage",
  );
});

for (const locale of ["en", "ar"]) {
  test(`${locale} homepage works at 320px and keeps the original language`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 780 });
    await page.goto(`/${locale}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // English has a translation; Arabic shows the Persian original.
    await expect(
      page.locator(
        locale === "en"
          ? '.featured-poem [lang="en"][dir="ltr"]'
          : '.featured-poem [lang="fa"][dir="rtl"]',
      ),
    ).toContainText(locale === "en" ? "A Shared Morning" : "صبح");
    await expect(page.locator("#home-events-3 time").first()).toBeVisible();
    await expect(
      page.locator("#home-events-3 .section-intro img"),
    ).toBeVisible();
    const accessibility = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(accessibility.violations).toEqual([]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page.keyboard.press("Tab");
    await expect(page.locator(".skip-link")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
    const author = page.waitForResponse((response) =>
      response.url().endsWith(`/${locale}/authors/samira-taleb`),
    );
    await page
      .locator("#home-authors-1")
      .getByRole("link", {
        name: locale === "en" ? "Samira Taleb" : "سميرة طالب",
      })
      .click();
    expect((await author).status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
}

test("all hero types render their correct content and destination", async ({
  page,
}) => {
  await page.goto("/en");
  await expect(page.locator(".featured-poem")).toContainText(
    "A Shared Morning",
  );
  await page.goto("/");
  await expect(page.locator(".featured-card")).toContainText(
    "Poesie über Grenzen",
  );
  await page.goto("/fa");
  await expect(page.locator(".featured-card")).toContainText("خبر تازه");
  await expect(
    page.locator('.featured-card a[href="/fa/events"]'),
  ).toBeVisible();
});

test("homepage preview requires runtime authorization, respects order and stays private", async ({
  page,
}) => {
  for (const secret of ["wrong", "build-preview", ""]) {
    const response = await page.request.get(`/en?previewSecret=${secret}`);
    expect(response.status()).toBe(401);
  }
  const response = await page.goto("/en?previewSecret=test-preview");
  expect(response?.headers()["cache-control"]).toBe("no-store");
  expect(response?.headers()["referrer-policy"]).toBe("no-referrer");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Draft homepage",
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex,nofollow",
  );
  expect(
    await page
      .locator(".home-section")
      .evaluateAll((sections) => sections.map((section) => section.id)),
  ).toEqual([
    "home-authors-0",
    "home-introduction-1",
    "home-poems-2",
    "home-events-3",
    "home-participation-4",
    "home-newsletter-5",
    "home-highlight-6",
    "home-highlight-7",
    "home-highlight-8",
    "home-highlight-9",
    "home-articles-10",
  ]);
  // The preview leaves out an unpublished entry, as the public page does.
  await page.goto("/uk?previewSecret=test-preview");
  await expect(
    page.locator("#home-poems-2 .poem-card").getByRole("heading"),
  ).toHaveText(["قواعد الوصول", "Elbe, Februar", "صبح مشترک"]);
  await page.goto("/en");
  await expect(page.getByText("Draft homepage")).toHaveCount(0);
});

test("public homepage ignores arbitrary postMessage events", async ({
  page,
}) => {
  await page.goto("/en");
  const navigations: string[] = [];
  page.on("framenavigated", (frame) => {
    if (frame === page.mainFrame()) navigations.push(frame.url());
  });
  await page.evaluate(() =>
    window.postMessage({ type: "payload-document-event" }, "*"),
  );
  await page.waitForTimeout(100);
  expect(navigations).toEqual([]);
});

test("homepage remains useful without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/en");
  await expect(page.locator(".featured-poem")).toBeVisible();
  await expect(page.locator("#home-events-3 time").first()).toBeVisible();
  await page.locator(".featured-poem h2 a").click();
  await expect(page).toHaveURL(/\/en\/poems\/test-poem$/);
  await context.close();
});

for (const locale of ["ar", "ku"]) {
  test(`${locale} missing homepage translations do not invent editorial copy`, async ({
    page,
  }) => {
    await page.goto(`/${locale}`);
    await expect(page.locator("main h1")).toHaveText(
      locale === "ar" ? "مشروع الشعر" : "Projeya Helbestê",
    );
    await expect(page.locator(".home-feature .lede")).toHaveCount(0);
    await expect(page.locator(".home-feature [role=status]")).toBeVisible();
    await expect(
      page.locator(".section-introduction .section-prose"),
    ).toHaveCount(0);
    await expect(page.locator(".participation-grid > li")).toHaveCount(0);
    const newsletter = page.locator(".section-newsletter");
    await expect(newsletter.locator("[role=status]")).toBeVisible();
    await expect(newsletter.getByRole("heading")).toHaveCount(0);
    await expect(newsletter.getByRole("link")).toHaveCount(0);
    await expect(newsletter).not.toHaveAttribute("aria-labelledby");
  });
}

for (const locale of ["en", "ar"]) {
  test(`${locale} composed sections inherit item content and leave out what is over`, async ({
    page,
  }) => {
    await page.goto(`/${locale}`);
    // The four cards themselves, between their copies.
    const automatic = page.locator(
      "#home-poems-2 .track > li:nth-child(n + 5):nth-child(-n + 8) .poem-card",
    );
    await expect(automatic).toHaveCount(4);
    // Four cards make a row without an end, here and with the authors.
    await expect(page.locator("#home-poems-2 .dots button")).toHaveCount(4);
    // The page language where it exists, else the original with a note.
    await expect(automatic.first()).toHaveAttribute(
      "lang",
      locale === "en" ? "en" : "fa",
    );
    await expect(automatic.nth(1)).toHaveAttribute("lang", "ar");
    await expect(page.locator("#home-highlight-6")).toContainText(
      "The biography comes from the poet profile.",
    );
    await expect(
      page.locator(
        `#home-highlight-6 a[href="/${locale}/authors/nour-haddad"]`,
      ),
    ).toBeVisible();
    await expect(
      page.locator(`#home-highlight-7 a[href="/${locale}/events/test"]`),
    ).toBeVisible();
    await expect(
      page.locator(
        `#home-highlight-9 a[href="/${locale}/articles/project-news"]`,
      ),
    ).toBeVisible();
    await expect(page.locator("#home-articles-10 .article-card")).toHaveCount(
      1,
    );
    // A highlight of an event that is over leaves no empty section behind.
    await expect(page.getByText("Featured past event")).toHaveCount(0);
    const poem = page.locator(
      `#home-highlight-8 a[href="/${locale}/poems/test-poem"]`,
    );
    await expect(poem).toBeVisible();
    await expect(
      page.locator(".section-authors .heading-action").first(),
    ).toHaveText(locale === "en" ? "All authors" : "كل الكتّاب");
    const response = page.waitForResponse((entry) =>
      entry.url().endsWith(`/${locale}/poems/test-poem`),
    );
    await poem.click();
    expect((await response).status()).toBe(200);
  });
}

test("chosen entries come first, without drafts, and the newest fill the list", async ({
  page,
}) => {
  await page.goto("/uk");
  const section = page.locator("#home-poems-2 .poem-card");
  // Three of the four cards are in view.
  await expect(section.getByRole("heading")).toHaveText([
    "قواعد الوصول",
    "Elbe, Februar",
    "صبح مشترک",
  ]);
  await expect(section.last().locator(".poem-card-meta li").last()).toHaveText(
    /Немає українською$/,
  );
  // The hero shows the same list, one entry at a time.
  const hero = page.locator(".home-feature");
  await expect(hero.locator(".dots button")).toHaveCount(4);
  await expect(hero.getByRole("group")).toHaveAccessibleName(
    await hero.getByRole("heading", { level: 1 }).innerText(),
  );
  const inView = hero.locator(".track > li:not([aria-hidden]) h2");
  await expect(inView).toHaveText("قواعد الوصول");
  await hero.locator(".dots button").nth(1).focus();
  await page.keyboard.press("Enter");
  await expect(inView).toHaveText("Elbe, Februar");
});

test("authors without an uploaded portrait show a drawn figure", async ({
  page,
}) => {
  await page.goto("/en");
  const cards = page.locator("#home-authors-1 .author-card");
  await expect(cards.first().locator("img")).toHaveAttribute("alt", "");
  await expect(cards.nth(1).locator("img")).toHaveAttribute(
    "src",
    "/api/avatars/neutral-masked/13.svg",
  );
});

test("the introduction and the featured poem share one rhythm", async ({
  page,
}) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/en");
    const { gaps, lines } = await page.evaluate(() => {
      const box = (selector: string) =>
        document.querySelector(selector)!.getBoundingClientRect();
      const card = box(".featured-poem");
      const title = box(".featured-poem h2");
      const poem = box(".featured-poem blockquote");
      const tags = box(".featured-poem .facts");
      return {
        gaps: [
          box(".home-feature-intro > a").top -
            box(".home-feature .lede").bottom,
          title.top - card.top,
          poem.top - title.bottom,
          tags.top - poem.bottom,
          card.bottom - tags.bottom,
        ],
        lines: [".home-feature .lede", ".featured-poem blockquote"].map(
          (selector) =>
            getComputedStyle(document.querySelector(selector)!).lineHeight,
        ),
      };
    });
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(1);
    expect(lines[0]).toBe(lines[1]);
  }
});

test("on phones the text of a tinted box is as wide as the text around it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  const edges = (selector: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((element) => {
        const { left, right } = element.getBoundingClientRect();
        return [Math.round(left), Math.round(right)];
      });
  for (const [path, texts] of [
    ["/en", [".featured-poem blockquote", ".section-newsletter p"]],
    ["/gedichte/test-poem", [".poem-author .author-bio"]],
  ] as const) {
    await page.goto(path);
    const heading = await edges("main h1");
    for (const text of texts) expect(await edges(text)).toEqual(heading);
  }
});

test("everything clickable grows as a whole on hover, the inner button without its card", async ({
  page,
}) => {
  const scale = (selector: string) =>
    expect(page.locator(selector).first(), selector);
  await page.goto("/veranstaltungen");
  for (const [selector, grown] of [
    [".site-header nav a:not([aria-current])", "1.03"],
    [".theme-button", "1.1"],
    [".event-row", "1.01"],
  ] as const) {
    await scale(selector).toHaveCSS("scale", "none");
    await page.locator(selector).first().hover();
    await scale(selector).toHaveCSS("scale", grown);
    await scale(selector).toHaveCSS("text-decoration-line", "none");
  }
  await page.goto("/shop");
  await page.locator(".book-card .book-title a").first().hover();
  await scale(".book-card").toHaveCSS("scale", "1.01");
  const add = '.book-card .book-add [data-slot="button"]';
  await page.locator(add).first().hover();
  await scale(add).toHaveCSS("scale", "1.1");
  await expect(
    page.locator(".book-card", { has: page.locator(".book-add") }).first(),
  ).toHaveCSS("scale", "none");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
