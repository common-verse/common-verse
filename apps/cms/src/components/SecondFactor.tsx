import type { UIFieldServerProps } from "payload";
import { TOTPField } from "payload-totp/rsc";
import type { ComponentProps } from "react";
import { RemoveSecondFactor } from "./RemoveSecondFactor";

/** The plugin's field, with our own dialog for removing one's own app: its dialog loses the first digit. */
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
