import type { ReactElement } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

type Values = Record<string, string>;

const harness = vi.hoisted(() => ({
  code: "de",
  values: {} as Record<string, string>,
  error: "",
  state: [] as unknown[],
  slot: 0,
  effect: () => {},
}));
vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  useState: (initial: unknown) => {
    const slot = harness.slot++;
    if (!(slot in harness.state))
      harness.state[slot] = typeof initial === "function" ? initial() : initial;
    return [
      harness.state[slot],
      (next: unknown) => {
        harness.state[slot] = next;
      },
    ];
  },
  useEffect: (effect: () => void) => {
    harness.effect = effect;
  },
}));
vi.mock("@payloadcms/ui", () => ({
  FieldError: vi.fn(),
  FieldLabel: vi.fn(),
  TextInput: vi.fn(),
  useField: ({ path }: { path: string }) => ({
    value: harness.values[path],
    setValue: (next: string) => {
      harness.values[path] = next;
    },
    showError: harness.error === path,
  }),
  useFormFields: (select: (context: unknown[]) => unknown) =>
    select([
      Object.fromEntries(
        Object.entries(harness.values).map(([key, value]) => [key, { value }]),
      ),
    ]),
  useLocale: () => ({ code: harness.code }),
  useTranslation: () => ({ i18n: { language: "de" } }),
}));
import { SlugField } from "./SlugField";

class Input {
  constructor(readonly name: string) {}
}

const open = (code: string, values: Values, error = "") =>
  Object.assign(harness, { code, values, error, state: [] });

const render = (path: "slugDe" | "slugEn", preferred?: string) => {
  harness.slot = 0;
  const props = { path, source: "title", preferred } as never;
  return SlugField(props) as ReactElement<Record<string, any>> | null;
};

const type = (
  path: "slugDe" | "slugEn",
  field: string,
  value: string,
  preferred?: string,
) => {
  render(path, preferred);
  harness.values[field] = value;
  render(path, preferred);
  let leave = (_event: unknown) => {};
  vi.stubGlobal("document", {
    addEventListener: (_name: string, listener: typeof leave) => {
      leave = listener;
    },
  });
  harness.effect();
  leave({ target: new Input(field) });
};

beforeEach(() => {
  vi.stubGlobal("HTMLInputElement", Input);
  vi.stubGlobal("HTMLTextAreaElement", class {});
});
afterEach(() => vi.unstubAllGlobals());

const river = {
  title: "Lesung am Fluss",
  slugDe: "lesung-am-fluss",
  slugEn: "reading-by-the-river",
};

it("makes the linked slug from its own language's title when the title is left", () => {
  open("de", { ...river });
  expect(render("slugDe")?.props.readOnly).toBe(true);
  type("slugDe", "title", "Lesung im Hafen");
  expect(harness.values).toMatchObject({
    slugDe: "lesung-im-hafen",
    slugEn: "reading-by-the-river",
  });
});

it("carries the German slug along while English has none of its own", () => {
  open("de", { ...river, slugEn: river.slugDe });
  type("slugDe", "title", "Lesung im Hafen");
  expect(harness.values.slugEn).toBe("lesung-im-hafen");

  open("en", { title: "", slugDe: "lesung", slugEn: "lesung" });
  type("slugEn", "title", "Reading");
  expect(harness.values).toMatchObject({ slugDe: "lesung", slugEn: "reading" });
});

it("keeps a slug written by hand until it is linked again", () => {
  open("de", { ...river, slugDe: "hafenlesung" });
  expect(render("slugDe")?.props.readOnly).toBe(false);
  type("slugDe", "title", "Lesung im Hafen");
  expect(harness.values.slugDe).toBe("hafenlesung");
  render("slugDe")?.props.AfterInput.props.onClick();
  expect(harness.values.slugDe).toBe("lesung-im-hafen");
  expect(render("slugDe")?.props.readOnly).toBe(true);
});

it("shows the English slug read-only in the other languages", () => {
  open("ar", { ...river, title: "قراءة" });
  expect(render("slugDe")).toBeNull();
  const field = render("slugEn");
  expect(field?.props.readOnly).toBe(true);
  expect(field?.props.AfterInput).toBeUndefined();
  type("slugEn", "title", "Reading");
  expect(harness.values.slugEn).toBe("reading-by-the-river");
});

it("lets an error be fixed in every language without closing while typing", () => {
  open("de", { ...river }, "slugEn");
  const field = render("slugEn");
  expect(field?.props.readOnly).toBe(false);
  field?.props.onChange({ target: { value: "reading-2" } });
  harness.error = "";
  expect(render("slugEn")?.props.readOnly).toBe(false);
});

it("makes both slugs from a changed pseudonym", () => {
  open("de", {
    title: "Mara Lind",
    pseudonym: "Nachtfalter",
    slugDe: "nachtfalter",
    slugEn: "nachtfalter",
  });
  type("slugDe", "pseudonym", "Tagfalter", "pseudonym");
  expect(harness.values).toMatchObject({
    slugDe: "tagfalter",
    slugEn: "tagfalter",
  });
});
