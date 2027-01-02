# Demo data

Development seed tooling, fixtures, artwork, and tests live in
`apps/cms/scripts/seed/`, separate from application source in `apps/cms/src/`.
The CLI imports the real Payload configuration so generated records follow the
same schema and validation as editorial content. Application code does not import
seed tooling; the script runner remains a development dependency.

## Showcase

`pnpm --filter @poetry/cms seed` fills an empty CMS with one connected set of
examples from `scripts/seed/showcase/`:

- 12 authors in 12 cities, one of them public under the pseudonym "Nachtzug" only
- 49 poems, at least four by every author, with originals in all six languages; some exist in every language, some in
  a few, some only in the original. Every translation names its translators, who are
  authors of the set as well
- 12 events that name their authors and poems, dated November 2026 to June 2027
- 4 articles that link to authors, poems and events
- the homepage, the headings and introductions of all overview pages, and the pictures of the poems and authors overviews

**The people, poems, events and quotes are invented, and all pictures are made with AI.**
Each picture says so in its credit, and the footer says so wherever the showcase is
expected: with `APP_ENV=dev` and on local development servers. Do not seed a public
production site with it. No picture shows a person: the authors have no portrait, so
their cards show the drawn figures.

Automatic seeding does nothing if any author, poem, event, article, city, picture,
saved homepage or saved overview page exists. All writes share one PostgreSQL transaction. A failure rolls
back records and removes only files belonging to that attempt.

`pnpm --filter @poetry/cms seed --replace` starts over: it **deletes** all authors,
poems, events, articles and cities and every picture that no book uses, then fills in
the showcase. Users, books, orders, shop settings, fixed pages and saved locations stay.
It only accepts the local `poetry` database and refuses production.

To change the showcase, edit the files in `showcase/`. In article texts,
`{poems/keys}` becomes a link to that poem in the reader's language. A line of its own with
`{highlight poems/keys}` or `{featured events}` becomes that block. The featured lists
and the homepage highlight are chosen in `showcase/pages.ts`.
`showcase.test.ts` finds missing pictures, broken references, uncredited translations
and texts that are too long.

See [migrations and local data](migrations.md) before transferring a database
or uploads.

Invitation, support, and newsletter links on the homepage initially point to the existing
Poetry Project website. Editors can replace them in the homepage sections. See
[homepage editing](homepage-editing.md) for the controls.

## Test accounts

The seed also creates an Administrator and an Editor account from `SEED_ADMIN_EMAIL`,
`SEED_ADMIN_PASSWORD`, `SEED_EDITOR_EMAIL` and `SEED_EDITOR_PASSWORD`. Set them in the root
`.env` locally and in the server's `.env` for dev. This also happens when the CMS already
has content. Existing accounts stay as they are, including a changed password. Set all
four variables or none; without them the seed creates no accounts. A deleted or renamed
account comes back with the password from `.env`. To lock an account, change its password
in the CMS and keep the account; changing `.env` does not affect existing accounts.
Never write the values into the repository.

## Fixed informational page starting content

Run `pnpm seed:pages` in `apps/cms` to import the German and English
About, Contact, Privacy, Legal Notice, and Terms of sale & withdrawal content.
This replaces those two locales for the five globals in one transaction and preserves other translations. Existing
versions retain the previous content. The command refuses production and any database
other than the local `poetry` one.

The adaptations were prepared from [About](https://thepoetryproject.de/ueber-uns),
[Association](https://thepoetryproject.de/ueber-uns/der-verein),
[Contact](https://thepoetryproject.de/kontakt),
[Privacy](https://thepoetryproject.de/datenschutz), and
[Legal Notice](https://thepoetryproject.de/impressum), retrieved on 10 October 2026.
Names, organization identifiers, addresses and contact details use placeholders.
Privacy describes the starting content and needs to match the services used by the
website. Replace placeholders and review
privacy/legal content before public launch. No old photographs are imported.

## Bookshop catalogue

`pnpm --filter @poetry/cms seed:shop` adds the five books from the old WooCommerce
shop with their covers (from `scripts/seed/shop-covers/`) to the
[shop](shop.md). Descriptions use the published German and English texts; other
languages stay empty. Cover alt texts exist in all six languages. ISBN, page
count, publisher, and year are left empty where the sources are missing or
contradict each other.

These values are placeholders. Set the real ones in the admin before launch:

- Stock is `10` for every buyable book. The old shop tracked no stock.
- The sold-out _Berliner Anthologie_ has stock `0` and the placeholder price `10.00` €.
- Shop settings: shipping rate `4.50` €. Confirm the six-language
  small-business VAT note (§ 19 UStG) with the treasurer.

The command requires the local `poetry` database and refuses production. It skips existing product
slugs, including trashed products, and writes shop settings only while they are
empty. Repeat runs add missing cover alt texts and price-note translations to the
records it created, without replacing filled values.
