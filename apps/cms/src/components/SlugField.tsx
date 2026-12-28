"use client";

import {
  FieldError,
  FieldLabel,
  TextInput,
  toast,
  useConfig,
  useDocumentInfo,
  useField,
  useForm,
  useLocale,
  useTranslation,
} from "@payloadcms/ui";
import { RefreshIcon } from "@payloadcms/ui/icons/Refresh";
import { message } from "@poetry/cms-ui";
import type { TextFieldClientProps } from "payload";
import { slugify } from "../collections/slugify";
import styles from "./SlugField.module.css";

interface Props extends TextFieldClientProps {
  /** The localized field that names the slug. */
  source: string;
  /** A field that names it instead when filled, such as a pseudonym. */
  preferred?: string;
}

type Titles = Record<string, string | null | undefined>;

/**
 * One slug per language: German shows `slugDe`, every other language the English `slugEn`.
 * A slug with an error shows everywhere, because it blocks publishing in every language.
 */
export function SlugField({ path, readOnly, source, preferred }: Props) {
  const { i18n } = useTranslation();
  const { code } = useLocale();
  const { config } = useConfig();
  const { id, collectionSlug } = useDocumentInfo();
  const { getDataByPath } = useForm();
  const slugDe = useField<string>({ path: "slugDe" });
  const slugEn = useField<string>({ path: "slugEn" });

  const german = path === "slugDe";
  const { value, setValue, showError, disabled } = german ? slugDe : slugEn;
  const current = german === (code === "de");
  if (!current && !showError) return null;

  const text = message("slug_generate", i18n.language);
  const locked = Boolean(readOnly || disabled);

  // Each slug comes from its own language's title; one without Latin letters takes the other's.
  const generate = async () => {
    let titles: Titles = {};
    if (id) {
      const query = `locale=all&draft=true&depth=0&select[${source}]=true`;
      const response = await fetch(
        `${config.serverURL}${config.routes.api}/${collectionSlug}/${id}?${query}`,
        { credentials: "include" },
      ).catch(() => null);
      if (!response?.ok) {
        toast.error(message("slug_generate_failed", i18n.language));
        return;
      }
      titles = (await response.json())[source] ?? {};
    }
    // The form may hold a newer title than the last save.
    titles[code] = getDataByPath<string>(source);
    const name = preferred && getDataByPath<string>(preferred)?.trim();
    const [de, en] = ["de", "en"].map((locale) =>
      slugify(name || titles[locale] || ""),
    );
    if (!de && !en) {
      toast.error(message("slug_ascii_format", i18n.language));
      return;
    }
    slugDe.setValue(de || en);
    slugEn.setValue(en || de);
  };

  return (
    <TextInput
      path={path}
      value={value ?? ""}
      onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
        setValue(event.target.value)
      }
      readOnly={locked}
      showError={showError}
      className={styles.slug}
      Label={
        <FieldLabel
          path={path}
          label={message(
            german === (code === "de") && (german || code === "en")
              ? "slug"
              : german
                ? "slug_de"
                : "slug_en",
            i18n.language,
          )}
        />
      }
      Error={<FieldError path={path} showError={showError} />}
      AfterInput={
        current && !locked ? (
          <button
            type="button"
            className={styles.generate}
            aria-label={text}
            title={text}
            onClick={generate}
          >
            <RefreshIcon />
          </button>
        ) : undefined
      }
    />
  );
}
