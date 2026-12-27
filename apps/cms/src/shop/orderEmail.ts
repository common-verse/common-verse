import { getLocaleMetadata, localizedPath, type Locale } from "@poetry/i18n";
import { orderEmailTexts } from "./orderEmailTexts";

/** What the buyer ordered, as shown when they paid: later edits to a book must not change it. */
export interface Receipt {
  locale: Locale;
  lines: {
    title: string;
    titleLanguage: string | null;
    quantity: number;
    price: number;
  }[];
  shipping: number;
  priceNote: string | null;
}

export interface OrderEmail {
  code: string;
  createdAt: string;
  amount: number;
  receipt: Receipt;
  address: Partial<
    Record<
      | "firstName"
      | "lastName"
      | "company"
      | "addressLine1"
      | "addressLine2"
      | "postalCode"
      | "city",
      string | null
    >
  >;
  siteURL: string;
  test: boolean;
}

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (character) => `&#${character.codePointAt(0)};`);
/** Keeps left-to-right codes and foreign titles in one piece inside right-to-left text. */
const isolate = (text: string) => `\u2068${text}\u2069`;

// The shop keeps each locale's own digits, like the website.
const formatLocale = (locale: Locale) =>
  locale === "ar"
    ? "ar-u-nu-arab"
    : locale === "fa"
      ? "fa-u-nu-arabext"
      : locale;

/** The order confirmation as email clients need it: inline styles, tables and a plain-text twin. */
export function orderEmail(order: OrderEmail) {
  const { receipt, address } = order;
  const { locale } = receipt;
  const texts = orderEmailTexts[locale];
  const { direction } = getLocaleMetadata(locale);
  const [start, end] =
    direction === "rtl" ? ["right", "left"] : ["left", "right"];
  const price = (cents: number) =>
    new Intl.NumberFormat(formatLocale(locale), {
      style: "currency",
      currency: "EUR",
    }).format(cents / 100);
  const number = (value: number) =>
    new Intl.NumberFormat(formatLocale(locale)).format(value);
  const date = new Intl.DateTimeFormat(formatLocale(locale), {
    dateStyle: "long",
    timeZone: "Europe/Berlin",
  }).format(new Date(order.createdAt));
  const link = (path: string) =>
    new URL(localizedPath(locale, path), order.siteURL).href;

  const code = `${order.code.slice(0, 4)}-${order.code.slice(4)}`;
  const subject = `${order.test ? "[Test] " : ""}${texts.subject.replace("{code}", code)}`;
  const intro = texts.intro.replace("{date}", date);
  const statusLink = link(`order-status?code=${order.code}`);
  const footer = [
    [texts.terms, link("terms")],
    [texts.contact, link("contact")],
    [texts.legal, link("legal")],
  ] as const;
  const subtotal = receipt.lines.reduce(
    (sum, line) => sum + line.price * line.quantity,
    0,
  );
  const totals = [
    [texts.subtotal, price(subtotal)],
    [texts.shipping, price(receipt.shipping)],
  ] as const;
  const addressLines = [
    [address.firstName, address.lastName].filter(Boolean).join(" "),
    address.company,
    address.addressLine1,
    address.addressLine2,
    [address.postalCode, address.city].filter(Boolean).join(" "),
  ].filter((line): line is string => Boolean(line));

  const text = [
    texts.title,
    intro,
    `${texts.code}: ${code}`,
    `${texts.status}: ${statusLink}\n${texts.statusHint}`,
    [
      `${texts.order}:`,
      ...receipt.lines.map(
        (line) =>
          `${number(line.quantity)} × ${isolate(line.title)}: ${price(line.price * line.quantity)}`,
      ),
      ...totals.map(([label, value]) => `${label}: ${value}`),
      `${texts.total}: ${price(order.amount)}`,
      ...(receipt.priceNote ? [receipt.priceNote] : []),
    ].join("\n"),
    [`${texts.address}:`, ...addressLines].join("\n"),
    texts.next,
    [
      "The Poetry Project e.V.",
      ...footer.map(([label, href]) => `${label}: ${href}`),
    ].join("\n"),
  ].join("\n\n");

  const row = (label: string, value: string, style = "") =>
    `<tr><td align="${start}" style="padding:6px 0;${style}">${label}</td><td align="${end}" style="padding:6px 0;white-space:nowrap;vertical-align:top;${style}">${value}</td></tr>`;
  const strong = "font-size:18px;font-weight:700;";
  const heading = (label: string) =>
    `<h2 style="margin:32px 0 8px;font-size:16px;line-height:1.4;font-weight:700">${escape(label)}</h2>`;
  const html = `<!doctype html>
<html lang="${locale}" dir="${direction}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${escape(subject)}</title>
<style>
.muted { color: #5c5c5c; }
.line td { border-top: 1px solid #dcdcdc; }
.box { border: 1px solid #dcdcdc; }
@media (prefers-color-scheme: dark) {
  .page { background-color: #101010 !important; color: #fdfdfb !important; }
  .muted, .muted a { color: #b4b4b4 !important; }
  .line td, .box { border-color: #3c3c3c !important; }
}
</style>
</head>
<body class="page" style="margin:0;padding:0;background-color:#fdfdfb;color:#101010">
<table role="presentation" class="page" width="100%" cellpadding="0" cellspacing="0" border="0" dir="${direction}" style="background-color:#fdfdfb;color:#101010">
<tr><td align="center" style="padding:32px 20px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;font-family:Inter,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.5;font-variant-numeric:tabular-nums">
<tr><td align="${start}">
<p dir="ltr" align="${start}" style="margin:0 0 32px;font-size:18px;line-height:1.05;font-weight:800">the<br>poetry<br>project</p>
<h1 style="margin:0 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.2;font-weight:400">${escape(texts.title)}</h1>
<p style="margin:0 0 24px">${escape(intro)}</p>
<table role="presentation" class="box" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-radius:16px;border-collapse:separate">
<tr><td align="center" style="padding:20px">
<p class="muted" style="margin:0;font-size:14px">${escape(texts.code)}</p>
<p dir="ltr" style="margin:4px 0 16px;font-size:28px;line-height:1.3;font-weight:700;letter-spacing:2px">${code}</p>
<a href="${escape(statusLink)}" style="display:inline-block;padding:12px 20px;border-radius:12px;background-color:#ff3d5e;color:#101010;font-weight:700;text-decoration:none">${escape(texts.status)}</a>
<p class="muted" style="margin:12px 0 0;font-size:14px">${escape(texts.statusHint)}</p>
</td></tr>
</table>
${heading(texts.order)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${receipt.lines
  .map((line) =>
    row(
      `${number(line.quantity)} × <bdi${line.titleLanguage ? ` lang="${escape(line.titleLanguage)}"` : ""}>${escape(line.title)}</bdi>`,
      escape(price(line.price * line.quantity)),
    ),
  )
  .join("\n")}
</table>
<table role="presentation" class="line" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px">
${totals.map(([label, value]) => row(escape(label), escape(value))).join("\n")}
${row(escape(texts.total), escape(price(order.amount)), strong)}
</table>
${receipt.priceNote ? `<p class="muted" style="margin:8px 0 0;font-size:14px">${escape(receipt.priceNote)}</p>` : ""}
${heading(texts.address)}
<p style="margin:0">${addressLines.map((line) => `<bdi>${escape(line)}</bdi>`).join("<br>")}</p>
<p style="margin:32px 0 0">${escape(texts.next)}</p>
<p class="muted" style="margin:40px 0 0;font-size:14px"><bdi>The Poetry Project e.V.</bdi><br>${footer
    .map(
      ([label, href]) =>
        `<a href="${escape(href)}" class="muted" style="text-decoration:underline">${escape(label)}</a>`,
    )
    .join(" · ")}</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
  return { subject, text, html };
}
