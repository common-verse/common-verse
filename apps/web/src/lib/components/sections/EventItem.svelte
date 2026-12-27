<script lang="ts">
  import { localizedPath, recordPath, type Locale } from "@poetry/i18n";
  import type { Event } from "@poetry/types";
  import { Heading } from "$lib/components/ui/heading";
  import { Link } from "$lib/components/ui/link";
  import EventFacts from "./EventFacts.svelte";

  let { event, locale }: { event: Event; locale: Locale } = $props();
  const href = $derived(localizedPath(locale, recordPath("events", event, locale)));
</script>

<article class="hover-grow">
  <Heading level={3}
    ><Link variant="heading" {href}>{event.title}</Link></Heading
  >
  <EventFacts {event} {locale} row />
  {#if event.description}<p>{event.description}</p>{/if}
</article>
