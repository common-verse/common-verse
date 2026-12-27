import paraglideConfig from "./paraglide.config.mjs";
import node from "@astrojs/node";
import svelte from "@astrojs/svelte";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, envField } from "astro/config";

// Behind a reverse proxy that sets X-Forwarded-For, TRUST_PROXY=true at build time lets Astro
// read the buyer's IP from it (for rate limits) on requests for the site's own host.
// Without it every request counts as the proxy's address; never set it without such a proxy.
const trustedHost =
  process.env.TRUST_PROXY === "true" && process.env.PUBLIC_SITE_URL
    ? new URL(process.env.PUBLIC_SITE_URL).hostname
    : null;

export default defineConfig({
  output: "server",
  security: trustedHost
    ? { allowedDomains: [{ hostname: trustedHost }] }
    : undefined,
  adapter: node({ mode: "standalone" }),
  integrations: [
    svelte(),
    {
      name: "vite-per-command",
      hooks: {
        "astro:config:setup": ({ command, updateConfig }) => {
          updateConfig({
            vite: {
              cacheDir: `node_modules/.vite-${command}`,
              // Bundle all packages into dist so the server image needs no node_modules.
              // Only when building: the dev server cannot run CommonJS packages inlined.
              ssr: command === "build" ? { noExternal: true } : {},
            },
          });
        },
      },
    },
  ],
  server: { port: 4321 },
  env: {
    schema: {
      // Not secret, but "public" would inline it at build time; each server sets its own.
      PUBLIC_STRIPE_PUBLISHABLE_KEY: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
      // Only "prod" accepts live Stripe keys. NODE_ENV cannot tell: test servers run production builds too.
      APP_ENV: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
      PLACE_SEARCH_URL: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
      ORDER_LOOKUP_SECRET: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
      // Browser tests point it at the mock CMS, so they never call Stripe.
      STRIPE_API_URL: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
    },
  },
  vite: {
    envDir: "../../",
    plugins: [tailwindcss(), paraglideVitePlugin(paraglideConfig)],
  },
});
