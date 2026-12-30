import { afterEach, expect, it, vi } from "vitest";
import { loadOverview } from "./overview";

vi.mock("astro:env/server", () => ({ getSecret: () => "right" }));
afterEach(() => vi.unstubAllGlobals());

const load = (route: "poems" | "events", query = "") =>
  loadOverview(route, "en", new URL(`https://poetry.example/en/${query}`));

it("keeps a list online when only its introduction cannot load", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(null, { status: 503 })),
  );
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  expect(await load("poems")).toMatchObject({ page: null, preview: false });
  expect(log).toHaveBeenCalledOnce();
  await expect(load("poems", "?previewSecret=right")).rejects.toThrow("503");
  await expect(load("events")).rejects.toThrow("503");
});
