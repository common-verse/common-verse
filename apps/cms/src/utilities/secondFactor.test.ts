import { expect, it } from "vitest";
import { latinDigits, safeBackPath } from "./secondFactor";

it.each(["123456", "123 456", "١٢٣٤٥٦", "۱۲۳۴۵۶"])(
  "reads the code %s",
  (code) => {
    expect(latinDigits(code)).toBe("123456");
  },
);

it.each([
  ["/admin/collections/poems?page=2", "/admin/collections/poems?page=2"],
  ["", "/admin"],
  ["/administrator", "/admin"],
  ["//example.com/admin", "/admin"],
  ["https://example.com/admin", "/admin"],
  ["javascript:alert(1)//admin", "/admin"],
  ["/admin/../api/users", "/admin"],
])("returns from %s to %s", (back, expected) => {
  expect(safeBackPath(back, "/admin", "https://cms.example")).toBe(expected);
});
