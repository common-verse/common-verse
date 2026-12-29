import { getSecret } from "astro:env/server";

/**
 * The secret of a valid draft preview link, undefined on public pages, and null for a wrong or
 * empty secret, which the page answers with `invalidPreview()`.
 */
export function previewSecret(url: URL): string | null | undefined {
  const supplied = url.searchParams.get("previewSecret");
  if (supplied === null) return undefined;
  return supplied && supplied === getSecret("PREVIEW_SECRET") ? supplied : null;
}

export const invalidPreview = () =>
  new Response("Invalid preview link", { status: 401 });
