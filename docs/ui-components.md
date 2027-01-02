# UI components

Project-owned Svelte 5 primitives live in `apps/web/src/lib/components/ui`.
Import each component from its folder barrel, using `$lib/components/ui/...`.
They render server-side from Astro; add hydration only when browser events or state
require it. They use the existing semantic tokens in `src/styles/token.css`.

| Component   | Props                                                                                                                                       | Default                                                           |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `Button`    | `variant`: default, secondary, outline, ghost, destructive; `size`: default, sm, lg, cta (one large call to action), icon, icon-sm, icon-lg | Primary, 44px minimum height                                      |
| `Link`      | Required `href`; `variant`: inline, standalone, subtle, heading                                                                             | Underlined, in every variant                                      |
| `Heading`   | Required `level`: 1–6; optional `variant`: display, title, subtitle                                                                         | Visual size follows the native heading and existing editorial CSS |
| `Text`      | `as`: p, span, div; `variant`: body, lead, small, caption; `tone`: default, muted                                                           | Body paragraph                                                    |
| `Card.Root` | `as`: div, article, section, aside; `variant`: default, accent; `size`: default, sm                                                         | Neutral card surface                                              |
| `Badge`     | `variant`: default, secondary, outline, destructive; optional `href`                                                                        | Primary badge rendered as a span                                  |
| `Field`     | Required `id`, `label`; optional `hint`, `messages`, `error`, `control` snippet                                                             | Label, input and one reserved line for hint or error              |
| `Banner`    | `tone`: neutral, info, success, warning, error; optional `action` (`icon`, `label`), `animate`, `locale`                                    | Info, static, in the page language                                |

Native HTML attributes, including `id`, `lang`, `dir`, ARIA attributes and event
handlers, are forwarded. Use `class` for layout; use component props for typography
and appearance. `Button` and `Link` also expose a bindable `ref`.

`Button` renders an anchor when given `href`. A disabled button anchor has no
`href`, exposes `aria-disabled`, leaves the tab order and ignores click handlers.
Icon sizes are Button variations and require `aria-label`; hide decorative icons
from assistive technology. The default icon target is 44px square.

Heading levels express document structure independently of visual size. Text
does not replace headings. Do not put a small label line (eyebrow) above a heading,
and leave out text that repeats a heading, a link or a neighbouring fact. A label
that is only needed for context becomes an `aria-label` or `sr-only` text. Content language and direction must remain
explicit when they differ from the page locale. Links accept already-resolved
URLs: routes still use `localizedPath`, and editorial URLs still use `safeHref`.

## Svelte composition

Before composing UI, refer to the existing
[event detail page](../apps/web/src/pages/[locale]/events/[slug].astro) for Card,
Button, and typography usage, and
[HomeFeature.astro](../apps/web/src/components/HomeFeature.astro) for links and badges.

Card also exports `Header`, `Content`, `Footer`, `Action`, `Title` and `Description`.
`Title` composes Heading (default level 2, subtitle size), and `Description` composes
Text (default small and muted). Select the appropriate heading level at the call
site. Card parts share `--card-spacing`, which can be customized on the root.

## Accessibility and RTL

Components must work in LTR and RTL, expose semantic HTML, retain visible focus,
and respect reduced motion. Prefer logical CSS properties. Preserve native
controls, keyboard operation, accessible names, useful error text, and WCAG AA
contrast. Use the existing component primitives for patterns needing managed
focus or ARIA. Verify affected UI with keyboard input, a narrow viewport, German
or English, and Arabic or Persian. Use `web-accessibility` for deeper evaluation;
record checks actually performed rather than claiming accessibility from a scan.

## Fields and validation

`Field` renders a label, an input (or the `control` snippet, for example a
select) and one line below it for the hint or the error. `messages` lists every
error the field can show and `error` names the current one. All of them sit in
the same grid cell, so the field keeps its height in all states; the error fades
over the hint in `motion-small` without an icon. The invalid border is `error`
plus a 1px shadow, the text `error-text`. The control gets `aria-invalid` and
`aria-describedby` pointing to the error or the hint.

Forms validate with one ArkType schema that the Astro page and the hydrated form
share (`checkoutSchema` in `src/lib/shop.ts`); the address length limit is
checked beside it, so it is reported together with field errors. An error
appears when an edited field is left invalid; while it shows, it updates on
input and disappears once the value is valid, then waits for the next blur.
Submit marks every invalid field and focuses the first one; a valid submit
disables the button so one press sends the form once. The form is `novalidate`
also without JavaScript: the server renders the same field errors, focuses the
first invalid field and shows one error notification.

On narrow screens `scroll-padding-block-end` keeps focused fields clear of the
bottom bar. Anchor links scroll smoothly, keyboard focus instantly: a smooth scroll
still running would drop the next one and leave a quickly tabbed-to control
below the bar.

## Banners

`Banner` is one short line of text under the sticky header, for states that
concern the whole page: the draft preview (`warning`, in the editor's language
via `locale`), a newly deployed version (`info`, with a reload `action`) and a live
Stripe key outside production (`error`, on shop pages).
Keep the text short enough to stay on one line on phones. `action` is an icon
button inside the sentence; it is as tall as the text, so every banner has the
same height, and its tap area extends to 44px. `error` uses `role="alert"`, the
other tones `role="status"`. Banners that appear later start `hidden` and take
`animate`: they slide down from under the header when shown, or fade with
reduced motion. `BaseLayout` places them in `.page-banners`, which is anchored to
the header's bottom edge with CSS anchor positioning; outside the header their
background can blur the content behind it. While a banner shows, the top scroll
padding grows so focused elements stay clear of it.

## Notifications

Page feedback slides out under the sticky header and overlays the content, so
nothing moves. There are two kinds: success (polite live region, closes itself
after 6 s, paused on focus and, with a pointer that can hover, on hover) and
error (assertive, stays until closed). Pages pass `notice` to `BaseLayout`,
usually from a `?status=` redirect; islands call `notify()` from
`$lib/notifications` (calls before the area has mounted are dropped).

While a notice is open, the page's top scroll padding grows by its measured
height (an estimate before hydration), so a focused element scrolls below it rather
than under it. Server-rendered errors without a field to focus, including cart errors, take
focus (`noticeFocus`) and are read that way; after a checkout field error the
focused field reads its own error, so that notice is not announced. A
server-rendered success is repeated once in a hidden live text after hydration,
because text already in a live region at load is not announced. Without JavaScript the close control is a
link to `noticeCloseHref` (the page without its status) or, by default,
`#notice-closed`, a hidden target that hides the notices in place; with
JavaScript it is a button that keeps keyboard focus from the link, and Escape
closes a focused notice. Reduced motion fades instead of sliding but keeps the
6 s. Persistent states, such as unavailable payments or cart lines, are quiet
text without a box.

## Cart drawer

The shop list shows each cover beside the title, the author, the start of the
description (from tablets up) and the price. Only a book that cannot be bought is grey: the card has the `shelf` ground, title and price are muted like the cover. On the shop list a click anywhere on a book's card opens its page, and the small
button beside the price adds it to the cart. The cover reaches the card's edges.
Below it stand the title (at most two lines), the author (one line) and the price;
a subgrid keeps each on the same line across a row, and the line limits keep a
long title from leaving gaps in the other cards.

The shop list and product pages render `CartDrawer`, one island with the floating
cart button and the drawer. From 40rem the drawer is non-modal and pushes the
page aside below the full-width sticky header; below 40rem it is a modal bottom
sheet (90 % high, swipe down on its head, Escape or the close button). It stays on
the physical right in every language; only its text follows the locale. Focus
moves to the heading on open and back to the opener on close, or to the card's
"Im Warenkorb" when the add button has turned into it. While the push drawer
opens or closes, shop cards move to their new columns in a view transition;
reduced motion skips it.

Add-to-cart forms (`data-add-to-cart`) and links to the cart (`data-open-cart`)
work without JavaScript: they post to and link to `/shop/cart`. With JavaScript
the drawer intercepts them and talks to `/api/cart`, an Astro route that calls the
CMS through `src/lib/cms.ts` with the httpOnly cart cookie. The cart page and the
drawer render the same `CartLines` and `CartSummary` from one `cartView`: a
quantity stepper (submit buttons without JavaScript), the limit hint at 10 or the
stock, a bin icon to remove a book (words when it is unavailable), an inline undo row
without a timer after removing, totals, one line each
for delivery within Germany and the payment methods, and the checkout button
(quiet text when checkout is blocked). A new line slides in and is briefly tinted
(a still tint with reduced motion); its sentence goes to the drawer's polite status
line. Without JavaScript the cart page tints the added line instead of showing a
notice, and a quantity change returns to `#line-<id>`. Drawer requests run one at
a time, quantity presses are sent after 400 ms, and waiting presses are sent before
checkout. Errors use the page notification.

The floating button shows the number of copies from the httpOnly
`poetry-cart-count` cookie, which every cart read and change updates, so pages need
no CMS request for it. It sits above the bottom bar on narrow screens, hides while
the drawer is open, and widens the page's bottom scroll padding so focused content
is never behind it. Book titles inside translated sentences are wrapped in Unicode
isolates to keep their own direction.

## Checkout

The checkout is a split screen like Stripe's: a grey, read-only order summary
(covers, title, language, pages and year, subtotal, shipping,
total and price note) on the left and the inputs on the right. The split stays
physical in every language; only the text mirrors. Every book is a `.book-line`: the shop's
card in small, the cover up to its edge. Title and author have a line each, the
prices share the last one: "2 × 20,00 €" and the total, and for a single copy only the total. The cart and
its drawer use the same card. Below 60rem the summary folds
into a bar at the top ("Details anzeigen" with the total), a native `<details>`
that opens without JavaScript; from 60rem it is always open and sticks below the
header. The right column starts with the delivery and payment-method lines, the
wallet buttons and "oder", then contact, address and payment, the legal sentence
with links to terms, withdrawal and privacy, and directly above „Zahlungspflichtig
bestellen“ the order facts: on narrow screens every book with its features, the
shipping, the total and the price note; on wide screens only the total line, as
the books are beside it. The order button is at least 52 px tall with 17 px bold
text at every width (§ 312j Abs. 3 BGB asks for easy reading). Company and address
addition fold behind a link; opening it moves focus to the company field. Germany
is a read-only row („Deutschland · einziges Lieferland“), not a select. Labels are
small and inputs 16 px, so phones do not zoom into them.

`CheckoutForm` mounts Stripe's Payment Element (accordion, wallets hidden) and
Express Checkout Element with an appearance read from our tokens: colours are
resolved to sRGB in the page and updated when the theme changes; the iframes
cannot use squircles, so their radius is the plain control radius. Room is kept
for the Payment Element while it loads. The wallet row is rendered out of the
flow and appears only when Stripe reports a wallet before the buyer has pressed,
typed or scrolled; otherwise it stays away, so nothing ever moves under the
buyer.
A press of the order button sends one payment start (a press while Stripe still
loads says so); Stripe's own field errors
stay inside the Payment Element, other failures use the page notification.

The street field (`AddressField`) is an ARIA 1.2 combobox with a listbox popup
that overlays the fields below. ↓/↑ move through the suggestions (wrapping), Enter
picks, Escape closes only the list, Tab closes it; a pointer or tap picks without
moving focus. A polite status line announces the number of suggestions and the
picked address. Browser autofill does not open suggestions. Escape, leaving the
field, a pick or new typing abort the running search; a late answer never reopens
the list. See
[shop](shop.md#address-suggestions) for the data source.

The confirmation and a found order status use the same split (`OrderLayout`), without
the language, pages and year that the law wants before an order, so
the summary stays where it was. On the right: the heading without an icon, the
order code (`OrderCode`: the code left-to-right in large type, a copy button that
says „Kopiert“ for 2 s and is announced politely, hidden without JavaScript, and a
link to the status page), the facts as on an event page (Bestätigung an, Zahlung, Lieferung an; the payment
shows the method's original logo in its own colours from `PaymentLogo` (in the dark theme on a white plate), such as Visa with „•••• 4242“ or SEPA with
„IBAN •••• •••• •••• •••• 3000“; methods without a logo keep their name) and the timeline (`OrderSteps`: circles, done in success
colour, the current step `aria-current="step"` in the status colour: success when
paid or shipped, error when the payment failed, otherwise neutral; open steps are
neutral too, and each step has its own icon; in forced colours it
keeps a thicker Highlight circle; reached circles have the banner's light green, and the
line runs from one step's colour to the next one's, so it fades to neutral grey towards an open step). The right column
is full width up to its maximum (about 480 px of content) on every split page. The
only circles are in the timeline. The status form is a narrow column
with two `Field`s; its one-line answers share a grid cell, so the longest sets the
height and no answer moves the page. Server-rendered field errors focus the first
field; an answer below the button takes focus.

The order code field (`CodeInput`) is one real text input, invisible over eight
drawn cells (4 + bar + 4, joined and slim like the Bits UI pin input), so it is
one tab stop and one textbox for screen readers. Cells are 40 × 56 px and
narrower only where the screen is too small for them; the code stays left-to-right in
every language and its zero is slashed. Typing and paste
read the code as the CMS does (O as 0, I and L as 1) without a message; a pasted
sentence or status link fills all cells. A caret inside the code marks one
character, which typing replaces; ←/→ move one cell, Home/End jump. The one focus
ring is on the active cell, or around the whole code while it is selected.
Without JavaScript it is a plain text field of the same size. When the eighth
character is entered, the form is sent if the email is valid, otherwise the email
gets focus and the form is sent when it is left valid or with Enter; a code from
the confirmation link also focuses the email. A pair that was just answered is
not sent again on its own, and one press sends the form once.

From the shop to checkout the new page slides in from the right while the header
stays; on wide screens the cart lines move into the summary. Back slides the other
way. All shop pages opt into cross-document view transitions; a small head script
skips every other navigation. Reduced motion and browsers without the Navigation
API's activation info navigate without the transition.

## Header

The header follows the page direction: logo at the start, navigation beside it,
language and theme at the end (mirrored in Arabic and Persian, see
[translations](translations.md#direction-and-translation-quality)).
On wide screens the navigation sits beside the logo. With large text on narrow screens the controls wrap below the logo
instead of overflowing. Header, main content, footer and bottom bar keep clear of safe areas
(`viewport-fit=cover`).

The language menu is a native `popover` rendered by Astro (there is no popover
primitive in `ui`), so it opens, closes with Escape or an outside click, and
returns focus without JavaScript. It is a dialog named by its title and fades in without moving. Each
language shows its native name and, below it, its name in the current UI
language from `Intl.DisplayNames`. A small script carries the URL fragment over
to the chosen language and closes the menu when focus moves outside it. Without
anchor positioning the menu sits at a fixed place below the header's end.

Below 52rem the primary navigation becomes a bottom bar of five labelled icons
(`mic-vocal`, `newspaper`, `quote`, `users`, `shopping-bag`). It is the same `<nav>`.
Items share the width equally (`flex: 1 1 0`); the current one grows to
`flex-grow: 1.5` and is filled pink, with `aria-current` (an outline in
forced-colors mode). Labels never wrap or hide: a condensed font shrinks with the
bar's width (`cqi`). Events uses its short label (`nav_events_short`, „Termine“)
only in the bar; the header keeps „Veranstaltungen“.
A `scroll-state` container query tucks the bar away while scrolling down and
brings it back on scrolling up or keyboard focus; browsers without that query
keep it visible. The theme button is described in
[design tokens](design-tokens.md#preferences-and-verification).

## Poem and event facts

Small facts stand as plain text behind a decorative icon, never as tags or joined by
a middle dot. One component draws them everywhere: `Facts` is the list, `Fact` a
line of it (`ui/facts`). `kind` picks the icon, so the same kind of fact has the same icon on every page
(a calendar for a day, a clock for a time, a finished book for the year a poem was written or a book came
out), and the component alone sizes the icon and centres it on the capitals.
Never build such a line by hand. Date and time of an event are always a pair on one line
(the `second` fact of a `Fact`; in lists and cards `EventFacts` adds the place), on every page. In poem and event cards they share one line at the foot
(`<Facts row>`). A whole card is one link. Author cards and the facts cards of a poem, an author and an event
(`.info-card`, with a title) list one fact per
line, icons in one column and texts in the next, the place before the time; a book's card lists language, pages,
year, publisher and ISBN this way below the button; an author's awards follow with a trophy each; on the poem page the author
links to the profile. Beside the text, an info card stays in view while scrolling (`global.css`, for every
page). Where the page has one column, it loses its box,
so that its content shares one edge with the text around it. A feather marks the language a poem was written in. A poem without the page
language names its language with the feather in both places. Screen readers also hear that the poem is
not available in the page language. The poem page always says "Original in Arabic". There are no tooltips.
The event list on the homepage shows place and date the same way, below the title: side by side from tablets up,
one below the other on phones, where date and time still share a line.
The whole row is one link without a chevron; pointing at it makes the row grow a little, like everything clickable
(see [design tokens](design-tokens.md)).

## Articles

The overview shows two `ArticleCard`s per row, one on phones: picture, pink title, description,
and the day at the foot, each on the same line across the row. An article opens like an event:
title, description, picture with its credit, then the text, and the day in the info card.
Every page title is pink, apart from the homepage; `tests/e2e/hover.spec.ts` checks it.

## Pictures in cards

A picture in a card touches the card's edges; it never has a frame of padding.

## Poem and author rows

A poem card's title stays on one line; a longer one ends in an ellipsis.

`Featured` and `Highlight` render featured lists and highlights, on the homepage and,
through `RichText`, inside texts. `HeroCard` renders one entry in the homepage hero.

On the homepage and below a poem, up to three poems, authors or articles stand in a grid
(`.poem-cards`, `.author-cards`, `.article-cards`); events are a list. Inside a text, all
of them stand in the grid.
From four on they form a `Carousel`: three in view (two on tablets, one on
phones), and a piece of the next ones always shows on both sides, at every width. Scrolling, snapping,
shrinking and fading are CSS; a short script adds a copy of the cards on either side
so that the row never ends. Below it stands one dot per card, named after the poem or author; the
dots of all cards in view have the active colour, the one of the middle card is wider, and a click brings a card to the middle the short way. With a mouse, from tablets up,
the neighbours are previous and next buttons over the whole height, each with an arrow; pointing at one tints
the whole button, and the fade stays still. Touch screens swipe. Keyboards and screen readers get the cards in view, then the two buttons, then the dots; cards out of view are skipped. Once the row rests,
a status line tells screen readers the middle card. The featured events and a
featured list in the homepage hero use the same
`Carousel` with `single`: one at a time beside the introduction, with dots and swipes and
without side buttons. Without
JavaScript the row simply ends; with reduced motion the cards neither shrink nor glide.

## Breadcrumbs

Every detail page (poem, author, event, article, book) opens with `Breadcrumbs`: the
section, named as in the main navigation and linked to its overview, then the
current title. It stays on one line; a long title ends in an ellipsis.

## Heading with an overview link

`.heading-row` puts a heading and one standalone `Link` with the class `heading-action`
on one line. The link ends level with the content, is underlined, and carries a chevron
(`flip-rtl`), which on this site means that a link leads to the next page.

## Author portraits

Author cards show an uploaded portrait or, without one, a drawn figure, up to the
card's edge, then the name, and as `Facts` the place and the languages the author
writes in. The figures come from DiceBear's Notionists style (by Zoish, CC0) and are
generated on our own server (`/api/avatars/…`), so no author data goes to another
service. An author always keeps the same figure; hair, clothes, direction and
background differ from card to card. Editors choose a feminine, masculine
or diverse one with the author's `avatar` field; without a choice it is neutral. An author
with a pseudonym wears a mask. The website never guesses the look from the name and never
adds a head covering; only diverse figures can have a small beard.
Author and poem pages show no image without an upload.

On the author page the word for the year of birth follows the number, as with a book's
year of publication. The languages stand beside their icon; only screen readers hear
„Schreibt auf“. Award years stand on a square tile in the primary colour.

## Event page transitions

The programme and event detail pages opt into native cross-document view
transitions, outside draft previews. Matching event titles and descriptions share stable names. Programme rows and
the detail heading use proportional text widths and font sizes
to preserve line wrapping while compact list text scales into the detail heading. Matched text uses a single visible
snapshot rather than a crossfade between duplicate glyphs;
the title and description move in `motion-medium` while the site header stays steady.
The remaining content fades in with a `space-xs` downward shift, starting after
`motion-small` and lasting `motion-small`, so it overlaps the end of the text transition. The detail body and back link have their own entrance layers. Only the
active featured title, description, and image participate, avoiding hidden carousel content
in the transition. Browser Back and ordinary links retain native navigation behaviour.
Reduced motion disables the transition, and unsupported browsers navigate normally.
No client-side router or additional runtime dependency is used.
