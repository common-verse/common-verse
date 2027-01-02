# Homepage editing

The homepage is a Payload global under **Pages → Home**. Astro renders the
public homepage and its preview using the same components. Ordinary public pages
remain server rendered; the preview bridge is active only on authorised previews.

German lives at `/`; other languages keep their locale prefix. Visitors can choose
Light, Dark, or System appearance in the header. Colour and UI foundations are
documented in [design-tokens.md](design-tokens.md).

Your Payload interface language is your account's preferred language for editor
controls. It is independent of the content language selected for editing: you can
use Ukrainian controls while editing English content. English is the agreed UI
default/fallback, including for unsupported Kurmanji editor UI. Website Kurmanji
content and UI remain supported. Custom editor labels use the CMS UI catalog described in
[translations](translations.md).

## Editorial controls

- **Hero:** shows one of three things beside the headline: a featured list, one
  entry at a time; a highlight; or the project announcement. The headline and short
  introduction are translated independently.
- **Featured:** shows the featured list of poems, authors, events or articles. The
  section only asks which one; the entries are chosen once, on that overview page
  (see [featured lists and highlights](editorial-models.md#featured-lists-and-highlights)).
  Changing the list changes every place that shows it.
- **Highlight:** shows one poem, author, event or article, chosen in the section. The
  entry supplies its own content and destination.
- **Mission:** the project introduction. Edit its heading, text, image, link,
  and position. It can be removed or repeated like the other sections.
- **Take part:** edit up to three destinations and their translated labels and
  descriptions. Root-relative links automatically use the visitor's locale.
- **Newsletter:** edit its heading, text, and signup destination. Signup opens the
  configured newsletter service; this site does not pretend to collect emails.
- **Search and social sharing:** edit the localised title, description, and image.

Every section needs a translated heading; the short introduction is optional. Featured
and Highlight start with the choice of their content, can stand in any place, and can be used several times or not at all. A section without an entry
to show is left out.

The Mission section is stored as the `introduction` block. No seed command overwrites
an existing homepage without `--replace`.

Sections can be removed or repeated. Order, relationships, and dates are shared between languages; editorial prose is localised.
Payload language fallback is disabled. Missing prose uses the translated base UI
copy, never another language's editorial text. Images without an accessible
description in the current language are omitted.

## Drafts and starting content

Save drafts to review changes privately, then publish to make them public.
See [draft previews](previews.md) for Live Preview setup and security, and
[demo data](demo-data.md#homepage-starting-content) for local initialization.

About, Contact, Privacy, and Legal Notice have separate global editors under Pages.
Their content and fallback rules are in [editorial models](editorial-models.md)
and [translations](translations.md#defaults-and-missing-translations).
