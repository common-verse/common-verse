import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Payload } from "payload";
import { seedAccounts } from "./seed-accounts";

const payload = {
  count: vi.fn(),
  create: vi.fn(),
  logger: { info: vi.fn() },
};
const run = () => seedAccounts(payload as unknown as Payload);
const set = (values: Record<string, string>) => {
  for (const key of ["SEED_ADMIN", "SEED_EDITOR"])
    for (const field of ["EMAIL", "PASSWORD"])
      vi.stubEnv(`${key}_${field}`, values[`${key}_${field}`] ?? "");
};
const both = {
  SEED_ADMIN_EMAIL: "admin@example.org",
  SEED_ADMIN_PASSWORD: "one",
  SEED_EDITOR_EMAIL: "editor@example.org",
  SEED_EDITOR_PASSWORD: "two",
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

it("refuses an account without a password", async () => {
  set({ SEED_ADMIN_EMAIL: "admin@example.org" });
  await expect(run()).rejects.toThrow("SEED_ADMIN_PASSWORD");
});
