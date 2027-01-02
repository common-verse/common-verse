import { Avatar, Style } from "@dicebear/core";
import notionists from "@dicebear/styles/notionists.json" with { type: "json" };
import type { Author } from "@poetry/types";

// Drawn figures for authors without a portrait: Notionists by Zoish, CC0 1.0.
// Generated here, so no author's name or slug goes to another service.
// Around the eyes, which show through it; drawn for the place of the glasses.
const mask = {
  elements: [
    {
      name: "path",
      type: "element",
      attributes: {
        d: "M0 14C60 34 110 42 150 34C200 2 290 -4 340 30C380 2 450 -2 505 24C516 70 512 128 470 146C420 164 372 142 344 104C318 146 262 172 206 156C166 144 148 108 140 74C96 72 44 58 0 40ZM176 82C188 118 268 122 288 86C268 48 196 48 176 82ZM392 84C404 118 468 118 484 84C466 50 408 50 392 84Z",
        fill: { type: "color", name: "ink" },
        "fill-rule": "evenodd",
      },
    },
  ],
};
const { glasses } = notionists.components;
const style = new Style({
  ...notionists,
  components: {
    ...notionists.components,
    glasses: { ...glasses, variants: { ...glasses.variants, mask } },
  },
});

type Components = typeof notionists.components;
const variants = <Name extends keyof Components = "hair">(numbers: string) =>
  numbers
    .split(" ")
    .map((number) => `variant${number}` as keyof Components[Name]["variants"]);
// Head coverings are never given by chance, and beards only to diverse figures. Neighbours in a list look
// clearly different, because the id walks through it.
const hair = {
  neutral: variants("20 24 04 40 29 43 17 31 11 30"),
  feminine: variants("41 59 36 47 10 57 28 08 58 48 02 45 37"),
  masculine: variants("33 44 09 42 53 07 01 56 60 38 26 22 34"),
  // Long or pinned-up hair in turn with an undercut, spikes and curls.
  diverse: variants("26 58 51 57 20 28 52 59 40 36"),
};
// Every other diverse figure, the ones with long hair, has a small beard.
const beard = variants<"beard">("12 05 09");
// Dark, patterned and light by turns.
const clothes = variants<"clothes">(
  "06 22 20 13 08 24 05 17 15 25 04 09 12 10",
);
// Calm, friendly faces: no grimaces, frowns, tired eyes or sunglasses.
const face = {
  mouthVariant: variants<"mouth">("03 08 14 17 22 23 25 30"),
  eyebrowsVariant: variants<"eyebrows">("01 04 05 07 09 12"),
  eyesVariant: variants<"eyes">("04 05"),
  glassesVariant: variants<"glasses">("03 08 11"),
};
export type AvatarLook = keyof typeof hair;
export const isAvatarLook = (value?: string): value is AvatarLook =>
  value !== undefined && Object.hasOwn(hair, value);

/** Never guessed from the name: neutral unless the CMS says otherwise. A pseudonym brings a mask. */
export const avatarPath = ({
  id,
  avatar,
  pseudonym,
}: Pick<Author, "id" | "avatar" | "pseudonym">) =>
  `/api/avatars/${avatar ?? "neutral"}${pseudonym?.trim() ? "-masked" : ""}/${id}.svg`;

const pick = <Item>(items: Item[], index: number) =>
  items[index % items.length];

/** The same author always gets the same figure. */
export const avatarSvg = (look: AvatarLook, id: number, masked = false) =>
  new Avatar(style, {
    ...face,
    seed: String(id),
    hairVariant: pick(hair[look], id),
    clothesVariant: pick(clothes, id),
    flip: id % 2 ? "horizontal" : "none",
    beardVariant: pick(beard, id),
    beardProbability: look === "diverse" && id % 2 ? 100 : 0,
    gestureProbability: 0,
    clothesGraphicProbability: 0,
    glassesProbability: masked || id % 4 === 0 ? 100 : 0,
    ...(masked ? { glassesVariant: "mask" } : {}),
  }).toString();

/** Neighbours in a carousel differ in colour, also where the end of the row meets its beginning. */
export const avatarTone = (index: number, count: number) =>
  `avatar-tone-${index && index === count - 1 && count % 3 === 1 ? 2 : (index % 3) + 1}`;
