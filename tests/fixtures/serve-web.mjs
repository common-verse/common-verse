// Production SSR must use the runtime secret, not the build-time value.
process.env.PREVIEW_SECRET =
  process.env.PLAYWRIGHT_PREVIEW_SECRET ?? "test-preview";
// Set only at runtime, as on the server, so a key inlined by the build fails the checkout tests.
process.env.PUBLIC_STRIPE_PUBLISHABLE_KEY ??= "pk_test_playwright";
process.env.ASTRO_NODE_AUTOSTART = "disabled";

const { startServer } = await import("../../apps/web/dist/server/entry.mjs");
const running = startServer();
await running.done;
