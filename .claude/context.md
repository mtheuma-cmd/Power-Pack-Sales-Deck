# Repository context

## Architecture

This repository is a Vite, React, and TypeScript application for creating Playson sales decks
from structured content. It has two presentation surfaces:

- A responsive 16:9 HTML deck player.
- A visual reference for the shared design system.

Deck data is separate from rendering. A discriminated TypeScript schema selects a slide template,
and templates compose design-system components and CSS tokens.

## Responsibilities

- `src/design-system/`: foundation tokens, primitive components, and reusable sales-slide patterns
  such as brand backgrounds, coin rotations, release cards, steppers, ranked rows, and comparison
  tables.
- `src/deck/schema.ts`: deck and slide contracts plus runtime validation.
- `src/deck/templates/`: fixed-layout 1440×810 slide templates, including index, card grid,
  process, product-module, resources, roadmap, ranking, comparison, and contact layouts.
- `src/deck/DeckPlayer.tsx`: responsive scaling, navigation, URL state, and fullscreen.
- `src/decks/`: editable structured deck content.
- `src/pages/`: design-system documentation, including an Interactive Sales Deck
  section for Power Pack-specific patterns.
- `src/styles/`: global and token CSS.

## Design decisions

- The live Promo Tools deck has 26 slides. Each product module is ordered player, overview,
  then configuration, so player slides are 10, 13, 16, 19, and 22 and overview slides are 11, 14,
  17, 20, and 23.
- Desktop slides use fixed 1440×810 coordinates. Viewports up to 700px switch to an exact 9:16
  portrait canvas (390×693.333). Oversized slides auto-fit instead of scrolling, while mobile
  brand headers and footer chrome retain fixed visual dimensions. Slide 6 uses tappable tool
  cards with full-column detail overlays. Slide 7 uses the full horizontally scrollable matrix
  with product-coloured columns and filters for hiding columns; its compact rows must stay clear
  of the Back to Index footer, and the Power Blasts header icon is vertically centered in its
  cell. Desktop comparison tables use product logos or icons. Mobile slide 2 shows the
  description, product logo, and go-to control in each row. Mobile slide 6 uses gold-gradient
  tool names instead of logos. Overview content is vertically centered on
  mobile. Player titles are centered, and the highlight and journey cards match the width of the
  1:1 media panel. Desktop and PDF keep the wide table composition.
- The cover uses five metric cards. Each metric stays on one line, and named products in the
  supporting line use the warm-gold gradient. Mobile slide 4 process copy uses regular body
  weight; the gold step numbers stay bold.
- Falling product icons play once. Mobile shows the same five icons, repositioned and scaled to
  the portrait canvas.
- Slide headers show only the deck title and market; `meta.date` remains required deck metadata
  but is not displayed.
- Every slide renders `<PlaysonBackground />` using `background/Background.png` and three
  deterministic CSS particle layers; standalone previews use `DeckBackground`.
- Translucent card surfaces apply localized backdrop blur so particles soften only while passing
  behind a card. Interactive surfaces use the shared gold-and-purple hover glow and 1.03 scale.
  Product-specific hover colours are shared by the index, suite overview, toolkit tables, and
  proof cards. Turbo Races uses `#0244FC` and Power Chance uses `#019DE3`.
- Slide numbers are omitted on the first and last slides. Back to Index scales on hover
  without the product glow.
- Tool overview “Explore other tools for” copy links named products to their overview slides
  (11, 14, 17, 20, 23) with a product-coloured underline and no hover glow.
- Slides kept out of the live sequence live in `src/decks/archived-slides.ts`. The local dev server
  opens that section with `#section=archive`, and the design-system page at `/design-system`.
  Production builds omit both, so the customer-facing GitHub Pages site does not show those routes
  or their content. Archived slides are omitted from the presentation count and PDF.
- Performance figures, unboxed process numbers, and slide subtitles use the shared warm-gold
  text gradient. PDF export uses solid Playson gold for those clipped-text styles. On the proof
  cards, only the metric stays gold; the title and product name stay white and share the same
  left edge on screen and in PDF.
- Deck headers use the approved PLAYSON and GET MORE SVG brand assets.
- The deck player provides session-only click-to-edit text. Edits stay in memory while navigating
  and are intentionally not written to browser storage or source files.
- The final-slide Download PDF action downloads the landscape desktop PDF on both
  desktop and mobile. `npm run export-pdf` regenerates
  `public/playson-power-pack-sales-deck.pdf`. `?export-pdf=desktop` renders the 16:9 deck.
  The downloadable PDF hides falling icons and background particles, and player media panels
  use a still frame that shows the promo logo. The live presentation keeps the animations and video.
- Deck content remains plain typed data so new decks do not require component changes.
- `asset()` prefixes public file paths with Vite `BASE_URL` so GitHub Pages project sites load
  images, video, and logos correctly. Absolute http(s) URLs are returned unchanged.
- GitHub Pages deploys from `.github/workflows/pages.yml`. The hosted deck is INTERNAL and should
  remain on a private Pages site.
- `main` is protected. Collaborators work on branches and can merge only through a pull request
  approved by `@mtheuma-cmd`, who is the code owner in `.github/CODEOWNERS`.
- Styling uses native CSS variables without a UI framework to preserve direct Figma-token mapping.
- Brand guideline tokens include the full red and neutral ramps, extended accent palette, and
  approved linear gradients. Reusable CSS-rendered landscape and portrait background variants are
  exposed through `BrandBackground`; exported Playson coin rotations are exposed through
  `BrandCoin` and stored in `public/brand-assets/coins/`.
- Code Next is the preferred family; system sans-serif fonts are safe fallbacks when font files are
  unavailable.

## Integrations

The current app has no runtime APIs. The bundled Promo Tools narrative is classified INTERNAL and
contains demonstration content only; customer data, unreleased metrics, and confidential terms
must remain in approved encrypted storage. Figma and Google Slides files are design-time
references only.

## Environment

Node.js and npm are required. Install dependencies with `npm install`, then run `npm run dev`.
