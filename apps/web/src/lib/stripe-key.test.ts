import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { liveKeyRefused, stripePublishableKey } from "./stripe-key";

const env = vi.hoisted(() => ({
  APP_ENV: undefined as string | undefined,
  PUBLIC_STRIPE_PUBLISHABLE_KEY: undefined as string | undefined,
}));
vi.mock("astro:env/server", () => env);

beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => {}));
afterEach(() => void vi.restoreAllMocks());

test.each([
  ["prod", "pk_live_1", "pk_live_1"],
  ["prod", "pk_test_1", "pk_test_1"],
  [undefined, "pk_test_1", "pk_test_1"],
  [undefined, "pk_live_1", undefined],
  ["dev", "pk_live_1", undefined],
  ["production", "pk_live_1", undefined],
  [undefined, undefined, undefined],
])("APP_ENV %s with key %s gives %s", (appEnv, key, expected) => {
  env.APP_ENV = appEnv;
  env.PUBLIC_STRIPE_PUBLISHABLE_KEY = key;
  expect(stripePublishableKey()).toBe(expected);
  expect(liveKeyRefused()).toBe(Boolean(key) && !expected);
  // The log says what is wrong without repeating the key.
  for (const [text] of vi.mocked(console.error).mock.calls)
    expect(text).not.toContain("pk_live_1");
});
