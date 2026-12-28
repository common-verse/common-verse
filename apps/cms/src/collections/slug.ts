import { label, message } from "@poetry/cms-ui";
import type {
  CheckboxField,
  CollectionSlug,
  FieldHook,
  RowField,
  TextField,
  TextFieldSingleValidation,
} from "payload";
import { text } from "payload/shared";

export const validPublicSlug: TextFieldSingleValidation = async (
  value,
  options,
) => {
  const validation = await text(value, options);
  if (validation !== true) return validation;
  // Preserve existing URLs, including legacy non-ASCII slugs, unless explicitly changed.
  if (value === options.previousValue || /^[A-Za-z0-9_-]+$/.test(value ?? ""))
    return true;
  return message("slug_format", options.req.i18n.language);
};

const umlauts: Record<string, string> = { ä: "ae", ö: "oe", ü: "ue", ß: "ss" };

/** "Über den Fluss" → "ueber-den-fluss"; scripts without Latin letters yield "". */
export const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[äöüß]/g, (letter) => umlauts[letter])
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

type Slot = "slugDe" | "slugEn";
type Slugs = Partial<Record<Slot, string | null>>;

const filled = (slugs: Slugs | undefined, title: unknown) => {
  const slugDe =
    slugs?.slugDe || (typeof title === "string" && slugify(title)) || null;
  return { slugDe, slugEn: slugs?.slugEn || slugDe };
};

interface Source {
  field: string;
  /** An unlocalized field that, when filled, names the slug instead. */
  preferred?: string;
}

type Data = Record<string, unknown> | undefined;

const preferredTitle = (data: Data, { preferred }: Source) => {
  const value = preferred && data?.[preferred];
  return typeof value === "string" ? value.trim() : "";
};

// The source may be localized: only its German value names the German slug.
const slugTitle = (data: Data, source: Source, locale: string | undefined) =>
  preferredTitle(data, source) ||
  (locale === "de" ? data?.[source.field] : undefined);

// Draft saves only write versions; the main row changes on publish, so its status tells.
const storedRow = (
  { collection, originalDoc, req }: Parameters<FieldHook>[0],
  preferred?: string,
) =>
  collection && originalDoc?.id
    ? req.payload.db.findOne<{
        id: number;
        _status?: string;
        [field: string]: unknown;
      }>({
        collection: collection.slug,
        where: { id: { equals: originalDoc.id } },
        select: { _status: true, ...(preferred ? { [preferred]: true } : {}) },
        req,
      })
    : null;

// A newly filled preferred field takes over a public slug too, because that slug may
// hold what the field replaces, such as the real name behind a pseudonym.
const slugFollows = async (args: Parameters<FieldHook>[0], source: Source) => {
  const { collection, data, originalDoc } = args;
  if (!collection?.versions?.drafts || !originalDoc?.id) return false;
  const stored = await storedRow(args, source.preferred);
  return (
    (!originalDoc.wasPublished && stored?._status !== "published") ||
    Boolean(
      preferredTitle(data, source) &&
        !preferredTitle(stored ?? undefined, source),
    )
  );
};

/**
 * Remembers the first publish: unpublishing resets the record's status and overwrites the
 * published version, but links to its public address are still out there.
 */
const wasPublished: CheckboxField = {
  name: "wasPublished",
  type: "checkbox",
  access: { create: () => false, update: () => false },
  admin: { hidden: true },
  hooks: {
    beforeChange: [
      async (args) =>
        Boolean(args.originalDoc?.wasPublished) ||
        args.data?._status === "published" ||
        (await storedRow(args))?._status === "published",
    ],
    beforeDuplicate: [() => false],
  },
};

const pick = (data: Data, field: string | undefined) =>
  field && data ? { [field]: data[field] } : {};

// Each slot's hook resolves both slots and keeps its own; the result is the same in either order.
const resolve =
  (name: Slot, source: Source): FieldHook =>
  async (args) => {
    const { siblingData, originalDoc, req } = args;
    // An update may leave the preferred field out.
    const data = { ...pick(originalDoc, source.preferred), ...args.data };
    const stored: Slugs = originalDoc ?? {};
    const sent = (slot: Slot) =>
      siblingData?.[slot] === undefined ? stored[slot] : siblingData[slot];
    const slugs: Slugs = { slugDe: sent("slugDe"), slugEn: sent("slugEn") };
    const title = slugTitle(data, source, req.locale);
    if (
      typeof title === "string" &&
      (await slugFollows({ ...args, data }, source))
    ) {
      const previousTitle = slugTitle(originalDoc, source, req.locale);
      const takesOver =
        preferredTitle(data, source) && !preferredTitle(originalDoc, source);
      if (slugs.slugEn === stored.slugDe) slugs.slugEn = null;
      if (
        typeof previousTitle === "string" &&
        slugs.slugDe === slugify(previousTitle)
      )
        slugs.slugDe = null;
      if (takesOver)
        for (const slot of ["slugDe", "slugEn"] as const)
          if (slugs[slot] === stored[slot]) slugs[slot] = null;
    }
    return filled(slugs, title)[name];
  };

const slot = (name: Slot, source: Source): TextField => {
  const key = name === "slugDe" ? "slug_de" : "slug_en";
  return {
    name,
    type: "text",
    label: label(key),
    admin: { description: label(`${key}_help`) },
    unique: true,
    index: true,
    hooks: { beforeValidate: [resolve(name, source)] },
    // Validates the value publishing will save, because the admin form validates before hooks run.
    validate: (async (
      _value,
      { collectionSlug, data, event, id, previousValue, req, siblingData },
    ) => {
      const value = filled(
        siblingData as Slugs,
        slugTitle(data as Data, source, req.locale),
      )[name];
      const language = req.i18n.language;
      if (value && value === previousValue) return true;
      if (!value || !/^[a-z0-9-]+$/.test(value))
        return message("slug_ascii_format", language);
      if (event === "onChange") return true;
      const { totalDocs } = await req.payload.count({
        collection: collectionSlug as CollectionSlug,
        where: {
          [name]: { equals: value },
          ...(id === undefined ? {} : { id: { not_equals: id } }),
        },
        req,
      });
      return totalDocs ? message("slug_taken", language) : true;
    }) satisfies TextFieldSingleValidation,
  };
};

/**
 * Top-level `slugDe` for the German site and `slugEn` for every other locale.
 * Not a `slug: { de, en }` group: Payload reads `slug.de` in a query as a locale suffix.
 * Empty slots are filled on save: German from the German `source`, English from German.
 * Until the first publish, slots not edited by hand follow the German title.
 * A filled `preferred` field, such as a pseudonym, names both slots instead of `field`.
 */
export const localeSlugField = (
  field: string,
  preferred?: string,
): RowField => ({
  type: "row",
  fields: [
    slot("slugDe", { field, preferred }),
    slot("slugEn", { field, preferred }),
    wasPublished,
  ],
});
