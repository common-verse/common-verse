import { getSecret } from "astro:env/server";
import type { Locale } from "@poetry/i18n";
import type { OverviewRoute } from "@poetry/types";
import { getOverviewPage } from "./cms";

/** The editors' texts of an overview; `null` when its preview link is not valid. */
export async function loadOverview<Route extends OverviewRoute>(
  route: Route,
  locale: Locale,
  url: URL,
) {
  const supplied = url.searchParams.get("previewSecret") || undefined;
  if (supplied && supplied !== getSecret("PREVIEW_SECRET")) return null;
  const page = await getOverviewPage(route, locale, supplied);
  return {
    page,
    preview: Boolean(supplied),
    heading: page?.heading?.trim() || undefined,
    introduction: page?.introduction?.trim() || undefined,
  };
}
