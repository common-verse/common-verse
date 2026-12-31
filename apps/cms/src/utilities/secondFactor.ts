/** Persian and Arabic keyboards type their own digits; the check knows only 0 to 9. */
export const latinDigits = (value: string): string =>
  value
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 15))
    .replace(/\D/g, "");

/** `back` comes from the address, so anyone can write it: keep it only inside the admin panel. */
export function safeBackPath(
  back: string,
  adminRoute: string,
  origin: string,
): string {
  const url = URL.parse(back, origin);
  return url?.origin === origin &&
    (url.pathname === adminRoute || url.pathname.startsWith(`${adminRoute}/`))
    ? url.pathname + url.search
    : adminRoute;
}
