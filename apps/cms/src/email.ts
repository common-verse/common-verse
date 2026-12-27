import { nodemailerAdapter } from "@payloadcms/email-nodemailer";

/**
 * Any SMTP mailbox. Without SMTP_HOST and EMAIL_FROM the CMS runs but sends nothing:
 * Payload then only logs its own emails, and the shop skips order confirmations.
 */
export function smtpAdapter(
  environment: Record<string, string | undefined> = process.env,
) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, EMAIL_FROM } =
    environment;
  if (!SMTP_HOST || !EMAIL_FROM) return undefined;
  const port = Number(SMTP_PORT || 587);
  return nodemailerAdapter({
    defaultFromAddress: EMAIL_FROM,
    defaultFromName: "The Poetry Project",
    // A mail server that is down must not hold up the CMS start.
    skipVerify: true,
    transportOptions: {
      host: SMTP_HOST,
      port,
      secure: port === 465,
      // Never send the mailbox password over an unencrypted connection.
      requireTLS: Boolean(SMTP_USER) && port !== 465,
      ...(SMTP_USER ? { auth: { user: SMTP_USER, pass: SMTP_PASSWORD } } : {}),
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 30_000,
    },
  });
}
