import { expect, it, vi } from "vitest";
import { previewSecret } from "./preview";

const env = vi.hoisted(() => ({ secret: "right" as string | undefined }));
vi.mock("astro:env/server", () => ({ getSecret: () => env.secret }));

const read = (query: string) =>
  previewSecret(new URL(`https://poetry.example/en/poems/a${query}`));

it("opens drafts only with the right secret", () => {
  env.secret = "right";
  expect(read("?previewSecret=right")).toBe("right");
  expect(read("?previewSecret=wrong")).toBeNull();
  expect(read("")).toBeUndefined();
  expect(read("?previewSecret=")).toBeNull();
});

it("refuses every link while no secret is set", () => {
  env.secret = undefined;
  expect(read("?previewSecret=undefined")).toBeNull();
  env.secret = "";
  expect(read("?previewSecret=")).toBeNull();
});
