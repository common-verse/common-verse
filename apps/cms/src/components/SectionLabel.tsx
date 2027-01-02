"use client";

import { message } from "@poetry/cms-ui";
import type { FeaturedCollection } from "@poetry/types";
import { Pill, useRowLabel, useTranslation } from "@payloadcms/ui";

/** Tells homepage sections of the same kind apart: by their list, else by their heading. */
export function SectionLabel({ kind }: { kind: "featured" | "highlight" }) {
  const { data, rowNumber } = useRowLabel<{
    collection?: FeaturedCollection;
    heading?: string;
  }>();
  const { i18n } = useTranslation();
  return (
    <>
      <span className="blocks-field__block-number">
        {String((rowNumber ?? 0) + 1).padStart(2, "0")}
      </span>
      <Pill className="blocks-field__block-pill" pillStyle="white" size="small">
        {message(kind, i18n.language)}
      </Pill>
      <span>
        {data.collection
          ? message(data.collection, i18n.language)
          : data.heading}
      </span>
    </>
  );
}
