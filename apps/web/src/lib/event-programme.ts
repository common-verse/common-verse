import type { Event, FeaturedPage } from "@poetry/types";
import { eventDaysAway } from "./event-date";
import { fillList } from "./featured-list";

/** Has a title in this language, and its day in Berlin is not over. */
export const isUpcoming = (event: Event, now = new Date()) =>
  Boolean(event.title?.trim()) &&
  (eventDaysAway(event.startDate, now) ?? -1) >= 0;

/** The events page: its featured list first, then the other events by date. */
export function eventProgramme(
  events: Event[],
  featured: FeaturedPage<"events">["featured"],
  now = new Date(),
) {
  const available = events.filter(
    (event) =>
      event.title?.trim() &&
      event._status !== "draft" &&
      eventDaysAway(event.startDate, now) !== null,
  );
  const upcoming = available
    .filter((event) => isUpcoming(event, now))
    .sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate));
  const past = available
    .filter((event) => !isUpcoming(event, now))
    .sort((a, b) => Date.parse(b.startDate) - Date.parse(a.startDate));
  const features = fillList(featured, upcoming, (event) =>
    isUpcoming(event, now),
  );
  const shown = new Set(features.map(({ id }) => id));
  return {
    features,
    upcoming: upcoming.filter((event) => !shown.has(event.id)),
    past,
  };
}
