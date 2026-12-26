/**
 * The secret key, or "" when the shop cannot take payments. Outside production
 * (`APP_ENV=prod`) a live key counts as missing, so no real money moves.
 */
export function stripeSecretKey(
  environment: Record<string, string | undefined> = process.env,
): string {
  const key = environment.STRIPE_SECRET_KEY ?? "";
  if (!key || environment.APP_ENV === "prod" || /^(sk|rk)_test_/.test(key))
    return key;
  console.error(
    "STRIPE_SECRET_KEY is not a test key and APP_ENV is not prod: payments stay off.",
  );
  return "";
}
