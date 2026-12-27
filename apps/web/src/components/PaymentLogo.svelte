<script lang="ts" module>
  // The original marks in their own colours. Visa and SEPA come from Simple Icons, the others from
  // Iconify's "logos" set (both CC0); Wero and rare cards stay words.
  const files = import.meta.glob<string>('../assets/payment-logos/*.svg', { eager: true, query: '?url', import: 'default' })
  const logos = new Map(Object.entries(files).map(([path, url]) => [path.split('/').at(-1)!.replace('.svg', ''), url]))
  export const hasLogo = (method: string) => logos.has(method)
</script>

<script lang="ts">
  let { logo, name }: { logo: string; /** For screen readers. */ name: string } = $props()
</script>

<span class="plate"><img src={logos.get(logo)} alt="" data-logo={logo} /></span><span class="sr-only">{name}</span>

<style>
  /* The marks keep their colours in the dark theme too, on a white plate around them. */
  .plate { display: inline-block; margin-block: -2px; margin-inline: -2px 0; padding: 2px; border-radius: var(--radius-control); background: light-dark(transparent, white); }
  img { display: inline-block; block-size: 1.25em; inline-size: auto; max-inline-size: none; vertical-align: -0.3em; }
  /* Flat marks look as large as the others at a lower height. */
  img:is([data-logo='visa'], [data-logo='sepa']) { block-size: 0.875em; vertical-align: -0.1em; }
  img[data-logo='diners'] { block-size: 1em; vertical-align: -0.2em; }
  img[data-logo='discover'] { block-size: 0.75em; vertical-align: 0; }
</style>
