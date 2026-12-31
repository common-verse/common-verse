import { MinimalTemplate } from "@payloadcms/next/templates";
import { message } from "@poetry/cms-ui";
import { redirect } from "next/navigation";
import type { AdminViewServerProps, UIFieldServerProps } from "payload";
import { TOTPField } from "payload-totp/rsc";
import type { ComponentProps } from "react";
import { owesCode } from "../collections/access";
import { CodeForm } from "./CodeForm";
import { RemoveSecondFactor } from "./RemoveSecondFactor";

/** Asks for the code after the password. Custom views are open to everyone, so it checks itself. */
export function VerifyCode({
  initPageResult: { req },
  searchParams,
}: AdminViewServerProps) {
  const { admin } = req.payload.config.routes;
  if (!req.user) redirect(`${admin}/login`);
  if (!owesCode(req)) redirect(admin);
  const { language } = req.i18n;
  const back = searchParams?.back;
  return (
    <MinimalTemplate>
      <h1>{message("second_factor_verify", language)}</h1>
      <p>{message("second_factor_verify_help", language)}</p>
      <CodeForm
        back={typeof back === "string" ? back : ""}
        endpoint="/verify-totp"
        submitLabel={req.t("general:confirm")}
      />
    </MinimalTemplate>
  );
}

/** The plugin's field, with our own dialog for removing one's own app. */
export function SecondFactorField(
  props: ComponentProps<typeof TOTPField> & UIFieldServerProps,
) {
  const { data, pluginOptions, user } = props;
  if (
    !user ||
    !("hasTotp" in user) ||
    !user.hasTotp ||
    user.id !== data?.id ||
    pluginOptions.forceSetup
  )
    return <TOTPField {...props} />;
  return (
    <>
      {/* `forceSetup` only hides the plugin's own button here. */}
      <TOTPField
        {...props}
        pluginOptions={{ ...pluginOptions, forceSetup: true }}
      />
      <RemoveSecondFactor />
    </>
  );
}
