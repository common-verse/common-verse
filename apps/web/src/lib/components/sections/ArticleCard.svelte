<script lang="ts">
  import { localizedPath, type Locale } from "@poetry/i18n";
  import type { Article } from "@poetry/types";
  import { Fact, Facts } from "$lib/components/ui/facts";
  import { Heading, type HeadingLevel } from "$lib/components/ui/heading";
  import { Link } from "$lib/components/ui/link";
  import { formatEventDate } from "$lib/event-date";
  import { mediaObject } from "$lib/homepage";

  let { article, locale, cmsUrl, eager = false, level = 2 }: {
    article: Article;
    locale: Locale;
    cmsUrl: string;
    eager?: boolean;
    level?: HeadingLevel;
  } = $props();
  const media = $derived(mediaObject(article.image));
</script>

<article class="article-card hover-grow">
  {#if media?.url}
    <!-- Decorative: the title follows. -->
    <img src={new URL(media.url, cmsUrl).href} alt="" width={media.width ?? 1200} height={media.height ?? 800} loading={eager ? "eager" : "lazy"} decoding="async" />
  {/if}
  <Heading {level} class="article-card-title"
    ><Link variant="heading" href={localizedPath(locale, `articles/${article.slug}`)}>{article.title}</Link></Heading
  >
  <p>{article.description}</p>
  {#if article.publishedAt}
    <Facts row size="sm" class="article-card-meta">
      <Fact kind="date"><time datetime={article.publishedAt}>{formatEventDate(article.publishedAt, locale)}</time></Fact>
    </Facts>
  {/if}
</article>

<style>
  .article-card {
    display: grid;
    grid-row: span 4;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: subgrid;
    row-gap: 0;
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
  .article-card > :global(:not(img)) {
    margin-inline: var(--space-card);
  }
  /* The picture fills the card up to its edges. */
  img {
    grid-row: 1;
    inline-size: 100%;
    block-size: auto;
    aspect-ratio: 16 / 10;
    object-fit: cover;
  }
  .article-card :global(.article-card-title) {
    grid-row: 2;
    margin-block: var(--space-card) 0;
    color: var(--primary);
    /* Pink on white has 3.4:1, enough for WCAG AA only from 24px on. */
    font-size: max(1.5rem, var(--font-size-lg));
    font-weight: 500;
    line-height: var(--leading-heading);
  }
  p {
    grid-row: 3;
    margin-block: var(--space-2xs) 0;
  }
  .article-card :global(.article-card-meta) {
    grid-row: 4;
    align-content: end;
    margin-block-start: var(--space-sm);
  }
</style>
