# Design tokens

Theme tokens live in `apps/web/src/styles/token.css`, imported by the global CSS
entry point configured in `apps/web/components.json`. Layout and component rules
stay in `global.css`. The token file owns Tailwind mappings, colour generation,
typography, geometry tokens, shadows, and `color-scheme` selection.

## Editable inputs

Only these HEX inputs define the palette:

| Input    | Value   | Purpose                                 |
| -------- | ------- | --------------------------------------- |
| `black`  | #101010 | Ink, dark page                          |
| `white`  | #FDFDFC | Paper, light page                       |
| `pink`   | #FF3D5E | Primary brand colour                    |
| `green`  | #00C853 | Success                                 |
| `red`    | #D70000 | Error fills, field borders, error icons |
| `blue`   | #2F74E0 | Info banners                            |
| `yellow` | #F2B705 | Warning banners                         |

The system is monochrome: surfaces, text, borders and the header are mixes of
black and white without a brand tint. Pink is the only brand colour; the signal colours
(green, red, blue, yellow) belong to feedback only, never to decoration. Semantic
roles derive from the inputs with `color-mix()`; there is no conversion script
or separate numeric value to maintain.

Mix colours in `oklab`, never in `oklch`: `--white` is faintly yellow, and newer
browsers (Chrome 162 on) mix its hue into the light pink.

## Surfaces and elevation

Light surfaces are exactly `white` and text exactly `black`; dark mode swaps them.
Dark cards add white at 5% alpha (#1C1C1C on the page), raised and muted states
8%. Card backgrounds use alpha, not element opacity, so nested cards accumulate
light while text stays opaque. Text pairings are verified against up to three
nested card layers; placing these overlays on photographs requires its own
checks. Menus and the dark header are opaque sRGB composites (#2C2C2C and
#1C1C1C) because content behind them must not bleed through.

| Surface              | Light                    | Dark                     |
| -------------------- | ------------------------ | ------------------------ |
| Page, header         | `white`                  | `black` / opaque #1C1C1C |
| Card                 | `white`, small shadow    | White at 5% alpha        |
| Muted / secondary    | Black 5% into white      | White at 8% alpha        |
| Accent (hover, item) | Pink 20% into white      | Pink 16% into black      |
| Featured content     | Same as muted            | Same as muted            |
| Books in the shop    | Black 12% into white     | Same as card             |
| Menu / popover       | `white`, floating shadow | Opaque #2C2C2C           |

Light hierarchy uses three shadow tokens: `shadow-card` (2px offset / 6px blur),
`shadow-raised` (6px / 20px), and `shadow-floating` (12px / 36px). All use the black
anchor at 8% alpha in light mode and a transparent shadow colour in dark mode.

## Semantic roles

| Role                 | Tokens                                                                       |
| -------------------- | ---------------------------------------------------------------------------- |
| Page and text        | `background`, `foreground`                                                   |
| Cards and menus      | `card`, `card-foreground`, `popover`, `popover-foreground`                   |
| Main action          | `primary`, `primary-fill`, `primary-foreground`, `primary-text`              |
| Supporting surfaces  | `secondary`, `muted`, `accent`, each with `-foreground`; `featured`, `shelf` |
| Boundaries and focus | `border`, `input`, `ring`                                                    |
| Feedback             | `success`, `error`, each with `-foreground`; `error-text`                    |

Fills with a label (`primary-fill`) are the pink made a little darker, with white text
(4.72:1; white on the brand pink itself is only 3.4:1). `primary` is the exact brand pink,
for large text and marks without a label: event titles use the exact primary pink (3.39:1 on light, large text). Small pink
text uses `primary-text` (pink 70% into black in light mode, 75% into white in
dark mode). `secondary-text` aliases `primary-text` for notes and
supporting links. The logo indentation uses `primary`.

`secondary` is the quiet neutral control and badge surface (it equals `muted`);
`accent` is the soft pink hover and selection surface. Secondary buttons
therefore still show a visible change on hover.
No border appears or changes colour on hover, anywhere: the whole card grows
a little instead (`design-tokens.test.ts` checks this).

There are two statuses. `error` (= `destructive`) is a real red, kept clearly
apart from the pink: it fills icons and destructive controls with white labels
and marks invalid field borders; it is never a button fill for actions. Text
uses `error-text`, which is the same red in light mode and 65% red mixed into
white in dark mode (#EE7969, at least 5:1 on three nested cards).
`success` is the calm green of the success banner's text (deep in light mode, light in
dark mode) with labels in the page colour.

Banners have five tones (`neutral`, `info`, `success`, `warning`, `error`), each with
`{tone}-banner-background`, `-foreground` and `-hover`. The background is the tone's
colour mixed into white (light) or black (dark) at 90% opacity, so the banner can
blur what scrolls behind it; the text is a deep (light mode) or light (dark mode)
shade of the same colour, at least 6:1 on its background; hover is one stronger
step. `neutral` mixes black and white only, for states without a verdict. Besides
banners only the order timeline uses these tokens: `success` for reached steps,
`neutral` for open ones.

Use semantic Tailwind utilities such as `bg-primary-fill text-primary-foreground`,
or semantic variables in project CSS. Compatibility aliases `paper`, `ink`,
`soft`, and `white` map existing editorial layouts onto the same system. The
Tailwind `white` compatibility alias represents the card surface; the raw
`--white` input represents the neutral anchor.

Use `border` for decorative dividers and `input` for control boundaries. Use
`ring` for keyboard focus. Do not communicate status through colour alone; add
clear text or an icon with a label. Keep literal colours out of components.

## Shapes

Every rounded corner is a squircle, set once for all elements in `global.css`; only true
circles opt out with `corner-shape: round`. The radius follows the shorter side of the
box, so all look equally sharp:

| Token                 | Boxes                                                    | Plain | Squircle |
| --------------------- | -------------------------------------------------------- | ----- | -------- |
| `--radius-card`       | Cards and pictures more than about 9rem high             | 12px  | 22px     |
| `--radius-card-small` | Smaller cards, notices, and the books in a cart or order | 8px   | 14px     |
| `--radius-control`    | Buttons, inputs, and everything up to about 4.5rem high  | 6px   | 9px      |

You choose the token by the kind of box. CSS can only pick it from the box's own height with a scroll-animation
trick that turns every box into a scroll area and does not work in all browsers. Two tests
hold the rule: `design-tokens.test.ts` rejects any other radius, and
`tests/e2e/corners.spec.ts` measures the boxes on every kind of page. Add a new page
type there.

Focus rings are outlines, which the browser draws along the corners of the box itself, so
they follow when a corner changes. All use `--ring-width` and stand `--ring-gap` outside
the box, or inside it by their own width where a neighbour would cover them. The ring that
fills while the theme button is held takes its corner from the button's `--corner`.

## Image overlays

The events programme keeps text on the page background, including in its featured
section. Photographs sit beside the text without overlays. In the programme list, the place and below it the date and time share a consistent
column. Both light
and dark appearances use the same semantic roles.

## Preferences and verification

Light, Dark, and System use the same semantic tokens through `light-dark()` and
`color-scheme`. System follows the device preference even without JavaScript.
Explicit choices are saved in the first-party `poetry-theme` cookie for one year,
shared across locale routes and applied during server rendering to prevent a
wrong-theme flash.

The header has one theme button. It starts at System, labelled "Automatisch"
(the stored value stays `system`); a press switches to the opposite of what is
currently shown, and later presses toggle Light and Dark. Holding the button for
500 ms returns to System, the same way for mouse, finger, pen, Enter and Space;
there is no key or click shortcut. While it is held after a manual choice, a
primary-coloured ring fills along its squircle outline, and Android vibrates
briefly on the switch. Presses act on release, so a hold never toggles first.
The ring keeps its own transition during the reveal, so a hold started then
still fills over time. Screen readers mostly click and cannot hold, so after a
manual choice a visually hidden "reset to System" button follows the toggle;
`tabindex="-1"` keeps it out of the Tab order while the screen reader's own
cursor reaches it, and focus returns to the toggle after use. Its accessible
name states the current choice; the description says what a press does and how
to return to System. There is no tooltip; the ring explains the hold. The icon
morphs between a half-filled circle, sun and moon with CSS transitions only.

The new theme grows as a circle from the button in a same-document view
transition of type `theme`, lasting `motion-large`. Before each switch the
button writes its centre to `--theme-origin-x/y`, so the circle starts exactly
at the button whether the header is expanded or compacted. During the reveal,
colour transitions and other view-transition names are switched off. The
browser sends pointer events to the root element while a view transition runs,
so the button also catches presses and holds inside its area during the
reveal; quick repeated presses are not lost. Reduced motion uses a `motion-medium` cross-fade
and no icon spring. Browsers without typed view transitions switch instantly.

The system requires support for relative OKLCH, `color-mix()`, and `light-dark()`.
After changing an input or formula, rerun theme browser tests: generated colours
do not automatically guarantee contrast. Tests sample composited sRGB pixels,
verify text pairings at 4.5:1 and control/focus pairings at 3:1, check three nested alpha
card layers, and verify that derived roles follow a changed HEX input. German and
Arabic checks cover saved preferences, system changes, keyboard and touch input,
320px layouts, no-JavaScript rendering, and light/dark axe scans.
These checks cover the prototype, not a complete WCAG conformance audit.

## Fluid typography

The seven `--font-size-*` tokens follow the [Fluid Type Scale calculator](https://www.fluid-type-scale.com/):
400–1280px viewport widths, a 16–19px base, and ratios of 1.25–1.333. Values use
`clamp()` with rem bounds and a viewport term, rounded to two decimals at a
16px rem. Below and above this range the scale holds at its minimum and maximum.
Keep the root font size at the browser default; apply the base token to `body`
so rem spacing and browser font preferences remain independent of the fluid scale.

| Step   | Minimum | Maximum | Usage                                        |
| ------ | ------- | ------- | -------------------------------------------- |
| `sm`   | 0.80rem | 0.89rem | Captions, metadata, badges, compact controls |
| `base` | 1.00rem | 1.19rem | Body, navigation, links                      |
| `md`   | 1.25rem | 1.58rem | Leads, editorial prose, translation titles   |
| `lg`   | 1.56rem | 2.11rem | Subtitles, card titles, featured verses      |
| `xl`   | 1.95rem | 2.81rem | Section headings                             |
| `xxl`  | 2.44rem | 3.75rem | The title of every page                      |
| `xxxl` | 3.05rem | 5.00rem | Large initials on author cards               |

Use these variables for component CSS. Tailwind `text-sm`, `text-base`, `text-md`,
`text-lg`, `text-xl`, `text-xxl`, and `text-xxxl` map to the same scale;
`text-xs`, `text-2xl`, and `text-3xl` are compatibility aliases for `sm`, `xxl`,
and `xxxl`. Choose a step by content role, independently of the semantic heading
level. Heading variants use `display` → `xxl`, `title` → `xl`, and `subtitle` →
`lg`; Text uses `body` → `base`, `lead` → `md`, and `small`/`caption` → `sm`.
Preserve unitless line heights and wrapping for translated and RTL content.

There are four line heights; the larger the type, the tighter: `leading-heading` (1.2),
`leading-lead` (1.4, or 1.8 for Arabic and Persian) for running text in `font-size-md`, `leading-text` (1.6) and
`leading-verse` (1.65, or 2 for Arabic and Persian) for poems and long serif
text in base size. There are three weights: 400 for text, 500 for headings and 600 for
emphasis and controls.

## Spacing

Layout spacing uses only the `--space-*` steps: `3xs` (4px), `2xs` (8px), `xs`
(12px), `sm` (16px), `md` (24px), `lg` (32px), `xl` (48px) and `2xl` (72px, only
above and below the newsletter). They grow with the
type by up to 19% at 1280px. Prefer the role over the step:

| Role            | Step    | Usage                                         |
| --------------- | ------- | --------------------------------------------- |
| `space-gutter`  | `sm-md` | Page edge at the sides                        |
| `space-page`    | `lg`    | Header to content; pages with a path use `sm` |
| `space-section` | `xl`    | Between two sections, and content to footer   |
| `space-panel`   | `md`    | Inside large boxes such as an introduction    |
| `space-card`    | `sm`    | Inside cards                                  |

A page title has `md` below it, a section heading `sm`, and two columns stand
`xl` apart. Sections have a margin on one side only, so that gaps never add up.
`design-tokens.test.ts` fails on sizes, line heights, weights, corners and
spacing written as plain numbers. If a token does not fit, change the token.

## Motion

Pick the duration by how much moves, and the curve by how it changes:

| Token           | Time   | What moves                                                               |
| --------------- | ------ | ------------------------------------------------------------------------ |
| `motion-small`  | 150 ms | Lines, dots, text and border colours, small icons, small menus           |
| `motion-medium` | 250 ms | A whole control or element: hover of buttons, cart, notices, page change |
| `motion-large`  | 400 ms | The whole page: theme reveal, into and out of the checkout               |

| Token       | Curve                        | How it changes                                      |
| ----------- | ---------------------------- | --------------------------------------------------- |
| `ease-fade` | `ease`                       | In its place: colour, opacity, and scale            |
| `ease-move` | `cubic-bezier(0.2, 0, 0, 1)` | Changes place or size: slides in, turns, or expands |

`design-tokens.test.ts` rejects any other time or curve in CSS. Exceptions are listed there:
times that say how long something stays or waits (a notice, the mark on a new cart line,
holding the theme button, the caret), scroll-driven animations, and the spring of the
theme icon. Focus rings appear at once.

Transitions use opacity, scale, translate, and rotate, which the browser moves without
painting again. Colours, borders, and shadows change at once; the test rejects transitions
on them.

Everything clickable has one hover, set once in `global.css`: its whole area grows by about
4px, so the smaller it is, the larger the share. Set `--hover-grow` to the step that fits:

| Token        | Scale | For                                                       |
| ------------ | ----- | --------------------------------------------------------- |
| `grow-icon`  | 1.1   | Icon buttons                                              |
| `grow-label` | 1.03  | Buttons and links; the default                            |
| `grow-large` | 1.015 | Large or full-width buttons                               |
| `grow-box`   | 1.01  | Cards and rows; class `hover-grow` if a link covers a box |

A title never grows alone: a row, card, or slide with one link gets `hover-grow`, which lays
its `Link` over the whole box and gives the box the focus ring. Lines between rows belong to
the `<li>`, so they stay still.

Links in running text and form fields do not grow. The sides of a carousel have no visible
edge, so only their icon grows. Lines under links never appear or change on hover: every
`Link` has one, also the title of a card; menus, buttons, and tiles do not.
The line has no gaps around letters, because they would come and go while a card grows. The class `hover-fade`
adds a background that lies ready and fades in (`--hover-fill`, `accent` by default).

On a page change the old content fades out in `motion-small`; the new content follows with
the same time and a downward shift of `space-xs`. Reduced motion skips the page transition.
