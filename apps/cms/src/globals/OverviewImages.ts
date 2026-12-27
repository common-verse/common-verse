import { label } from "@poetry/cms-ui";
import type { GlobalConfig } from "payload";
import { authenticated } from "../collections/access";

/** The picture beside the introduction of the poems and authors overviews. */
export const OverviewImages: GlobalConfig = {
  slug: "overview-images",
  label: label("overview_images"),
  admin: {
    group: label("pages"),
    description: label("overview_images_help"),
  },
  access: { read: () => true, update: authenticated },
  fields: (["poems", "authors"] as const).map((name) => ({
    name,
    label: label(name),
    type: "upload",
    relationTo: "media",
  })),
};
