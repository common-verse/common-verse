import { APP_ENV, PUBLIC_STRIPE_PUBLISHABLE_KEY } from "astro:env/server";

/** Outside production (`APP_ENV=production`) only test keys work, so no purchase there is ever real. */
export const liveKeyRefused = (): boolean =>
  Boolean(PUBLIC_STRIPE_PUBLISHABLE_KEY) &&
  APP_ENV !== "production" &&
  !PUBLIC_STRIPE_PUBLISHABLE_KEY?.startsWith("pk_test_");

/** The publishable key, or undefined when the shop cannot take payments. */
export function stripePublishableKey(): string | undefined {
  if (!liveKeyRefused()) return PUBLIC_STRIPE_PUBLISHABLE_KEY;
  console.error(
    "The publishable key is not a test key and APP_ENV is not production: payments stay off.",
  );
  return undefined;
}
