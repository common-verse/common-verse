import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { stripeSecretKey } from "./stripeKey";

beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => {}));
afterEach(() => void vi.restoreAllMocks());

test.each([
  ["prod", "sk_live_1", "sk_live_1"],
  ["prod", "sk_test_1", "sk_test_1"],
  [undefined, "sk_test_1", "sk_test_1"],
  [undefined, "rk_test_1", "rk_test_1"],
  [undefined, "sk_live_1", ""],
  [undefined, "rk_live_1", ""],
  ["dev", "sk_live_1", ""],
  ["production", "sk_live_1", ""],
  [undefined, undefined, ""],
])("APP_ENV %s with key %s gives %s", (appEnv, key, expected) => {
  expect(stripeSecretKey({ APP_ENV: appEnv, STRIPE_SECRET_KEY: key })).toBe(
    expected,
  );
  // The log says what is wrong without repeating the key.
  for (const [text] of vi.mocked(console.error).mock.calls)
    expect(text).not.toContain("_live_1");
});
