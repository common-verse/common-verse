import type { Payload } from "payload";

// The administrator comes first: Payload makes the first account one.
const accounts = [
  { role: "admin", name: "Admin", key: "SEED_ADMIN" },
  { role: "editor", name: "Editor", key: "SEED_EDITOR" },
] as const;

/** Creates the test accounts named in the environment. Existing accounts keep their password. */
export async function seedAccounts(payload: Payload) {
  const values = accounts.map(({ key, ...account }) => ({
    ...account,
    // Payload stores emails in lower case.
    email: process.env[`${key}_EMAIL`]?.trim().toLowerCase(),
    password: process.env[`${key}_PASSWORD`],
  }));
  if (values.every(({ email, password }) => !email && !password)) return;
  if (!values.every(({ email, password }) => email && password))
    throw new Error(
      "Set all of SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, SEED_EDITOR_EMAIL and SEED_EDITOR_PASSWORD, or none.",
    );
  for (const { role, name, email, password } of values) {
    const { totalDocs } = await payload.count({
      collection: "users",
      where: { email: { equals: email } },
      overrideAccess: true,
    });
    if (totalDocs) continue;
    await payload.create({
      collection: "users",
      data: { email: email!, password: password!, name, role },
      overrideAccess: true,
    });
    payload.logger.info(`Created the ${role} test account.`);
  }
}
