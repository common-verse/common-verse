import { expect, it } from "vitest";
import type { Event } from "@poetry/types";
import { eventProgramme, isUpcoming } from "./event-programme";

const now = new Date("2026-10-24T17:00:00Z");
const event = (
  id: number,
  startDate: string,
  extra: Partial<Event> = {},
): Event => ({
  id,
  title: `Event ${id}`,
  slugDe: `event-${id}`,
  slugEn: `event-${id}`,
  startDate,
  ...extra,
});
const today = event(1, "2026-10-24T08:00:00Z");
const next = event(2, "2026-11-01T12:00:00Z");
const past = event(3, "2026-10-23T12:00:00Z");

it("features the four nearest dates, keeps today active, and orders the archive newest first", () => {
  const older = event(4, "2026-09-01T12:00:00Z");
  const later = [5, 6, 7].map((id) => event(id, `2026-12-0${id}T12:00:00Z`));
  const programme = eventProgramme(
    [older, ...later, next, today, past],
    undefined,
    now,
  );
  expect(programme.features).toEqual([today, next, later[0], later[1]]);
  expect(programme.upcoming).toEqual([later[2]]);
  expect(programme.past).toEqual([past, older]);
});

it("puts chosen events first and fills up with the nearest dates", () => {
  const later = [5, 6, 7].map((id) => event(id, `2026-12-0${id}T12:00:00Z`));
  const programme = eventProgramme(
    [today, next, past, ...later],
    [later[2]!, past, today],
    now,
  );
  expect(programme.features).toEqual([later[2], today, next, later[0]]);
  expect(programme.upcoming).toEqual([later[1]]);
  expect(programme.past).toEqual([past]);
});

it("ends an event with its day in Berlin", () => {
  const workshop = event(1, "2026-11-01T09:00:00Z");
  expect(isUpcoming(workshop, new Date("2026-11-01T22:59:00Z"))).toBe(true);
  expect(isUpcoming(workshop, new Date("2026-11-01T23:00:00Z"))).toBe(false);
  expect(isUpcoming(event(2, "invalid"), now)).toBe(false);
});
