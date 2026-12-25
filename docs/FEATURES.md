# Current feature inventory

Updated 2026-12-24 against the tested professional workspace baseline identified in [PROJECT_STATUS.md](PROJECT_STATUS.md). Functional means implemented in code/local demo, not production deployed. Availability depends on module settings.

| Capability | Status | Notes |
|---|---|---|
| Business registration, owner CRUD and moderation | Functional | Public visibility requires approval; owner content changes return to review; rejection reason and resubmission. See [TRUST](TRUST.md) |
| Catalog | Functional | Categories/subcategories, 10 islands (9 inhabited), 22 municipalities; legacy records preserved |
| Directory and profile | Functional | Search/filters, quick preview, targeted public detail/related API, contacts, services, gallery and hours |
| Image management | Functional | Validated uploads, logo/cover/gallery, compression, thumbnails, private storage and cleanup |
| Homepage, branding, navigation | Functional | Portuguese, compact responsive layout, konekta.cv, independent module controls; homepage area panel and search across businesses, Mercado and activities |
| Mercado | Functional when enabled | Free ads, optional owned-business link, photos, expiry/renewal, moderation, favorites, reports; direct contact; no checkout |
| Aulas e Atividades | Functional when enabled | Optional price and weekly schedule, agenda, exceptions, images, favorites, reports and direct contact; no booking/payment |
| Diáspora | Partial | International geography shared by personal/market/activity workflows; diaspora discovery page uses labeled fictional examples; international Business persistence not implemented |
| Interactive map | Functional when enabled | Domestic approved businesses with consent, Mercado/activities adapters and optional illustrative preview layers; no tracking |
| Global search | Functional when enabled | Bounded public search, suggestions, geography, filters and visible module adapters; preview results labeled |
| Área pessoal | Functional | Free USER account; Área pessoal (what needs attention, everything published, private profile), Para mim (courses and participation as previews, saved items) and a name menu in the header |
| Administration | Functional | Separate staff roles, moderation, user/catalog management, settings, public content, highlights, aggregate counters, support, audit, manual expenses and basic health |
| Área profissional | Functional | Listing overview, counts, search, separate editing and photo panels |
| Kria Negócio | Workspace preview | Business selector and six planned tools; no private ERP database or workflow |
| Experiências, Escola Digital, Comunidade, Eventos | Preview only | Independently hideable; no real bookings, course sales, discussion or event publishing |
| Reviews, messaging, notifications | Planned/placeholder | No general live workflow; existing favorites, reports and support are distinct |
| Android/iOS | Planned | No native apps |
| Production | Outstanding | Domain/DNS, versioned migrations, security/reliability/operations, launch validation |

Module docs: [Mercado](CLASSIFIEDS.md), [activities](ACTIVITIES.md), [diaspora](DIASPORA.md), [map](MAP.md), [search](SEARCH.md), [personal area](PERSONAL_AREA.md), [administration](ADMINISTRATION.md), [design](DESIGN_SYSTEM.md), [Kria](KRIA_NEGOCIO.md). Historical descriptions in individual development sections reflect their original phase.
