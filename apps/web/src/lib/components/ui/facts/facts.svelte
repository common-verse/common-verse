<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "$lib/utils";

  let {
    as = "ul",
    row = false,
    size = "md",
    class: className,
    children,
    ...rest
  }: HTMLAttributes<HTMLElement> & {
    /** A `dl` where every fact has a term. */
    as?: "ul" | "dl";
    /** Side by side, wrapping only where the line is full, instead of one per line; "wide"
     * keeps one per line on phones. */
    row?: boolean | "wide";
    size?: "sm" | "md";
    children?: Snippet;
  } = $props();
</script>

<svelte:element
  this={as}
  {...rest}
  class={cn("facts", className)}
  class:row
  class:wide={row === "wide"}
  data-size={size}>{@render children?.()}</svelte:element
>

<style>
  .facts {
    --fact-gap: var(--space-2xs);
    --fact-pair-gap: var(--space-xs);
    display: grid;
    gap: var(--space-2xs);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  dl.facts {
    gap: var(--space-xs);
  }
  .facts[data-size="sm"] {
    gap: var(--space-3xs);
    font-size: var(--font-size-sm);
  }
  .facts.row {
    --fact-gap: var(--space-3xs);
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3xs) var(--space-xs);
  }
  @media (max-width: 39.99rem) {
    .facts.wide {
      flex-direction: column;
    }
  }
  /* In cards, close enough for name, year and language to share one line. */
  .facts.row[data-size="sm"] {
    --fact-pair-gap: var(--space-2xs);
    column-gap: var(--space-2xs);
  }
</style>
