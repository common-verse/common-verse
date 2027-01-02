# Editorial models

Model editor meaning rather than anticipated layouts. Prefer a few intentional
blocks over unrestricted visual configuration. Add a field only when editors can
understand when to use it and the frontend has a clear rendering contract.

A poem's original language is one of the six site locales. Title, text,
description, snippet and translators are localized: the original locale holds the
original, other locales hold optional translations. Publishing requires an author,
the original language, and title and text in the original locale; translations
stay optional. Translators are authors chosen, or created on the spot, per
translation; the poem page names them with that translation only.
The text is plain text with its line breaks. The year written is optional (four
digits); the snippet is optional, and cards fall back to the first four lines.
The slug field is locked and follows the title each time the editor leaves it, also after
publishing: the German slug the German title, the English slug the English title, or the
German slug until there is one. Unlocking keeps a slug written by hand; locking it
makes the slug from the title again. The other languages show the English slug read-only.
Articles and products use the same field for their single slug: an article's comes from
the German title and is read-only in the other languages, a product's from its one title.
Titles without Latin letters need a slug written by hand. Untranslated fields come back empty (no fallback); the website reads
the original with a second request in the original locale. Never require one
translation per site locale. Keep shared facts such as dates, media relationships, and IDs
unlocalized. Localize editorial prose and editor-authored link labels where
independent translations make sense. Field labels and other editor controls are
UI, not editorial content.

Poems require an Author relationship when published; drafts may omit it. Authors
are shared writer profiles, independent of CMS user accounts. Their related poems
are shown through Payload’s native join field in the admin. Fixed shared pages do
not need a byline; events describe activities rather than authored texts.

Keep Payload’s native dashboard cards. The sidebar and the dashboard share one order
(`src/components/Nav.tsx`):
Content (Articles, Events, Locations, Poems, Authors, Cities), Media (Images & Files), Pages (Home, Poems, Authors, Events, Articles, Shop, About, Contact, Privacy, Legal Notice, Terms of sale), Shop
(Products, Orders, Shop settings), then Administration (Users, API keys) at the very bottom. Collection IDs, route identities and labels use the same editorial names, including `locations`.

Home, the five overview pages, About, Contact, Privacy, Legal Notice, and Terms of sale & withdrawal are fixed Payload globals. Event,
author, and poem detail pages come from their collections. Articles are an MVP collection with localized native rich text, drafts, preview
and public article routes. Do not add arbitrary pages.

Authors have a localized name, written once in German in Latin script. Publishing requires the German name. The CMS returns stored
values only; the website shows the German name (marked `lang="de"`) in locales
without their own spelling.
The German/English slug follows the pseudonym, else the German name. Portrait, pseudonym, year
of birth, city, writing languages, website, biography (localized) and awards (name
and year) are optional; the country (ISO code) is required. A pseudonym
replaces the name everywhere on the website. The name is then private: the public API
neither returns it nor filters or sorts by it, and adding a pseudonym to a published
author replaces slugs made from the name, so the old address stops working. A pseudonym
without Latin letters needs slugs written by hand. The city picker offers only cities of the chosen country, clears the
city when the country changes, and creates a city with the country prefilled.
Authors have drafts with autosave; the public sees published authors only.

Cities have six required, unlocalized names (one per site locale, all in one
form) and a required country, stored as an ISO 3166-1 alpha-2 code. The admin
shows country names in the editor's interface language. Editors write cities;
anyone can read them.
See [accounts and permissions](accounts-and-permissions.md) for content access
and the planned contributor workflow.

Events contain a localized title, required description, required registration link,
required cover image, one date/time (`startDate`), required map-based location,
and required localized Lexical content. Drafts and authorized previews remain supported.
There are no event subtypes, prices, end dates, or separate SEO fields. Public
metadata derives from the title, description, and cover image. Upcoming events remain active through their date in Europe/Berlin; the time tells visitors when the event starts.

## Featured lists and highlights

The overview pages of poems, authors, events and articles each hold one featured list
(`featuredList` in `apps/cms/src/globals/featured.ts`):

- Editors choose up to four entries and drag them into order. Chosen entries come first.
  With four chosen, the field looks read-only and takes no input until one is removed.
- The newest poems, the newest authors with a published poem, the nearest upcoming
  events, or the newest articles fill the list up to four. An empty field therefore reads
  **Most recent**, for events **Next dates**.
- A chosen entry that visitors cannot see is left out, in previews too. No entry appears twice.
- One line below the field shows its error, else a warning that names unpublished entries,
  else the hint. Highlights warn in the same way.

A **featured** block names only the kind and shows its list. A **highlight** block holds
one poem, author, event or article. Both exist as homepage sections and as blocks in every
rich text; the homepage hero shows either. The Events page shows its own list beside the
heading, and those events are not repeated in the programme below.

Everywhere, drafts, events whose day is over (Europe/Berlin), and events or articles
without content in the current language are left out; a featured list or highlight alone
counts as content. A poem without a translation shows its
original with a note, an author without a translated name shows the German one. The public
endpoints also remove the real name of an author with a pseudonym and the list of an author’s poems.

## Overview pages

The Events page (**Pages → Events**, separate from the Events collection) lists the other
upcoming events with text only: date and title columns, with the date above the text on
small screens. Only events today or tomorrow receive a relative-day badge. A collapsed
archive shows past events newest first. A missing introduction translation is left out,
never replaced by another language’s editorial text.

Every overview has its own global under **Pages**: Poems, Authors, Events, Articles and
Shop (`apps/cms/src/globals/OverviewPages.ts`). Each holds a localized heading (up to
80 characters) and introduction (up to 180), with drafts and authorized Live Preview. All
except the Events page also hold one optional picture; it appears beside the introduction,
or below it on small screens. Without a heading the page uses its menu name, without an
introduction it shows none and metadata uses the site description.

An author's biography is rich text with the same editor
as event content; an opening paragraph is set larger. The poem page, the homepage and
metadata use its first paragraph as plain text.

Event titles have an 80-character maximum and descriptions a 160-character maximum, enforced by Payload’s native validation with translated editor guidance. The content
editor supports headings, lists, quotes, alignment, indentation, emphasis, links,
separators, and Media images with alternative text and credits. Articles retain
their simpler toolbar. The location is a structured address/coordinate snapshot.
Its autocomplete searches saved locations by alias and address, then external map
results, deduplicating matches at the same coordinates. Focus, clicking, or clearing
shows saved bookmarks. Selecting a result fills its full address and saved alias.

The shared `Location` component provides a Payload search input with a
bookmark button in a reserved leading slot and a Leaflet map underneath. Direct Photon requests
support autocomplete after three characters and reverse lookup; no geocoder plugin
is used. Saved suggestions use a bookmark icon and a bold alias
followed by the address on one line. Clear removes the selection and map pin.
Editors can also click the map, drag the pin, or search latitude/longitude pairs.
Reverse lookup fills the address without moving the chosen coordinates. When it
fails, coordinates remain usable and the picker shows an error.

In event forms, the search field contains a leading bookmark button. A bookmark-plus
opens Payload's native Create Location drawer, with the selected address and
coordinates prefilled. A filled bookmark opens the existing Location for editing.
The drawer uses the same form as the Locations page: an optional native Alias field
above the required Location search and map. There is no inline alias editor or
automatic bookmark creation. Saving creates or updates the Location, selects its
saved address/coordinates in the event, and closes the drawer. Cancelling leaves
the event selection unchanged. Saving a Location does not publish the event; its normal draft autosave continues.

Locations store three fields: optional `alias`, optional `address`, and required
`coordinates` as Payload's native Point in longitude/latitude order. The Location
control automatically writes the point from an address result, pasted coordinates,
map click, or marker drag. There are no duplicate coordinate fields or a nested
location group in the saved Locations collection, so the creation form has no group
separator. Its search only queries the geocoder; saved bookmarks appear only in
the event selector. Coordinate-only locations are valid.

Search results are cached in IndexedDB in the editor's browser, scoped to the
signed-in user and content language. Up to 100 query responses are retained for
one day; up to 50 selected places retain frequency and recency for 90 days.
Only selection increments usage, and bookmark aliases/IDs are not cached.
Unavailable browser storage falls back to normal search without blocking editing.
On empty event search focus, at most five bookmarks/recent selections appear.
While typing, at most two strongly matching familiar places precede up to six
provider results. Text relevance comes before bookmark status, frequency and
recency; weak substring matches are not promoted. Provider order is preserved,
duplicate points appear once, and provider matches of saved Locations retain
their bookmark icon even outside the two promoted positions. Cached results appear
immediately, with Photon refreshing after three characters and a 200ms debounce.
Location creation uses cached address results but never bookmark/history promotions.

The native Location drawer has a responsive maximum width of 42rem. It uses the
same fields as the Locations page, and its save action returns to the event form.

Events keep their own location snapshots, so later bookmark edits do not automatically change other events. The same structured value is used by the field, collection, search, and public website. The development experiment has been removed.

Products are books in the shop. A product has one unlocalized title (the
edition's title) with an optional title language for `lang`/`dir`, an optional
author as printed on the cover (the editors for an anthology), a slug, a required cover, an optional localized description, a price, stock, and optional
ISBN, page count, publisher and year. Products have no drafts. See [shop](shop.md).

## Naming contracts

Use Articles (`Article`, `Articles`, `getArticle`, `getArticles`), Events
(`Event`, `Events`, `getEvent`, `getEvents`), Authors, Poems, Media, Users and fixed
Pages in application code and editor labels. Workshops are event content;
poets are authors with published poems, not a separate account or collection.
Homepage author sections and relationship fields use `authors` too.

Collection slugs and block identifiers are stable data contracts. Public path
segments belong to [routing](routing.md), not UI translations.
