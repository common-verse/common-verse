"use client";

import {
  Button,
  useDocumentInfo,
  useField,
  useFormFields,
  useLocale,
  useTranslation,
} from "@payloadcms/ui";
import { message } from "@poetry/cms-ui";
import { slugify } from "../collections/slugify";

interface Props {
  /** The localized field that names the slug. */
  source: string;
  /** A field that names it instead when filled, such as a pseudonym. */
  preferred?: string;
  readOnly?: boolean;
}

/** A public link never changes by itself: editors decide here whether it follows a new title. */
export function SlugFromTitle({ source, preferred, readOnly }: Props) {
  const { i18n } = useTranslation();
  const { code } = useLocale();
  const { hasPublishedDoc } = useDocumentInfo();
  const slugDe = useField<string>({ path: "slugDe" });
  const slugEn = useField<string>({ path: "slugEn" });
  const wasPublic = useFormFields(([fields]) =>
    Boolean((fields.publicSlugs?.value as string[] | undefined)?.length),
  );
  const title = useFormFields(
    ([fields]) =>
      (preferred && String(fields[preferred]?.value ?? "").trim()) ||
      // The German title names the link; other locales show their own.
      (code === "de" ? String(fields[source]?.value ?? "") : ""),
  );
  const slug = slugify(title);

  if (
    readOnly ||
    slugDe.disabled ||
    !(wasPublic || hasPublishedDoc) ||
    !slug ||
    slug === slugDe.value
  )
    return null;

  return (
    <div style={{ marginBlockStart: "0.5rem" }}>
      <Button
        buttonStyle="secondary"
        size="small"
        margin={false}
        onClick={() => {
          // An English link of its own stays.
          if (!slugEn.value || slugEn.value === slugDe.value)
            slugEn.setValue(slug);
          slugDe.setValue(slug);
        }}
      >
        {message("slug_from_title", i18n.language)}
      </Button>
      <p className="field-description">
        {/* One flex item, or the space before the slug collapses. */}
        <span>
          {message("slug_from_title_help", i18n.language)}{" "}
          <bdi dir="ltr">{slug}</bdi>
        </span>
      </p>
    </div>
  );
}
