"use client";

import {
  FieldDescription,
  useField,
  usePayloadAPI,
  useTranslation,
} from "@payloadcms/ui";
import { message } from "@poetry/cms-ui";
import type { FeaturedCollection } from "@poetry/types";
import type { RelationshipFieldClientProps } from "payload";
import styles from "./EntryNotice.module.css";

type ID = number | string;
type Value = ID[] | { relationTo: FeaturedCollection; value: ID } | null;
interface Draft {
  id: ID;
  title?: string;
  name?: string;
}

// Read without `draft`, a record is a draft only while no version of it is public.
const unpublished = {
  initialParams: {
    depth: 0,
    pagination: false,
    select: { title: true, name: true },
    where: { _status: { equals: "draft" } },
  },
};

/** One line below the field: its error, else the chosen entries that visitors cannot see yet, else the hint. */
export function EntryNotice({ field, path }: RelationshipFieldClientProps) {
  const { i18n } = useTranslation();
  const { value, showError, errorMessage } = useField<Value>({ path });
  const single = value && !Array.isArray(value) ? value : null;
  const chosen = single ? [single.value] : ((value ?? []) as ID[]);
  const [{ data }] = usePayloadAPI(
    chosen.length ? `/api/${single?.relationTo ?? field.relationTo}` : "",
    unpublished,
  );
  const names = ((data.docs ?? []) as Draft[])
    .filter(({ id }) => chosen.includes(id))
    .map(({ id, title, name }) => title || name || `ID ${id}`);

  const error = showError && errorMessage;
  const warning =
    names.length > 0 &&
    `${message("unpublished_hint", i18n.language)} ${names.join(", ")}`;
  return (
    <div aria-live="polite">
      <FieldDescription
        path={path}
        className={error ? styles.error : warning ? styles.warning : undefined}
        description={error || warning || field.admin?.description}
      />
    </div>
  );
}
