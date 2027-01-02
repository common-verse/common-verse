import type { Locale } from "@poetry/i18n";

export interface MediaReference {
  id: number | string;
  alt: string;
  credit?: string | null;
  url?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface LocationValue {
  coordinates: [number, number];
  address?: string | null;
}

export interface Event extends LocaleSlugs {
  id: number | string;
  title: string;
  description?: string | null;
  content?: FixedPage["content"];
  image?: MediaReference | number | string | null;
  startDate: string;
  location?: LocationValue | null;
  registrationUrl?: string | null;
  _status?: "draft" | "published";
}

export type OverviewRoute =
  | "poems"
  | "authors"
  | "events"
  | "articles"
  | "shop";

/** What editors write at the top of an overview. */
export interface OverviewPage {
  heading?: string | null;
  introduction?: string | null;
  image?: MediaReference | number | null;
  _status?: "draft" | "published";
}

/** What can be featured: each has one list, maintained on its overview page. */
export const featuredCollections = [
  "poems",
  "authors",
  "events",
  "articles",
] as const;
export type FeaturedCollection = (typeof featuredCollections)[number];

export interface FeaturedEntry {
  poems: Poem;
  authors: Author;
  events: Event;
  articles: Article;
}

/** How many entries a featured list shows. */
export const featuredCount = 4;

export interface FeaturedPage<Collection extends FeaturedCollection>
  extends OverviewPage {
  /** Chosen entries, shown before the automatic ones; an ID where the CMS hands out no record. */
  featured?: (FeaturedEntry[Collection] | number | string)[] | null;
}

/** One chosen entry; an ID or `null` where the CMS does not hand it out. */
export type HighlightItem = {
  [Collection in FeaturedCollection]: {
    relationTo: Collection;
    value: FeaturedEntry[Collection] | number | string | null;
  };
}[FeaturedCollection];

/** `slugDe` serves the German site, `slugEn` every other locale (`slugField`). */
export interface LocaleSlugs {
  slugDe: string;
  slugEn: string;
}

export interface City {
  id: number;
  /** Non-localized group with one name per site locale. */
  names: Record<Locale, string>;
  /** ISO 3166-1 alpha-2. */
  country: string;
}

export interface Author extends LocaleSlugs {
  id: number;
  name?: string | null;
  portrait?: MediaReference | number | null;
  /** The drawn figure for cards without a portrait; empty is neutral. */
  avatar?: "feminine" | "masculine" | "diverse" | null;
  /** ISO 3166-1 alpha-2. */
  country: string;
  city?: City | number | null;
  /** Shown everywhere instead of the name, which the CMS then keeps private. */
  pseudonym?: string | null;
  birthYear?: number | null;
  languages?: Locale[] | null;
  website?: string | null;
  biography?: FixedPage["content"];
  awards: { id?: string | null; name: string; year: number }[];
  _status?: "draft" | "published";
}

export interface Poem extends LocaleSlugs {
  id: number;
  title?: string | null;
  content?: string | null;
  originalLanguage: Locale;
  /** Of the translation in this locale; empty in the original language. */
  translators?: (Author | number)[] | null;
  description?: string | null;
  year?: number | null;
  snippet?: string | null;
  author: Author | number;
  _status?: "draft" | "published";
}

export interface HomepageLink {
  title?: string | null;
  description?: string | null;
  url: string;
}

export interface HomepageSection {
  id?: string;
  blockType:
    | "featured"
    | "highlight"
    | "introduction"
    | "participation"
    | "newsletter";
  heading?: string | null;
  description?: string | null;
  image?: MediaReference | number | string | null;
  linkLabel?: string | null;
  linkUrl?: string | null;
  /** The list a `featured` section shows. */
  collection?: FeaturedCollection | null;
  /** The entry a `highlight` section shows. */
  item?: HighlightItem | null;
  links?: HomepageLink[] | null;
}

export interface Homepage {
  feature?: {
    kind?: "featured" | "highlight" | "announcement";
    heading?: string | null;
    description?: string | null;
    collection?: FeaturedCollection | null;
    item?: HighlightItem | null;
    announcement?: {
      title?: string | null;
      text?: string | null;
      image?: MediaReference | number | string | null;
      linkLabel?: string | null;
      linkUrl?: string | null;
    } | null;
  } | null;
  sections?: HomepageSection[] | null;
  seo?: {
    title?: string | null;
    description?: string | null;
    image?: MediaReference | number | string | null;
  } | null;
  _status?: "draft" | "published";
}

export interface PayloadListResponse<T> {
  docs: T[];
  totalDocs: number;
  limit: number;
  totalPages: number;
  page: number;
  pagingCounter: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  prevPage: number | null;
  nextPage: number | null;
}

export interface FixedPage {
  title?: string | null;
  content?:
    | import("@payloadcms/richtext-lexical/lexical").SerializedEditorState
    | null;
  description?: string | null;
  _status?: "draft" | "published";
}

export interface Article {
  id: number | string;
  title: string;
  slug: string;
  description?: string | null;
  content?: FixedPage["content"];
  image?: MediaReference | number | string | null;
  publishedAt?: string | null;
  seo?: {
    title?: string | null;
    description?: string | null;
    noIndex?: boolean | null;
  } | null;
  _status?: "draft" | "published";
}

export interface Product {
  id: number | string;
  title: string;
  titleLanguage?: string | null;
  /** As printed on the cover; editors for an anthology. */
  author?: string | null;
  slug: string;
  image?: MediaReference | number | string | null;
  description?: FixedPage["content"];
  /** Cents; the ecommerce plugin treats 0 as missing. */
  priceInEUR?: number | null;
  /** Empty means unlimited; 0 or less is sold out. */
  inventory?: number | null;
  isbn?: string | null;
  pages?: number | null;
  publisher?: string | null;
  year?: number | null;
}

export interface ShopSettings {
  /** Flat Germany shipping rate in cents. */
  shippingRate: number;
  priceNote?: string | null;
}

/** Buyer-facing order states; the website translates them. */
export type OrderLookupStatus =
  | "payment_pending"
  | "payment_processing"
  | "paid"
  | "shipped"
  | "cancelled"
  | "payment_failed";

/** `POST /api/orders/lookup` response. Never contains name or address. */
export interface OrderLookup {
  /** 8 Crockford base32 characters without hyphen; display as `K7QD-93FA`. */
  code: string;
  status: OrderLookupStatus;
  createdAt: string;
  /** Null until an editor marks the order as shipped, and for orders shipped before this was stored. */
  shippedAt: string | null;
  /** `product` is the book's ID; both are null when the book was deleted. */
  items: { product: number | null; title: string | null; quantity: number }[];
  /** What was paid, in cents: one price per item, in the same order. Null when it was not stored. */
  paid: { prices: number[]; shipping: number } | null;
  /** Cents, including shipping. */
  amount: number | null;
  currency: string | null;
}
