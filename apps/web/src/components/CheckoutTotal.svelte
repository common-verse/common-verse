<script lang="ts">
  import type { Locale } from '@poetry/i18n'
  import { checkout } from '$lib/cart.svelte'
  import { formatPrice, type CartView } from '$lib/shop'

  // The total in the folded summary on narrow screens, in step with the books below it.
  let { locale, view: initialView }: { locale: Locale; view: CartView } = $props()
  const view = $derived(checkout.cart?.view ?? initialView)
</script>

<bdi class="price">{formatPrice(view.subtotal + (view.shipping ?? 0), locale)}</bdi>
