import {
  getLocaleMetadata,
  isLocale,
  localizedPath,
  type Locale,
} from "@poetry/i18n";
import type { MediaReference } from "@poetry/types";

export function contentDirection(language: string) {
  return isLocale(language) ? getLocaleMetadata(language).direction : "auto";
}

export function safeHref(
  value?: string | null,
  locale?: Locale,
): string | undefined {
  if (!value) return undefined;
  if (/^\/(?!\/)/.test(value) && !/[\\\s]/.test(value)) {
    const explicitLocale = value.split("/")[1];
    if (isLocale(explicitLocale))
      return localizedPath(explicitLocale, value.split("/").slice(2).join("/"));
    if (!locale) return value;
    return localizedPath(locale, value);
  }
  try {
    const url = new URL(value);
    if (["https:", "http:", "mailto:"].includes(url.protocol)) return url.href;
  } catch {
    /* Do not render unsafe editorial URLs. */
  }
  return undefined;
}

export function mediaObject(
  value: MediaReference | number | string | null | undefined,
) {
  return value && typeof value === "object" && value.url && value.alt
    ? value
    : null;
}
