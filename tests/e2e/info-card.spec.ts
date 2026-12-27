import { expect, test } from "@playwright/test";

test("the info card stays in view beside the text on every page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const path of [
    "/artikel/project-news",
    "/veranstaltungen/test",
    "/gedichte/test-poem",
    "/autoren/samira-taleb",
    "/en/shop/beside-me",
  ]) {
    await page.goto(path);
    const card = page.locator("aside.info-card, aside:has(> .info-card)");
    // The mock texts are short; a long one gives the card a way to stay behind.
    await card.evaluate((aside) => {
      aside.parentElement!.style.minBlockSize = "3000px";
    });
    await page.evaluate(() =>
      window.scrollTo({ top: 1200, behavior: "instant" }),
    );
    await expect
      .poll(async () => Math.round((await card.boundingBox())!.y), {
        message: path,
      })
      .toBe(128);
  }
});
