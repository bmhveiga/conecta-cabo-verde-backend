# Development 08 — Perfis de Utilizador e Área Pessoal Adaptativa

One free account. Registration defaults to USER; the legacy BUSINESS_OWNER registration role and existing accounts are preserved for compatibility. Public registration cannot create ADMIN accounts. Business capability follows ownership, not a paid entitlement or a new role. Java checks the current authenticated user on every request. An ordinary user may register a business and only manages their own records. Business approval is unchanged.

## Interface
- /area-pessoal shows two pages: what the person offers ("Olá, …") and what they use ("Para mim"). A button at the right of the title leads from one to the other. The tab and filter are in the address, so Back and refresh keep the place.

| Page | Tab | Address | Older address |
| --- | --- | --- | --- |
| Área pessoal | Resumo | /area-pessoal | |
| | O que publico | ?tab=publico (filter: &ver=negocios, anuncios or aulas) | ?tab=anuncios, ?tab=atividades |
| | A minha conta | ?tab=conta | |
| Para mim | Os meus cursos | ?tab=cursos | |
| | Guardados | ?tab=guardo (same filter) | ?tab=favoritos |
| | Onde participo | ?tab=participo | |

- Os meus cursos only says that Escola Digital is in preparation and links to its preview. When Escola Digital is switched off the tab is hidden, the button says "Guardados" and ?tab=cursos opens Guardados.
- Name menu (`components/account-menu.tsx`, `styles/account-menu.css`): in the header of every page it replaces "Área pessoal" and "Sair" for signed-in people. The sign-in token has no name or photo, so the browser asks /api/me once per browser tab, after the page is shown, and keeps first name, e-mail and whether there is a photo in sessionStorage until sign-out (`lib/person.ts`). The counts, and the code that calculates them, load only when the menu opens (`lib/personal-counts.ts`); a number that cannot be complete is not shown.
- Kria is not offered to staff, because /owner sends them to Administração.
- Resumo shows the Kria box beside O que publico only when the person has a business.
- Resumo lists what needs the person: rejected businesses and classes with the staff's reason, and ads that ended or end within five days. The red number counts them. Saved items are not shown there.
- O que publico is one list. Each type (name, addresses, states, allowed actions) is one definition in `frontend/lib/personal.ts`; a new type is one more definition. Only switched-on types load, and one failing service does not hide the others.
- Rules kept from the server: a completed ad cannot be published again; a class published again returns to review; example items can only be viewed. When staff suspend an ad, `/api/mercado/mine` returns only "paused", so the person learns of the suspension when trying to publish. Showing it earlier needs a backend field.
- A minha conta edits one detail at a time. PUT /api/me replaces the whole profile, so the page reads it again before each save.
- Components are in `frontend/components/personal/`, styles in `styles/personal.css` (all start with `.pa-`).
- /owner?editar={id} and /owner?imagens={id} open one of the person's own businesses. /owner retains the existing business workflows and adds links back to the personal area and approved public pages.
- /login and /register accept an allowlisted next destination (personal area and its tabs, business management or public business detail). After successful sign-in/registration, the user returns to their activity. A visitor returning to a business may then save it.
- /login and /register are one page (`components/login/`, `lib/login.ts`, `styles/login.css`): the address decides which form is shown, and switching keeps the text and next. `components/site-chrome.tsx` leaves the normal header and footer out of these two addresses, already on the server. The islands drawing is decoration, loads after the form from the small `lib/island-outlines.ts` (never world.json), and stores or sends nothing. If the account is created but signing in fails, the page opens Entrar with the e-mail filled in.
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
