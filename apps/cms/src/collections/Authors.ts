import { label, message } from "@poetry/cms-ui";
import type {
  CollectionConfig,
  FieldAccess,
  FilterOptions,
  TextFieldSingleValidation,
} from "payload";
import { fullEditor } from "../utilities/proseEditor";
import { authenticated, isEditor, publishedOrAuthenticated } from "./access";
import { countryField } from "./countries";
import { collectionPreviewUrl, previewEndpoint } from "./preview";
import { languageOptions } from "./languageOptions";
import { requiredInLocale } from "./requiredInLocale";
import { localeSlugField } from "./slug";

const germanNameRequired = requiredInLocale(
  "name",
  () => "de",
  "author_name_required",
);

export const validAuthorName: TextFieldSingleValidation = (value, options) =>
  options.req.locale === "de" &&
  value &&
  /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(value)
    ? message("author_name_latin", options.req.i18n.language)
    : germanNameRequired(value, options);

export const validWebsite: TextFieldSingleValidation = (value, { req }) =>
  !value || (/^https?:\/\//.test(value) && URL.canParse(value))
    ? true
    : message("author_website_invalid", req.i18n.language);

/**
 * The website shows a pseudonym instead of the name, so the name stays with editors.
 * Without a document (a public filter or sort by name) it is refused as well.
 */
export const readName: FieldAccess = ({ req, doc }) =>
  isEditor(req) || Boolean(doc && !doc.pseudonym?.trim());

export const cityInCountry: Extract<FilterOptions, Function> = ({ data }) =>
  data?.country ? { country: { equals: data.country } } : false;

export const Authors: CollectionConfig = {
  slug: "authors",
  labels: { singular: label("author"), plural: label("authors") },
  // The name's read access depends on the pseudonym, whatever a request selects.
  forceSelect: { pseudonym: true },
  admin: {
    useAsTitle: "name",
    listSearchableFields: ["name", "pseudonym"],
    group: label("content"),
    defaultColumns: ["name", "pseudonym", "country", "_status", "updatedAt"],
    description: label("authors_help"),
    preview: (doc, { locale, req }) =>
      collectionPreviewUrl("authors", doc, locale, req.i18n.language),
    livePreview: {
      url: ({ data, locale, req }) =>
        collectionPreviewUrl("authors", data, locale?.code, req.i18n.language),
    },
  },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
    readVersions: authenticated,
  },
  endpoints: [previewEndpoint("authors")],
  versions: { drafts: { autosave: { interval: 375 } } },
  fields: [
    {
      name: "name",
      type: "text",
      localized: true,
      label: label("name"),
      admin: { description: label("author_name_help") },
      access: { read: readName },
      validate: validAuthorName,
    },
    localeSlugField("name", "pseudonym"),
    {
      name: "pseudonym",
      label: label("pseudonym"),
      type: "text",
      admin: { description: label("pseudonym_help") },
    },
    {
      name: "portrait",
      label: label("portrait"),
      type: "upload",
      relationTo: "media",
    },
    {
      name: "avatar",
      label: label("avatar"),
      type: "select",
      options: [
        { label: label("avatar_feminine"), value: "feminine" },
        { label: label("avatar_masculine"), value: "masculine" },
        { label: label("avatar_diverse"), value: "diverse" },
      ],
      admin: {
        description: label("avatar_help"),
        condition: (data) => !data?.portrait,
      },
    },
    countryField,
    {
      name: "city",
      label: label("city"),
      type: "relationship",
      relationTo: "cities",
      filterOptions: cityInCountry,
      admin: { components: { Field: "./components/CityField#CityField" } },
    },
    {
      name: "birthYear",
      label: label("birth_year"),
      type: "number",
      min: 1000,
      max: 9999,
    },
    {
      name: "languages",
      label: label("author_languages"),
      type: "select",
      hasMany: true,
      options: languageOptions,
    },
    {
      name: "website",
      label: label("website"),
      type: "text",
      validate: validWebsite,
    },
    {
      name: "biography",
      label: label("biography"),
      type: "richText",
      localized: true,
      editor: fullEditor,
    },
    {
      name: "awards",
      label: label("awards"),
      type: "array",
      labels: { singular: label("award"), plural: label("awards") },
      fields: [
        {
          name: "name",
          label: label("award_name"),
          type: "text",
          required: true,
        },
        {
          name: "year",
          label: label("year"),
          type: "number",
          required: true,
          min: 1000,
          max: 9999,
        },
      ],
    },
    {
      name: "poems",
      label: label("poems_by_author"),
      type: "join",
      collection: "poems",
      on: "author",
      access: { read: ({ req }) => isEditor(req) },
      admin: { defaultColumns: ["title", "originalLanguage", "_status"] },
    },
  ],
};
