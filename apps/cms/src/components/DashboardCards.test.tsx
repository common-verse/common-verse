import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { orderCards } from "./DashboardCards";

vi.mock("@payloadcms/next/rsc", () => ({
  CollectionCards: vi.fn(),
  DefaultNav: vi.fn(),
}));

const group = (label: string, ...slugs: string[]) =>
  createElement(
    "div",
    { key: label },
    createElement("h2", null, label),
    createElement(
      "ul",
      null,
      slugs.map((slug) =>
        createElement(
          "li",
          { key: slug },
          createElement("i", { id: `card-${slug}` }),
        ),
      ),
    ),
  );

it("orders the dashboard like the navigation, with the administration last", () => {
  const html = renderToStaticMarkup(
    orderCards(
      createElement("div", null, [
        group("Administration", "users", "payload-mcp-api-keys"),
        group("Tools", "plugin"),
        group("Shop", "carts", "products"),
        group("Pages", "about", "homepage"),
        group("Content", "poems", "articles"),
      ]),
    ),
  );
  expect(
    [...html.matchAll(/<h2>(\w+)|card-([\w-]+)/g)].map(
      ([, label, slug]) => label ?? slug,
    ),
  ).toEqual([
    ...["Content", "articles", "poems"],
    ...["Pages", "homepage", "about"],
    ...["Shop", "products", "carts"],
    ...["Tools", "plugin"],
    ...["Administration", "users", "payload-mcp-api-keys"],
  ]);
});
