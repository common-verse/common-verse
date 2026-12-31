"use client";

import { Button, FieldLabel, useConfig, useTranslation } from "@payloadcms/ui";
import { message } from "@poetry/cms-ui";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { latinDigits, safeBackPath } from "../utilities/secondFactor";

interface Props {
  /** The endpoint of payload-totp that checks the code. */
  endpoint: "/verify-totp" | "/remove-totp";
  submitLabel: string;
  /** Where to go afterwards. Without it the page reloads. */
  back?: string;
  /** Further buttons beside the submit button. */
  children?: ReactNode;
}

/** One plain field, so that typing, pasting, autofill and correcting a code work as everywhere. */
export function CodeForm({ endpoint, submitLabel, back, children }: Props) {
  const { config } = useConfig();
  const { i18n, t } = useTranslation();
  const id = useId();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const field = event.currentTarget.elements.namedItem(
      "token",
    ) as HTMLInputElement;
    const token = latinDigits(field.value);
    const fail = (text: string) => {
      setError(text);
      setPending(false);
      field.focus();
      field.select();
    };
    // Every code sent counts towards the lock, so an incomplete one stays here.
    if (token.length !== 6) {
      fail(message("second_factor_code_help", i18n.language));
      return;
    }
    setError("");
    setPending(true);
    try {
      const response = await fetch(
        `${config.serverURL}${config.routes.api}${endpoint}`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        },
      );
      const result = await response.json();
      if (!result.ok) {
        fail(result.message || t("error:unspecific"));
        return;
      }
      // A full load, because the server decides anew what this session may see.
      if (back === undefined) window.location.reload();
      else
        window.location.replace(
          safeBackPath(back, config.routes.admin, window.location.origin),
        );
    } catch {
      fail(t("error:unspecific"));
    }
  };

  return (
    <form className="code-form" noValidate onSubmit={submit}>
      <div className={`field-type text${error ? " error" : ""}`}>
        <FieldLabel
          htmlFor={id}
          label={message("second_factor_code", i18n.language)}
        />
        <input
          aria-describedby={`${id}-help`}
          aria-invalid={Boolean(error)}
          autoComplete="one-time-code"
          autoFocus
          dir="ltr"
          id={id}
          inputMode="numeric"
          name="token"
          type="text"
        />
        <p id={`${id}-help`} role="alert">
          {error}
        </p>
      </div>
      <div className="code-form__controls">
        {children}
        <Button disabled={pending} margin={false} size="large" type="submit">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
