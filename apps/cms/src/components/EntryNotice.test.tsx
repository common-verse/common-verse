import { beforeEach, expect, it, vi } from "vitest";

const harness = vi.hoisted(() => ({
  value: null as unknown,
  showError: false,
  drafts: [] as unknown[],
}));
vi.mock("@payloadcms/ui", () => ({
  FieldDescription: vi.fn(),
  useField: () => ({
    value: harness.value,
    showError: harness.showError,
    errorMessage: "Error",
  }),
  usePayloadAPI: (url: string) => [
    { data: url === "/api/poems" ? { docs: harness.drafts } : {} },
  ],
  useTranslation: () => ({ i18n: { language: "en" } }),
}));
import { EntryNotice } from "./EntryNotice";

const line = (relationTo: unknown = "poems") =>
  EntryNotice({
    path: "featured",
    field: { relationTo, admin: { description: "Hint" } },
  } as never).props.children.props.description;

beforeEach(() => {
  harness.value = [1, 2];
  harness.showError = false;
  harness.drafts = [
    { id: 2, title: "Draft" },
    { id: 3, title: "Not chosen" },
  ];
});

it("shows one line: the error, else the unpublished entries, else the hint", () => {
  harness.showError = true;
  expect(line()).toBe("Error");
  harness.showError = false;
  expect(line()).toBe("Unpublished, not shown: Draft");
  harness.value = [1];
  expect(line()).toBe("Hint");
  harness.value = null;
  expect(line()).toBe("Hint");
});

it("warns about a highlight, whose value names its collection", () => {
  harness.value = { relationTo: "poems", value: 2 };
  expect(line(["poems", "events"])).toBe("Unpublished, not shown: Draft");
  harness.value = { relationTo: "events", value: 2 };
  expect(line(["poems", "events"])).toBe("Hint");
});
