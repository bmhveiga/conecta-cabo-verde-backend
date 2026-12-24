# Architecture — current baseline

Java 21 / Spring Boot 3.5, Hibernate/JPA and Maven; Next.js 15 App Router, React 19, TypeScript and CSS. PostgreSQL for non-demo, persistent H2 for Windows demo. The system remains a modular monolith, one backend and one frontend, no separate frontend database.

```mermaid
flowchart TD
  Browser --> Next[Next.js]
  Next --> Proxy[Allowlisted API proxy and HTTP-only session]
  Next --> API[Spring Boot REST API]
  Proxy --> API
  API --> Auth[Spring Security and JWT]
  Auth --> Domains[User / Catalog / Business / Mercado / Activities / Admin / Search]
  Domains --> DB[(JPA PostgreSQL or H2 demo)]
  Domains --> Media[MediaStorage and cleanup queue]
  Media --> Files[(Private persistent image volume)]
```

## Ownership and boundaries

- `Business` belongs to an account; approval state PENDING/APPROVED/REJECTED. Owner changes to reviewed content or photos of an approved business return it to PENDING (see [TRUST](TRUST.md)). Classification uses existing category/subcategory and island/municipality relationships. Preserve legacy IDs and nullable classifications. Details use targeted approved DTOs via /api/businesses/public/{id} and /related; directory uses approved listings and client filters.
- User roles USER (default signup), BUSINESS_OWNER (legacy/ownership capabilities), MODERATOR, ADMIN and SUPER_ADMIN. Staff cannot be granted through public signup. Backend current role, ownership, suspension and visibility are authoritative. JWT-derived frontend navigation is a convenience. Session cookies are HTTP-only, SameSite=Lax and Secure in production; no browser JS token storage. API proxy allowlists paths and streams multipart/binary data.
- Business logo/cover/gallery images use MediaStorage, private configurable filesystem, byte/format validation, unique storage references, normalized media and thumbnails, gallery order and persistent cleanup retry. One logo/cover; up to 15 gallery photos. Other modules reuse media infrastructure with their own limits and ownership checks. Cloud object storage remains future work.
- Mercado owns temporary ads, attributes, photos, favorites and reports; expiry and published state checked on public reads. Business link optional and ownership validated. Activities owns recurring classes, bounded weekly rules/exceptions, contacts, photos, categories, favorites and reports; no reservation or transaction model. Prices and schedules can be unspecified.
- Geography must distinguish CV island/municipality from country/region/city abroad. International profile/ad/activity geography exists; international registration of Business remains future work. Location permission is separate from classification; NONE/AREA/PUBLIC map consent protects private address. Map uses Leaflet, local geometry and optional street tiles; preview points explicitly labeled. See [DIASPORA](DIASPORA.md) and [MAP](MAP.md).
- Search has server-side provider interfaces and bounded public projections; published enabled module adapters must honor consent and moderation. Client suggestions debounce. No private ERP data in search or map. See [SEARCH](SEARCH.md).
- Platform settings, roles, catalog, highlights, audit, support, expenses and aggregate counters belong to the administration domain. Server availability uses /api/platform/public, with emergency deployment overrides. The frontend registry includes static preview status for some functional modes, so inspect server configuration and actual APIs before assuming a feature is unimplemented.
- Professional area is /owner, with on-demand editor and photos. /owner?view=kria is an authenticated owner-specific UI preview, no new database, private finance or customer endpoints. Kria will have separately owned, business-scoped private entities and permissions. Public approval must not implicitly grant or remove access to private books. See [KRIA_NEGOCIO](KRIA_NEGOCIO.md).

## API orientation (not exhaustive)

| Resource | Responsibility |
|---|---|
| /api/users, /api/me | Registration/login, private profile, avatars, favorites; admin operations |
| /api/catalog | Public classification |
| /api/businesses | Approved list, public targeted detail/related, owned CRUD, moderation |
| /api/businesses/{id}/images | Metadata, upload, thumbnails, reorder, deletion |
| /api/mercado | Ads, photos, ownership actions, favorites and reports |
| /api/atividades | Listings, catalog, mine, photos, recurrence, favorites and reports |
| /api/admin, /api/platform | Staff management, module controls, public state, support and metrics |
| /api/search | Public search; verify concrete route/source for exact request contract |

Next /api/session creates/deletes the cookie and /api/backend/[...segments] is the allowlisted proxy. Read controllers, DTOs, Java services, tests and TypeScript clients for exact schema and paths. See README Development 09, [ACTIVITIES](ACTIVITIES.md), [ADMINISTRATION](ADMINISTRATION.md) and [PERSONAL_AREA](PERSONAL_AREA.md).

## Engineering priorities

Add separate module-owned entities, repositories, services and explicit DTOs; share actual common infrastructure. Keep public durable profiles, temporary ads, recurring classes, one-off experiences and protected course enrollments distinct. Do not force one generic transaction model. Business, market, activities and private Kria are independent; no payment pipeline until approved. Future recorded courses require protected video/enrollment, idempotent provider-confirmed purchases and secure entitlements.

Hibernate schema update is existing demo/non-demo behavior, not a production migration plan. Before deploying, establish versioned migrations, backups/restores, DB and media volume consistency, secret rotation, rate limits, CSRF/auth and privacy/security review, dependency scanning, moderation/observability, scaling and load checks. Bounded search does not guarantee production throughput. Preserve existing CSS behavior with targeted tests. See [DEPLOYMENT](DEPLOYMENT.md), [TESTING](TESTING.md) and [PROJECT_STATUS](PROJECT_STATUS.md).
