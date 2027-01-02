import { expect, it } from "vitest";
import { contentDirection, safeHref } from "./homepage";

it("gives editorial languages their direction", () => {
  expect(contentDirection("fa")).toBe("rtl");
  expect(contentDirection("ku")).toBe("ltr");
});
it("localises internal links and rejects executable or disguised URLs", () => {
  expect(safeHref("/events", "ar")).toBe("/ar/events");
  expect(safeHref("/ar/poems", "de")).toBe("/ar/poems");
  for (const value of [
    "javascript:alert(1)",
    "//evil.test",
    "/\\evil.test",
    "data:text/html,hello",
  ])
    expect(safeHref(value, "en")).toBeUndefined();
  expect(safeHref("mailto:hello@example.org", "en")).toBe(
    "mailto:hello@example.org",
  );
});
