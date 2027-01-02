import type { Locale } from "@poetry/i18n";
import type { OverviewRoute } from "@poetry/types";
import { getOverviewPage } from "./cms";
import { previewSecret } from "./preview";

/**
 * The editors' texts of an overview; `null` when its preview link is not valid. When they cannot
 * load, visitors still get the list. Previews fail, and so does the events page, because its
 * featured events come from here.
 */
export async function loadOverview<Route extends OverviewRoute>(
  route: Route,
  locale: Locale,
  url: URL,
) {
  const secret = previewSecret(url);
  if (secret === null) return null;
  const page = await getOverviewPage(route, locale, secret).catch((error) => {
    if (secret || route === "events") throw error;
    console.error(error);
    return null;
  });
  return {
    page,
    preview: secret !== undefined,
    heading: page?.heading?.trim() || undefined,
    introduction: page?.introduction?.trim() || undefined,
  };
}
