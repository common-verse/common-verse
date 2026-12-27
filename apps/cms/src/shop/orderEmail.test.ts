import { locales, localizedPath } from "@poetry/i18n";
import { expect, it } from "vitest";
import { orderEmail, type OrderEmail } from "./orderEmail";

const order = (
  receipt: Partial<OrderEmail["receipt"]> = {},
  rest: Partial<OrderEmail> = {},
): OrderEmail => ({
  code: "K7QD93FA",
  // Already the 28th in Berlin.
  createdAt: "2026-12-27T23:30:00.000Z",
  amount: 3850,
  receipt: {
    locale: "de",
    lines: [
      {
        title: "Flucht & <Traum>",
        titleLanguage: "de",
        quantity: 2,
        price: 1250,
      },
      { title: "شب", titleLanguage: "fa", quantity: 1, price: 900 },
    ],
    shipping: 450,
    priceNote: "Preisnotiz",
    ...receipt,
  },
  address: {
    firstName: "Mina",
    lastName: "Ahmadi",
    addressLine1: "Beispielweg 1",
    postalCode: "10115",
    city: "Berlin",
  },
  siteURL: "https://poetry.example",
  test: false,
  ...rest,
});

const spaces = (text: string) => text.replace(/[\u00a0\u202f]/g, " ");

it("lists code, books, sums, address and links", () => {
  const { subject, text } = orderEmail(order());
  expect(subject).toBe("Deine Bestellung K7QD-93FA");
  const plain = spaces(text).replace(/[\u2068\u2069]/g, "");
  for (const part of [
    "28. Dezember 2026",
    "Bestellcode: K7QD-93FA",
    "https://poetry.example/bestellstatus?code=K7QD93FA",
    "2 × Flucht & <Traum>: 25,00 €",
    "1 × شب: 9,00 €",
    "Zwischensumme: 34,00 €",
    "Versand (Deutschland): 4,50 €",
    "Gesamtsumme: 38,50 €",
    "Preisnotiz",
    "Mina Ahmadi\nBeispielweg 1\n10115 Berlin",
  ])
    expect(plain).toContain(part);
});

it("escapes everything a buyer or editor typed", () => {
  const { html } = orderEmail(
    order({}, { address: { firstName: "<img src=x>", city: "\"Berlin'" } }),
  );
  expect(html).not.toContain("<img");
  expect(html).not.toContain("<Traum>");
  expect(html).toContain("&#60;img src=x&#62;");
});

it.each([...locales])("writes a complete email in %s", (locale) => {
  const { subject, text, html } = orderEmail(order({ locale }));
  const rtl = locale === "ar" || locale === "fa";
  expect(html).toContain(
    `<html lang="${locale}" dir="${rtl ? "rtl" : "ltr"}">`,
  );
  expect(html).toContain(
    `https://poetry.example${localizedPath(locale, "order-status")}?code=K7QD93FA`,
  );
  expect(subject).toContain("K7QD-93FA");
  expect(subject + text + html).not.toMatch(
    /undefined|\{\w+\}(?!\s*\n?\s*[@.}])/,
  );
  expect(/[٠-٩]/.test(text)).toBe(locale === "ar");
  expect(/[۰-۹]/.test(text)).toBe(locale === "fa");
});

it("marks test orders", () => {
  expect(orderEmail(order({}, { test: true })).subject).toMatch(/^\[Test\] /);
});
