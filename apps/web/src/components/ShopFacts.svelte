<script lang="ts">
  import type { Locale } from '@poetry/i18n'
  import { Fact, Facts } from '$lib/components/ui/facts'
  import PaymentLogo from './PaymentLogo.svelte'
  import * as m from '../paraglide/messages.js'

  // Delivery area and payment methods, shown before checkout starts (§ 312j Abs. 1 BGB).
  let { locale }: { locale: Locale } = $props()
  // Every language names the wallets alike: their logos stand in for the words, which stay for screen readers.
  const methods = $derived(m.shop_payment_methods({}, { locale }).split(/(Apple Pay|Google Pay)/))
</script>

<Facts size="sm" class="shop-facts">
  <Fact kind="delivery">{m.shop_delivery_de({}, { locale })}</Fact>
  <Fact kind="payment">{#each methods as part}{#if part === 'Apple Pay'}<PaymentLogo logo="apple_pay" name={part} />{:else if part === 'Google Pay'}<PaymentLogo logo="google_pay" name={part} />{:else}{part}{/if}{/each}</Fact>
</Facts>
