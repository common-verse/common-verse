import {
  getLocaleMetadata,
  isLocale,
  localizedPath,
  type Locale,
} from "@poetry/i18n";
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

export const isReceipt = (value: unknown): value is Receipt =>
  typeof value === "object" &&
  value !== null &&
  isLocale((value as Receipt).locale) &&
  Array.isArray((value as Receipt).lines);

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
  /** Cover addresses in the order of `receipt.lines`; the photographs may change, prices may not. */
  covers?: (string | null)[];
  siteURL: string;
  test: boolean;
}

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (character) => `&#${character.codePointAt(0)};`);
/** Keeps left-to-right codes and foreign titles in one piece inside right-to-left text. */
const isolate = (text: string) => `\u2068${text}\u2069`;

const sans =
  "'Avenir Next','Segoe UI',system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif";
const serif = "Georgia,'Times New Roman',serif";
const heading =
  "margin:0 0 12px;font-size:16px;line-height:1.4;font-weight:600";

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
  const intro = texts.intro;
  const steps: {
    state: "done" | "now" | "open";
    title: string;
    detail?: string;
  }[] = [
    { state: "done", title: texts.paid.replace("{date}", date) },
    { state: "now", title: texts.pack, detail: texts.packTime },
    { state: "open", title: texts.ship, detail: texts.shipTime },
  ];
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
    `${texts.status}: ${statusLink}`,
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
    steps
      .map(({ title, detail }) => (detail ? `${title} (${detail})` : title))
      .join("\n"),
    [`${texts.address}:`, ...addressLines].join("\n"),
    [
      "The Poetry Project e.V.",
      ...footer.map(([label, href]) => `${label}: ${href}`),
    ].join("\n"),
  ].join("\n\n");

  const row = (label: string, value: string, style = "") =>
    `<tr><td align="${start}" style="padding:8px 0 0;${style}">${label}</td><td align="${end}" style="padding:8px 0 0;white-space:nowrap;vertical-align:bottom;${style}">${value}</td></tr>`;
  const table = (content: string, attributes = "") =>
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"${attributes}>${content}</table>`;
  const book = (line: Receipt["lines"][number], index: number) => {
    const cover = order.covers?.[index];
    return table(
      `<tr>
<td class="shelf" width="112" height="144" style="width:112px;height:144px;border-radius:${start === "left" ? "7px 0 0 7px" : "0 7px 7px 0"};background-color:#dddcdc;overflow:hidden;font-size:0;line-height:0">${cover ? `<img src="${escape(cover)}" alt="" width="112" height="144" style="display:block;width:112px;height:144px;object-fit:cover">` : "&nbsp;"}</td>
<td style="padding:12px 16px;vertical-align:top">
${table(
  `<tr><td colspan="2" height="88" align="${start}" style="vertical-align:top;font-family:${serif};line-height:1.3"><bdi${line.titleLanguage ? ` lang="${escape(line.titleLanguage)}"` : ""}>${escape(line.title)}</bdi></td></tr>
${row(
  line.quantity > 1
    ? `<span class="muted" style="color:#545353;font-size:13px">${number(line.quantity)} × <bdi>${escape(price(line.price))}</bdi></span>`
    : "",
  `<strong style="font-weight:600">${escape(price(line.price * line.quantity))}</strong>`,
)}`,
)}
</td></tr>`,
      ` class="card" style="margin-bottom:12px;border:1px solid #dddcdc;border-radius:8px;border-collapse:separate;background-color:#fdfdfc"`,
    );
  };
  // The website's order steps, without its icons: email clients drop SVG.
  const dots = {
    done: [
      "reached",
      "border-color:#236432;background-color:#e7f8e8;color:#236432",
      "&#10003;",
    ],
    now: [
      "reached",
      "border-color:#236432;background-color:#e7f8e8;color:#236432",
      "&#9679;",
    ],
    open: ["ahead", "border-color:#d2d1d2;background-color:#efeeee", "&nbsp;"],
  } as const;
  const step = (
    { state, title, detail }: (typeof steps)[number],
    index: number,
  ) => {
    const [name, style, mark] = dots[state];
    const last = index === steps.length - 1;
    const line =
      state === "done"
        ? ["line-reached", "#236432"]
        : ["line-ahead", "#d2d1d2"];
    return `<tr>
<td width="32" align="center" style="width:32px;vertical-align:top"><div class="${name}" aria-hidden="true" style="width:24px;height:24px;border:2px solid;border-radius:50%;${style};font-size:14px;line-height:24px;text-align:center">${mark}</div>${last ? "" : `<div class="${line[0]}" style="width:2px;height:${detail ? 22 : 12}px;margin:2px auto;background-color:${line[1]};font-size:0;line-height:0">&nbsp;</div>`}</td>
<td align="${start}" style="padding:2px 12px 0;vertical-align:top"><strong style="font-weight:600">${escape(title)}</strong>${detail ? `<br><span class="muted" style="color:#545353;font-size:13px">${escape(detail)}</span>` : ""}</td>
</tr>`;
  };
  // Fixed copies of the website's colour tokens: email clients know neither variables nor OKLCH.
  const html = `<!doctype html>
<html lang="${locale}" dir="${direction}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${escape(subject)}</title>
<style>
@media (prefers-color-scheme: dark) {
  .page { background-color: #101010 !important; color: #fdfdfc !important; }
  .panel { background-color: #222222 !important; }
  .shelf { background-color: #3b3b3b !important; }
  .reached { border-color: #bdecc3 !important; background-color: #1b3520 !important; color: #bdecc3 !important; }
  .ahead { border-color: #4d4d4d !important; background-color: #282828 !important; }
  .line-reached { background-color: #bdecc3 !important; }
  .line-ahead { background-color: #4d4d4d !important; }
  .card { background-color: #2d2d2d !important; border-color: #4a4a4a !important; }
  .line { border-color: #4a4a4a !important; }
  .muted { color: #c2c1c2 !important; }
}
</style>
</head>
<body class="page" style="margin:0;padding:0;background-color:#fdfdfc;color:#101010">
${table(
  `<tr><td align="center" style="padding:32px 16px">
${table(
  `<tr><td align="${start}">
<div dir="ltr" style="display:inline-block;text-align:left;font-family:'Arial Black',Arial,sans-serif;font-size:19px;line-height:1.1;font-weight:900">the<br><span style="display:inline-block;width:2px;height:12px;margin-right:2px;background-color:#ff3d5e"></span>poetry<br>project</div>
<h1 style="margin:32px 0 8px;font-family:${serif};font-size:26px;line-height:1.2;font-weight:500;color:#ff3d5e">${escape(texts.title)}</h1>
<p style="margin:0">${escape(intro)}</p>
<p style="margin:4px 0 24px">${escape(texts.code)} <strong dir="ltr" style="display:inline-block;font-size:20px;font-weight:600;letter-spacing:1px;white-space:nowrap">${code}</strong></p>
${table(steps.map(step).join("\n"))}
<a href="${escape(statusLink)}" style="display:inline-block;margin-top:24px;padding:10px 20px;border-radius:6px;background-color:#e11147;color:#fdfdfc;font-weight:600;text-decoration:none">${escape(texts.status)}</a>
</td></tr>
<tr><td style="padding-top:32px">
${table(
  `<tr><td class="panel" style="padding:16px;border-radius:12px;background-color:#f0efef">
<h2 align="${start}" style="${heading}">${escape(texts.order)}</h2>
${receipt.lines.map(book).join("\n")}
${table(
  [
    ...totals.map(([label, value]) => row(escape(label), escape(value))),
    `<tr><td colspan="2" class="line" style="height:8px;border-bottom:1px solid #dddcdc;font-size:0;line-height:0">&nbsp;</td></tr>`,
    row(escape(texts.total), escape(price(order.amount)), "font-weight:600;"),
  ].join("\n"),
)}
${receipt.priceNote ? `<p class="muted" align="${start}" style="margin:12px 0 0;font-size:14px;color:#545353">${escape(receipt.priceNote)}</p>` : ""}
</td></tr>`,
  ` style="border-collapse:separate"`,
)}
</td></tr>
<tr><td align="${start}" style="padding-top:32px">
<h2 style="${heading}">${escape(texts.address)}</h2>
<p style="margin:0">${addressLines.map((line) => `<bdi>${escape(line)}</bdi>`).join("<br>")}</p>
</td></tr>
<tr><td align="${start}" style="padding-top:48px;font-size:14px">
<bdi>The Poetry Project e.V.</bdi><br>${footer
    .map(
      ([label, href]) =>
        `<a href="${escape(href)}" style="color:inherit;text-decoration:underline">${escape(label)}</a>`,
    )
    .join(" · ")}
</td></tr>`,
  ` style="max-width:520px;font-family:${sans};font-size:16px;line-height:1.5;font-variant-numeric:tabular-nums lining-nums"`,
)}
</td></tr>`,
  ` class="page" dir="${direction}" style="background-color:#fdfdfc;color:#101010"`,
)}
</body>
</html>`;
  return { subject, text, html };
}
