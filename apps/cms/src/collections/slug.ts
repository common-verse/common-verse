import { label, message } from "@poetry/cms-ui";
import type {
  CollectionSlug,
  FieldHook,
  RowField,
  TextField,
  TextFieldSingleValidation,
} from "payload";
import { text } from "payload/shared";
import { slugify } from "./slugify";

export { slugify };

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

const slugInput = (clientProps: {
  source: string;
  preferred?: string;
  unlocalized?: boolean;
}) => ({
  components: {
    Field: { path: "./components/SlugField#SlugField", clientProps },
  },
});

/** The admin input of a record with one `slug` for all languages, made from its title. */
export const singleSlugAdmin = (options: { unlocalized?: boolean } = {}) =>
  slugInput({ source: "title", ...options });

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

const preferredTitle = (data: Data, { preferred }: Partial<Source>) => {
  const value = preferred && data?.[preferred];
  return typeof value === "string" ? value.trim() : "";
};

// The source may be localized: only its German value names the German slug.
const slugTitle = (data: Data, source: Source, locale: string | undefined) =>
  preferredTitle(data, source) ||
  (locale === "de" ? data?.[source.field] : undefined);

interface PublicRow {
  id: number;
  _status?: string;
  publicSlugs?: string[] | null;
  [field: string]: unknown;
}

// Draft saves only write versions; the main row changes on publish, so it tells what is public.
const storedRow = (
  { collection, originalDoc, req }: Parameters<FieldHook>[0],
  fields: (string | undefined)[],
) =>
  collection && originalDoc?.id
    ? req.payload.db.findOne<PublicRow>({
        collection: collection.slug,
        where: { id: { equals: originalDoc.id } },
        select: Object.fromEntries(
          ["_status", "publicSlugs", ...fields].flatMap((field) =>
            field ? [[field, true]] : [],
          ),
        ),
        req,
      })
    : null;

// A newly filled preferred field, such as a pseudonym, replaces what named the slug before.
const takesOver = (data: Data, stored: Data | null, source: Partial<Source>) =>
  Boolean(
    preferredTitle(data, source) &&
      !preferredTitle(stored ?? undefined, source),
  );

// A takeover replaces a public slug too, because that slug may hold the real name.
const slugFollows = async (args: Parameters<FieldHook>[0], source: Source) => {
  const { collection, data, originalDoc } = args;
  if (!collection?.versions?.drafts || !originalDoc?.id) return false;
  const stored = await storedRow(args, [source.preferred]);
  return (
    (stored?._status !== "published" && !stored?.publicSlugs?.length) ||
    takesOver(data, stored, source)
  );
};

// The titles saved so far, by language.
const storedTitles = async (
  { collection, originalDoc, req }: Parameters<FieldHook>[0],
  field: string,
) => {
  if (!collection || !originalDoc?.id) return {};
  const record = (await req.payload.findByID({
    collection: collection.slug as CollectionSlug,
    id: originalDoc.id,
    locale: "all",
    draft: true,
    depth: 0,
    select: { [field]: true },
    // Not the whole request: the lookup would change its locale.
    req: { transactionID: req.transactionID },
  })) as unknown as Record<string, unknown>;
  return (record[field] ?? {}) as Record<string, string | null | undefined>;
};

/**
 * Tells whether a slug reveals the name behind a pseudonym, in any language. Whole words only,
 * so `mira-demo-2` reveals "Mira Demo". A pseudonym with the name in it hides nothing, and its
 * slug may need such an ending to be unique.
 */
const nameCheck = async (
  args: Parameters<FieldHook>[0],
  data: Data,
  source: Source,
) => {
  const preferred = preferredTitle(data, source);
  if (!preferred) return () => false;
  const pseudonym = slugify(preferred);
  const names = [
    data?.[source.field],
    ...Object.values(await storedTitles(args, source.field)),
  ].flatMap((name) => (typeof name === "string" && slugify(name)) || []);
  const inside = (text: string, name: string) =>
    `-${text}-`.includes(`-${name}-`);
  return (value: unknown) => {
    // Handwritten slugs may repeat hyphens.
    const slug = typeof value === "string" ? slugify(value) : "";
    return names.some(
      (name) =>
        slug === name || (inside(slug, name) && !inside(pseudonym, name)),
    );
  };
};

/**
 * Every slug a record was public under, current ones included. Links to them are still out
 * there, so the website forwards old ones to the record, and a slug that was public once no
 * longer follows the title. A takeover forgets them, and a slug with the name behind a pseudonym
 * is never kept: the old link must not reveal the name.
 */
export const publicSlugsField = (
  slots: string[],
  source?: Source,
): TextField => ({
  name: "publicSlugs",
  type: "text",
  hasMany: true,
  index: true,
  access: { create: () => false, update: () => false },
  admin: { hidden: true },
  hooks: {
    beforeChange: [
      async (args) => {
        const data = { ...args.originalDoc, ...args.data };
        const stored = await storedRow(args, [...slots, source?.preferred]);
        const publicSlugs = (row: Record<string, unknown> | null) =>
          row &&
          (!args.collection?.versions?.drafts || row._status === "published")
            ? slots.map((slot) => row[slot])
            : [];
        const before = takesOver(data, stored, source ?? {})
          ? []
          : [...(stored?.publicSlugs ?? []), ...publicSlugs(stored)];
        const reveals = source
          ? await nameCheck(args, data, source)
          : () => false;
        return [...new Set([...before, ...publicSlugs(data)])].filter(
          (slug) => slug && !reveals(slug),
        );
      },
    ],
    beforeDuplicate: [() => []],
  },
});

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
      if (
        typeof previousTitle === "string" &&
        slugs.slugDe === slugify(previousTitle)
      )
        slugs.slugDe = null;
      // The form may still send a public slug after a draft already took the pseudonym.
      const publicRow =
        source.preferred &&
        (await storedRow(args, [source.preferred, "slugDe", "slugEn"]));
      for (const named of [originalDoc, publicRow])
        if (named && takesOver(data, named, source))
          for (const slot of ["slugDe", "slugEn"] as const)
            if (slugs[slot] === named[slot]) slugs[slot] = null;
    }
    // Overlapping saves of the form can bring back a slug of the name behind a pseudonym.
    const reveals = await nameCheck(args, data, source);
    for (const slot of ["slugDe", "slugEn"] as const)
      if (reveals(slugs[slot])) slugs[slot] = null;
    // Equal slugs do not tell whether the English one was borrowed, but an English title does.
    // With a preferred field they always move together: a slug of the name must not outlive
    // the pseudonym.
    if (
      slugs.slugEn &&
      slugs.slugEn === stored.slugEn &&
      stored.slugEn === stored.slugDe &&
      filled(slugs, title).slugDe !== stored.slugDe &&
      (source.preferred || !(await storedTitles(args, source.field)).en?.trim())
    )
      slugs.slugEn = null;
    return filled(slugs, title)[name];
  };

const slot = (name: Slot, source: Source): TextField => {
  const key = name === "slugDe" ? "slug_de" : "slug_en";
  return {
    name,
    type: "text",
    label: label(key),
    admin: slugInput({ source: source.field, preferred: source.preferred }),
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
 * An English slug filled that way follows the German one until English has its own title,
 * or, with a `preferred` field, its own slug.
 * Until the first publish, slots not edited by hand follow the German title. In the admin,
 * `SlugField` keeps each locked slot on its own language's title, also after that.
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
    publicSlugsField(["slugDe", "slugEn"], { field, preferred }),
  ],
});
