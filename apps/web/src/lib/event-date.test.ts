import { expect, it } from "vitest";
import {
  berlinDayStart,
  eventDaysAway,
  eventRelativeDate,
  formatEventDate,
  formatEventTime,
  shopFormatLocale,
} from "./event-date";

it("keeps events active for their entire Berlin calendar day", () => {
  const now = new Date("2026-10-24T21:59:59Z");
  expect(eventDaysAway("2026-10-24T06:00:00Z", now)).toBe(0);
  expect(eventRelativeDate("2026-10-24T06:00:00Z", "en", now)).toBe("today");
  expect(
    eventDaysAway("2026-10-24T06:00:00Z", new Date("2026-10-24T22:00:00Z")),
  ).toBe(-1);
  expect(eventRelativeDate("2026-10-23T06:00:00Z", "en", now)).toBeNull();
  expect(eventDaysAway("invalid", now)).toBeNull();
});

it("counts calendar days across daylight saving and localizes relative labels", () => {
  const now = new Date("2026-10-24T22:30:00Z");
  expect(eventDaysAway("2026-10-25T23:30:00Z", now)).toBe(1);
  expect(eventRelativeDate("2026-10-25T23:30:00Z", "de", now)).toBe("morgen");
  expect(eventRelativeDate("2026-11-01T12:00:00Z", "en", now)).toBeNull();
  expect(
    eventDaysAway("2026-03-29T22:30:00Z", new Date("2026-03-28T23:30:00Z")),
  ).toBe(1);
});

it("queries from Berlin midnight, using the offset before a clock change", () => {
  expect(berlinDayStart(new Date("2026-10-25T12:00:00Z"))).toBe(
    "2026-10-24T22:00:00.000Z",
  );
  expect(berlinDayStart(new Date("2026-03-29T12:00:00Z"))).toBe(
    "2026-03-28T23:00:00.000Z",
  );
});

it.each([
  ["de", "9. Januar 2027", "19:00 Uhr"],
  ["en", "January 9, 2027", "7:00 PM"],
  ["ar", "9 يناير 2027", "7:00 م"],
  ["fa", "19 دی 1405", "19:00"],
  ["uk", "9 січня 2027 р.", "19:00"],
  ["ku", "9ê rêbendana 2027an", "19:00"],
] as const)(
  "formats %s dates and times using the locale with Latin digits",
  (locale, day, time) => {
    const date = "2027-01-09T18:00:00Z";
    expect(formatEventDate(date, locale)).toBe(day);
    expect(formatEventTime(date, locale)).toBe(time);
  },
);

it("uses Berlin time, also in summer and past midnight", () => {
  expect(formatEventTime("2027-07-10T17:00:00Z", "de")).toBe("19:00 Uhr");
  expect(formatEventDate("2026-12-31T23:30:00Z", "de")).toBe("1. Januar 2027");
});

it.each([
  ["ar", "١"],
  ["fa", "۱"],
] as const)(
  "keeps %s shop numbers in the native numeral system",
  (locale, expected) => {
    expect(new Intl.NumberFormat(shopFormatLocale(locale)).format(1)).toBe(
      expected,
    );
  },
);
