"use client";

import { Button, Modal, useModal, useTranslation } from "@payloadcms/ui";
import { message } from "@poetry/cms-ui";
import { CodeForm } from "./CodeForm";

const slug = "remove-second-factor";

export function RemoveSecondFactor() {
  const { closeModal, isModalOpen, openModal } = useModal();
  const { i18n, t } = useTranslation();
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
            <CodeForm endpoint="/remove-totp" submitLabel={t("general:remove")}>
              <Button
                buttonStyle="secondary"
                margin={false}
                onClick={() => closeModal(slug)}
                size="large"
              >
                {t("general:cancel")}
              </Button>
            </CodeForm>
          </div>
        )}
      </Modal>
    </div>
  );
}
