import type { Access, PayloadRequest } from "payload";

const hasRole = ({ user }: PayloadRequest, ...roles: string[]): boolean =>
  user?.collection === "users" && roles.includes(user.role);

// Sessions verified with a code, and API keys, which have no second factor.
const verifiedStrategies = ["totp", "api-key", "mcp-api-key"];

/** A session that has only the password of an account with an authenticator app. */
const owesCode = ({ user }: PayloadRequest): boolean => {
  if (user?.collection !== "users" || !user.hasTotp) return false;
  // Payload sets the strategy on every request but leaves it out of the type.
  const { _strategy } = user as { _strategy?: string };
  return !verifiedStrategies.includes(_strategy ?? "");
};

export const isAdministrator = (req: PayloadRequest): boolean =>
  hasRole(req, "admin") && !owesCode(req);

export const isEditor = (req: PayloadRequest): boolean =>
  hasRole(req, "admin", "editor") && !owesCode(req);

/** Opens the admin panel also while the code is owed, because it shows the form for it. */
export const adminPanel = ({ req }: { req: PayloadRequest }): boolean =>
  hasRole(req, "admin", "editor");

export const administrator: Access = ({ req }) => isAdministrator(req);
export const authenticated: Access = ({ req }) => isEditor(req);

export const administratorOrSelf: Access = ({ req }) => {
  if (isAdministrator(req)) return true;
  if (!isEditor(req)) return false;
  return { id: { equals: req.user!.id } };
};

export const administratorOrEditors: Access = ({ req }) => {
  if (isAdministrator(req)) return true;
  if (!isEditor(req)) return false;
  return { role: { equals: "editor" } };
};

export const publishedOrAuthenticated: Access = ({ req }) => {
  if (isEditor(req)) return true;
  return { _status: { equals: "published" } };
};
