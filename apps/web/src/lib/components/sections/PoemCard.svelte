<script lang="ts">
  import { getLocaleMetadata, type Locale } from "@poetry/i18n";
  import { Fact, Facts } from "$lib/components/ui/facts";
  import { Heading, type HeadingLevel } from "$lib/components/ui/heading";
  import { Link } from "$lib/components/ui/link";
  import { languageName, type PoemTeaser } from "$lib/poems";
  import * as m from "../../../paraglide/messages.js";

  let {
    poem,
    locale,
    level = 2,
  }: { poem: PoemTeaser; locale: Locale; level?: HeadingLevel } = $props();
</script>

<!-- The poem takes the direction of the version it shows, the facts that of the page. -->
<article
  class="poem-card hover-grow"
  lang={poem.language}
  dir={getLocaleMetadata(poem.language).direction}
>
  <Heading {level} class="poem-card-title"
    ><Link variant="heading" href={poem.href}>{poem.title}</Link></Heading
  >
  <p class="excerpt">
    {#each poem.lines as line, index (index)}<span>{line}</span>{/each}
  </p>
  <Facts row size="sm" class="poem-card-meta"
    lang={locale}
    dir={getLocaleMetadata(locale).direction}
  >
    {#if poem.author}<Fact kind="person"><bdi lang={poem.author.lang}
          >{poem.author.name}</bdi
        ></Fact>{/if}
    {#if poem.year}<Fact kind="year"><bdi>{poem.year}</bdi></Fact>{/if}
    {#if poem.language !== locale}<Fact kind="original"><span
          >{languageName(poem.language, locale)}<span class="sr-only"
            >&nbsp;{m.poem_not_available({}, { locale })}</span
          ></span
        ></Fact>{/if}
  </Facts>
</article>

<style>
  .poem-card {
    display: grid;
    grid-row: span 3;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: subgrid;
    row-gap: 0;
    min-inline-size: 0;
    padding: var(--space-sm);
    background: var(--card);
    color: var(--card-foreground);
    border: 1px solid var(--border);
    border-radius: var(--radius-card);
    box-shadow: var(--shadow-card);
    overflow-wrap: anywhere;
  }
  /* Always one line, so every card starts alike; the poem's page shows a long title in full. */
  .poem-card :global(.poem-card-title) {
    overflow-x: clip;
    text-overflow: ellipsis;
    white-space: nowrap;
    margin: 0 0 var(--space-2xs);
    color: var(--primary);
    /* Pink on white has 3.4:1, enough for WCAG AA only from 24px on. */
    font-size: max(1.5rem, var(--font-size-md));
    font-weight: 500;
    line-height: var(--leading-heading);
  }
  .poem-card :global(.poem-card-meta) {
    align-content: end;
    margin-block-start: var(--space-sm);
  }
  .excerpt {
    align-self: start;
    margin: 0;
    padding-inline-start: var(--space-xs);
    font-size: var(--font-size-base);
    line-height: var(--leading-verse);
  }
</style>
