# Design system

The visual identity is the existing konekta.cv brand. Portuguese (Cabo Verde context), compact readable discovery, consistent visual hierarchy; preserve user-entered language. Self-hosted Manrope for headings and body. Do not duplicate proprietary interfaces.

## Tokens and responsive behavior
Canonical values: `frontend/styles/tokens.css`. Ink #152c29, primary #17664d, navy #102f40, teal #08766f, gold #efc168, canvas #f7f7f1, directory background #f8f7f2, white surface; legacy aliases remain stable. Tokens cover states, focus, typography, weights, spacing (4–32px), borders, radii (6–16px), shadow, content width and control height. Use custom properties in new component styles. Breakpoints are documented as literal values because CSS media queries do not resolve custom properties: <=340 one card, 341–560 two, 561–800 three, 801–1199 four, >=1200 five, >=1500 six on wide discovery grids. Compact layouts can use fewer columns in constrained containers. Never force horizontal page overflow; nav can scroll locally.

Keep the homepage hero full bleed, no large rounded outer card. Typical cards 5:3 photo, 11–16px labels/body/title, 10–12px padding, not giant decorative banners. Use lazy loading and existing thumbnails. No new font or UI dependencies; existing Google Fonts have sans-serif fallbacks. Treat focus, contrast, semantic landmarks, labels, keyboard interactions, accessible status messages, reduced motion and mobile as requirements. Native dialogs manage focus trap/Escape; use destructive confirmation for real deletion operations.

## Shared components
- `components/ui/primitives.tsx`: Button (primary/secondary/danger/text), Input/SearchInput/Select/Textarea, Field (label/help/error), Check (checkbox/switch), Card, MediaImage, Placeholder, Badge, State (loading/empty/error/success), Navigation/NavigationLink, SectionHeading, FilterPanel, ListingGrid, ProfileHeader.
- `components/ui/interactive.tsx`: controlled Pagination and native Dialog. State is owned by caller; link-based navigation uses aria-current, not ARIA tabs unless a tabpanel is implemented.
- `BusinessCard`, `ModuleListingCard` and classifieds `AdCard` are domain presentations built from primitives; keep separate semantics and actual links. Reference business examples do not link to fake records.
- Shared styles in `styles/components.css` use low specificity intentionally, allowing existing page classes to preserve layout. Legacy `app/globals.css` handles page-specific styling. Global module navigation uses the registry; the design reference demonstrates it. Existing business, preview, search/filter, account/business forms, nav, profile identity and owner/admin status/error UI now reuse primitives; remaining legacy gallery, deletion confirmation, dashboards and layout rules can be migrated incrementally. Do not replace existing business logic or approvals with demo handlers.
- `/design` demonstrates the same components with local invented data: swatches, spacing, forms, validation, nav, filters, card scenarios, pagination, profile header, images, states and dialogs. It is not public navigation. Configure `CONECTA_DESIGN_ENABLED=true/false`; see deployment. No production data is modified; examples only. Keep the catalogue synchronized when adding components.

Use semantic HTML, labels/aria-describedby for validation, explicit button types in forms, disabled states and visible focus. Prefer real links for navigation, buttons for actions. Do not add inert actions to production UI. Test 390, 768, 1259, 1888 widths and keyboard with the actual page. Check contrast and text/controls at normal zoom; formal accessibility audit remains a production gate.

Development 05 adds GeographySelector (domestic/international, canonical IDs, dependent states), GeographyBreadcrumb and CountryCard. /design includes both contexts and loading/error/empty states; /diaspora uses compact 5–6 column desktop cards, existing illustrative image assets and independent feature visibility.

## Development 06 — Mapa Interativo
Map controls, layer chips, cluster markers, responsive result list and privacy-aware location editor are reusable; the /design catalogue demonstrates the location editor. See [MAP.md](MAP.md).

## Development 07 — Pesquisa Global
The global search input, suggestion list, filters and result rows are reusable; see /design and [SEARCH.md](SEARCH.md).

## Development 12

Consulte [UX_REDESIGN.md](UX_REDESIGN.md). O catálogo /design inclui três conceitos e uma direção combinada. Os tokens canónicos continuam em frontend/styles/tokens.css, os componentes em styles/components.css e o refinamento transversal em styles/redesign.css.

Development 13: see [BRAND_GUIDELINES.md](BRAND_GUIDELINES.md) for konekta.cv's current
visual identity, vector/raster assets, color tokens, typography, and accessibility.
The compact Concept D layout is unchanged.

## Development 13.1 — compact discovery and quick business preview
- Native zoom; keep six to seven desktop discovery cards, two on phones. Increase section and heading spacing rather than enlarging cards.
- Photo-led cards use square-cornered media, minimal borders and concise metadata. A normal click on a directory card opens the native accessible dialog immediately from its public listing data; modified clicks and direct URLs still navigate to the full profile. Escape, close and backdrop restore focus and browsing position.
- The full business profile is centered at up to 800px. A cover and optional information sections only appear when data exists.
- Activity discovery cards do not display prices or times. An activity may have an undisclosed price and zero weekly recurrence rules; scheduled sessions remain in the weekly agenda.

## Development 13.2 — unified scale

- Use the shared page, section, detail and card title sizes in `frontend/styles/tokens.css`. The homepage banner retains its display heading. Avoid global scaling.
- Category controls keep circular photos (44–62px) and align the registration counts within each row. Listings use square corners, including covers, logos, placeholders and business previews. Buttons retain their control styling.
- Business, Mercado and activity details share an 800px maximum content width. Activity and Mercado details stack at 760px. Keep class title and location above the photograph. Weekly times are visible, individual upcoming dates expand on demand. Omit empty media and related groups.
- Run `frontend/scripts/redesign-browser.mjs` with the connected demo as in CI. It checks alignment, corner radii, widths, photo heights, schedules and an unscheduled, photo-free class with a long public email.

## Área profissional / Kria Negócio

The owner workspace uses a compact sidebar, the actual listing status counts, searchable rows and separate on-demand forms for public listing information and images. The Kria preview is available at /owner?view=kria, with business selection from the authenticated owner's list. No financial or client data is collected by the preview. Ordinary accounts do not get a mandatory ERP dashboard. The existing business APIs and permissions remain authoritative.

## Approved public pages (2026-12-24)

The header, main menu and footer are the approved reference and change only when the founder asks. The homepage now follows its own approved design (next section). New page styles live in `frontend/styles/public-pages.css`, scoped to each page. `--cv-page` is the only new token.

- The second (contextual) menu under the header and the local demo strip were removed on every page at the founder's request. Their links remain in the main menu, + Criar, Área pessoal and the pages themselves. Administrator announcements still use the strip.
- Business list (`/negocios`, `BusinessDirectory`): one slim emerald row with the title, count, search, category and island, then the businesses in the homepage card style. Subcategory and municipality appear once their category or island is chosen; the duplicate category chips were removed. A normal click opens a centred pop-up for that one business, fully on screen at 1270x590 without scrolling (photo beside the text from 700px, above it on phones). Escape, close and backdrop restore focus and position; modified clicks and direct links open the full page. WhatsApp is the main contact when valid, otherwise phone (`primaryContact` in `lib/profile.ts`).
- The homepage, similar businesses and saved favourites open the same pop-up (`BusinessPreviewDialog`).
- Business page (`/businesses/[id]`): emerald band with name, place and contact beside a 160px square photo, 780px content width, 36px buttons with a mouse and 44px on touch screens; empty sections and missing photos are left out. Gallery, sharing, favourites, map visibility rules, activities and similar businesses are kept.
- Mercado ad (`/mercado/[id]`, `AdPage`): same 780px width, text and button sizes as the business page; price first, square photo with selectable thumbnails, seller box, facts, safety tip with reporting, and similar ads from the same category. Examples keep their notice and have no contact link. Live ads and preview examples share the layout.
- Below 700px both pages keep one contact button at the bottom of the screen; it stops above the footer.
- Check the first view at about 1270x590 as well as the usual widths: name or price, photo and main contact must be visible without scrolling.

## Approved homepage (2026-12-24)

Replaces the earlier homepage. Components live in `frontend/components/home/`, styles in `frontend/styles/home.css` (every rule starts with `.inicio`).

- Banner and area panel (`banner.tsx`): choosing an area changes the banner without leaving the page; choosing it again returns to the welcome state. Hidden copies of every state keep one height. All area texts are in `lib/home-areas.ts`: approved wording, no lists of example products or jobs. The administrator's banner title, text, image and link control the welcome state.
- General search (`area-search.tsx`): the bar knows nothing about the areas. Each area is one definition in `lib/home-search.ts` (name, extra filter, categories, search, results address); adding an area means adding one definition there and its categories in `lib/home-search-server.ts`. It uses `/api/search` and the public Mercado and activity endpoints, and is hidden when global search is off.
- Business category buttons use the counts and Portuguese names returned by the search service (see [SEARCH](SEARCH.md)).
- Full results keep the choices: `/pesquisa` for businesses and Tudo, `/mercado?q&categoryId&region&max&currency`, `/atividades?q&categoryId&format&geoCountry&geoRegion`. The island button opens `/negocios?region=`.
- Rows (`rows.tsx`): up to 12 businesses (with the pop-up), 6 ads and 6 activities; six across, one sideways row below 900px. No day or time on activity cards.
- Islands and vision (`end.tsx`): real counts, placed by island id. No fixed heights.
- Fixed banner and reveal (`shell.tsx`): `position: sticky` only. No ancestor may hide overflow. Heights come from a ResizeObserver, links and keyboard focus are brought out from behind the sliding content, and reduced motion turns the effect off. The shared footer joins the last block only on this page.

## Error pages

A page that fails to load shows `ErrorNotice` (`components/error-notice.tsx`) through `app/error.tsx`; the search page has its own text. The header, menu and footer stay, and **Tentar novamente** fetches the page again. `app/global-error.tsx` is the last resort when the layout itself fails, so it does not depend on the shared styles.

## Entrar and Criar conta

These two pages have no normal header, menu or footer: only the logo and "Voltar ao site". The form is on the left (536px) and the islands drawing on the right; up to 900px the drawing is a 218px strip on top, except on low sideways phones. Styles start with `.lg-`.

## O mapa

Full window under the header: deep green sea, golden islands, a white 348px panel, area buttons with icons, and one card for the chosen result. Styles start with `.mp-` and exist only on /mapa. Details: [MAP](MAP.md).
