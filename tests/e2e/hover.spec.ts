import { expect, test } from "@playwright/test";

test("a linked title is underlined, and its box grows as a whole", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const path of [
    "/",
    "/veranstaltungen",
    "/artikel",
    "/gedichte",
    "/autoren",
    "/shop",
  ]) {
    await page.goto(path);
    const alone = await page
      .locator('main :is(h2, h3) a[data-variant="heading"]')
      .evaluateAll((links) =>
        links
          .filter(
            (link) =>
              !link.closest(".hover-grow") ||
              getComputedStyle(link).scale !== "none" ||
              getComputedStyle(link).textDecorationLine !== "underline" ||
              getComputedStyle(link).textDecorationSkipInk !== "none",
          )
          .map((link) => link.textContent),
      );
    expect(alone, path).toEqual([]);
    // Lines between rows stand still: a box that grows has a border all round or none.
    const lines = await page.locator(".hover-grow").evaluateAll(
      (boxes) =>
        boxes.filter((box) => {
          const style = getComputedStyle(box);
          return style.borderBlockStartWidth !== style.borderBlockEndWidth;
        }).length,
    );
    expect(lines, path).toBe(0);
    // Pointing at any corner of the box points at its link.
    const box = page
      .locator(".hover-grow:visible:not([aria-hidden] *)")
      .first();
    if (!(await box.count())) continue;
    await box.scrollIntoViewIfNeeded();
    const { width, height } = (await box.boundingBox())!;
    await box.hover({ position: { x: width - 12, y: height - 12 } });
    await expect(box).toHaveCSS("scale", "1.01");
    expect(
      await box.evaluate(
        (element, [x, y]) => {
          const rect = element.getBoundingClientRect();
          return !!document
            .elementFromPoint(rect.right - x, rect.bottom - y)
            ?.closest("a");
        },
        [12, 12],
      ),
      path,
    ).toBe(true);
  }
});

test("every page title has the brand pink, apart from the homepage", async ({
  page,
}) => {
  for (const path of [
    "/veranstaltungen",
    "/veranstaltungen/reading",
    "/artikel",
    "/artikel/project-news",
    "/gedichte",
    "/autoren",
    "/shop",
    "/shop/cart",
    "/kontakt",
    "/bestellstatus",
  ]) {
    expect((await page.goto(path))!.status(), path).toBe(200);
    await expect(page.locator("h1"), path).toHaveCSS(
      "color",
      "rgb(255, 61, 94)",
    );
  }
});

test("a line in the cart opens its book, its buttons do not", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/shop");
  await page.locator(".book-add button").first().click();
  await expect(page.locator(".cart-line")).not.toHaveCount(0);
  await page.goto("/shop/cart");
  const line = page.locator("main .cart-line").first();
  await line.hover({ position: { x: 20, y: 20 } });
  await expect(line).toHaveCSS("scale", "1.01");
  await line.locator(".stepper button").last().hover();
  await expect(line).toHaveCSS("scale", "none");
  await line.locator(".stepper button").last().click();
  await expect(line.locator("output")).toHaveText("2");
  await line.click({ position: { x: 20, y: 20 } });
  await expect(page).toHaveURL(/\/shop\/[^/]+$/);
  await expect(page).not.toHaveURL(/cart$/);
});
