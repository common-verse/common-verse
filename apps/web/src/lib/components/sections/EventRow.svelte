<script lang="ts">
  import { localizedPath, recordPath, type Locale } from '@poetry/i18n';
  import type { Event } from '@poetry/types';
  import { Heading } from '$lib/components/ui/heading';
  import { Link } from '$lib/components/ui/link';
  import { Badge } from '$lib/components/ui/badge';
  import { eventRelativeDate } from '$lib/event-date';
  import EventFacts from './EventFacts.svelte';

  let { event, locale, now }: {
    event: Event; locale: Locale; now: Date;
  } = $props();
  const status = $derived(eventRelativeDate(event.startDate, locale, now));
</script>

<article class="event-row hover-grow">
  <EventFacts {event} {locale} size="sm" />
  <div class="event-row-copy event-summary">
    {#if status}<Badge class="event-status">{status}</Badge>{/if}
    <Heading level={3} variant="title" style={`view-transition-name: event-title-${event.id}`}><Link variant="heading" href={localizedPath(locale, recordPath('events', event, locale))}>{event.title}</Link></Heading>
    {#if event.description}<p style={`view-transition-name: event-description-${event.id}`}>{event.description}</p>{/if}
  </div>
</article>

<style>
  .event-row { min-inline-size: 0; display: grid; grid-template-columns: minmax(0, var(--event-date-width)) minmax(0, 1fr); gap: var(--event-column-gap); align-items: start; padding-block: var(--space-md); }
  .event-row-copy { min-inline-size: 0; overflow-wrap: anywhere; }
  .event-row-copy :global(.event-status) { margin-block-end: var(--space-xs); }
  @media (max-width: 36rem) {
    .event-row { grid-template-columns: minmax(0, 1fr); }
  }
</style>
