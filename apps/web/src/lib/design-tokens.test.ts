import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";

const root = join(import.meta.dirname, "..");
const files = readdirSync(root, { recursive: true, encoding: "utf8" }).filter(
  (file) => /\.(css|astro|svelte)$/.test(file) && !file.endsWith("token.css"),
);

/** Sizes that follow the box they sit in, not the reading text. */
const exceptions = [
  "components/CodeInput.svelte",
  "components/OrderCode.svelte",
  "components/OrderLayout.astro",
  "components/CartDrawer.svelte",
  "lib/components/sections/AuthorCard.svelte",
];

const declarations = files.flatMap((file) =>
  [
    ...readFileSync(join(root, file), "utf8").matchAll(
      /(?<![\w-])(font-size|line-height|font-weight|border-radius|(?:margin|padding)(?:-[a-z]+)*|(?:row-|column-)?gap):\s*([^;{}]+);/g,
    ),
  ].map(([, property, value]) => ({ file, property, value: value.trim() })),
);

test("type uses the scale, three line heights and three weights", () => {
  const wrong = declarations.filter(
    ({ file, property, value }) =>
      !exceptions.includes(file) &&
      ((property === "font-size" && !value.includes("var(--font-size-")) ||
        (property === "line-height" && !value.startsWith("var(--leading-")) ||
        (property === "font-weight" &&
          !/^[456]00$/.test(value) &&
          // The binding order button is bold by law (§ 312j Abs. 3 BGB).
          !(file === "components/CheckoutForm.svelte" && value === "700"))) &&
      // The labels of the narrow bottom bar scale with their tab.
      !value.includes("cqi"),
  );
  expect(wrong).toEqual([]);
});

test("spacing and corners use tokens", () => {
  const wrong = declarations.filter(
    ({ file, property, value }) =>
      !exceptions.includes(file) &&
      /^(margin|padding|row-|column-|gap|border-radius)/.test(property) &&
      // Hairlines, safe areas and offsets for fixed bars are not layout spacing.
      !/env\(|^-?[12]px|^2px$|em$|72rem/.test(value) &&
      /\d(rem|px)\b/.test(value.replaceAll(/\b0px/g, "")),
  );
  expect(wrong).toEqual([]);
});

test("corners take a radius by the kind of box", () => {
  const wrong = declarations.filter(
    ({ file, property, value }) =>
      property === "border-radius" &&
      !/^(0|50%|inherit|(var\(--radius-(card|card-small|control)\)|0| )+)$/.test(
        value,
      ) &&
      // The ring around the theme button takes its corner from the button.
      !/^(calc\()?var\(--corner\)/.test(value) &&
      // The round grabber of the drawer.
      !(file === "components/CartDrawer.svelte" && value === "1rem"),
  );
  expect(wrong).toEqual([]);
});

// Only the outlines for forced colours are 2px.
test("every focus ring has the same width and distance", () => {
  const wrong = files.flatMap((file) =>
    [
      ...readFileSync(join(root, file), "utf8").matchAll(
        /focus-visible:outline-(?!current)\S*|(?<![\w-])outline(?:-offset)?:\s*([^;{}]+);/g,
      ),
    ]
      .filter(
        ([, value]) =>
          !value ||
          !/^(none|var\(--ring-|calc\(-1 \* var\(--ring-width\)\))|Highlight|CanvasText|^-?2px$/.test(
            value,
          ),
      )
      .map(([rule]) => ({ file, rule })),
  );
  expect(wrong).toEqual([]);
});

test("no border appears or changes on hover", () => {
  const wrong = files.flatMap((file) => {
    const source = readFileSync(join(root, file), "utf8");
    return [
      ...source.matchAll(/[^{};]*:hover[^{}]*\{[^{}]*\bborder[^{}]*\}/g),
      ...source.matchAll(/hover:border\S*/g),
    ].map(([rule]) => ({ file, rule: rule.trim() }));
  });
  expect(wrong).toEqual([]);
});

/** Not movement: how long something stays, waits or blinks, and scroll-driven timelines. */
const timers = [
  "animation: notice-life 6s both",
  "animation-duration: 6s !important",
  "animation: fresh-tint 1800ms var(--ease-fade) both",
  "transition: --turn 500ms linear",
  "transition: --turn 500ms linear !important",
  "animation: code-caret 1.1s steps(1) infinite",
  "animation: compact-header 1s linear both",
  "animation: compact-logo 1s linear both",
  "animation: card-slide auto linear both",
  "transition-duration: 0.01ms !important",
  "animation-duration: 0.01ms !important",
];

test("movement takes one of three durations and two curves", () => {
  const wrong = files.flatMap((file) => {
    const css = readFileSync(join(root, file), "utf8");
    const values = [
      ...css.matchAll(
        /(?<![\w-])(?:transition|animation)(?:-duration|-timing-function|-delay)?:\s*[^;{}]+/g,
      ),
      ...css.matchAll(/(?<![\w-])(?:duration|ease|delay)-[\w[(][^\s"'`]*/g),
    ].map(([value]) => value.replaceAll(/\s+/g, " ").trim());
    return values
      .filter(
        (value) =>
          !timers.includes(value) &&
          (/(?<![\w.-])[\d.]*[1-9][\d.]*m?s\b|cubic-bezier|steps\(|linear\b|(?<![\w-])ease\b(?!-)|(?<![\w-])ease-(?:in|out)|duration-\d/.test(
            value,
          ) ||
            // Colour, opacity and scale stay in their place; the rest moves.
            /(?:opacity|color|shadow|scale) var\(--motion-\w+\) var\(--ease-move\)/.test(
              value,
            ) ||
            /(?:translate|rotate|size) var\(--motion-\w+\) var\(--ease-fade\)/.test(
              value,
            )),
      )
      .map((value) => `${file}: ${value}`);
  });
  expect(wrong).toEqual([]);
  // Svelte's own transition cannot read the token.
  const medium = /--motion-medium: (\d+)ms/.exec(
    readFileSync(join(root, "styles/token.css"), "utf8"),
  )![1];
  expect(
    readFileSync(join(root, "components/PageNotification.svelte"), "utf8"),
  ).toContain(`duration: ${medium},`);
});

test("no transition computes colours, borders or shadows", () => {
  const wrong = files.flatMap((file) =>
    [
      ...readFileSync(join(root, file), "utf8").matchAll(
        /(?<![\w-])transition(?:-property)?:\s*[^;{}]+|(?<![\w-])transition(?:-(?:all|colors|shadow))?(?=[\s"'`])(?!:)/g,
      ),
    ]
      .map(([value]) => value.replaceAll(/\s+/g, " "))
      .filter((value) =>
        /-(?:all|colors|shadow)$|(?<![\w-])(?:all|color|background|fill|stroke|text-decoration(?:-\w+)*|box-shadow|border(?:-\w+)*|background-color|outline(?:-\w+)*|filter)(?![\w-])/.test(
          value,
        ),
      )
      .map((value) => `${file}: ${value}`),
  );
  expect(wrong).toEqual([]);
});

test("lines under links never change on hover", () => {
  const wrong = files.flatMap((file) =>
    [
      ...readFileSync(join(root, file), "utf8").matchAll(
        /:hover[^{}]*\{[^{}]*text-decoration|hover:(?:underline|decoration)|underline transparent/g,
      ),
    ].map(([value]) => `${file}: ${value}`),
  );
  expect(wrong).toEqual([]);
});

// Our white is faintly yellow. Mixed by hue, newer browsers turn the light pink into yellow.
test("colours are never mixed by hue", () => {
  const wrong = [...files, "styles/token.css"].flatMap((file) =>
    [
      ...readFileSync(join(root, file), "utf8").matchAll(
        /color-mix\(\s*in (?:oklch|lch|hsl|hwb)[^)]*/g,
      ),
    ].map(([value]) => `${file}: ${value}`),
  );
  expect(wrong).toEqual([]);
});
