import { afterEach, expect, it, vi } from "vitest";
import { assertLocalDatabase } from "./local-database";

afterEach(() => vi.unstubAllEnvs());

it("accepts only the local poetry database outside production", () => {
  const check = (url: string, environment = "development") => {
    vi.stubEnv("DATABASE_URL", url);
    vi.stubEnv("NODE_ENV", environment);
    return assertLocalDatabase;
  };
  const local = "postgresql://poetry:poetry@localhost:5432/poetry";
  expect(check(local)).not.toThrow();
  expect(check(local, "production")).toThrow("production");
  expect(check("postgresql://poetry@db.example.org/poetry")).toThrow("local");
  expect(check("postgresql://poetry@localhost/other")).toThrow("local");
  // The database driver prefers this parameter over the host.
  expect(check(`${local}?host=db.example.org`)).toThrow("local");
});
