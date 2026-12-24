# Authoritative project checkpoint — 2026-12-24

Application baseline: `feature/kria-professional-workspace`, `bde3badacb009419fba3bd5a9b9e8958bab371db`. All three jobs passed in [GitHub Actions run 51514681762](https://github.com/bmhveiga/conecta-cabo-verde-backend/actions/runs/51514681762). The `docs/claude-handover` branch is a documentation-only continuation of this baseline; no new runtime tests are implied.

For current per-feature implementation and limitations, see [FEATURES.md](FEATURES.md). Functional means demo/code, not public deployment.

## Pending acceptance: trust fixes

Branch `feature/trust-fixes`, based on `docs/claude-handover` (`88e0297`), not merged or deployed. Local Windows results on 2026-12-24: 33 backend tests and 46 frontend unit tests passed; production build, route checks, connected smoke, Mercado and activity flows, and the browser checks passed using installed Google Chrome. GitHub Actions has not run on it yet. Details and limitations: [TRUST](TRUST.md).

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
