import { berlinDayStart } from "./event-date";
import {
  authorPlace,
  byYear,
  displayName,
  hasVersion,
  languageNames,
  poemTeaser,
  regionName,
  type AuthorName,
  type PoemTeaser,
} from "./poems";
import { avatarPath } from "./avatar";
import { mediaObject } from "./homepage";
import { firstParagraph, hasContent } from "./rich-text";
import {
  locales,
  localizedPath,
  recordPath,
  slugField,
  type Locale,
  type FixedPageKey,
} from "@poetry/i18n";
import type {
  FixedPage,
  Homepage,
  PayloadListResponse,
  Article,
  Event,
  LocaleSlugs,
  Author,
  Poem,
  OrderLookup,
  Product,
  FeaturedCollection,
  FeaturedEntry,
  FeaturedPage,
  OverviewPage,
  OverviewRoute,
  ShopSettings,
} from "@poetry/types";
import type { CartAccess, CartLine } from "./shop";
import type { CheckoutAccess, ShippingAddress } from "./checkout";

export const cmsUrl = import.meta.env.PUBLIC_CMS_URL ?? "http://localhost:3001";

type Collection = "events" | "poems" | "authors" | "articles" | "products";

async function fetchCollection<T>(
  collection: Collection,
  locale: Locale,
): Promise<T[]> {
  const url = new URL(`/api/${collection}`, cmsUrl);
  url.searchParams.set("locale", locale);
  url.searchParams.set("fallback-locale", "none");
  url.searchParams.set("depth", "2");
  url.searchParams.set("limit", "100");
  url.searchParams.set(
    "sort",
    collection === "articles"
      ? "-publishedAt,-createdAt"
      : collection === "events"
        ? "startDate"
        : "title",
  );
  const documents: T[] = [];
  let page = 1;
  let hasNextPage: boolean;
  do {
    url.searchParams.set("page", String(page));
    const response = await fetch(url.href);
    if (!response.ok)
      throw new Error(`Payload request failed with ${response.status}`);
    const data = (await response.json()) as PayloadListResponse<T>;
    documents.push(...data.docs);
    hasNextPage = data.hasNextPage;
    page += 1;
  } while (hasNextPage);
  return documents;
}

async function fetchDocument<T>(
  collection: Collection,
  slug: string,
  locale: Locale,
  previewSecret?: string,
  field: "slug" | "slugDe" | "slugEn" | "id" = "slug",
  /** Public lookups ask for published records rather than rely on CMS access alone. */
  publishedOnly = false,
): Promise<T | null> {
  const preview = Boolean(previewSecret);
  const path = preview ? `/api/${collection}/preview` : `/api/${collection}`;
  const url = new URL(path, cmsUrl);
  url.searchParams.set("locale", locale);
  url.searchParams.set("fallback-locale", "none");
  url.searchParams.set("depth", "2");
  if (preview) url.searchParams.set(field === "id" ? "id" : "slug", slug);
  else url.searchParams.set(`where[${field}][equals]`, slug);
  if (!preview && publishedOnly)
    url.searchParams.set("where[_status][equals]", "published");
  url.searchParams.set("limit", "1");
  const response = await fetch(url, {
    headers: previewSecret ? { "x-preview-secret": previewSecret } : {},
  });
  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error(`Payload request failed with ${response.status}`);
  }
  const data = (await response.json()) as PayloadListResponse<T>;
  return data.docs[0] ?? null;
}

/**
 * The answer for a slug that serves no record: a permanent redirect when a published record was
 * reachable under it before, or is in another language, else 404.
 */
export async function movedOrNotFound(
  collection: Collection,
  slug: string,
  locale: Locale,
  preview = false,
): Promise<Response> {
  const notFound = new Response("Not found", { status: 404 });
  if (preview) return notFound;
  const url = new URL(`/api/${collection}`, cmsUrl);
  url.searchParams.set("depth", "0");
  url.searchParams.set("limit", "1");
  url.searchParams.set("sort", "-updatedAt");
  url.searchParams.set("where[publicSlugs][in]", slug);
  // Products have no drafts.
  if (collection !== "products")
    url.searchParams.set("where[_status][equals]", "published");
  const response = await fetch(url);
  if (!response.ok)
    throw new Error(`Payload request failed with ${response.status}`);
  const record = (
    (await response.json()) as PayloadListResponse<
      LocaleSlugs & { slug?: string }
    >
  ).docs[0];
  const current =
    record &&
    (collection === "articles" || collection === "products"
      ? record.slug
      : record[slugField(locale)]);
  // The record may exist without a text in this language; a redirect would loop.
  if (!current || current === slug) return notFound;
  const section = collection === "products" ? "shop" : collection;
  return new Response(null, {
    status: 301,
    headers: {
      location: localizedPath(locale, `${section}/${current}`),
      // Editors may take an old link back, so browsers ask again.
      "cache-control": "no-cache",
    },
  });
}

export const getEvent = (
  slug: string,
  locale: Locale,
  previewSecret?: string,
) =>
  fetchDocument<Event>(
    "events",
    slug,
    locale,
    previewSecret,
    slugField(locale),
  );

/**
 * The poem served at `slug` in `locale`, with every language it has a version in.
 * Null when the slug does not serve this locale.
 */
export async function getPoem(
  slug: string,
  locale: Locale,
  previewSecret?: string,
): Promise<{ poem: Poem; versions: Partial<Record<Locale, Poem>> } | null> {
  const poem = await fetchDocument<Poem>(
    "poems",
    slug,
    locale,
    previewSecret,
    slugField(locale),
    true,
  );
  if (!poem) return null;
  // By ID, because a preview looks up the slug in each locale's own slot.
  const documents = await Promise.all(
    locales.map((language) =>
      language === locale
        ? poem
        : fetchDocument<Poem>(
            "poems",
            String(poem.id),
            language,
            previewSecret,
            "id",
            true,
          ),
    ),
  );
  return {
    poem,
    versions: Object.fromEntries(
      locales.flatMap((language, index) =>
        hasVersion(documents[index]) ? [[language, documents[index]]] : [],
      ),
    ),
  };
}

export const getEvents = (locale: Locale) =>
  fetchCollection<Event>("events", locale);

/** All published records matching the `where[…]` query, across every page. */
async function fetchPublished<T>(
  collection: "poems" | "authors",
  locale: Locale,
  query: Record<string, string> = {},
  depth = 1,
): Promise<T[]> {
  const url = new URL(`/api/${collection}`, cmsUrl);
  url.searchParams.set("locale", locale);
  url.searchParams.set("fallback-locale", "none");
  url.searchParams.set("depth", String(depth));
  url.searchParams.set("limit", "100");
  // Not by name: the CMS keeps the names behind pseudonyms private, also from sorting.
  url.searchParams.set("sort", collection === "poems" ? "-year" : "-createdAt");
  url.searchParams.set("where[_status][equals]", "published");
  for (const [field, value] of Object.entries(query))
    url.searchParams.set(field, value);
  const documents: T[] = [];
  let page = 1;
  let hasNextPage: boolean;
  do {
    url.searchParams.set("page", String(page));
    const response = await fetch(url);
    if (!response.ok)
      throw new Error(`Payload request failed with ${response.status}`);
    const data = (await response.json()) as PayloadListResponse<T>;
    documents.push(...data.docs);
    hasNextPage = data.hasNextPage;
    page += 1;
  } while (hasNextPage);
  return documents;
}

/** Published poems in `locale`, optionally of one author; sort them with `byYear`. */
export const getPublishedPoems = (locale: Locale, author?: number) =>
  fetchPublished<Poem>(
    "poems",
    locale,
    author ? { "where[author][equals]": String(author) } : {},
  );

/** Poem counts by author ID, from published poems without loading their text. */
export async function getPoemCounts(): Promise<Map<number, number>> {
  const poems = await fetchPublished<Pick<Poem, "author">>(
    "poems",
    "de",
    { "select[author]": "true" },
    0,
  );
  const counts = new Map<number, number>();
  for (const { author } of poems) {
    const id = typeof author === "object" ? author.id : author;
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return counts;
}

/** Newest first. */
export const getPublishedAuthors = (locale: Locale) =>
  fetchPublished<Author>("authors", locale);

/**
 * Pairs each poem with its version in `locale`, else its original; poems with
 * neither are left out. Never another language (no editorial fallback).
 */
export async function poemVersions(
  poems: Poem[],
  locale: Locale,
  /** A preview also finds draft originals, one request per poem. */
  previewSecret?: string,
): Promise<{ poem: Poem; language: Locale }[]> {
  const missing = poems.filter(
    (poem) => !hasVersion(poem) && poem.originalLanguage !== locale,
  );
  const languages = [...new Set(missing.map((poem) => poem.originalLanguage))];
  const found = previewSecret
    ? await Promise.all(
        missing.map((poem) =>
          fetchDocument<Poem>(
            "poems",
            String(poem.id),
            poem.originalLanguage,
            previewSecret,
            "id",
          ),
        ),
      )
    : await Promise.all(
        languages.map((language) =>
          fetchPublished<Poem>(
            "poems",
            language,
            {
              "where[id][in]": missing
                .filter((poem) => poem.originalLanguage === language)
                .map((poem) => poem.id)
                .join(","),
            },
            0,
          ),
        ),
      );
  const originals = new Map(
    found.flat().flatMap((poem) => (poem ? [[poem.id, poem] as const] : [])),
  );
  return poems.flatMap((poem) => {
    if (hasVersion(poem)) return [{ poem, language: locale }];
    const original = originals.get(poem.id);
    return original
      ? [
          {
            poem: { ...original, author: poem.author },
            language: poem.originalLanguage,
          },
        ]
      : [];
  });
}

/** An author's published poems as cards without the name, newest year first. */
export async function getAuthorPoemTeasers(
  author: number,
  locale: Locale,
  { except, limit }: { except?: number; limit?: number } = {},
) {
  const poems = (await getPublishedPoems(locale, author))
    .filter((poem) => poem.id !== except)
    .sort(byYear)
    .slice(0, limit);
  return (await poemVersions(poems, locale)).map(({ poem, language }) =>
    poemTeaser(poem, language, locale),
  );
}

/** Display names by author ID: the pseudonym, else the name in `locale`, else the German name. */
export async function authorNames(
  authors: Author[],
  locale: Locale,
): Promise<Map<number, AuthorName>> {
  const missing = authors.filter(
    (author) => !author.pseudonym?.trim() && !author.name?.trim(),
  );
  const german =
    locale !== "de" && missing.length
      ? await fetchPublished<Author>(
          "authors",
          "de",
          { "where[id][in]": missing.map((author) => author.id).join(",") },
          0,
        )
      : [];
  return new Map(
    authors.map((author) => [
      author.id,
      displayName(
        author,
        german.find((entry) => entry.id === author.id)?.name,
        locale,
      ),
    ]),
  );
}

/** Cards for poems paired with the version they show (`poemVersions`). */
export async function poemTeasers(
  shown: { poem: Poem; language: Locale }[],
  locale: Locale,
): Promise<PoemTeaser[]> {
  const author = (poem: Poem) =>
    typeof poem.author === "object" && poem.author ? poem.author : undefined;
  const names = await authorNames(
    shown.flatMap(({ poem }) => author(poem) ?? []),
    locale,
  );
  return shown.map(({ poem, language }) =>
    poemTeaser(poem, language, locale, names.get(author(poem)?.id ?? 0)),
  );
}

export type AuthorCardData = Awaited<ReturnType<typeof authorCards>>[number];

/** Author cards with display name, place, languages, portrait or drawn figure, and biography. */
export async function authorCards(authors: Author[], locale: Locale) {
  const names = await authorNames(authors, locale);
  return authors.map((author) => {
    const portrait = mediaObject(author.portrait)?.url;
    return {
      id: author.id,
      ...names.get(author.id)!,
      href: localizedPath(locale, recordPath("authors", author, locale)),
      place: authorPlace(author, locale),
      languages: author.languages?.length
        ? languageNames(author.languages, locale)
        : undefined,
      picture: portrait ? new URL(portrait, cmsUrl).href : avatarPath(author),
      biography: firstParagraph(author.biography),
    };
  });
}

export async function getUpcomingEvents(locale: Locale): Promise<Event[]> {
  const url = new URL("/api/events", cmsUrl);
  url.searchParams.set("locale", locale);
  url.searchParams.set("fallback-locale", "none");
  url.searchParams.set("depth", "2");
  url.searchParams.set("sort", "startDate");
  url.searchParams.set("limit", "8");
  url.searchParams.set("where[title][exists]", "true");
  url.searchParams.set("where[title][not_equals]", "");
  const now = berlinDayStart();
  url.searchParams.set("where[startDate][greater_than_equal]", now);
  const response = await fetch(url);
  if (!response.ok)
    throw new Error(`Programme request failed with ${response.status}`);
  const data = (await response.json()) as PayloadListResponse<Event>;
  return data.docs;
}

export const getAuthor = (
  slug: string,
  locale: Locale,
  previewSecret?: string,
) =>
  fetchDocument<Author>(
    "authors",
    slug,
    locale,
    previewSecret,
    slugField(locale),
    true,
  );

export async function getHomepage(
  locale: Locale,
  previewSecret?: string,
): Promise<Homepage | null> {
  const url = new URL(
    `/api/globals/homepage/${previewSecret ? "preview" : "public"}`,
    cmsUrl,
  );
  url.searchParams.set("locale", locale);
  const response = await fetch(url, {
    headers: previewSecret ? { "x-preview-secret": previewSecret } : {},
    cache: "no-store",
  });
  if (response.status === 404) return null;
  if (!response.ok)
    throw new Error(`Homepage request failed with ${response.status}`);
  return response.json();
}

/**
 * A chosen entry as visitors see it. Previews receive the newest draft of every entry; here
 * it gives way to the published version, or to nothing when there is none.
 */
export const publishedVersion = async <Kind extends FeaturedCollection>(
  collection: Kind,
  entry: FeaturedEntry[Kind] | number | string | null,
  locale: Locale,
): Promise<FeaturedEntry[Kind] | null> => {
  if (!entry || typeof entry !== "object") return null;
  return entry._status === "draft"
    ? fetchDocument(collection, String(entry.id), locale, undefined, "id", true)
    : entry;
};

export async function getOverviewPage<Route extends OverviewRoute>(
  route: Route,
  locale: Locale,
  previewSecret?: string,
): Promise<
  (Route extends FeaturedCollection ? FeaturedPage<Route> : OverviewPage) | null
> {
  const url = new URL(
    `/api/globals/${route}-page/${previewSecret ? "preview" : "public"}`,
    cmsUrl,
  );
  url.searchParams.set("locale", locale);
  const response = await fetch(url, {
    headers: previewSecret ? { "x-preview-secret": previewSecret } : {},
    cache: "no-store",
  });
  if (response.status === 404) return null;
  if (!response.ok)
    throw new Error(`Overview page request failed with ${response.status}`);
  const page = await response.json();
  if (previewSecret && page?.featured)
    page.featured = await Promise.all(
      page.featured.map((entry: FeaturedEntry[FeaturedCollection]) =>
        publishedVersion(route as FeaturedCollection, entry, locale),
      ),
    );
  return page;
}

export async function getEventLocales(
  event: LocaleSlugs,
  previewSecret?: string,
): Promise<Locale[]> {
  const localized = await Promise.all(
    locales.map(async (locale) => ({
      locale,
      event: await getEvent(event[slugField(locale)], locale, previewSecret),
    })),
  );
  return localized
    .filter(({ event }) => Boolean(event?.title))
    .map(({ locale }) => locale);
}

/** The newest published poems by creation date, for the homepage. */
export async function getRecentPoems(locale: Locale): Promise<Poem[]> {
  const url = new URL("/api/poems", cmsUrl);
  url.searchParams.set("locale", locale);
  url.searchParams.set("fallback-locale", "none");
  url.searchParams.set("depth", "1");
  url.searchParams.set("where[_status][equals]", "published");
  url.searchParams.set("sort", "-createdAt");
  url.searchParams.set("limit", "8");
  const response = await fetch(url);
  if (!response.ok)
    throw new Error(`Recent poems request failed with ${response.status}`);
  return ((await response.json()) as PayloadListResponse<Poem>).docs;
}

export async function getFixedPage(
  page: FixedPageKey,
  locale: Locale,
  previewSecret?: string,
): Promise<(FixedPage & { contentLocale: Locale }) | null> {
  const url = new URL(
    `/api/globals/${page}/${previewSecret ? "preview" : "public"}`,
    cmsUrl,
  );
  url.searchParams.set("locale", locale);
  const response = await fetch(url, {
    headers: previewSecret ? { "x-preview-secret": previewSecret } : {},
    cache: "no-store",
  });
  if (!response.ok && response.status !== 404)
    throw new Error(`Page request failed with ${response.status}`);
  const document: FixedPage | null =
    response.status === 404 ? null : await response.json();
  if (document?.title?.trim() && hasContent(document.content))
    return { ...document, contentLocale: locale };
  return locale === "en" ? null : getFixedPage(page, "en", previewSecret);
}

/** Has a title and content in this language. */
export function completeArticle(article: Article | null): article is Article {
  return Boolean(article?.title?.trim() && hasContent(article.content));
}

export const getArticles = async (locale: Locale) =>
  (await fetchCollection<Article>("articles", locale)).filter(completeArticle);
export const getArticle = async (
  slug: string,
  locale: Locale,
  previewSecret?: string,
) => {
  const article = await fetchDocument<Article>(
    "articles",
    slug,
    locale,
    previewSecret,
  );
  return completeArticle(article) ? article : null;
};

export const getProducts = (locale: Locale) =>
  fetchCollection<Product>("products", locale);

export const getProduct = (slug: string, locale: Locale) =>
  fetchDocument<Product>("products", slug, locale);

/** For the no-JavaScript undo row, which knows only the removed product's ID. */
export const getProductByID = (id: string, locale: Locale) =>
  fetchDocument<Product>("products", id, locale, undefined, "id");

export async function getShopSettings(
  locale: Locale,
): Promise<Partial<ShopSettings>> {
  const url = new URL("/api/globals/shop-settings", cmsUrl);
  url.searchParams.set("locale", locale);
  url.searchParams.set("fallback-locale", "none");
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok)
    throw new Error(`Shop settings request failed with ${response.status}`);
  return response.json();
}

export interface CartItem extends CartLine {
  id: string;
}

export interface Cart {
  id: number | string;
  items?: CartItem[] | null;
  purchasedAt?: string | null;
}

// Shop requests never forward visitor cookies: a CMS session would turn an editor into the customer.
const postJSON = (path: string, body: unknown) =>
  fetch(new URL(path, cmsUrl), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });

const missingCart = (status: number) => [401, 403, 404].includes(status);

/** Returns null for a missing, foreign or already purchased cart. */
export async function getCart(
  access: CartAccess,
  locale: Locale,
): Promise<Cart | null> {
  const url = new URL(`/api/carts/${encodeURIComponent(access.id)}`, cmsUrl);
  url.searchParams.set("secret", access.secret);
  url.searchParams.set("depth", "2");
  url.searchParams.set("locale", locale);
  url.searchParams.set("fallback-locale", "none");
  const response = await fetch(url, { cache: "no-store" });
  if (missingCart(response.status)) return null;
  if (!response.ok)
    throw new Error(`Cart request failed with ${response.status}`);
  const cart = (await response.json()) as Cart;
  return cart.purchasedAt ? null : cart;
}

// Payload's PostgreSQL relationships reject numeric IDs sent as strings.
const relationValue = (id: string) => (/^\d+$/.test(id) ? Number(id) : id);

export async function createCart(
  product: string,
  quantity: number,
): Promise<CartAccess> {
  const response = await postJSON("/api/carts", {
    items: [{ product: relationValue(product), quantity }],
    currency: "EUR",
  });
  if (!response.ok)
    throw new Error(`Cart creation failed with ${response.status}`);
  const { doc } = (await response.json()) as {
    doc: { id: number | string; secret: string };
  };
  return { id: String(doc.id), secret: doc.secret };
}

/** Returns false when the cart or line no longer exists. */
export async function changeCart(
  access: CartAccess,
  change:
    | { action: "add-item"; product: string; quantity: number }
    | { action: "update-item"; itemID: string; quantity: number }
    | { action: "remove-item"; itemID: string },
): Promise<boolean> {
  const { action, ...data } = change;
  const body =
    "product" in data
      ? {
          item: { product: relationValue(data.product) },
          quantity: data.quantity,
        }
      : data;
  const response = await postJSON(
    `/api/carts/${encodeURIComponent(access.id)}/${action}`,
    { ...body, secret: access.secret },
  );
  if (response.status === 404) return false;
  if (!response.ok)
    throw new Error(`Cart update failed with ${response.status}`);
  return true;
}

export type PaymentStart =
  | { clientSecret: string; paymentIntentID: string; orderCode?: string }
  | {
      /** in_progress: an earlier payment of this cart is processing, paid, mid-redirect or starting. */
      error: "OutOfStock" | "in_progress" | "completed" | "failed";
    };

export async function initiatePayment(
  access: CartAccess,
  email: string,
  shippingAddress: ShippingAddress,
  locale: Locale,
): Promise<PaymentStart> {
  const response = await postJSON("/api/payments/stripe/initiate", {
    cartID: access.id,
    secret: access.secret,
    customerEmail: email,
    shippingAddress,
    // The confirmation email is written in it.
    locale,
  });
  const data = await response.json().catch(() => null);
  if (response.ok && data?.clientSecret && data?.paymentIntentID)
    return {
      clientSecret: data.clientSecret,
      paymentIntentID: data.paymentIntentID,
      ...(typeof data.orderCode === "string"
        ? { orderCode: data.orderCode }
        : {}),
    };
  if (response.status === 409 && data?.error === "payment_in_progress")
    return { error: "in_progress" };
  if (response.status === 409 && data?.error === "cart_completed")
    return { error: "completed" };
  return {
    error: data?.cause?.code === "OutOfStock" ? "OutOfStock" : "failed",
  };
}

/** Returns the order's code, or null while the payment cannot be settled yet. */
export async function confirmOrder(
  access: CartAccess,
  checkout: Pick<CheckoutAccess, "email" | "paymentIntentID" | "orderCode">,
): Promise<string | null> {
  const response = await postJSON("/api/payments/stripe/confirm-order", {
    cartID: access.id,
    secret: access.secret,
    customerEmail: checkout.email,
    paymentIntentID: checkout.paymentIntentID,
  });
  if (!response.ok) return null;
  const data = (await response.json()) as { orderCode?: string };
  // Orders from before codes existed have none; the code from payment start is the same.
  return typeof data.orderCode === "string"
    ? data.orderCode
    : (checkout.orderCode ?? null);
}

/** A buyer's order by code and email; null when nothing matches. Throws when the CMS fails. */
export async function lookupOrder(
  code: string,
  email: string,
  secret: string,
): Promise<OrderLookup | null> {
  const response = await fetch(new URL("/api/orders/lookup", cmsUrl), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-order-lookup-secret": secret,
    },
    body: JSON.stringify({ code, email }),
    cache: "no-store",
  });
  if (response.status === 404) return null;
  if (!response.ok)
    throw new Error(`Order lookup failed with ${response.status}`);
  return response.json();
}
