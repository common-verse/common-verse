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
  <ShopTotals {locale} subtotal={view.subtotal} shipping={view.shipping} note={view.priceNote} short />
  {#if more.length}
    <section class="more-books" aria-labelledby="more-books">
      <h3 id="more-books">{m.shop_more_books({}, options)}</h3>
      <ul>
        {#each more as book (book.id)}
          <li class="book-line">
            <div class="book-line-cover">{#if book.cover}<img src={book.cover} alt="" width="56" height="56" loading="lazy" />{/if}</div>
            <span class="book-line-title" id="more-{book.id}" {...titleAttributes(book)}>{book.title}</span>
            {#if book.author}<bdi class="book-line-meta">{book.author}</bdi>{/if}
            <form class="book-line-price more-action" method="post" action={cartPath} onsubmit={(event) => add(event, book)}>
              <input type="hidden" name="action" value="add" />
              <input type="hidden" name="product" value={book.id} />
              <input type="hidden" name="quantity" value="1" />
              <bdi class="more-price">{formatPrice(book.unitPrice ?? 0, locale)}</bdi>
              <Button type="submit" variant="outline" size="icon" aria-label={m.shop_add_more({}, options)} aria-describedby="more-{book.id}"><Plus aria-hidden="true" /></Button>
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
  h3 { margin: 0; font-size: var(--font-size-md); }
  ul { display: grid; gap: var(--space-xs); margin: 0; padding: 0; list-style: none; }
  .more-action { align-items: center; }
  .more-price { font-variant-numeric: tabular-nums; }
</style>
