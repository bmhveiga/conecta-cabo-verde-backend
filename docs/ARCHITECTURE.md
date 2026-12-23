# Architecture

## Current implementation (verified repository)
```mermaid
flowchart TD
  Browser --> Next[Next.js App Router]
  Next --> Pages[Server-rendered public directory / profile]
  Next --> Proxy[Allowlisted API proxy + HTTP-only session cookie]
  Pages --> API[Spring Boot REST API]
  Proxy --> API
  API --> Security[Spring Security / JWT]
  Security --> Domain[User / Catalog / Business / Business images]
  Domain --> DB[(JPA: PostgreSQL or H2 demo)]
  Domain --> Storage[MediaStorage interface / private filesystem]
  Storage --> Files[(Original normalized images + thumbnails)]
  Domain --> Cleanup[Persistent media deletion queue]
```
- Java 21, Spring Boot 3.5.11, Hibernate/JPA, Maven wrapper, JWT (JJWT). React 19, Next 15.5.31, TypeScript and CSS. No separate frontend database.
- `Business` belongs to a `User`; status PENDING/APPROVED/REJECTED; classification references subcategory (category parent) and municipality (island parent). Catalog seeded idempotently, including 20 categories and 10 islands, 22 municipalities. Legacy nullable classifications preserved. Images belong to businesses; types LOGO/COVER/GALLERY, with position, metadata and stored paths. Deletion queue supports retry after storage cleanup failure.
- User roles ADMIN and BUSINESS_OWNER. Public registration creates business owners; protected writes require backend authorization. Java checks role, ownership and public approval status, including image reads. Frontend decodes JWT claims for navigation only; cookie is HTTP-only, SameSite=Lax, Secure in production. Proxy forwards token and streams multipart/binary requests. No token stored in client JS.
- MediaStorage is the storage abstraction; FileMediaStorage uses configurable persistent private filesystem. Image processing validates bytes and limits, normalizes images and thumbnails to JPEG, single logo/cover, gallery up to 15. Database stores references; demo images imported through same pipeline. No object storage implemented.
- Public pages fetch approved businesses; detail currently selects from full list. Frontend filters by catalog and text in memory. The homepage and /negocios share the directory loader and existing filters. A central module registry provides global and contextual navigation, visibility and roadmap states. Preview pages are static fictional datasets with local filters (including community topics and event municipalities). They do not have backend tables or transactions. `CONECTA_PREVIEW_MODULES` controls links and direct routes independently. `/design` uses a separate server-side visibility setting.
- No schema or backend change in Development 04. See [classifieds preview and future architecture](CLASSIFIEDS.md).

## Current API surface
| Resource | Operations |
|---|---|
| `/api/users` | POST registration; GET admin list; GET/DELETE /{id} admin; POST /login |
| `/api/catalog` | GET public catalog |
| `/api/businesses` | GET approved; POST authenticated owner; GET /my, /pending, /admin; PUT/DELETE /{id}; PUT /{id}/approve or /reject (admin) |
| `/api/businesses/{businessId}/images` | GET metadata; POST /LOGO, /COVER, /GALLERY multipart; GET /{id}, /{id}/thumbnail; DELETE /{id}; PUT /order |

Next.js `/api/session` creates/deletes cookie, `/api/backend/[...segments]` allows only supported paths; never proxy arbitrary URLs. Public route access does not bypass business-specific authorization.

## Proposed modular monolith (not implemented)
```mermaid
flowchart TD
  UI[Web / future mobile] --> Core[Spring Boot API]
  Core --> Directory[Directory]
  Core --> Experiences[Experiences / reservations]
  Core --> Learning[Courses / enrollments / lessons]
  Core --> Ads[Classifieds / ads]
  Core --> Events[Events / participation]
  Core --> Community[Community - TBD]
  Directory & Experiences & Learning & Ads & Events & Community --> Shared[Identity, media, geography, search, messaging, notifications, reviews, favourites, moderation, payments]
  Shared --> Data[(Database / media / external integrations)]
```
- Keep separate module-owned entities, services, controllers and business rules. A course purchase authorizes an enrollment; an experience booking reserves capacity; a classified is a time-bound advertisement; a business is a durable professional presence. Do not create a forced generic transaction table.
- Shared services only when two or more actual modules need them. Geography should distinguish Cape Verde island/municipality and diaspora country/city; optional precise coordinates with consent, privacy and map visibility. Maps/search aggregate published and enabled content only.
- Identity/profile: shared account with module-specific capabilities; do not split into separate accounts. Moderation and reputation apply appropriately by domain. Messaging, notifications, favourites and reviews require domain-specific auth/visibility rules. Payments require provider verification, server-controlled amounts, webhooks/idempotency and audit trails. No provider decision yet.
- Start with one deployable backend; separate services only when operational needs justify them.

## Known debt / production gates
Hibernate `ddl-auto=update` is not a migration strategy; adopt versioned migrations before production. Need deployment/secret rotation, backup/restore drills, auth/rate-limit and CSRF review, dependency/security review, observability, privacy/moderation policies, data lifecycle, production storage, pagination and dedicated detail/query endpoints. Full-list fetching / client-side filtering won't scale indefinitely. Existing global CSS has historical cascade overrides; consolidate gradually with regression tests rather than wholesale rewrite. UI test coverage is not exhaustive. Demo users and seed data must stay isolated.

## Development 05
Shared frontend geography, validated URL context and international preview are documented in [DIASPORA](DIASPORA.md). Existing Java domestic catalog remains authoritative; no migration or international persistence yet.

## Development 06 — Mapa Interativo
The map uses a lazy-loaded Leaflet canvas, pure map model, geographic coordinate catalog and module adapters, backed by existing approved business DTOs. Public location consent is separate from geographic classification. See [MAP.md](MAP.md).

## Development 07 — Pesquisa Global
Search uses bounded Java business projections, a server-side SearchProvider interface and existing preview adapters. See [SEARCH.md](SEARCH.md).

### Personal identity and saved content
The user profile is private; business visibility and ownership remain independent. The USER role is the registration default, with the existing ADMIN and BUSINESS_OWNER roles preserved. Java authorizes /api/me by principal, and existing business ownership checks remain authoritative. Favorites use a unique user/business relationship and approved-only public business DTOs. Profile avatars use existing private media storage and cleanup. Financial entitlements are outside this phase.
