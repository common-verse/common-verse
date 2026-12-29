import { createElement, isValidElement, type ReactElement } from "react";
import { expect, it, vi } from "vitest";
import { orderNavigation } from "./Nav";

vi.mock("@payloadcms/next/rsc", () => ({ DefaultNav: vi.fn() }));

type Group = { label: string; entities: { slug: string }[] };
type Section = ReactElement<{
  role: string;
  "aria-label": string;
  children: ReactElement<{ groups: Group[]; navPreferences?: object }>;
}>;

it.each([
  ["Content", "Media", "Administration", "Pages"],
  ["المحتوى", "الوسائط", "الإدارة", "الصفحات"],
])(
  "orders groups and entries independently of %s labels",
  (content, media, administration, pages) => {
    const groups = [
      {
        label: pages,
        entities: [
          { slug: "legal" },
          { slug: "contact" },
          { slug: "homepage" },
          { slug: "privacy" },
          { slug: "about" },
        ],
      },
      { label: administration, entities: [{ slug: "users" }] },
      { label: media, entities: [{ slug: "media" }] },
      {
        label: content,
        entities: [{ slug: "events" }, { slug: "authors" }, { slug: "poems" }],
      },
    ];
    const controls = createElement("button", { id: "logout" });
    const tree = createElement(
      "nav",
      null,
      createElement("div", { groups, navPreferences: { open: true } }),
      controls,
    );
    const ordered = orderNavigation(tree);
    if (!isValidElement<{ children: ReactElement[] }>(ordered))
      throw new Error("Missing navigation");
    const sections = ordered.props.children.slice(0, -1) as Section[];
    expect(sections.every(({ props }) => props.role === "group")).toBe(true);
    expect(sections.map(({ props }) => props["aria-label"])).toEqual([
      content,
      media,
      pages,
      administration,
    ]);
    expect(
      sections.flatMap(({ props }) =>
        props.children.props.groups.flatMap(({ entities }) =>
          entities.map(({ slug }) => slug),
        ),
      ),
    ).toEqual([
      "events",
      "poems",
      "authors",
      "media",
      "homepage",
      "about",
      "contact",
      "privacy",
      "legal",
      "users",
    ]);
    expect(sections[0].props.children.props.navPreferences).toEqual({
      open: true,
    });
    expect(ordered.props.children.at(-1)!.props).toEqual(controls.props);
    expect(groups[0].entities[0].slug).toBe("legal");
  },
);

it("preserves permission-filtered entries and leaves unfamiliar entities available", () => {
  const groups = [
    { label: "Tools", entities: [{ slug: "plugin" }] },
    { label: "Pages", entities: [{ slug: "contact" }] },
  ];
  const ordered = orderNavigation(
    createElement("div", { groups }),
  ) as Section[];
  expect(ordered.flatMap(({ props }) => props.children.props.groups)).toEqual([
    groups[1],
    groups[0],
  ]);
});
