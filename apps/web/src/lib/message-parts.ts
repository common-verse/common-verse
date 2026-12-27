import type { Locale } from "@poetry/i18n";

/** Stands in a message for what the page puts there itself, such as links. */
export const slot = "\uFFFC";

/** The items with the words between them, such as "A, B and C" in the page language. */
export const listParts = <T>(items: T[], locale: Locale): (T | string)[] => {
  let index = 0;
  return new Intl.ListFormat(locale)
    .formatToParts(items.map(() => slot))
    .map(({ type, value }) => (type === "element" ? items[index++]! : value));
};

/** A message with its `slot` replaced by the given parts. */
export const messageParts = <T>(
  text: string,
  parts: (T | string)[],
): (T | string)[] => {
  const [before = "", after = ""] = text.split(slot);
  return [before, ...parts, after].filter((part) => part !== "");
};
