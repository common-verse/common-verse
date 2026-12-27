<script lang="ts" module>
  import {
    Barcode,
    BookCheck,
    Building2,
    Cake,
    Calendar,
    Clock,
    CreditCard,
    Feather,
    Files,
    Globe,
    Languages,
    Mail,
    MapPin,
    PenLine,
    Truck,
    UserRound,
  } from "lucide-svelte";

  /** One icon per kind of fact, so that the same fact looks the same on every page. */
  const icons = {
    person: UserRound,
    place: MapPin,
    /* A day, such as that of an event; the year of a work has its own icon. */
    date: Calendar,
    time: Clock,
    year: BookCheck,
    birth: Cake,
    original: Feather,
    translator: PenLine,
    languages: Languages,
    website: Globe,
    email: Mail,
    pages: Files,
    publisher: Building2,
    isbn: Barcode,
    delivery: Truck,
    payment: CreditCard,
  };
  export type FactKind = keyof typeof icons;
</script>

<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    kind,
    term,
    children,
    second,
  }: {
    /** Left out where the text brings its own mark, such as the logo of a card. */
    kind?: FactKind;
    /** The label above the fact, in a list with `as="dl"`. */
    term?: string;
    children?: Snippet;
    /** A fact that always shares the line with this one, such as the time of a date. */
    second?: { kind: FactKind; text: string };
  } = $props();
</script>

{#snippet item(kind: FactKind | undefined, content: Snippet | string | undefined)}
  {@const Icon = kind && icons[kind]}
  <span class="item" class:plain={!kind}
    >{#if Icon}<Icon aria-hidden="true" />{/if}<span class="text"
      >{#if typeof content === "string"}{content}{:else}{@render content?.()}{/if}</span
    ></span
  >
{/snippet}

{#snippet fact()}{@render item(kind, children)}{#if second}{" "}{@render item(second.kind, second.text)}{/if}{/snippet}

{#if term}
  <div><dt>{term}</dt><dd class:pair={second}>{@render fact()}</dd></div>
{:else}
  <li class:pair={second}>{@render fact()}</li>
{/if}

<style>
  dd {
    margin: 0;
  }
  .pair {
    display: flex;
    gap: var(--fact-pair-gap);
    flex-wrap: wrap;
  }
  .item {
    --icon: max(0.875rem, 1.1em);
    display: grid;
    grid-template-columns: var(--icon) minmax(0, 1fr);
    column-gap: var(--fact-gap);
    line-height: var(--leading-text);
  }
  .plain {
    grid-template-columns: minmax(0, 1fr);
  }
  dt {
    font-size: var(--font-size-sm);
    color: var(--muted-foreground);
  }
  .item > :global(svg) {
    inline-size: var(--icon);
    block-size: 1lh;
    stroke-width: 1.75;
  }
  .text {
    display: block;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }
  .text :global(a) {
    display: inline-block;
    position: relative;
    text-decoration: underline;
    text-underline-offset: 0.16em;
  }
  /* A larger target than the text itself. */
  .text :global(a::after) {
    content: "";
    position: absolute;
    inset-block: -0.625rem;
    inset-inline: 0;
  }
  /* The icon stands exactly in the middle of the first line's capitals, without the
     browser's rounding of the line box. */
  @supports (text-box: trim-both cap alphabetic) {
    .item:not(.plain) {
      padding-block: calc((1lh - 1cap) / 2);
    }
    .item > :global(svg) {
      block-size: var(--icon);
      margin-block: calc((1cap - var(--icon)) / 2);
    }
    :not(.plain) > .text {
      text-box: trim-both cap alphabetic;
    }
  }
</style>
