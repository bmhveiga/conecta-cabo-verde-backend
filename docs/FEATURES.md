# Feature inventory
Statuses: **Implemented** = working feature in local demo/code; **Partial** = limitations; **Preview only** = illustrative UI, no live domain workflow; **Planned**; **Decision** = still exploring. Implemented does not mean publicly deployed.

| Capability | Status | Notes |
|---|---|---|
| Business registration & owner CRUD | Implemented | Moderation required for public visibility |
| Admin approval/rejection, user management | Implemented | Backend ownership and roles |
| Catalog (category/subcategory/island/municipality) | Implemented | 20 categories, 10 islands, 22 municipalities; nullable legacy classifications |
| Directory search and filters | Implemented | Client-side full list; scaling work later |
| Business image management | Implemented | Logo/cover/gallery, compression, thumbnails, access checks |
| Business Profile 2.0 | Implemented | Services, contacts, gallery, hours, social links, external location link |
| Homepage / Portuguese / compact layouts | Implemented | Existing UI preserved |
| Demo examples and media | Implemented | Demo-only fictional records, persistent isolated local H2 |
| Shared navigation & configurable visibility | Implemented | Central registry, dedicated directory and contextual nav; hidden preview routes return 404 |
| Engineering docs & design system | Implemented | Canonical tokens, shared primitives, internal interactive reference; incremental integration |
| Experiences | Preview only | No hosts, availability, booking or payment |
| Escola Digital | Preview only | No course purchase, enrollment, video or progress |
| Mercado | Preview only | 30 fictional ads; filters, details, local publication preview; no persistent CRUD/contact/transactions |
| Community / forum | Preview only | Fictional conversations, themes and locations; live purpose remains undecided |
| Events | Preview only | Fictional agenda with category, island, municipality and price filters |
| Diaspora location data | Partial / preview only | 15-country geography catalog, shared selectors, URL filters, 26 fictional examples; international persistence not implemented |
| Interactive map | Planned | Existing profiles only link externally |
| Unified dashboard/identity | Partial | Owner/admin accounts; no multi-module personal activity |
| Global search, favourites, ratings, messaging, notifications | Planned | No implementations in this phase |
| Production readiness | Partial | Local demo and CI; migration, security, hosting & operations still needed |
| Android/iOS | Planned | No apps |

## Development 06 — Mapa Interativo
Development 06: interactive map preview, independent enabled module layers, domestic and diaspora scopes, filters and shareable selection, and owner-controlled location visibility. See [MAP.md](MAP.md).

## Development 07 — Pesquisa Global
Global search is a gated discovery feature, supporting real approved businesses and labeled preview results, without releasing preview modules. See [SEARCH.md](SEARCH.md).

## Development 08 — Área Pessoal
Functional: standard personal account, authenticated profile and avatar, favorites for approved businesses, contextual registration and creation, adaptive area with existing business management. Notifications are a future placeholder. The five future modules remain previews only.
