import { label, message } from "@poetry/cms-ui";
import { isLocale, localizedPath } from "@poetry/i18n";
import type {
  Block,
  Field,
  GlobalConfig,
  RelationshipField,
  TextField,
} from "payload";
import { authenticated } from "../collections/access";
import { contentBlocks, featuredField, highlightField } from "./featured";

const text = (
  name: string,
  label: TextField["label"],
  type: "text" | "textarea" = "text",
): Field =>
  type === "textarea"
    ? { name, label, type: "textarea", localized: true }
    : { name, label, type: "text", localized: true };

export const validLink = (
  value: unknown,
  options?: { req?: { i18n?: { language?: string } } },
): true | string => {
  if (!value) return true;
  if (typeof value !== "string")
    return message(
      "enter_a_website_url_email_link_or_site_path",
      options?.req?.i18n?.language,
    );
  if (/^\/(?!\/)/.test(value) && !/[\\\s]/.test(value)) return true;
  try {
    const url = new URL(value);
    if (["https:", "http:", "mailto:"].includes(url.protocol)) return true;
  } catch {
    /* Invalid URL. */
  }
  return message(
    "use_https_mailto_or_a_path_beginning_with_one_slash",
    options?.req?.i18n?.language,
  );
};

const hasPseudonym = ({ pseudonym }: Record<string, unknown>) =>
  typeof pseudonym === "string" && pseudonym.trim() !== "";

/**
 * The anonymous endpoints of the pages read without access control, so what editors keep
 * private must go here: drafts, the name behind a pseudonym, and the list of an author's
 * poems, which also counts drafts.
 */
export function publishedContent(value: unknown): unknown {
  if (Array.isArray(value))
    return value.map(publishedContent).filter((entry) => entry !== null);
  if (!value || typeof value !== "object") return value;
  const record = value as Record<string, unknown>;
  if (record._status === "draft") return null;
  return Object.fromEntries(
    Object.entries(record)
      .filter(
        ([key]) => key !== "poems" && (key !== "name" || !hasPseudonym(record)),
      )
      .map(([key, entry]) => [key, publishedContent(entry)]),
  );
}

const linkFields: Field[] = [
  text("linkLabel", label("link_text")),
  {
    name: "linkUrl",
    type: "text",
    label: label("link_destination"),
    validate: validLink,
  },
];
const heading: Field = {
  name: "heading",
  label: label("heading"),
  type: "text",
  localized: true,
  required: true,
};
const sectionFields: Field[] = [
  heading,
  text("description", label("introduction"), "textarea"),
];

const blocks: Block[] = [
  ...contentBlocks(sectionFields).map((block) => ({
    ...block,
    admin: {
      ...block.admin,
      components: {
        Label: {
          path: "./components/SectionLabel#SectionLabel",
          clientProps: { kind: block.slug },
        },
      },
    },
  })),
  {
    slug: "introduction",
    labels: { singular: label("mission"), plural: label("mission") },
    admin: { disableBlockName: true },
    fields: [
      heading,
      text("description", label("project_introduction"), "textarea"),
      {
        name: "image",
        label: label("image"),
        type: "upload",
        relationTo: "media",
      },
      ...linkFields,
    ],
  },
  {
    slug: "participation",
    labels: {
      singular: label("take_part"),
      plural: label("participation_sections"),
    },
    fields: [
      ...sectionFields,
      {
        name: "links",
        label: label("links"),
        type: "array",
        maxRows: 3,
        labels: {
          singular: label("way_to_take_part"),
          plural: label("ways_to_take_part"),
        },
        fields: [
          text("title", label("title")),
          text("description", label("description"), "textarea"),
          {
            name: "url",
            label: label("url"),
            type: "text",
            required: true,
            validate: validLink,
          },
        ],
      },
    ],
  },
  {
    slug: "newsletter",
    labels: {
      singular: label("newsletter"),
      plural: label("newsletter_sections"),
    },
    fields: [...sectionFields, ...linkFields],
  },
];

export function homepagePreviewUrl(
  locale: string = "de",
  editorLanguage = "en",
) {
  const secret = process.env.PREVIEW_SECRET;
  if (!secret || !isLocale(locale)) return null;
  const url = new URL(
    localizedPath(locale),
    process.env.PUBLIC_SITE_URL ?? "http://localhost:4321",
  );
  url.searchParams.set("previewSecret", secret);
  url.searchParams.set("editorLanguage", editorLanguage);
  return url.href;
}

export const Homepage: GlobalConfig = {
  slug: "homepage",
  label: label("homepage"),
  admin: {
    group: label("pages"),
    preview: (_, { locale, req }) =>
      homepagePreviewUrl(locale, req.i18n.language),
    livePreview: {
      url: ({ locale, req }) =>
        homepagePreviewUrl(locale?.code, req.i18n.language),
      // Payload accepts only plain strings here; dimensions work in every UI language.
      breakpoints: [
        { name: "mobile", label: "390 × 844", width: 390, height: 844 },
        { name: "tablet", label: "768 × 1024", width: 768, height: 1024 },
        { name: "desktop", label: "1440 × 900", width: 1440, height: 900 },
      ],
    },
  },
  access: {
    read: authenticated,
    update: authenticated,
    readVersions: authenticated,
  },
  versions: { drafts: { autosave: { interval: 500 } }, max: 30 },
  endpoints: [
    {
      path: "/public",
      method: "get",
      handler: async (req) => {
        const locale =
          new URL(req.url ?? "", "http://localhost").searchParams.get(
            "locale",
          ) ?? "de";
        if (!isLocale(locale))
          return Response.json({ error: "Invalid locale" }, { status: 400 });
        const doc = await req.payload.findGlobal({
          slug: "homepage",
          locale,
          fallbackLocale: false,
          depth: 2,
          draft: false,
          overrideAccess: true,
        });
        return Response.json(
          doc._status === "published" ? publishedContent(doc) : null,
        );
      },
    },
    {
      path: "/preview",
      method: "get",
      handler: async (req) => {
        if (
          !process.env.PREVIEW_SECRET ||
          req.headers.get("x-preview-secret") !== process.env.PREVIEW_SECRET
        )
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        const locale =
          new URL(req.url ?? "", "http://localhost").searchParams.get(
            "locale",
          ) ?? "de";
        if (!isLocale(locale))
          return Response.json({ error: "Invalid locale" }, { status: 400 });
        const doc = await req.payload.findGlobal({
          slug: "homepage",
          locale,
          fallbackLocale: false,
          depth: 2,
          draft: true,
          overrideAccess: true,
        });
        return Response.json(doc, { headers: { "Cache-Control": "no-store" } });
      },
    },
  ],
  fields: [
    {
      name: "feature",
      type: "group",
      label: label("hero"),
      fields: [
        {
          name: "kind",
          label: label("kind"),
          type: "select",
          defaultValue: "featured",
          required: true,
          options: [
            { label: label("featured"), value: "featured" },
            { label: label("highlight"), value: "highlight" },
            { label: label("project_announcement"), value: "announcement" },
          ],
        },
        text("heading", label("homepage_headline")),
        text("description", label("short_introduction"), "textarea"),
        {
          ...featuredField,
          admin: {
            condition: (_, data) => data.kind === "featured",
          },
        },
        {
          ...highlightField,
          admin: {
            ...highlightField.admin,
            condition: (_, data) => data.kind === "highlight",
          },
        } as RelationshipField,
        {
          name: "announcement",
          label: label("announcement"),
          type: "group",
          admin: { condition: (_, data) => data.kind === "announcement" },
          fields: [
            text("title", label("announcement_title")),
            text("text", label("announcement"), "textarea"),
            {
              name: "image",
              label: label("image"),
              type: "upload",
              relationTo: "media",
            },
            ...linkFields,
          ],
        },
      ],
    },
    {
      name: "sections",
      labels: { singular: label("section"), plural: label("sections") },
      label: label("sections"),
      type: "blocks",
      blocks,
      maxRows: 10,
      admin: {
        initCollapsed: true,
      },
      defaultValue: [
        { blockType: "introduction" },
        { blockType: "featured", collection: "authors" },
        { blockType: "featured", collection: "poems" },
        { blockType: "featured", collection: "events" },
        { blockType: "participation" },
        { blockType: "newsletter" },
      ],
    },
    {
      name: "seo",
      type: "group",
      label: label("search_and_social_sharing"),
      fields: [
        text("title", label("page_title")),
        {
          name: "description",
          label: label("meta_description"),
          type: "textarea",
          localized: true,
        },
        {
          name: "image",
          type: "upload",
          relationTo: "media",
          label: label("social_image"),
        },
      ],
    },
  ],
};
