import type { Payload } from "payload";

const accounts = [
  { role: "admin", name: "Admin", key: "SEED_ADMIN" },
  { role: "editor", name: "Editor", key: "SEED_EDITOR" },
] as const;

/** Creates the test accounts named in the environment. Existing accounts keep their password. */
export async function seedAccounts(payload: Payload) {
  for (const { role, name, key } of accounts) {
    const email = process.env[`${key}_EMAIL`];
    const password = process.env[`${key}_PASSWORD`];
    if (!email && !password) continue;
    if (!email || !password)
      throw new Error(`Set both ${key}_EMAIL and ${key}_PASSWORD, or neither.`);
    const { totalDocs } = await payload.count({
      collection: "users",
      where: { email: { equals: email } },
      overrideAccess: true,
    });
    if (totalDocs) continue;
    await payload.create({
      collection: "users",
      data: { email, password, name, role },
      overrideAccess: true,
    });
    payload.logger.info(`Created the ${role} test account.`);
  }
}
