import { expect, test } from "vitest";
import { avatarPath, avatarSvg, isAvatarLook } from "./avatar";

test("an author keeps one figure, neutral unless the CMS says otherwise", () => {
  expect(avatarPath({ id: 7 })).toBe("/api/avatars/neutral/7.svg");
  expect(avatarPath({ id: 7, avatar: "feminine" })).toBe(
    "/api/avatars/feminine/7.svg",
  );
  expect(avatarPath({ id: 7, avatar: "diverse", pseudonym: "Moth" })).toBe(
    "/api/avatars/diverse-masked/7.svg",
  );
  expect(avatarSvg("neutral", 7, true)).not.toBe(avatarSvg("neutral", 7));
  expect(avatarSvg("neutral", 7)).toBe(avatarSvg("neutral", 7));
  expect(avatarSvg("neutral", 7)).not.toBe(avatarSvg("neutral", 8));
  expect(avatarSvg("neutral", 7)).toMatch(/^<svg /);
  expect(isAvatarLook("toString")).toBe(false);
});
