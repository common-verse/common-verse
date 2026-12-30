import { describe, expect, it, vi } from "vitest";
import type { FieldHookArgs, TextField } from "payload";
import {
  localeSlugField,
  publicSlugsField,
  slugify,
  validPublicSlug,
} from "./slug";
import { message } from "@poetry/cms-ui";

const options = {
  required: true,
  req: {
    payload: { config: {} },
    t: () => "Required",
    i18n: { language: "ar" },
  },
} as unknown as Parameters<typeof validPublicSlug>[1];
describe("public record slugs", () => {
  it("requires ASCII URL segments while preserving original titles and unchanged legacy URLs", async () => {
    expect(await validPublicSlug("original-title_42", options)).toBe(true);
    expect(await validPublicSlug("عنوان", options)).toBe(
      message("slug_format", "ar"),
    );
    expect(await validPublicSlug("%D8%B9", options)).not.toBe(true);
    expect(await validPublicSlug("../contact", options)).not.toBe(true);
    expect(
      await validPublicSlug("عنوان", { ...options, previousValue: "عنوان" }),
    ).toBe(true);
    expect(await validPublicSlug("", options)).toBe("Required");
  });
});

describe("German slugs", () => {
  it("transliterates German letters and strips other diacritics", () => {
    expect(slugify("Über den Fluss")).toBe("ueber-den-fluss");
    expect(slugify("  Straße, Öl & Ärger!  ")).toBe("strasse-oel-aerger");
    expect(slugify("Café Noël 2024")).toBe("cafe-noel-2024");
    expect(slugify("عنوان")).toBe("");
  });
});

describe("German/English slug field", () => {
  const field = localeSlugField("title");
  const findOne = vi.fn(
    async (): Promise<Record<string, unknown>> => ({ _status: "published" }),
  );
  const findByID = vi.fn(async () => ({ title: {} as { en?: string } }));
  const [de, en] = field.fields as TextField[];
  type Slots = { slugDe?: string | null; slugEn?: string | null };
  // Runs both slot hooks on the same input, as Payload does for one save.
  const fill = async (args: Partial<FieldHookArgs>) => {
    const run = (slot: TextField) =>
      slot.hooks!.beforeValidate![0]({
        operation: "create",
        collection: { slug: "events", versions: { drafts: true } },
        req: { locale: "de", payload: { db: { findOne }, findByID } },
        siblingData: args.data,
        ...args,
      } as never);
    return { slugDe: await run(de), slugEn: await run(en) };
  };
  const update = (stored: Slots, sent: Slots = stored) =>
    fill({
      operation: "update",
      originalDoc: { id: 7, title: "Ü", ...stored },
      data: { title: "Über den Fluss", ...sent },
    });

  it("is two top-level fields, so queries never read a locale suffix", () => {
    expect(field.type).toBe("row");
    expect([de.name, en.name]).toEqual(["slugDe", "slugEn"]);
  });

  it("fills the German slug from the German source and the English slug from the German one", async () => {
    expect(await fill({ data: { title: "Über den Fluss" } })).toEqual({
      slugDe: "ueber-den-fluss",
      slugEn: "ueber-den-fluss",
    });
    expect(
      await fill({
        data: { title: "Über den Fluss", slugDe: "fluss", slugEn: "" },
      }),
    ).toEqual({ slugDe: "fluss", slugEn: "fluss" });
    expect(
      await fill({ data: { title: "x", slugDe: "fluss", slugEn: "river" } }),
    ).toEqual({ slugDe: "fluss", slugEn: "river" });
    expect(await fill({ data: {} })).toEqual({ slugDe: null, slugEn: null });
  });

  it("generates nothing from other locales", async () => {
    expect(
      await fill({ data: { title: "River" }, req: { locale: "en" } as never }),
    ).toEqual({ slugDe: null, slugEn: null });
  });

  it("follows the German title until the first publish unless edited by hand", async () => {
    findOne.mockResolvedValue({ _status: "draft" });
    const following = { slugDe: "ue", slugEn: "ue" };
    expect(await update(following)).toEqual({
      slugDe: "ueber-den-fluss",
      slugEn: "ueber-den-fluss",
    });
    expect(findOne).toHaveBeenLastCalledWith(
      expect.objectContaining({
        collection: "events",
        where: { id: { equals: 7 } },
      }),
    );
    expect(await update({ slugDe: "fluss", slugEn: "fluss" })).toEqual({
      slugDe: "fluss",
      slugEn: "fluss",
    });
    expect(await update({ slugDe: "ue", slugEn: "river" })).toEqual({
      slugDe: "ueber-den-fluss",
      slugEn: "river",
    });
    expect(await update(following, { slugDe: "strom", slugEn: "ue" })).toEqual({
      slugDe: "strom",
      slugEn: "strom",
    });
    // The other slot's hook may already have written its result.
    expect(
      await update(following, { slugDe: "ueber-den-fluss", slugEn: "ue" }),
    ).toEqual({ slugDe: "ueber-den-fluss", slugEn: "ueber-den-fluss" });
    findOne.mockResolvedValue({ _status: "published" });
    expect(await update(following)).toEqual(following);
    findOne.mockResolvedValue({} as never);
    expect(
      await fill({
        operation: "update",
        collection: { slug: "authors", versions: false } as never,
        originalDoc: { id: 7, title: "Ü", ...following },
        data: { title: "Über den Fluss" },
      }),
    ).toEqual(following);
  });

  it("moves the English slug along only while English has no title of its own", async () => {
    findOne.mockResolvedValue({ _status: "published" });
    const same = { slugDe: "poetry-slam", slugEn: "poetry-slam" };
    const renamed = { ...same, slugDe: "gedichtabend" };
    expect(await update(same, renamed)).toEqual({
      slugDe: "gedichtabend",
      slugEn: "gedichtabend",
    });
    // Also when a title changed through the API left its public slug alone.
    for (const en of ["Poetry Slam", "Poetry Evening"]) {
      findByID.mockResolvedValue({ title: { en } });
      expect(await update(same, renamed)).toEqual(renamed);
    }
    expect(findByID).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 7, locale: "all", draft: true }),
    );
    findOne.mockResolvedValue({ _status: "draft" });
    expect(
      await fill({
        operation: "update",
        originalDoc: { id: 7, title: "Poetry Slam", ...same },
        data: { title: "Gedichtabend", ...same },
      }),
    ).toEqual(renamed);
    findByID.mockResolvedValue({ title: {} });
  });

  it("keeps an English slug sent on purpose, even the old German one", async () => {
    findOne.mockResolvedValue({ _status: "published" });
    const swapped = { slugDe: "neu", slugEn: "alt" };
    expect(await update({ slugDe: "alt", slugEn: "reading" }, swapped)).toEqual(
      swapped,
    );
  });

  it("keeps the slugs of a record that was unpublished", async () => {
    findOne.mockResolvedValue({ _status: "draft", publicSlugs: ["ue"] });
    const following = { slugDe: "ue", slugEn: "ue" };
    expect(await update(following)).toEqual(following);
  });

  it("keeps stored slugs that an update leaves out", async () => {
    expect(
      await fill({
        operation: "update",
        originalDoc: { slugDe: "fluss", slugEn: "river" },
        data: { slugDe: "strom" },
      }),
    ).toEqual({ slugDe: "strom", slugEn: "river" });
  });

  const count = vi.fn(async () => ({ totalDocs: 0 }));
  const validate = (slot: TextField, siblingData: object, rest: object = {}) =>
    (slot.validate as NonNullable<typeof validPublicSlug>)(undefined, {
      collectionSlug: "events",
      data: { title: "Über den Fluss" },
      event: "submit",
      siblingData,
      req: { i18n: { language: "uk" }, locale: "de", payload: { count } },
      ...rest,
    } as never);

  it("rejects anything but lowercase ASCII letters, digits and hyphens", async () => {
    for (const slug of ["mit leer", "Gross", "über", "عنوان", "лист"])
      expect(await validate(de, { slugDe: slug })).toBe(
        message("slug_ascii_format", "uk"),
      );
    const format = message("slug_ascii_format", "uk");
    expect(
      await validate(de, { slugDe: "" }, { data: { title: "عنوان" } }),
    ).toBe(format);
    expect(
      await validate(
        de,
        { slugDe: null },
        { data: {}, previousValue: null, id: 7 },
      ),
    ).toBe(format);
    expect(
      await validate(
        de,
        { slugDe: "" },
        { req: { i18n: { language: "uk" }, locale: "en" } },
      ),
    ).toBe(format);
    expect(
      await validate(
        de,
        { slugDe: "Legacy_Slug" },
        { previousValue: "Legacy_Slug" },
      ),
    ).toBe(true);
  });

  it("validates the slug it will save, unique within its slot and collection", async () => {
    expect(await validate(en, { slugDe: "", slugEn: "" }, { id: 7 })).toBe(
      true,
    );
    expect(count).toHaveBeenLastCalledWith(
      expect.objectContaining({
        collection: "events",
        where: {
          slugEn: { equals: "ueber-den-fluss" },
          id: { not_equals: 7 },
        },
      }),
    );
    count.mockResolvedValueOnce({ totalDocs: 1 });
    expect(await validate(de, { slugDe: "fluss" })).toBe(
      message("slug_taken", "uk"),
    );
  });
});

describe("slugs of authors with a pseudonym", () => {
  const findOne = vi.fn(
    async (): Promise<Record<string, unknown>> => ({ _status: "published" }),
  );
  const slots = localeSlugField("name", "pseudonym").fields.slice(
    0,
    2,
  ) as TextField[];
  const save = async (
    originalDoc: { name: string; [field: string]: unknown } | undefined,
    sent: object,
    locale = "de",
    name: object = { de: originalDoc?.name },
  ) => {
    const findByID = async () => ({ name });
    const run = (slot: TextField) =>
      slot.hooks!.beforeValidate![0]({
        collection: { slug: "authors", versions: { drafts: true } },
        req: { locale, payload: { db: { findOne }, findByID } },
        originalDoc: originalDoc && { id: 7, ...originalDoc },
        data: sent,
        siblingData: sent,
      } as never);
    return Promise.all(slots.map(run));
  };
  const mira = { name: "Mira Demo", slugDe: "mira-demo", slugEn: "mira" };

  it("come from the pseudonym, never from the name behind it", async () => {
    expect(
      await save(undefined, { name: "Mira Demo", pseudonym: "Nachtfalke" }),
    ).toEqual(["nachtfalke", "nachtfalke"]);
    expect(
      await save(undefined, { name: "Mira Demo", pseudonym: "نجمة" }),
    ).toEqual([null, null]);
    expect(await save(undefined, { name: "Mira Demo" })).toEqual([
      "mira-demo",
      "mira-demo",
    ]);
  });

  it("replace public ones when a pseudonym is added, also while it is typed", async () => {
    expect(await save(mira, { ...mira, pseudonym: "Na" })).toEqual([
      "na",
      "na",
    ]);
    const typing = { ...mira, pseudonym: "Na", slugDe: "na", slugEn: "na" };
    expect(await save(typing, { ...typing, pseudonym: "Nacht" })).toEqual([
      "nacht",
      "nacht",
    ]);
    expect(
      await save(mira, { ...mira, pseudonym: "Nacht", slugDe: "falke" }),
    ).toEqual(["falke", "falke"]);
  });

  it("replace a public one that the form sends after a draft took the pseudonym", async () => {
    const row = { _status: "published", ...mira };
    findOne.mockResolvedValue(row);
    const draft = { ...mira, pseudonym: "Na", slugDe: "na", slugEn: "na" };
    expect(
      await save(draft, {
        ...draft,
        pseudonym: "Nacht",
        slugDe: "nacht",
        slugEn: mira.slugEn,
      }),
    ).toEqual(["nacht", "nacht"]);
    findOne.mockResolvedValue({ _status: "published" });
  });

  it("never come from the name while there is a pseudonym, whatever the form sends", async () => {
    const draft = {
      name: "Mira Demo",
      pseudonym: "Nacht",
      slugDe: "nacht",
      slugEn: "nacht",
    };
    for (const stale of [{ slugDe: "mira-demo" }, { slugEn: "mira-demo" }])
      expect(await save(draft, { ...draft, ...stale })).toEqual([
        "nacht",
        "nacht",
      ]);
    expect(
      await save(draft, { ...draft, name: "Mira D", slugDe: "mira-demo" }),
    ).toEqual(["nacht", "nacht"]);
    expect(await save(draft, { ...draft, slugDe: "falke" })).toEqual([
      "falke",
      "falke",
    ]);
  });

  it.each(["de", "en"])(
    "never come from the name in another language, saving in %s",
    async (locale) => {
      const names = { de: "Mira Demo", en: "Mira" };
      const draft = {
        name: names[locale as "de" | "en"],
        pseudonym: "Nacht",
        slugDe: "nacht",
        slugEn: "nacht",
      };
      for (const slug of ["mira-demo", "mira"])
        for (const stale of [{ slugDe: slug }, { slugEn: slug }])
          expect(
            await save(draft, { ...draft, ...stale }, locale, names),
          ).toEqual(["nacht", "nacht"]);
    },
  );

  it("never contain the name, also written by hand, unless the pseudonym does", async () => {
    const author = { name: "Mira Demo", pseudonym: "Nacht" };
    const byHand = { slugDe: "mira--demo-2", slugEn: "die-mira-demo" };
    const nacht = ["nacht", "nacht"];
    expect(await save(undefined, { ...author, ...byHand })).toEqual(nacht);
    const stored = { ...author, slugDe: "nacht", slugEn: "nacht" };
    expect(await save(stored, { ...stored, ...byHand })).toEqual(nacht);
    const others = { slugDe: "mira-demografie", slugEn: "nacht-2" };
    expect(await save(stored, { ...stored, ...others })).toEqual(
      Object.values(others),
    );
    const open = { name: "Mira", pseudonym: "Mira", slugDe: "mira-2" };
    expect(await save(undefined, open)).toEqual(["mira-2", "mira-2"]);
  });

  it("replace once public ones of an unpublished author too", async () => {
    const unpublished = { _status: "draft", publicSlugs: ["mira"] };
    findOne.mockResolvedValueOnce(unpublished);
    findOne.mockResolvedValueOnce(unpublished);
    expect(await save(mira, { ...mira, pseudonym: "Nacht" })).toEqual([
      "nacht",
      "nacht",
    ]);
  });

  it("stay once the pseudonym is public, also when an update leaves it out", async () => {
    findOne.mockResolvedValue({ _status: "published", pseudonym: "Nacht" });
    const stored = {
      name: "Mira Demo",
      pseudonym: "Nacht",
      slugDe: "nacht",
      slugEn: "nacht",
    };
    expect(await save(stored, { ...stored, pseudonym: "Tag" })).toEqual([
      "nacht",
      "nacht",
    ]);
    expect(await save(stored, { slugDe: "" })).toEqual(["nacht", "nacht"]);
    expect(
      await save(stored, { ...stored, pseudonym: "Tag", slugDe: "tag" }),
    ).toEqual(["tag", "tag"]);
  });
});

describe("slugs a record was public under", () => {
  const remember = (
    data: object,
    stored: object | null = null,
    drafts: unknown = { drafts: true },
  ) =>
    publicSlugsField(["slugDe", "slugEn"], {
      field: "name",
      preferred: "pseudonym",
    }).hooks!.beforeChange![0]({
      collection: { slug: "authors", versions: drafts },
      data,
      originalDoc: stored && { id: 7, ...stored },
      req: {
        payload: {
          db: { findOne: async () => stored },
          findByID: async () => ({ name: { en: "Mira Demo" } }),
        },
      },
    } as never);
  const nour = { slugDe: "nour", slugEn: "nour-en" };

  it("are kept once published, through renames and unpublishing", async () => {
    expect(await remember({ ...nour, _status: "draft" })).toEqual([]);
    expect(await remember({ ...nour, _status: "published" })).toEqual([
      "nour",
      "nour-en",
    ]);
    expect(
      await remember(
        { slugDe: "neu", slugEn: "nour-en", _status: "published" },
        { ...nour, _status: "published", publicSlugs: ["alt"] },
      ),
    ).toEqual(["alt", "nour", "nour-en", "neu"]);
    // Published before the field existed, and unpublished now.
    expect(
      await remember(
        { ...nour, _status: "draft" },
        { ...nour, _status: "published" },
      ),
    ).toEqual(["nour", "nour-en"]);
    expect(await remember(nour, null, false)).toEqual(["nour", "nour-en"]);
  });

  it("are forgotten when they hold the name behind an unchanged pseudonym", async () => {
    const hidden = { pseudonym: "Nacht", _status: "published" };
    const slugs = { slugDe: "nacht", slugEn: "nacht" };
    expect(
      await remember(
        { ...hidden, ...slugs },
        {
          ...hidden,
          slugDe: "mira-demo-2",
          slugEn: "falke",
          publicSlugs: ["mira--demo"],
        },
      ),
    ).toEqual(["falke", "nacht"]);
  });

  it("are forgotten when a pseudonym replaces the name", async () => {
    const named = { ...nour, _status: "published", publicSlugs: ["haddad"] };
    const hidden = { slugDe: "nacht", slugEn: "nacht", pseudonym: "Nacht" };
    expect(await remember({ ...hidden, _status: "draft" }, named)).toEqual([]);
    expect(await remember({ ...hidden, _status: "published" }, named)).toEqual([
      "nacht",
    ]);
  });
});
