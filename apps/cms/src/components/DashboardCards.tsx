import { CollectionCards } from "@payloadcms/next/rsc";
import { cloneElement, isValidElement, type ReactNode } from "react";
import { rank } from "./Nav";

type CardProps = { id?: string; children?: ReactNode };

/** The position of the first entry inside a group, a list item or a card. */
function cardRank(node: ReactNode): number {
  if (Array.isArray(node)) return Math.min(...node.map(cardRank));
  if (!isValidElement<CardProps>(node)) return Infinity;
  const { id, children } = node.props;
  return id?.startsWith("card-")
    ? rank(id.slice("card-".length))
    : cardRank(children);
}

/** Sorts groups and their cards like the navigation; everything else stays as it is. */
export function orderCards(node: ReactNode): ReactNode {
  if (Array.isArray(node)) {
    const ordered = node.map(orderCards);
    return ordered.every((child) => cardRank(child) < Infinity)
      ? ordered.sort((a, b) => cardRank(a) - cardRank(b))
      : ordered;
  }
  if (!isValidElement<CardProps>(node) || !node.props.children) return node;
  const children = orderCards(node.props.children);
  // Spread, because fixed children carry no keys.
  return Array.isArray(children)
    ? cloneElement(node, {}, ...children)
    : cloneElement(node, {}, children);
}

export async function DashboardCards(
  props: Parameters<typeof CollectionCards>[0],
) {
  // shortcut: relies on the element tree of Payload's native cards, revisit if they change.
  return orderCards(await CollectionCards(props));
}
