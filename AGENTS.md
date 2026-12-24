# konekta.cv — development instructions

Read this file first. Follow the user's current request and any more specific repository instructions. Inspect the current branch, code, docs and tests before editing. Never assume planned modules are implemented.

## Project
One platform, one account, multiple independent digital services for Cabo Verde and its diaspora. Java 21 / Spring Boot 3.5, JPA, PostgreSQL (production configuration), persistent H2 (local demo); Next.js 15 App Router, React 19, TypeScript and CSS. Start with [handover](docs/HANDOVER.md), [current status](docs/PROJECT_STATUS.md), [product strategy](docs/PRODUCT_STRATEGY.md), [ecosystem](docs/ECOSYSTEM.md), [decisions](docs/DECISIONS.md), [Kria](docs/KRIA_NEGOCIO.md). See [vision](docs/VISION.md), [architecture](docs/ARCHITECTURE.md), [features](docs/FEATURES.md), [roadmap](docs/ROADMAP.md), [design system](docs/DESIGN_SYSTEM.md), [testing](docs/TESTING.md) and [deployment](docs/DEPLOYMENT.md).

## Repository conventions
- Java: `src/main/java/com/conectacaboverde/`; feature packages `business`, `catalog`, `user`, plus `security`, `media`, `demo`, `exception`. Respect controller/service/repository/entity/DTO boundaries. Keep domain logic in services, validate server-side, preserve stable identifiers.
- Web: `frontend/app/` routes and server components; `components/` feature components; `components/ui/` shared primitives; `lib/` typed contracts, pure helpers and server access; `styles/` design tokens/base styles. Only use client components for actual interaction; avoid unnecessary dependencies, global rewrites and speculative abstractions.
- New modules should have separate business logic/data models within a modular monolith. Share infrastructure where justified. Do not implement future features unrelated to the current request.
- Preserve all existing records, API contracts, routes, authentication, roles and permissions. Never reset user data or run destructive schema operations. Back up DB and media before schema changes; use additive, explicit migrations for production readiness.
- Java is authoritative for authorization; frontend JWT decoding is only a navigation hint. Enforce ownership, role and status checks on all protected operations and media. Do not trust client-side controls or IDs alone. This is a public repository. Never commit credentials, tokens, real user data, private founder strategy, or local database files (documented fictional demo credentials are demo-only). Never use demo secrets/accounts in production.
- User-visible interface labels, messages and sample data are in Portuguese appropriate for Cabo Verde. Preserve original user-submitted text. Keep compact, responsive, accessible layouts: full-width hero, 6–7 discovery cards on wide desktop, 2 on typical phones; see design docs. Reuse components and tokens instead of duplicating styles. `/design` is a reference page, not public navigation.
- Maintain independently configurable preview visibility (including direct routes); a preview is not a live module. Do not use feature flags as authorization.

## Workflow and delivery
1. Inspect latest branch and working tree; do not overwrite unrelated changes. Create a dedicated feature branch from the latest appropriate base; use descriptive commits. Never force-push or merge/deploy without authorization.
2. Implement scoped changes, preserving existing behavior and data. Use Java DTOs and typed TypeScript contracts rather than passing entities or untyped payloads.
3. Run relevant unit, integration and build checks; confirm connected workflows on isolated demo data, never a real database. Check desktop/tablet/mobile, keyboard navigation, enabled/disabled routes, errors, loading and empty states. Review diffs for secrets and generated files. See [TESTING.md](docs/TESTING.md).
4. Update documentation to match actual behavior: feature status, API/configuration, migration and testing instructions, roadmap and design catalogue as needed. Report exact test outcomes/limitations; do not claim tests ran if they did not.
5. Deliver branch/commit, changes, local test instructions, limitations and next steps. Preserve demo launcher behavior.

- Preserve free core discovery workflows, ordinary accounts and direct contact. Kria private records must remain separate from public listings, search, map and general moderation. Do not implement paid or future features due merely to a roadmap entry.
