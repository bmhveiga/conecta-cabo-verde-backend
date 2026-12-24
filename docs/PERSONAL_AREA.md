# Development 08 — Perfis de Utilizador e Área Pessoal Adaptativa

One free account. Registration defaults to USER; the legacy BUSINESS_OWNER registration role and existing accounts are preserved for compatibility. Public registration cannot create ADMIN accounts. Business capability follows ownership, not a paid entitlement or a new role. Java checks the current authenticated user on every request. An ordinary user may register a business and only manages their own records. Business approval is unchanged.

## Interface
- /area-pessoal: private profile, favorites, settings and a truthful notifications placeholder. Business management link appears when the authenticated account owns at least one business, with a contextual creation action always available. /owner retains the existing business workflows and adds links back to the personal area and approved public pages.
- /login and /register accept an allowlisted next destination (personal area, business management or public business detail). After successful sign-in/registration, the user returns to their activity. A visitor returning to a business may then save it.
- The creation menu uses the current preview allowlist. Preview entries are informational; no future publishing APIs exist. Hidden modules remain inaccessible. Module order is unchanged.
- Personal account data (email, phone, location, biography, avatar) is private. Business contacts are managed independently on their public business listing.

## API
All new endpoints require authentication, use the current principal, and have no user-ID parameter.
| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /api/me | Profile and business count |
| PUT | /api/me | Update personal name, biography, country/region/city, phone |
| GET | /api/me/avatar | Private optimized image |
| POST | /api/me/avatar | Multipart file, JPEG/PNG/WebP, 10 MB limit |
| DELETE | /api/me/avatar | Remove image |
| GET | /api/me/favorites | Approved saved businesses (public-safe DTOs) |
| PUT | /api/me/favorites/businesses/{id} | Idempotently save an approved business |
| DELETE | /api/me/favorites/businesses/{id} | Idempotently remove a saved business |

Geography validation reuses the domestic catalog, and profile-diaspora.json mirrors the current discovery whitelist. The frontend unit test checks that the lists stay synchronized. Future modules may add their own favorite types with appropriate visibility and ownership checks. Favorites are removed when a referenced business or its owning user account is deleted; rejected businesses are suppressed from saved results. Avatar storage uses the existing image processor and media abstraction; the replacement/deletion queue and rollback cleanup prevent orphaned images.

## Migration
Back up the database and media before upgrading. Apply docs/migrations/008-personal-area.sql on PostgreSQL after prior migrations, including removal/recreation of the generated role check. Review any differently named custom role constraints before applying. Existing roles and IDs are preserved. The local H2 demo uses the existing additive Hibernate schema update with the demo role upgrade initializer. No production data is reset.

## Commercial decisions
Free accounts, business listings, public contacts, discovery, classifieds, experiences, community and events. Free course publishing subject to future storage limits. Provisional 75/25 instructor/platform share requires an approved payment arrangement; optional promotions, professional tools and institutional sponsorships remain future work. No billing, purchases, commercial entitlements or new paid dependencies in this development.

## Verification
Run Maven tests including PersonalAreaTests, frontend tests (including account.test.mjs), production build, connected smoke-flow and personal-browser.mjs as documented in TESTING.md. Existing modules remain separate. Course enrollment, publishing, community notifications, public personal profiles and commercial functionality are intentionally not implemented.
