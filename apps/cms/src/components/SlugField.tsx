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
import { LockIcon } from "@payloadcms/ui/icons/Lock";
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
  /** The source has one value for all languages, so it names the slug in each of them. */
  unlocalized?: boolean;
}

/**
 * One slug per language: German owns `slugDe`, English owns `slugEn`, and every other language
 * shows the English one read-only. A record with a single `slug` takes it from the German title
 * and shows it read-only in the other languages. Locked, the slug follows the title each time the editor
 * leaves it, even once public, because old links forward. Unlocked, it is written by hand.
 * The lock is not stored: a slug that its title would not make opens unlocked.
 */
export function SlugField({
  path,
  readOnly,
  source,
  preferred,
  unlocalized,
}: Props) {
  const single = path === "slug";
  const { i18n, t } = useTranslation();
  const { code } = useLocale();
  const { value, setValue, showError, disabled } = useField<string>({ path });
  const { setValue: setSlugEn } = useField<string>({
    path: single ? path : "slugEn",
  });
  const [title, name, slugDe, slugEn] = useFormFields(([fields]) =>
    [source, preferred, "slugDe", "slugEn"].map((field) =>
      String((field && fields[field]?.value) || "").trim(),
    ),
  );

  const german = path !== "slugEn";
  const own = unlocalized || code === (german ? "de" : "en");
  const fixed = Boolean(readOnly || disabled);
  // Another language's title cannot name this slug, unless a single slug is still missing.
  // A pseudonym counts for all.
  const generated = slugify(name || (own || (single && !value) ? title : ""));
  // Saving fills an empty English slug from the German one, so nobody wrote it by hand.
  const borrowed = !single && slugEn === slugDe;

  const [unlocked, setUnlocked] = useState(
    () => own && Boolean(value) && value !== generated && (german || !borrowed),
  );
  const [followed, setFollowed] = useState(generated);
  // An error blocks publishing in every language, so it can be fixed in every language.
  const editable = !fixed && (unlocked || showError);

  const change = (next: string) => {
    setValue(next);
    // Where a pseudonym may name both, they change at once: a slow save must not keep a slug of
    // the real name. Elsewhere the server decides, because it knows the English title.
    if (german && borrowed && preferred) setSlugEn(next);
  };

  useEffect(() => {
    const leave = ({ target }: FocusEvent) => {
      const left =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement
          ? target.name
          : "";
      if (!left || (left !== source && left !== preferred)) return;
      if (fixed || unlocked) return;
      if (!generated || generated === value) return;
      if (!own && value && value !== followed) return;
      setFollowed(generated);
      change(generated);
    };
    document.addEventListener("focusout", leave);
    return () => document.removeEventListener("focusout", leave);
  });

  if (!single && german === (code !== "de") && !editable) return null;

  const text = (key: Parameters<typeof message>[0]) =>
    message(key, i18n.language);
  const toggle = () => {
    setUnlocked(!editable);
    if (editable && generated) change(generated);
  };

  const lockLabel = t(editable ? "general:lock" : "general:unlock");

  return (
    <TextInput
      path={path}
      value={value ?? ""}
      onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
        // Stays editable when the error it was opened for goes away while typing.
        setUnlocked(true);
        change(event.target.value);
      }}
      readOnly={!editable}
      showError={showError}
      className={styles.slug}
      Label={
        <FieldLabel
          path={path}
          label={text(own || single ? "slug" : german ? "slug_de" : "slug_en")}
        />
      }
      Error={<FieldError path={path} showError={showError} />}
      AfterInput={
        own && !fixed ? (
          <button
            type="button"
            className={styles.lock}
            aria-label={lockLabel}
            title={lockLabel}
            onClick={toggle}
          >
            {editable ? <OpenLockIcon /> : <LockIcon />}
          </button>
        ) : undefined
      }
    />
  );
}

/** Payload's lock icon with an open shackle, which Payload lacks. */
const OpenLockIcon = () => (
  <svg
    aria-hidden="true"
    className="icon icon--lock"
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path className="stroke" d="M7.5 9.5V6a2.5 2.5 0 0 1 4.9-.7" />
    <path
      className="stroke"
      d="M13.5 9.5h-7a1 1 0 0 0-1 1V14a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1v-3.5a1 1 0 0 0-1-1Z"
    />
  </svg>
);
