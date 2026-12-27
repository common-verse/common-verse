<script lang="ts" module>
  import type { CartViewLine } from '$lib/shop'

  export type CartEntry =
    | { kind: 'line'; line: CartViewLine; fresh?: boolean; busy?: boolean }
    | { kind: 'undo'; product: string; quantity: number; title: string; titleLanguage: string | null }

  /** With handlers the drawer updates in place; without them every control is a form submit. */
  export interface CartHandlers {
    quantity: (line: CartViewLine, quantity: number) => void
    remove: (line: CartViewLine) => void
    undo: (entry: Extract<CartEntry, { kind: 'undo' }>) => void
    announce: (text: string) => void
  }
</script>

<script lang="ts">
  import { Minus, Plus, Trash2 } from 'lucide-svelte'
  import { localizedPath, type Locale } from '@poetry/i18n'
  import { Button } from '$lib/components/ui/button'
  import { Link } from '$lib/components/ui/link'
  import { formatNumber, formatPrice, isolate, maxQuantity, quantityPrice, titleAttributes } from '$lib/shop'
  import * as m from '../paraglide/messages.js'

  let { entries, locale, action, handlers, checkout = false }: {
    entries: CartEntry[]
    locale: Locale
    action: string
    handlers?: CartHandlers
    /** In the checkout: book details as § 312j Abs. 2 BGB asks, no links away, and the last book stays. */
    checkout?: boolean
  } = $props()
  const options = $derived({ locale })
  const removable = $derived(!checkout || entries.filter((entry) => entry.kind === 'line').length > 1)
  const title = (line: CartViewLine) => line.title ?? m.shop_not_available({}, options)
  const limitHint = (line: CartViewLine) =>
    line.stockLimited ? m.shop_stock_left({ count: formatNumber(line.max, locale) }, options) : m.shop_max_per_book({ max: formatNumber(maxQuantity, locale) }, options)

  function step(event: MouseEvent, line: CartViewLine, quantity: number) {
    if (!handlers) return
    event.preventDefault()
    // Any decrease is allowed, also from far above the stock; an increase stops at the limit.
    if (quantity >= 1 && (quantity < line.quantity || quantity <= line.max)) handlers.quantity(line, quantity)
    else if (quantity > line.quantity) handlers.announce(limitHint(line))
  }
  function remove(event: MouseEvent, line: CartViewLine) {
    if (!handlers) return
    event.preventDefault()
    handlers.remove(line)
  }
</script>

<ul class="cart-lines">
  {#each entries as entry (entry.kind === 'line' ? entry.line.id : `undo-${entry.product}`)}
    {#if entry.kind === 'line'}
      {@const line = entry.line}
      {@const atMax = line.max > 0 && line.quantity >= line.max}
      <li class={["cart-line book-line", { "hover-grow": line.slug && !checkout }]} id="line-{line.id}" data-fresh={entry.fresh ? '' : undefined} aria-busy={entry.busy ? 'true' : undefined}>
        <div class="book-line-cover">{#if line.cover}<img src={line.cover.url} alt="" width={line.cover.width} height={line.cover.height} loading="lazy" />{/if}</div>
        <div class="cart-line-text">
          {#if line.slug && !checkout}
            <Link variant="heading" class="cart-line-title" id="title-{line.id}" href={localizedPath(locale, `shop/${line.slug}`)} {...titleAttributes(line)}>{title(line)}</Link>
          {:else}
            <span class="cart-line-title" id="title-{line.id}" tabindex="-1" {...titleAttributes(line)}>{title(line)}</span>
          {/if}
          {#if line.author}<bdi class="cart-line-meta">{line.author}</bdi>{/if}
          {#if checkout && line.meta}<span class="cart-line-meta">{line.meta}</span>{/if}
        </div>
        {#if removable}<form class="cart-line-remove" method="post" {action}>
          <input type="hidden" name="action" value="remove" />
          <input type="hidden" name="item" value={line.id} />
          {#if line.available}
            <Button type="submit" variant="ghost" size="icon" class="text-muted-foreground" aria-label={m.shop_remove({}, options)}
              aria-describedby="title-{line.id}" onclick={(event) => remove(event, line)}><Trash2 aria-hidden="true" /></Button>
          {:else}
            <Button type="submit" variant={line.max > 0 ? 'ghost' : 'outline'} size="sm" aria-describedby="title-{line.id}"
              onclick={(event) => remove(event, line)}>{m.shop_remove({}, options)}</Button>
          {/if}
        </form>{/if}
        <p class="cart-line-total">
          {#if line.quantity > 1}<bdi class="cart-line-meta" dir="ltr">{quantityPrice(line.quantity, line.unitPrice, locale)}</bdi>{/if}
          <bdi class="price">{formatPrice(line.unitPrice * line.quantity, locale)}</bdi>
        </p>
        <div class="cart-line-controls">
          {#if line.max > 0}
            <form class="stepper" method="post" {action} role="group" aria-label={m.shop_quantity_of({ title: isolate(title(line)) }, options)}>
              <input type="hidden" name="action" value="update" />
              <input type="hidden" name="item" value={line.id} />
              <button class="hover-fade" type="submit" name="quantity" value={line.quantity - 1} aria-label={m.shop_decrease({}, options)}
                disabled={!handlers && line.quantity <= 1} aria-disabled={handlers && line.quantity <= 1 ? 'true' : undefined}
                onclick={(event) => step(event, line, line.quantity - 1)}><Minus size={18} aria-hidden="true" /></button>
              <output>{formatNumber(line.quantity, locale)}</output>
              <button class="hover-fade" type="submit" name="quantity" value={line.quantity + 1} aria-label={m.shop_increase({}, options)}
                disabled={!handlers && atMax} aria-disabled={handlers && atMax ? 'true' : undefined} aria-describedby={atMax ? `limit-${line.id}` : undefined}
                onclick={(event) => step(event, line, line.quantity + 1)}><Plus size={18} aria-hidden="true" /></button>
            </form>
          {/if}
        </div>
        {#if !line.available}
          <p class="cart-line-error">{line.max === 0 ? m.shop_sold_out_line({}, options) : m.shop_line_unavailable({}, options)}</p>
        {:else if atMax}
          <p class="cart-line-hint" id="limit-{line.id}">{limitHint(line)}</p>
        {/if}
      </li>
    {:else}
      <li class="cart-undo book-line">
        <span id="undo-text-{entry.product}">{m.shop_removed_line({ title: isolate(entry.title) }, options)}</span>
        <form method="post" {action}>
          <input type="hidden" name="action" value="add" />
          <input type="hidden" name="product" value={entry.product} />
          <input type="hidden" name="quantity" value={entry.quantity} />
          <Button type="submit" variant="outline" size="sm" id="undo-{entry.product}" aria-describedby="undo-text-{entry.product}"
            onclick={(event: MouseEvent) => { if (handlers) { event.preventDefault(); handlers.undo(entry) } }}>{m.shop_undo({}, options)}</Button>
        </form>
      </li>
    {/if}
  {/each}
</ul>

<style>
  .cart-lines { container-type: inline-size; display: grid; row-gap: var(--space-xs); margin: 0; padding: 0; list-style: none; }
  /* Every book is a card with its cover up to the edge; see .book-line. */
  .cart-line, .cart-undo { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-2xs); }
  .cart-line-hint, .cart-line-error { grid-column: 1 / -1; }
  .cart-line-text { display: grid; align-content: start; justify-items: start; gap: var(--space-3xs); min-inline-size: 0; }
  .cart-line-text:not(:has(+ .cart-line-remove)) { grid-column: 1 / -1; }
  /* The icon, not its tap area, lines up with the title and the prices. */
  .cart-line-remove { justify-self: end; block-size: 0; margin: calc(-1 * var(--space-2xs)) calc(-1 * var(--space-xs)) 0 0; }
  .cart-line :global(.cart-line-title) { font-family: var(--font-serif); line-height: var(--leading-heading); }
  /* The whole line opens the book; its buttons lie above that link. */
  .cart-line-remove, .stepper { position: relative; z-index: 1; }
  .cart-line-meta { font-size: var(--font-size-sm); color: var(--muted-foreground); }
  /* The last row: quantity on one side, prices on the other. */
  .cart-line-total { grid-area: 2 / 2; align-self: center; display: grid; justify-items: end; margin: 0; font-weight: 600; }
  .cart-line-total .cart-line-meta { font-weight: 400; }
  .cart-line-controls { grid-area: 2 / 1; display: flex; flex-wrap: wrap; align-items: center; align-self: end; gap: var(--space-3xs); }
  .cart-line-hint, .cart-line-error { margin: 0; font-size: var(--font-size-sm); }
  .cart-line-hint { color: var(--muted-foreground); }
  .cart-line-error { color: var(--error-text); font-weight: 600; }
  .stepper { display: inline-flex; align-items: center; border: 1px solid var(--input); border-radius: var(--radius-control); }
  .stepper button {
    display: grid; place-items: center; inline-size: 2.75rem; block-size: 2.75rem; padding: 0; border: 0; border-radius: var(--radius-control);
    background: none; color: var(--foreground); cursor: pointer; --hover-grow: var(--grow-icon);
  }
  .stepper button:is(:disabled, [aria-disabled='true']) { color: var(--muted-foreground); cursor: default; }
  /* Inside the button, so the ring does not cover the number. */
  .stepper button:focus-visible { outline-offset: calc(-1 * var(--ring-width)); }
  .stepper output { min-inline-size: 1.5rem; text-align: center; font-weight: 600; font-variant-numeric: tabular-nums; }
  /* Wide enough for the whole cover at the height of the card. */
  .cart-line { --book-line-cover: 8.5rem; }
  /* In a narrow list the last row runs below the cover, which keeps its shape. */
  @container (max-width: 26rem) {
    .cart-line { --book-line-cover: 7rem; }
    .cart-line .book-line-cover { block-size: 9.25rem; }
    .cart-line-text { min-block-size: 8.5rem; }
    .cart-line-controls, .cart-line-hint, .cart-line-error { margin-inline-start: calc(-1 * var(--book-line-cover)); }
  }
  .cart-undo { align-items: center; min-block-size: 0; padding: var(--space-xs) var(--space-sm); }
  /* The new line rises in and is briefly tinted; reduced motion keeps a still tint. */
  .cart-line[data-fresh]::before { content: ''; position: absolute; inset: 0; z-index: -1; background: var(--accent); }
  @media (prefers-reduced-motion: no-preference) {
    .cart-line[data-fresh]::before { animation: fresh-tint 1800ms var(--ease-fade) both; }
    .cart-line[data-fresh] > * { animation: fresh-in var(--motion-medium) var(--ease-move) backwards; }
  }
  @keyframes fresh-tint { to { opacity: 0; } }
  @keyframes fresh-in { from { opacity: 0; translate: 0 0.625rem; } }
</style>
