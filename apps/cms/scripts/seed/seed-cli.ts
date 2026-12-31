import "../../src/env";
import { getPayload } from "payload";
import config from "../../src/payload.config";
import { assertLocalDatabase } from "./local-database";
import { seed } from "./seed";
import { seedAccounts } from "./seed-accounts";

// Without an option, or with the explicit --if-empty, only an empty CMS is filled.
const [option = "--if-empty", ...rest] = process.argv.slice(2);
if (rest.length || !["--if-empty", "--replace"].includes(option))
  throw new Error("Supported seed options: --if-empty or --replace");
const replace = option === "--replace";
if (replace) assertLocalDatabase();
else if (process.env.NODE_ENV === "production")
  throw new Error("Demo seeding is disabled in production.");
const payload = await getPayload({ config });
try {
  await seed(payload, { replace });
  await seedAccounts(payload);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await payload.destroy();
}
// Like Payload's CLI, explicitly exit after cleanup: adapter schema introspection
// can retain PostgreSQL handles even after destroy().
process.exit(process.exitCode ?? 0);
