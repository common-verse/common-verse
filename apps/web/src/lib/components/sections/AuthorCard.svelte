<script lang="ts">
  import type { Locale } from "@poetry/i18n";
  import { Fact, Facts } from "$lib/components/ui/facts";
  import { Heading, type HeadingLevel } from "$lib/components/ui/heading";
  import { Link } from "$lib/components/ui/link";

  let {
    name,
    lang,
    href,
    place,
    languages,
    picture,
    locale,
    level = 2,
  }: {
    name: string;
    /** The name's language: the page's, or German for the fallback name. */
    lang: Locale;
    href: string;
    place: string;
    /** The languages the author writes in, named in the page language. */
    languages?: string;
    /** The uploaded portrait, or else a drawn figure. */
    picture: string;
    locale: Locale;
    level?: HeadingLevel;
  } = $props();
</script>

<article class="author-card hover-grow">
  <!-- Decorative: the name follows. -->
  <img src={picture} alt="" width="400" height="400" loading="lazy" decoding="async" />
  <Heading {level} class="author-card-name"
    ><Link variant="heading" {href}><bdi {lang}>{name}</bdi></Link></Heading
  >
  <Facts size="sm" class="author-card-meta">
    <Fact kind="place"><bdi>{place}</bdi></Fact>
    {#if languages}<Fact kind="languages">{languages}</Fact>{/if}
  </Facts>
</article>

<style>
  .author-card {
    display: grid;
    grid-row: span 3;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: subgrid;
    min-inline-size: 0;
    padding-block-end: var(--space-card);
    background: var(--card);
    color: var(--card-foreground);
    border: 1px solid var(--border);
    border-radius: var(--radius-card);
    box-shadow: var(--shadow-card);
    overflow: clip;
    overflow-wrap: anywhere;
  }
  /* The picture fills the card up to its edges. */
  img {
    inline-size: 100%;
    block-size: auto;
    margin-block-end: var(--space-xs);
    aspect-ratio: 1;
    object-fit: cover;
    background: var(--avatar-background);
  }
  .author-card :global(.author-card-name) {
    margin: 0;
    padding-inline: var(--space-card);
    font-size: var(--font-size-md);
    font-weight: 500;
    line-height: var(--leading-heading);
  }
  .author-card :global(.author-card-meta) {
    align-content: start;
    margin-block-start: var(--space-2xs);
    padding-inline: var(--space-card);
  }
  /* On phones the picture stands beside the text, so that more people fit the screen; a carousel shows one at a time. */
  @media (max-width: 29.99rem) {
    :global(:is(.author-cards, .highlight-author)) .author-card {
      grid-row: auto;
      border-radius: var(--radius-card-small);
      grid-template-columns: 7rem minmax(0, 1fr);
      grid-template-rows: 1fr auto auto 1fr;
      column-gap: var(--space-card);
      padding-block-end: 0;
    }
    :global(:is(.author-cards, .highlight-author)) .author-card img {
      grid-row: 1 / -1;
      block-size: 100%;
      min-block-size: 7rem;
      margin: 0;
    }
    :global(:is(.author-cards, .highlight-author)) .author-card :global(.author-card-name) {
      grid-area: 2 / 2;
      padding-inline: 0 var(--space-card);
    }
    :global(:is(.author-cards, .highlight-author)) .author-card :global(.author-card-meta) {
      grid-area: 3 / 2;
      padding-inline: 0 var(--space-card);
    }
  }
</style>
