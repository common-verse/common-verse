import { label } from "@poetry/cms-ui";
import {
  featuredCollections,
  featuredCount,
  type FeaturedCollection,
} from "@poetry/types";
import type { Block, Field, RelationshipField, SelectField } from "payload";

const notice = "./components/EntryNotice#EntryNotice";

/** The one list of a kind: maintained on its overview page, shown wherever it is chosen. */
export const featuredList = (collection: FeaturedCollection): Field => ({
  name: "featured",
  type: "relationship",
  label: label("featured"),
  relationTo: collection,
  hasMany: true,
  maxRows: featuredCount,
  // A full list offers nothing more; its entries stay valid, movable and removable.
  filterOptions: ({ data }) => {
    const chosen: (number | string)[] = data?.featured ?? [];
    return chosen.length < featuredCount || { id: { in: chosen } };
  },
  admin: {
    className: "featured-list",
    components: { Description: notice },
    allowCreate: false,
    allowEdit: false,
    // Payload translates a record here too, but its type allows only a string.
    placeholder: label(
      collection === "events" ? "next_dates" : "most_recent",
    ) as unknown as string,
    description: label(
      collection === "events" ? "featured_events_hint" : "featured_hint",
    ),
  },
});

/** Which featured list to show. */
export const featuredField: SelectField = {
  name: "collection",
  type: "select",
  label: label("featured_list"),
  required: true,
  defaultValue: "poems",
  options: featuredCollections.map((value) => ({ label: label(value), value })),
};

/** The one entry to show. */
export const highlightField: RelationshipField = {
  name: "item",
  type: "relationship",
  label: label("item_to_feature"),
  relationTo: [...featuredCollections],
  required: true,
  admin: { components: { Description: notice } },
};

/** Both blocks; `fields` come after the choice of content. */
export const contentBlocks = (fields: Field[] = []): Block[] => [
  {
    slug: "featured",
    labels: { singular: label("featured"), plural: label("featured") },
    admin: { disableBlockName: true },
    fields: [featuredField, ...fields],
  },
  {
    slug: "highlight",
    labels: { singular: label("highlight"), plural: label("highlight") },
    admin: { disableBlockName: true },
    fields: [highlightField, ...fields],
  },
];
