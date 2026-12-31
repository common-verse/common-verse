import type { Field, Plugin, SanitizedConfig } from "payload";
import { payloadTotp } from "payload-totp";
import { authenticated, isAdministrator } from "./collections/access";

const pluginOptions = {
  collection: "users",
  canAdministrate: ({ req }) => isAdministrator(req),
  // collections/access.ts holds back sessions that owe a code. The plugin's own wrapper
  // would also refuse visitors without an account and MCP keys.
  disableAccessWrapper: true,
  forceWhiteBackgroundOnQrCode: true,
  totp: { issuer: "The Poetry Project" },
} satisfies Parameters<typeof payloadTotp>[0];

const ownField = (field: Field): Field =>
  field.type === "ui" && field.name === "totpSecretUI"
    ? {
        ...field,
        admin: {
          ...field.admin,
          components: {
            Field: {
              path: "./components/SecondFactor#SecondFactorField",
              serverProps: { pluginOptions },
            },
          },
        },
      }
    : field;

/** payload-totp with our own forms: its six code boxes fail with autofill focus and Persian digits. */
export const secondFactor: Plugin = async (incoming) => {
  const config = await payloadTotp(pluginOptions)(incoming);
  const views = config.admin!.components!.views!;
  const meta = { title: "2FA" };
  const verify = {
    ...views.VerifyTOTP,
    Component: "./components/SecondFactor#VerifyCode",
    meta,
  };
  return {
    ...config,
    admin: {
      ...config.admin,
      components: {
        ...config.admin!.components,
        views: {
          ...views,
          SetupTOTP: { ...views.SetupTOTP, meta },
          SetupTOTPBackslash: { ...views.SetupTOTPBackslash, meta },
          VerifyTOTP: verify,
          VerifyTOTPBackslash: verify,
        },
      },
    },
    collections: config.collections!.map((collection) =>
      collection.slug === "users"
        ? { ...collection, fields: collection.fields.map(ownField) }
        : collection,
    ),
  };
};

/** Payload adds its edit locks after all plugins and opens them to every session. */
export function closeEditLocks(config: SanitizedConfig): SanitizedConfig {
  const locks = config.collections.find(
    ({ slug }) => slug === "payload-locked-documents",
  )!;
  Object.assign(locks.access, {
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: authenticated,
  });
  return config;
}
