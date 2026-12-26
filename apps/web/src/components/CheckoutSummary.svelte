<script lang="ts">
  import { onMount, tick, untrack } from 'svelte'
  import { Plus } from 'lucide-svelte'
  import type { Locale } from '@poetry/i18n'
  import { Button } from '$lib/components/ui/button'
  import { CartStore, checkout } from '$lib/cart.svelte'
  import { formatPrice, maxCartLines, titleAttributes, type CartView, type SummaryLine } from '$lib/shop'
  import CartLines from './CartLines.svelte'
  import ShopTotals from './ShopTotals.svelte'
  import * as m from '../paraglide/messages.js'

  let { locale, view: initialView, books, cartPath }: {
    locale: Locale
    view: CartView
    /** Every book for sale; those already in the order are left out below. */
    books: SummaryLine[]
    /** Without JavaScript the controls post there. */
    cartPath: string
  } = $props()
  const options = $derived({ locale })
  let root: HTMLElement
  let hydrated = $state(false)

  const cart = untrack(() => new CartStore({
    locale,
    view: initialView,
    // Emptied or blocked meanwhile, e.g. in another tab: the cart page explains it.
    onapply: (next) => { if (!next.lines.length || next.checkout !== 'ready') location.assign(cartPath) },
    focusFallback: () => root.focus(),
  }))
  const view = $derived(cart.view!)
  // A removed book is offered by its undo row, not twice.
  const shown = $derived(new Set(cart.entries.map((entry) => (entry.kind === 'line' ? entry.line.product : entry.product))))
  const more = $derived(view.lines.length < maxCartLines ? books.filter((book) => !shown.has(book.id)) : [])

  onMount(() => {
    checkout.cart = cart
    hydrated = true
    return () => { checkout.cart = null }
  })

  async function add(event: SubmitEvent, book: SummaryLine) {
    event.preventDefault()
    const line = await cart.add(book.id)
    if (!line) return
    cart.announce(m.shop_status_added({}, options))
    await tick()
    document.getElementById(`title-${line}`)?.focus()
  }
</script>

<!-- Inert while a payment starts, so the amount cannot change under it. -->
<div class="checkout-books" tabindex="-1" bind:this={root} inert={checkout.paying}>
  <CartLines entries={cart.entries} {locale} action={cartPath} handlers={hydrated ? cart.handlers : undefined} checkout />
  <ShopTotals {locale} subtotal={view.subtotal} shipping={view.shipping} note={view.priceNote} />
  {#if more.length}
    <section class="more-books" aria-labelledby="more-books">
      <h3 id="more-books">{m.shop_more_books({}, options)}</h3>
      <ul>
        {#each more as book (book.id)}
          <li>
            <div class="more-cover">{#if book.cover}<img src={book.cover} alt="" width="56" height="56" loading="lazy" />{/if}</div>
            <div class="more-text">
              <span class="more-title" id="more-{book.id}" {...titleAttributes(book)}>{book.title}</span>
              <bdi class="price">{formatPrice(book.unitPrice ?? 0, locale)}</bdi>
            </div>
            <form method="post" action={cartPath} onsubmit={(event) => add(event, book)}>
              <input type="hidden" name="action" value="add" />
              <input type="hidden" name="product" value={book.id} />
              <input type="hidden" name="quantity" value="1" />
              <Button type="submit" variant="outline" size="sm" aria-describedby="more-{book.id}"><Plus aria-hidden="true" />{m.shop_add_more({}, options)}</Button>
            </form>
          </li>
        {/each}
      </ul>
    </section>
  {/if}
  <p class="sr-only" role="status">{cart.status}</p>
</div>

<style>
  .checkout-books { display: grid; gap: var(--space-sm); }
  .checkout-books:focus { outline: none; }
  .more-books { display: grid; gap: var(--space-xs); margin-block-start: var(--space-sm); }
  h3 { margin: 0; font-family: var(--font-sans); font-size: var(--font-size-base); font-weight: 700; }
  ul { display: grid; gap: var(--space-xs); margin: 0; padding: 0; list-style: none; }
  li { display: grid; grid-template-columns: 3.5rem minmax(0, 1fr); align-items: center; gap: var(--space-2xs) var(--space-sm); }
  .more-cover { display: grid; place-items: center; aspect-ratio: 1; padding: var(--space-3xs); border-radius: 0.5rem; corner-shape: squircle; background: var(--background); }
  .more-cover img { display: block; inline-size: 100%; block-size: 100%; object-fit: contain; }
  .more-text { display: grid; gap: var(--space-3xs); min-inline-size: 0; overflow-wrap: anywhere; }
  .more-title { justify-self: start; font-family: var(--font-serif); line-height: 1.3; }
  .more-text .price { font-size: var(--font-size-sm); color: var(--muted-foreground); }
  /* Under the text: long titles keep their width, and the button stays put while the page streams in. */
  li form { grid-column: 2; }
</style>
