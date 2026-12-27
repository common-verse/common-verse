import type { Locale } from "@poetry/i18n";

export type Texts = Record<Locale, string>;

/** One text in all six languages, in the order of the website's language menu. */
export const text = (
  de: string,
  en: string,
  ar: string,
  fa: string,
  uk: string,
  ku: string,
): Texts => ({ de, en, ar, fa, uk, ku });
