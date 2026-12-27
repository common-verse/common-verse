<script lang="ts" module>
  import { tv, type VariantProps } from 'tailwind-variants'
  import type {
    HTMLAnchorAttributes,
    HTMLButtonAttributes
  } from 'svelte/elements'

  export const buttonVariants = tv({
    base: 'hover-fade inline-flex shrink-0 items-center justify-center gap-fluid-2xs rounded-(--radius-control) text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
    variants: {
      variant: {
        default: 'bg-primary-fill text-primary-foreground [--hover-fill:transparent]',
        secondary:
          'bg-secondary text-secondary-foreground',
        outline:
          'border border-input bg-background text-foreground',
        ghost: 'text-foreground',
        destructive:
          'bg-destructive text-destructive-foreground [--hover-fill:transparent]'
      },
      size: {
        // 2px more above: centers capital letters, which the font sets slightly high.
        default: 'min-h-11 px-fluid-sm pt-[calc(0.5rem+2px)] pb-2',
        sm: 'min-h-9 px-fluid-xs pt-[calc(0.375rem+2px)] pb-1.5',
        lg: 'min-h-12 px-fluid-md pt-[calc(0.75rem+2px)] pb-3 [--hover-grow:var(--grow-large)]',
        // The one large call to action of a page, such as the newsletter.
        cta: 'text-md min-h-14 px-fluid-md pt-[calc(0.75rem+2px)] pb-3 [--hover-grow:var(--grow-large)]',
        icon: 'size-11 p-0 [--hover-grow:var(--grow-icon)]',
        'icon-sm': 'size-9 p-0 [--hover-grow:var(--grow-icon)]',
        'icon-lg': 'size-12 p-0 [--hover-grow:var(--grow-icon)]'
      }
    },
    defaultVariants: { variant: 'default', size: 'default' }
  })
  export type ButtonVariant = VariantProps<typeof buttonVariants>['variant']
  export type ButtonSize = NonNullable<
    VariantProps<typeof buttonVariants>['size']
  >
  export type ButtonProps = Omit<
    HTMLButtonAttributes & HTMLAnchorAttributes,
    'size'
  > & {
    variant?: ButtonVariant
    ref?: HTMLButtonElement | HTMLAnchorElement | null
  } & (
      | { size: 'icon' | 'icon-sm' | 'icon-lg'; 'aria-label': string }
      | { size?: 'default' | 'sm' | 'lg' | 'cta' }
    )
</script>

<script lang="ts">
  import { cn } from '$lib/utils'
  let {
    href,
    class: className,
    children,
    type = 'button',
    disabled = false,
    variant = 'default',
    size = 'default',
    ref = $bindable(null),
    onclick,
    ...restProps
  }: ButtonProps = $props()
</script>

{#if href !== undefined}
  <a
    {...restProps}
    bind:this={ref}
    data-slot="button"
    class={cn(buttonVariants({ variant, size }), className)}
    href={disabled ? undefined : href}
    aria-disabled={disabled || undefined}
    role={disabled ? 'link' : undefined}
    tabindex={disabled ? -1 : restProps.tabindex}
    onclick={(event) => {
      if (disabled) {
        event.preventDefault()
        return
      }
      onclick?.(event)
    }}
  >
    {@render children?.()}
  </a>
{:else}
  <button
    {...restProps}
    bind:this={ref}
    data-slot="button"
    class={cn(buttonVariants({ variant, size }), className)}
    {type}
    {disabled}
    {onclick}
  >
    {@render children?.()}
  </button>
{/if}
