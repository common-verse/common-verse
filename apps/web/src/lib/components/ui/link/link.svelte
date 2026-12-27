<script lang="ts" module>
  import type { HTMLAnchorAttributes } from 'svelte/elements'
  export type LinkVariant = 'inline' | 'standalone' | 'subtle' | 'heading'
  export type LinkProps = HTMLAnchorAttributes & {
    href: string
    variant?: LinkVariant
    ref?: HTMLAnchorElement | null
  }
</script>

<script lang="ts">
  import { cn } from '$lib/utils'
  let {
    href,
    variant = 'inline',
    class: className,
    children,
    ref = $bindable(null),
    ...restProps
  }: LinkProps = $props()
</script>

<a
  {...restProps}
  bind:this={ref}
  {href}
  data-slot="link"
  data-variant={variant}
  class={cn(className)}
>
  {@render children?.()}
</a>

<style>
  a {
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 0.2em;
    overflow-wrap: anywhere;
  }
  a[data-variant='standalone'] {
    display: inline-flex;
    align-items: center;
    gap: var(--space-3xs);
    font-weight: 600;
  }
  a[data-variant='standalone'] > :global(svg) {
    inline-size: 1.25rem;
    block-size: 1.25rem;
  }
  a[data-variant='subtle'] {
    color: var(--muted-foreground);
  }
  /* A box of its own, so that it can grow; stretched over a card, the card grows instead. */
  a[data-variant='heading'] {
    display: inline-block;
  }
  :global(.hover-grow) a[data-variant='heading'] {
    display: inline;
  }
  a:focus-visible {
    outline: var(--ring-width) solid var(--ring);
    outline-offset: var(--ring-gap);
  }
</style>
