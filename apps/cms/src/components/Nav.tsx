import { DefaultNav } from "@payloadcms/next/rsc";
import type { groupNavItems } from "@payloadcms/ui/shared";
import { Children, cloneElement, isValidElement, type ReactNode } from "react";

type NavElementProps = {
  children?: ReactNode;
  groups?: ReturnType<typeof groupNavItems>;
};

const entityOrder = [
  "articles",
  "events",
  "locations",
  "poems",
  "authors",
  "cities",
  "media",
  "homepage",
  "poems-page",
  "authors-page",
  "events-page",
  "articles-page",
  "shop-page",
  "about",
  "contact",
  "privacy",
  "legal",
  "terms",
  "products",
  "orders",
  "shop-settings",
  "carts",
  "transactions",
];
// Below everything else, also below entries this list does not know.
const administration = ["users", "payload-mcp-api-keys"];
export const rank = (slug: string) => {
  const last = administration.indexOf(slug);
  if (last !== -1) return entityOrder.length + 1 + last;
  const index = entityOrder.indexOf(slug);
  return index === -1 ? entityOrder.length : index;
};

export function orderNavigation(node: ReactNode): ReactNode {
  if (!isValidElement<NavElementProps>(node)) return node;
  const { groups, children } = node.props;
  if (groups) {
    const ordered = groups
      .map((group) => ({
        ...group,
        entities: [...group.entities].sort(
          (a, b) => rank(a.slug) - rank(b.slug),
        ),
      }))
      .sort(
        (a, b) =>
          Math.min(...a.entities.map(({ slug }) => rank(slug))) -
          Math.min(...b.entities.map(({ slug }) => rank(slug))),
      );
    // Payload does not expose its groups, but entries such as "Poems" need them:
    // both the collection and its page carry that name.
    return ordered.map((group) => (
      <div
        key={group.label}
        role="group"
        aria-label={group.label}
        style={{ width: "100%" }}
      >
        {cloneElement(node, { groups: [group] })}
      </div>
    ));
  }
  if (!children) return node;
  return cloneElement(node, {
    children: Children.map(children, orderNavigation),
  });
}

export async function Nav(props: Parameters<typeof DefaultNav>[0]) {
  // shortcut: relies on Payload's native groups prop, revisit if its nav renderer changes.
  return orderNavigation(await DefaultNav(props));
}
