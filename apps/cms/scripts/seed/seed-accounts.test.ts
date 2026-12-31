import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Payload } from "payload";
import { seedAccounts } from "./seed-accounts";

const payload = {
  count: vi.fn(),
  create: vi.fn(),
  logger: { info: vi.fn() },
};
const run = () => seedAccounts(payload as unknown as Payload);
const both = {
  SEED_ADMIN_EMAIL: "admin@example.org",
  SEED_ADMIN_PASSWORD: "one",
  SEED_EDITOR_EMAIL: "editor@example.org",
  SEED_EDITOR_PASSWORD: "two",
};
const set = (values: Partial<typeof both>) => {
  for (const key of Object.keys(both) as (keyof typeof both)[])
    vi.stubEnv(key, values[key] ?? "");
};

beforeEach(() => {
  vi.clearAllMocks();
  payload.count.mockResolvedValue({ totalDocs: 0 });
});
afterEach(() => vi.unstubAllEnvs());

it("creates one administrator and one editor", async () => {
  set(both);
  await run();
  expect(payload.create.mock.calls.map(([args]) => args.data)).toEqual([
    {
      email: "admin@example.org",
      password: "one",
      name: "Admin",
      role: "admin",
    },
    {
      email: "editor@example.org",
      password: "two",
      name: "Editor",
      role: "editor",
    },
  ]);
});

it("leaves existing accounts alone", async () => {
  set(both);
  payload.count.mockResolvedValue({ totalDocs: 1 });
  await run();
  expect(payload.create).not.toHaveBeenCalled();
});

it("creates nothing without the variables", async () => {
  set({});
  await run();
  expect(payload.create).not.toHaveBeenCalled();
});

it("refuses a part of the variables", async () => {
  // An editor alone would become the first account and so an administrator.
  const { SEED_EDITOR_EMAIL, SEED_EDITOR_PASSWORD } = both;
  for (const part of [
    { SEED_ADMIN_EMAIL: "admin@example.org" },
    { SEED_EDITOR_EMAIL, SEED_EDITOR_PASSWORD },
  ]) {
    set(part);
    await expect(run()).rejects.toThrow("or none");
  }
  expect(payload.create).not.toHaveBeenCalled();
});

it("finds an account whose email is written in capitals", async () => {
  set({ ...both, SEED_ADMIN_EMAIL: " Admin@Example.org" });
  await run();
  expect(payload.count.mock.calls[0][0].where).toEqual({
    email: { equals: "admin@example.org" },
  });
});
