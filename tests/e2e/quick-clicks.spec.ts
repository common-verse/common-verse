import { expect, test } from "@playwright/test";

test("a click during a page transition is not lost", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  // Long enough to click into it for certain.
  await page.addInitScript(() =>
    addEventListener("pagereveal", (event) => {
      const running = (event as Event & { viewTransition?: unknown })
        .viewTransition;
      if (!running) return;
      const style = document.createElement("style");
      style.textContent =
        "::view-transition-group(*) { animation-duration: 5s !important; }";
      document.head.append(style);
      document.documentElement.dataset.transition = "";
    }),
  );
  await page.goto("/artikel");
  const link = async (name: string) => {
    const box = (await page
      .locator("header nav")
      .getByRole("link", { name })
      .boundingBox())!;
    return [box.x + box.width / 2, box.y + box.height / 2] as const;
  };
  const poems = await link("Gedichte");
  const authors = await link("Autor:innen");
  await page.mouse.click(...poems);
  await page.waitForURL("**/gedichte");
  await expect(page.locator("html[data-transition]")).toHaveCount(1);
  await page.mouse.click(...authors);
  await expect(page).toHaveURL(/\/autoren$/, { timeout: 3000 });
});
