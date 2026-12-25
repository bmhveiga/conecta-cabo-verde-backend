# Authoritative project checkpoint — 2026-12-24

`main` is the baseline: all accepted work was merged on 2026-12-24 with [pull request 2](https://github.com/bmhveiga/conecta-cabo-verde-backend/pull/2) (`30f2f28`), and [its tests passed](https://github.com/bmhveiga/conecta-cabo-verde-backend/actions/runs/51671727249). New branches start from `main`. CI runs on `main`, on pull requests and on the listed feature branches. Merging is not a deployment.

For current per-feature implementation and limitations, see [FEATURES.md](FEATURES.md). Functional means demo/code, not public deployment.

## Trust fixes

Branch `feature/trust-fixes`, based on `docs/claude-handover` (`88e0297`), included in `feature/home-page`. Not deployed. Local Windows results on 2026-12-24: 33 backend tests and 46 frontend unit tests passed; production build, route checks, connected smoke, Mercado and activity flows, and the browser checks passed using installed Google Chrome. [GitHub Actions run 51532613908](https://github.com/bmhveiga/conecta-cabo-verde-backend/actions/runs/51532613908) then passed all three jobs. Details and limitations: [TRUST](TRUST.md).

## Accepted: public page designs

Branch `feature/new-page-design`, based on `feature/trust-fixes` (`75263a6`), included in `feature/home-page`. Not deployed. The founder tested and accepted the business list, business page and Mercado ad on 2026-12-24. After founder feedback the list was reduced to one filter row, the side preview was replaced by a centred pop-up, and all three pages were made smaller. The second menu and local demo strip were then removed site-wide and the business page and Mercado ad narrowed to 780px. The layout check now waits at most 10 seconds for pictures before a screenshot: without a limit it stalled twice at 390px, cause not identified. Fixed: the occasional React hydration warning #418 on the homepage, older than this branch. Next.js sent later parts of the page directly inside plain elements, and the React version in Next.js 15.5.31 loses its place when it retries such an element (fixed in React's main branch, not in v19.2.0). The homepage sections now receive plain data (`home-sections.tsx`) and `scripts/late-content.mjs` checks for the pattern. Local Windows results on 2026-12-24: 33 backend (backend unchanged since) and 50 frontend unit tests, production build, route checks, connected smoke, Mercado, activity and browser checks passed using installed Google Chrome. [GitHub Actions run 51611984943](https://github.com/bmhveiga/conecta-cabo-verde-backend/actions/runs/51611984943) passed all three jobs for `09384e7`; later commits have local results only. At the founder's request the homepage then received the new business pop-up. Before that, the homepage was compared before and after at 390, 768, 1280 and 1600px, with its pop-up closed and open: same elements and computed styles, no visible pixel differences.

## Accepted: new homepage

Branch `feature/home-page`, based on `feature/new-page-design` (`3a08670`), accepted by the founder on 2026-12-24. Not deployed. [GitHub Actions run 51665510046](https://github.com/bmhveiga/conecta-cabo-verde-backend/actions/runs/51665510046) passed all three jobs for `effdea2`. The earlier [run 51661279803](https://github.com/bmhveiga/conecta-cabo-verde-backend/actions/runs/51661279803) for `b8f9a66` passed backend and frontend but failed the connected Mercado job. The same sequence failed locally at 430px because the Next.js development button covered a footer link; the layout check now hides that button, and the full sequence then passed locally at all seven widths. Frontend only; no dependency, backend or database change. Local Windows results on 2026-12-24: 58 frontend unit tests, production build, route checks, connected smoke, Mercado and activity flows, and the layout (360 to 1920px), diaspora, map, search and personal browser checks passed using installed Google Chrome. Also checked: scrolling, links and keyboard at 390, 768, 844, 1270 and 1600px, reduced motion, backend down, and Negócios off. Backend tests were not rerun because the backend is unchanged. Not checked on a real phone. See [DESIGN_SYSTEM](DESIGN_SYSTEM.md).

## Phone menu

Up to 850px, Mapa and Diáspora now share one sideways-scrolling row with the areas instead of being stacked over them, and the current one is scrolled into view (`module-navigation.tsx`, `redesign.css`). Wider screens are unchanged. `redesign-browser.mjs` checks the row at every width. Local Windows results on 2026-12-24: 58 frontend unit tests, production build, route checks, Mercado and activity flows, and the layout, search, diaspora, map and personal browser checks passed using installed Google Chrome. Backend unchanged. The founder approved the merge into `main` on 2026-12-24.

## Merged: small fixes

Branch `feature/small-fixes`, merged on 2026-12-24 with [pull request 3](https://github.com/bmhveiga/conecta-cabo-verde-backend/pull/3) (`b561aa9`); [the tests on `main` passed](https://github.com/bmhveiga/conecta-cabo-verde-backend/actions/runs/51678139169). The business search returns Portuguese category names and finds businesses by them, without changing stored data ([SEARCH](SEARCH.md)). Pages that fail to load show a general error page ([DESIGN_SYSTEM](DESIGN_SYSTEM.md)). Local Windows results on 2026-12-24: 33 backend and 58 frontend unit tests, production build, route checks, connected smoke, Mercado and activity flows, and the layout, search, diaspora, map and personal browser checks passed using installed Google Chrome.

## Merged: Área pessoal, Para mim and name menu

Branch `feature/personal-area`, accepted by the founder and merged on 2026-12-24 with [pull request 4](https://github.com/bmhveiga/conecta-cabo-verde-backend/pull/4) (`69b5391`); [the tests on `main` passed](https://github.com/bmhveiga/conecta-cabo-verde-backend/actions/runs/51719992423). Not deployed, not checked on a real phone. See [PERSONAL_AREA](PERSONAL_AREA.md).

Known and unexplained: [one GitHub run](https://github.com/bmhveiga/conecta-cabo-verde-backend/actions/runs/51716349301) of this branch reported React hydration error #418 on an unnamed page. It did not return in the later runs or in about 650 local page loads, and is not fixed. `personal-browser.mjs` now names the page if it returns.

## Accepted, not merged: Entrar and Criar conta

Branch `feature/login-pages`, from `main` (`69b5391`). Accepted by the founder on 2026-12-25. New design for both pages, with an islands drawing. Frontend only; no dependency, backend or database change. Local Windows results on 2026-12-24 and 25: type check, 70 frontend unit tests, production build, route checks, connected smoke, Mercado and activity flows, and the login, personal, search, diaspora, map and layout browser checks passed using installed Google Chrome. The first layout run stopped at 1920px because the computer went to sleep; the full rerun passed. Not pushed, so not yet tested by GitHub. Backend tests were not rerun because the backend is unchanged. Not checked on a real phone or with a real password manager.

## Accepted, not merged: O mapa

Branch `feature/map-design`, based on `feature/login-pages`. Accepted by the founder on 2026-12-25. New design for /mapa ([MAP](MAP.md)). Frontend only; no dependency, backend or database change. Local Windows results on 2026-12-25: type check, 72 frontend unit tests, production build, route checks, connected smoke, Mercado and activity flows, and the map, login, personal, search, diaspora and layout browser checks passed using installed Google Chrome. Not pushed, so not yet tested by GitHub. Backend tests were not rerun because the backend is unchanged. Streets were checked with fake tiles only. Not checked on a real phone or with a screen reader.

## Current checkpoint

- Functional directory, image management, Mercado (when enabled), activities (when enabled), private accounts, supported search/map layers and staff administration.
- Partial diaspora discovery: fictional examples, shared geography and international profile/ad/activity data, but no international Business registration.
- Professional workspace at /owner works. Kria Negócio at /owner?view=kria previews six management tools without implementing any private ERP records.
- Experiences, Digital School, Community and Events remain independently hideable previews. No paid course flows, reservations, streaming or general messaging/reviews implemented.
- Latest design: native zoom, Manrope, full-width banner, compact 6–7 desktop discovery columns, two phone columns, square photo cards, homepage area panel, 780px business and ad pages, centred business pop-up and professional sidebar. See [DESIGN_SYSTEM](DESIGN_SYSTEM.md).
- No production deployment, verified domain or chosen payment provider.

## Open items

Production readiness still requires [deployment gates](DEPLOYMENT.md), populated DB migration and rollback/restore rehearsal, persistent storage, security/usability/accessibility, moderation and load evaluation. Kria 01 cashbook is the recommended first functional ERP phase, yet to be implemented after founder approval. [ROADMAP.md](ROADMAP.md) describes the launch and ERP tracks.

Maintenance: update this checkpoint and feature inventory after each accepted development, with branch, commit, dated test results and limitations.
