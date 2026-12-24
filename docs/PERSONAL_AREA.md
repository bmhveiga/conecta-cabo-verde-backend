# Development 08 — Perfis de Utilizador e Área Pessoal Adaptativa

One free account. Registration defaults to USER; the legacy BUSINESS_OWNER registration role and existing accounts are preserved for compatibility. Public registration cannot create ADMIN accounts. Business capability follows ownership, not a paid entitlement or a new role. Java checks the current authenticated user on every request. An ordinary user may register a business and only manages their own records. Business approval is unchanged.

## Interface
- /area-pessoal has five tabs, organised by what the person is doing. The tab and filter are in the address, so Back and refresh keep the place.

| Tab | Address | Older address |
| --- | --- | --- |
| Resumo | /area-pessoal | |
| O que publico | ?tab=publico (filter: &ver=negocios, anuncios or aulas) | ?tab=anuncios, ?tab=atividades |
| O que guardo | ?tab=guardo (same filter) | ?tab=favoritos |
| Onde participo | ?tab=participo | |
| A minha conta | ?tab=conta | |

- Resumo lists what needs the person: rejected businesses and classes with the staff's reason, and ads that ended or end within five days. The red number counts them. Saved items are not called recent, because the API does not return when something was saved.
- O que publico is one list. Each type (name, addresses, states, allowed actions) is one definition in `frontend/lib/personal.ts`; a new type is one more definition. Only switched-on types load, and one failing service does not hide the others.
- Rules kept from the server: a completed ad cannot be published again; a class published again returns to review; example items can only be viewed. When staff suspend an ad, `/api/mercado/mine` returns only "paused", so the person learns of the suspension when trying to publish. Showing it earlier needs a backend field.
- A minha conta edits one detail at a time. PUT /api/me replaces the whole profile, so the page reads it again before each save.
- Components are in `frontend/components/personal/`, styles in `styles/personal.css` (all start with `.pa-`).
- /owner?editar={id} and /owner?imagens={id} open one of the person's own businesses. /owner retains the existing business workflows and adds links back to the personal area and approved public pages.
- /login and /register accept an allowlisted next destination (personal area and its tabs, business management or public business detail). After successful sign-in/registration, the user returns to their activity. A visitor returning to a business may then save it.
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
Run Maven tests including PersonalAreaTests, frontend tests (including account.test.mjs and personal.test.mjs), production build, connected smoke-flow and personal-browser.mjs as documented in TESTING.md. Existing modules remain separate. Course enrollment, publishing, community notifications, public personal profiles and commercial functionality are intentionally not implemented.
