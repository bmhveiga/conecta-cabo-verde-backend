# Authoritative project checkpoint — 2026-12-24

Application baseline: `feature/kria-professional-workspace`, `bde3badacb009419fba3bd5a9b9e8958bab371db`. All three jobs passed in [GitHub Actions run 51514681762](https://github.com/bmhveiga/conecta-cabo-verde-backend/actions/runs/51514681762). The `docs/claude-handover` branch is a documentation-only continuation of this baseline; no new runtime tests are implied.

For current per-feature implementation and limitations, see [FEATURES.md](FEATURES.md). Functional means demo/code, not public deployment.

## Pending acceptance: trust fixes

Branch `feature/trust-fixes`, based on `docs/claude-handover` (`88e0297`), not merged or deployed. Local Windows results on 2026-12-24: 33 backend tests and 46 frontend unit tests passed; production build, route checks, connected smoke, Mercado and activity flows, and the browser checks passed using installed Google Chrome. [GitHub Actions run 51532613908](https://github.com/bmhveiga/conecta-cabo-verde-backend/actions/runs/51532613908) then passed all three jobs. Details and limitations: [TRUST](TRUST.md).

## In progress: approved public page designs

Branch `feature/new-page-design`, based on `feature/trust-fixes` (`75263a6`), pushed but not merged or deployed. The business list, business page and Mercado ad are built and await founder acceptance. After founder feedback the list was reduced to one filter row, the side preview was replaced by a centred pop-up, and all three pages were made smaller. The second menu and local demo strip were then removed site-wide and the business page and Mercado ad narrowed to 780px. The layout check now waits at most 10 seconds for pictures before a screenshot: without a limit it stalled twice at 390px, cause not identified. Fixed: the occasional React hydration warning #418 on the homepage, older than this branch. Next.js sent later parts of the page directly inside plain elements, and the React version in Next.js 15.5.31 loses its place when it retries such an element (fixed in React's main branch, not in v19.2.0). The homepage sections now receive plain data (`home-sections.tsx`) and `scripts/late-content.mjs` checks for the pattern. Local Windows results on 2026-12-24: 33 backend (backend unchanged since) and 50 frontend unit tests, production build, route checks, connected smoke, Mercado, activity and browser checks passed using installed Google Chrome. [GitHub Actions run 51611984943](https://github.com/bmhveiga/conecta-cabo-verde-backend/actions/runs/51611984943) passed all three jobs for `09384e7`; later commits have local results only. At the founder's request the homepage then received the new business pop-up. Before that, the homepage was compared before and after at 390, 768, 1280 and 1600px, with its pop-up closed and open: same elements and computed styles, no visible pixel differences.

## Accepted: new homepage

Branch `feature/home-page`, based on `feature/new-page-design` (`3a08670`), accepted by the founder on 2026-12-24; pushed but not merged or deployed. [GitHub Actions run 51665510046](https://github.com/bmhveiga/conecta-cabo-verde-backend/actions/runs/51665510046) passed all three jobs for `effdea2`. The earlier [run 51661279803](https://github.com/bmhveiga/conecta-cabo-verde-backend/actions/runs/51661279803) for `b8f9a66` passed backend and frontend but failed the connected Mercado job. The same sequence failed locally at 430px because the Next.js development button covered a footer link; the layout check now hides that button, and the full sequence then passed locally at all seven widths. Frontend only; no dependency, backend or database change. Local Windows results on 2026-12-24: 58 frontend unit tests, production build, route checks, connected smoke, Mercado and activity flows, and the layout (360 to 1920px), diaspora, map, search and personal browser checks passed using installed Google Chrome. Also checked: scrolling, links and keyboard at 390, 768, 844, 1270 and 1600px, reduced motion, backend down, and Negócios off. Backend tests were not rerun because the backend is unchanged. Not checked on a real phone. See [DESIGN_SYSTEM](DESIGN_SYSTEM.md).

## Current checkpoint

- Functional directory, image management, Mercado (when enabled), activities (when enabled), private accounts, supported search/map layers and staff administration.
- Partial diaspora discovery: fictional examples, shared geography and international profile/ad/activity data, but no international Business registration.
- Professional workspace at /owner works. Kria Negócio at /owner?view=kria previews six management tools without implementing any private ERP records.
- Experiences, Digital School, Community and Events remain independently hideable previews. No paid course flows, reservations, streaming or general messaging/reviews implemented.
- Latest design: native zoom, Manrope, full-width banner, compact 6–7 desktop discovery columns, two phone columns, square photo cards, circular category controls, 800px centered details, immediate business preview and professional sidebar. See [DESIGN_SYSTEM](DESIGN_SYSTEM.md).
- No production deployment, verified domain or chosen payment provider.

## Open items

Production readiness still requires [deployment gates](DEPLOYMENT.md), populated DB migration and rollback/restore rehearsal, persistent storage, security/usability/accessibility, moderation and load evaluation. Kria 01 cashbook is the recommended first functional ERP phase, yet to be implemented after founder approval. [ROADMAP.md](ROADMAP.md) describes the launch and ERP tracks.

Maintenance: update this checkpoint and feature inventory after each accepted development, with branch, commit, dated test results and limitations.
