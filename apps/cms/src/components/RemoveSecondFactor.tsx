"use client";

import {
  Button,
  FieldLabel,
  Modal,
  useConfig,
  useModal,
  useTranslation,
} from "@payloadcms/ui";
import { message } from "@poetry/cms-ui";
import { useState, type FormEvent } from "react";

const slug = "remove-second-factor";

export function RemoveSecondFactor() {
  const { closeModal, isModalOpen, openModal } = useModal();
  const { i18n } = useTranslation();
  const title = message("second_factor_remove", i18n.language);
  return (
    <div className="field-type">
      <Button
        buttonStyle="secondary"
        margin={false}
        onClick={() => openModal(slug)}
        size="medium"
      >
        {title}
      </Button>
      <Modal aria-label={title} className="confirmation-modal" slug={slug}>
        {isModalOpen(slug) && (
          <div className="confirmation-modal__wrapper">
            <div className="confirmation-modal__content">
              <h1>{title}</h1>
              <p>{message("second_factor_remove_help", i18n.language)}</p>
            </div>
            <RemoveForm onCancel={() => closeModal(slug)} />
          </div>
        )}
      </Modal>
    </div>
  );
}

function RemoveForm({ onCancel }: { onCancel: () => void }) {
  const { config } = useConfig();
  const { i18n, t } = useTranslation();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const field = event.currentTarget.elements.namedItem(
      "token",
    ) as HTMLInputElement;
    const token = field.value.replace(/\D/g, "");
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
        `${config.serverURL}${config.routes.api}/remove-totp`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        },
      );
      const result = await response.json();
      if (result.ok) window.location.reload();
      else fail(result.message || t("error:unspecific"));
    } catch {
      fail(t("error:unspecific"));
    }
  };

  return (
    <form className="code-form" noValidate onSubmit={submit}>
      <div className={`field-type text${error ? " error" : ""}`}>
        <FieldLabel
          htmlFor="second-factor-code"
          label={message("second_factor_code", i18n.language)}
        />
        <input
          aria-describedby="second-factor-error"
          aria-invalid={Boolean(error)}
          autoComplete="one-time-code"
          autoFocus
          dir="ltr"
          id="second-factor-code"
          inputMode="numeric"
          name="token"
          type="text"
        />
        <p id="second-factor-error" role="alert">
          {error}
        </p>
      </div>
      <div className="code-form__controls">
        <Button
          buttonStyle="secondary"
          margin={false}
          onClick={onCancel}
          size="large"
        >
          {t("general:cancel")}
        </Button>
        <Button disabled={pending} margin={false} size="large" type="submit">
          {t("general:remove")}
        </Button>
      </div>
    </form>
  );
}
