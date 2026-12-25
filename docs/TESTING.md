# Testing and verification

Use isolated demo/test databases; never point regression tests at real accounts or storage.

## Backend
Java 21: `./mvnw test` (Windows `mvnw.cmd test`). ExistingFlowTests exercise registration/login, classifications, owner/admin CRUD and auth. BusinessImageTests cover formats, decoding, thumbnail optimization, access, limits, ordering, replacement/deletion. BackendApplicationTests verifies startup. CI runs Maven package (including tests) and then connected demo. Backend build: `./mvnw -DskipTests package` when packaging is needed.

## Frontend
From `frontend`, Node 22+:
```sh
npm ci
node --experimental-strip-types --test scripts/*.test.mjs
npm run build
node scripts/design-routes.mjs # after a normal non-demo build
```
Test classified taxonomy, 30 fixtures, photo paths, filters, draft field validation, official menu ordering, nested Mercado visibility, catalog/filters, profile utilities, module registry, role-aware links, community/event filters, preview and design visibility. Type errors and build errors must be resolved. Do not commit generated next-env changes. No additional runtime dependencies added for design.

## Connected regression
Run API in demo profile and Next dev in demo mode (see DEPLOYMENT). From repository root `node frontend/scripts/smoke-flow.mjs` creates isolated test users/listings, verifies approval, visibility, authentication, media, profile rendering, preview images/routes and design reference. This is a mutating test only for test/demo environments. CI starts its own isolated DB.

## Design catalogue / responsive verification
Verify /design loads in development/demo with no public nav link; production default or explicit false returns 404; explicit true enables preview. Check noindex. Test all five preview routes with none and a selective allowlist; confirm the homepage roadmap stays visible with disabled links. Verify community search and thread expansion and event island-dependent municipality filtering. Verify search and category changes, empty state, clear, pagination, form validation, checkbox/switch, dialog open/close/Escape/focus restoration and confirmation (no real mutation). Check card photos load, no page overflow at 390/768/1259/1888, compact hero and 5–6 desktop discovery cards. Check keyboard focus, accessible labels, disabled states, reduced motion; manual/automated screen-reader and complete accessibility audit still needed.

For feature visibility, test both default demo/all and allowlist/none, including direct URL 404. Test existing login, owner create/edit, administrator approve/reject and user management, public profiles and media. Review git diff and status; CI workflows must pass before merging/release. Report actual checks, skipped checks, dependency/network limitations, and failures; do not imply CI or browser tests passed if not run.

### Development 05
The geography unit tests check IDs, catalog hierarchy, dependent resets, context, URLs, fixture relations and visibility. Route and connected smoke checks cover /diaspora, default/explicit disablement, module allowlists and geography filtering. Optional browser verification after production build: `npm install --no-save --package-lock=false playwright@1.56.1`, `npx playwright install --with-deps chromium`, `node scripts/diaspora-browser.mjs` (from frontend). CI runs this regression at 390, 768, 1259 and 1888 px. No runtime dependency added.
CI uses a stable Ubuntu 24.04 runner for Playwright compatibility and its installed Maven executable; local development still uses the existing Maven wrapper.

## Development 06 — Mapa Interativo
Map verification: frontend/scripts/map.test.mjs, design-routes.mjs and map-browser.mjs; Java ExistingFlowTests and connected smoke-flow.mjs cover map authorization, validation, privacy and migration. See [MAP.md](MAP.md).

## Development 07 — Pesquisa Global
Search checks: SearchRankingTests, ExistingFlowTests, frontend/scripts/search.test.mjs, search-browser.mjs, design-routes.mjs and smoke-flow.mjs. See [SEARCH.md](SEARCH.md).

## Development 08 — Área Pessoal Adaptativa
Run PersonalAreaTests (registration default, admin rejection, private profile, geographic validation, avatar replace/delete/authorization, favorites ownership and publication, business creation and deletion), account.test.mjs (return URL allowlist, preview flags and geography parity), connected smoke-flow.mjs and personal-browser.mjs. Use isolated demo data.

Development 11: [Aulas e Atividades Recorrentes](ACTIVITIES.md) — testes de regras semanais, exceções, permissões e fluxo conectado.

Development 12: a CI executa o fluxo Chromium conectado em sete larguras e guarda capturas de ecrã no artefacto development-12-screenshots.

Concept D: the responsive browser suite additionally checks six circular parent-category
shortcuts, selection of the parent without a subcategory, the seven-module demo strip,
four future photo tiles, self-hosted typography and removal of redundant hero search.
The production feature-visibility test checks that the new discovery surfaces respect
the existing preview flags. The frontend unit suite checks parent-category matching.

Compact layout regression checks: natural zoom, bounded hero height, categories
visible within the desktop initial view, equal-width statistics with gutters,
seven business columns on wide screens, centered profile width and contained
details, responsive contact/sidebar, and opening/closing a real profile cover.

Development 13: brand unit checks validate canonical name, safe origin configuration,
SVG and PNG assets and selected contrast ratios. Connected smoke verifies metadata,
logo/icon/social assets, manifest, and default admin name. Browser checks verify
branded page titles and loaded header/footer/admin logos while preserving the full
responsive layout matrix, feature switches and business workflows.

Development 13.1: the existing connected Chromium test checks the quick preview, keyboard dismissal, focus/scroll restoration, full-page navigation, compact profile width and absence of price in activity cards. It logs click-to-preview, full-profile transition and targeted API timing at each viewport. These timings reflect the CI/demo environment, not a production SLA. Backend tests cover pending/rejected public detail, related listings and flexible activities remaining discoverable outside agenda filters.


Área pessoal: `personal.test.mjs` (addresses, states, allowed actions and renewal dates for each type) and `personal-browser.mjs` (new account, both pages, the name menu, renewing, confirmations, keyboard menu, old addresses, modules off, one service failing, long lists, undo, one-detail saves, expired session, 320 to 1888px).

Trust fixes: `TrustTests` (re-review, reason, resubmission, linked ads, e-mails, migration), `PhotoOrientationTests` (all eight EXIF orientations, damaged metadata, WebP), `review.test.mjs` (owner warning), connected `smoke-flow.mjs`, and `redesign-browser.mjs` (business form at 320–430 px in every location mode). See [TRUST](TRUST.md).

Kria foundation: connected `redesign-browser.mjs` checks owner listing rows, on-demand new/edit forms, image panel, search and Kria business selection at desktop and phone widths. Backend and existing frontend checks remain active. See [PROJECT_STATUS](PROJECT_STATUS.md) for baseline run evidence. Documentation-only handover changes do not rerun runtime tests or assert new production readiness.

## Late content check

`redesign-browser.mjs` fails if the homepage, business list, Mercado or activities send late content directly inside an element, which can cause React hydration error #418. Give the section plain data in a client component, or wrap the slot in `LateContent` (`components/home/late-content.tsx`).

## Homepage

`home.test.mjs` covers the search definitions, short places and banner states. `redesign-browser.mjs` checks, at every width, the area panel and constant banner height, search and category results, square cards, the fixed banner, that #islands, #vision and the footer are uncovered, and the island link. The check hides the Next.js development button, which can cover the footer and does not exist in the built site. These replace the Concept D checks of circular categories, the module strip and the homepage filter panel. Check by hand on a real Android phone and iPhone: the browser bar changes the screen height.

Entrar and Criar conta: `login.test.mjs` (messages and drawing states) and `login-browser.mjs` (signup, login, wrong password, used e-mail, server off, offline, staff, `next`, switching, keyboard, text typed before the page is ready, missing pictures, reduced motion, 320 to 1920px). Set `LOGIN_SHOTS` to a folder to keep screenshots. Real password managers are not covered.

Mapa: `map.test.mjs` and `map-browser.mjs`. The browser check runs one copy with every area on and one with an invented backend (exact and approximate places, 45 results in one place, Diáspora off, streets on with fake tiles, Mercado failing), at 320 to 1888px, and also the location chooser. Set `MAP_SHOTS` to a folder to keep screenshots.
