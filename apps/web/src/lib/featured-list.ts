import { featuredCount } from "@poetry/types";

interface Entry {
  id: number | string;
  _status?: string;
}

/** The record that an editor chose; none where the CMS hands out only an ID or, publicly, a draft. */
export const chosenEntry = <T extends Entry>(
  entry: T | number | string | null | undefined,
  preview = false,
): T | null =>
  typeof entry === "object" && entry && (preview || entry._status !== "draft")
    ? entry
    : null;

/**
 * The entries of a featured list: the chosen ones that visitors can see, in their
 * order, then the newest others. No entry appears twice.
 */
export function fillList<T extends Entry>(
  chosen: (T | number | string)[] | null | undefined,
  newest: T[],
  visible: (entry: T) => boolean,
  preview = false,
): T[] {
  const entries = new Map<Entry["id"], T>();
  for (const item of [...(chosen ?? []), ...newest]) {
    const entry = chosenEntry(item, preview);
    if (entry && !entries.has(entry.id) && visible(entry))
      entries.set(entry.id, entry);
  }
  return [...entries.values()].slice(0, featuredCount);
}
