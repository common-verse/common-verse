"use client";

import {
  FieldError,
  FieldLabel,
  TextInput,
  useField,
  useFormFields,
  useLocale,
  useTranslation,
} from "@payloadcms/ui";
import { message } from "@poetry/cms-ui";
import type { TextFieldClientProps } from "payload";
import { useEffect, useState } from "react";
import { slugify } from "../collections/slugify";
import styles from "./SlugField.module.css";

interface Props extends TextFieldClientProps {
  /** The localized field that names the slug. */
  source: string;
  /** An unlocalized field that names it instead when filled, such as a pseudonym. */
  preferred?: string;
}

/**
 * One slug per language: German owns `slugDe`, English owns `slugEn`, and every other language
 * shows the English one read-only. Linked, the slug follows the title each time the editor
 * leaves it, even once public, because old links forward. Unlinked, it is written by hand.
 * The link is not stored: a slug that its title would not make opens unlinked.
 */
export function SlugField({ path, readOnly, source, preferred }: Props) {
  const { i18n } = useTranslation();
  const { code } = useLocale();
  const { value, setValue, showError, disabled } = useField<string>({ path });
  const { setValue: setSlugEn } = useField<string>({ path: "slugEn" });
  const [title, name, slugDe, slugEn] = useFormFields(([fields]) =>
    [source, preferred, "slugDe", "slugEn"].map((field) =>
      String((field && fields[field]?.value) || "").trim(),
    ),
  );

  const german = path === "slugDe";
  const own = code === (german ? "de" : "en");
  const fixed = Boolean(readOnly || disabled);
  // Another language's title cannot name this slug, but a pseudonym counts for all.
  const generated = slugify(name || (own ? title : ""));
  // Saving fills an empty English slug from the German one, so nobody wrote it by hand.
  const borrowed = slugEn === slugDe;

  const [unlinked, setUnlinked] = useState(
    () => own && Boolean(value) && value !== generated && (german || !borrowed),
  );
  const [followed, setFollowed] = useState(generated);
  // An error blocks publishing in every language, so it can be fixed in every language.
  const editable = !fixed && (unlinked || showError);

  const change = (next: string) => {
    setValue(next);
    if (german && borrowed) setSlugEn(next);
  };

  useEffect(() => {
    const leave = ({ target }: FocusEvent) => {
      const left =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement
          ? target.name
          : "";
      if (!left || (left !== source && left !== preferred)) return;
      if (fixed || unlinked) return;
      if (!generated || generated === value) return;
      if (!own && value !== followed) return;
      setFollowed(generated);
      change(generated);
    };
    document.addEventListener("focusout", leave);
    return () => document.removeEventListener("focusout", leave);
  });

  if (german === (code !== "de") && !editable) return null;

  const text = (key: Parameters<typeof message>[0]) =>
    message(key, i18n.language);
  const toggle = () => {
    setUnlinked(!editable);
    if (editable && generated) change(generated);
  };
  const linkLabel = text(editable ? "slug_link" : "slug_unlink");

  return (
    <TextInput
      path={path}
      value={value ?? ""}
      onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
        // Stays editable when the error it was opened for goes away while typing.
        setUnlinked(true);
        change(event.target.value);
      }}
      readOnly={!editable}
      showError={showError}
      className={styles.slug}
      Label={
        <FieldLabel
          path={path}
          label={text(own ? "slug" : german ? "slug_de" : "slug_en")}
        />
      }
      Error={<FieldError path={path} showError={showError} />}
      AfterInput={
        own && !fixed ? (
          <button
            type="button"
            className={styles.link}
            aria-label={linkLabel}
            title={linkLabel}
            onClick={toggle}
          >
            <LinkIcon broken={editable} />
          </button>
        ) : undefined
      }
    />
  );
}

/** Payload's link icon, and the same link broken, which Payload lacks. */
const LinkIcon = ({ broken }: { broken: boolean }) => (
  <svg
    aria-hidden="true"
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path
      d={
        broken
          ? "M7 13.33H5.67a3.33 3.33 0 0 1 0-6.66H7m6 0h1.33a3.33 3.33 0 0 1 0 6.66H13M10 3.5v2M7 4l.8 1.5M13 4l-.8 1.5M10 14.5v2M7.8 14.5 7 16m5.2-1.5L13 16"
          : "M8 13.33H6.67a3.33 3.33 0 0 1 0-6.66H8m4 0h1.33a3.33 3.33 0 0 1 0 6.66H12M7.33 10h5.34"
      }
    />
  </svg>
);
