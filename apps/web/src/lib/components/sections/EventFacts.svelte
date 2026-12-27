<script lang="ts">
  import type { Locale } from "@poetry/i18n";
  import type { Event } from "@poetry/types";
  import { Fact, Facts } from "$lib/components/ui/facts";
  import { formatEventDate, formatEventTime } from "$lib/event-date";
  import { locationText } from "$lib/location";

  let {
    event,
    locale,
    row = false,
    size,
  }: {
    event: Pick<Event, "startDate" | "location">;
    locale: Locale;
    /** Side by side from tablets up. */
    row?: boolean;
    size?: "sm" | "md";
  } = $props();
  const place = $derived(locationText(event.location));
</script>

<Facts row={row && "wide"} {size} class="event-meta">
  {#if place}<Fact kind="place"><bdi>{place}</bdi></Fact>{/if}
  <Fact
    kind="date"
    second={{ kind: "time", text: formatEventTime(event.startDate, locale) }}
    ><time datetime={event.startDate}
      >{formatEventDate(event.startDate, locale)}</time
    ></Fact
  >
</Facts>
