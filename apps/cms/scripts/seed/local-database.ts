/** For seeds that delete or overwrite: only ever the local development database. */
export function assertLocalDatabase() {
  if (process.env.NODE_ENV === "production")
    throw new Error("This seed is disabled in production.");
  const url = new URL(process.env.DATABASE_URL ?? "");
  if (
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
    url.searchParams.has("host") ||
    url.pathname !== "/poetry"
  )
    throw new Error("This seed requires the local poetry database.");
}
