# Development 12 — Redesign UX/UI e Experiência Digital

## Direction
The dedicated branch is a pre-launch design proposal, not a production deployment or final branding exercise. It blends premium minimalist typography, compact marketplace discovery and warm Cabo Verdean imagery. Airbnb/Apple/ClassPass/classifieds and Cabo Verdean digital products were conceptual references, not copied interfaces. The original konekta.cv logo is preserved.

Three separate visual studies and the selected combination are interactive at `/design#conceitos`, gated by the existing `CONECTA_DESIGN_ENABLED` configuration. These are static example content prototypes, not real offers. The internal component catalogue is retained.

## Changes
- Compact two-row header with direct global query form, scrolling module navigation, geographic shortcuts, publishing and account actions; keyboard skip link. Existing feature switches govern all these.
- Full-width split hero; compact statistics bar; responsive category photo cards use the existing actual business cover/gallery images, not invented user photos.
- The homepage shows the first 12 businesses with an explicit expand control; filtering and the full directory still expose all existing businesses. Real functional Mercado and Aulas e Atividades shelves fetch public listings in parallel and indicate demo examples. Module previews are linked only when enabled. Hidden modules are not promoted as public roadmap links.
- Reuse existing demo photography and original hero asset, no external images or new image dependencies. Existing fictional labels remain. It is possible to change hero content from administration as before.
- Shared tokens and responsive visual styles cover directory, business profiles, map, search, Diaspora, preview routes, forms, Mercado, Aulas e Atividades, personal area and admin. Mercado/activity secondary filters collapse under native details elements; all original form fields and query/filter mechanisms remain.
- 5 columns on desktop (1200–1499px), 6 at 1500px+, 4 at smaller desktop, 3 on tablet and 2 on typical smartphone. Hero/statistics checked above fold at desktop viewport height 900px. Results and interactive controls have independent responsive treatment.
- No changes to Java, API contracts, authentication, roles, database, media storage or production deployment. No new functional future modules, reservations, checkout, ERP or courses.
- No new runtime dependencies. The existing remote font stack includes system fallbacks. Reduced motion, high-contrast focus and meaningful form labels are retained.

## Verification
Run `mvn package`, frontend `npm ci`, `node --experimental-strip-types --test scripts/*.test.mjs`, `npm run build`, and existing route/connected/browser flows. CI also installs Chromium and runs `frontend/scripts/redesign-browser.mjs` against the connected demo with Mercado and Atividades enabled. It checks all seven requested viewport widths, no horizontal page overflow, full-width hero and desktop fold/density, real content shelves, global search submission and public routes; at 390/1440 it checks the internal design concepts, personal area and admin. The CI screenshot artifact contains after-state screenshots. The previous branch remains available for comparative screenshots. The final visual choice, detailed usability feedback from Cabo Verdean users, real mobile network performance and final brand are still to be validated before launch.

Windows: `git fetch origin`, `git switch feature/ux-ui-redesign`, `git pull`, `START-DEMO.cmd`. Visit the homepage and `/design#conceitos` with demo flag.

> The homepage parts of this document are history. The current homepage is described in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

## Approved refinement — Concept D (konekta.cv Moderno)
The actual homepage uses self-hosted Manrope (OFL license in `frontend/public/fonts`),
a full-width emerald hero with a soft photo transition, one global header search when
enabled, direct directory/registration actions, compact statistics, and a circular
module navigation strip. Module links are derived from the same server visibility
settings as the header; upcoming areas are separate photo-overlay tiles, not live
listings. Mercado and Aulas remain functional only when already enabled.

Six circular discovery shortcuts target existing parent category IDs (homemade-food,
handmade, home, health, arts, education); existing subcategories stay in the directory
filters. Photos come from approved businesses with cover/gallery images; missing
photos use initials. All categories remain available in the directory. No database
migration, API changes, new dependency, or new module activation is involved.
At 1280px and wider the listing grid shows six columns, and at typical phone widths two.

## Compact viewing density and centered business profiles
The compact layout approximates a more zoomed-out desktop view using natural CSS
dimensions, not browser zoom, transforms, or a reduced base font size. The full-width
hero is shorter, navigation and section spacing are tighter, and wide directory
screens (1600px+) show seven listings per row; standard desktop remains six and
phones remain two. Statistics use three equal tracks and a separate geography
label, with shared page gutters; narrow screens stack the geography label.
Business profiles are now one centered white card, up to 1040px wide, with a shorter
cover, compact identity/actions, navigation, content and contact sidebar. Related
listings remain outside the card. Mobile stacks contact under the content. Existing
cover/gallery lightbox, favorites, share, location privacy and all other features
are unchanged.
