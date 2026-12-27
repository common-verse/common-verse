import { expect, test } from "@playwright/test";

const paths = [
  "/en",
  "/gedichte",
  "/gedichte/test-poem",
  "/autoren",
  "/autoren/nour-haddad",
  "/artikel",
  "/veranstaltungen",
  "/veranstaltungen/test",
  "/shop",
  "/shop/beside-me",
  "/bestellstatus",
];

/** The same card looks the same in every list, however short or long its text is. */
const kinds = {
  small: ".book-line",
  large: ".poem-card, .article-card, .participation-grid > li",
};

for (const width of [390, 1280]) {
  test(`corners follow the shorter side of the box at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of paths) {
      await page.goto(path);
      const { count, wrong } = await page.evaluate((kinds) => {
        const radius = (token: string) => {
          const probe = document.createElement("i");
          probe.style.borderRadius = `var(${token})`;
          document.body.append(probe);
          const value = getComputedStyle(probe).borderTopLeftRadius;
          probe.remove();
          return value;
        };
        const card = radius("--radius-card");
        const small = radius("--radius-card-small");
        const control = radius("--radius-control");
        const boxes = [
          ...document.querySelectorAll<HTMLElement>("body *"),
        ].flatMap((element) => {
          const { width, height } = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          const side = Math.min(width, height);
          if (!side || !parseFloat(style.borderTopLeftRadius)) return [];
          // Circles have no corners; the ring around the theme button follows the button.
          if (style.borderTopLeftRadius === "50%" || element.matches(".hold"))
            return [];
          const expected = element.matches(kinds.small)
            ? small
            : element.matches(kinds.large)
              ? card
              : side <= 72
                ? control
                : side <= 148
                  ? small
                  : card;
          return [
            {
              box: `${element.tagName}.${element.className}`,
              side,
              radius: style.borderTopLeftRadius,
              expected,
            },
          ];
        });
        return {
          count: boxes.length,
          wrong: boxes.filter((box) => box.radius !== box.expected),
        };
      }, kinds);
      expect.soft(wrong, path).toEqual([]);
      expect(count, path).toBeGreaterThan(0);
    }
  });
}
