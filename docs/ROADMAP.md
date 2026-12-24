# Roadmap

Adjust priorities as product learning and capacity change. Each module must have its own release criteria and visibility controls; previews are not public transactions.

| Order | Phase | Dependency / scope |
|---|---|---|
| 1 | Engineering foundations + design system | Implemented; document architecture, tokens and reusable UI |
| 2 | Comunidade and Eventos previews | Implemented in Development 03; central registry and previews; leave community purpose open |
| 3 | Mercado → Classificados | Development 04: interactive preview; quick ads for products, jobs, housing, services, requests and donations |
| 4 | Diáspora geography | Development 05: geography foundation and discovery preview; persistence and additive migration remain future work |
| 5 | Interactive map | Geographical data, municipality filters, independent enabled module layers, privacy for exact locations |
| 6 | Unified accounts & personal dashboard | Identity boundaries, purchaser/creator activities, contextual navigation |
| 7 | Global search & favourites | Published/visible results only, query and pagination |
| 8 | Reviews, messaging, notifications | Moderation, permissions, abuse prevention |
| 9 | Functional Classificados | Ads CRUD, expiry, moderation, contact; no cart required |
| 10 | Functional Eventos | Publish, discover, organizer, optional attendance |
| 11 | Experiences & reservations | Hosts, availability, capacity, cancelation, payment decisions |
| 12 | Escola Digital & LMS | Instructor studio, video service, purchases, enrollment, Os meus cursos, lesson progress |
| 13 | Comunidade | Decide purpose, groups/discussions, moderation |
| 14 | Production security & deployment | Continuous security work throughout; explicit migration, storage, backups, monitoring, privacy and load gates before any real public release |
| 15 | Mobile | Reuse API/identity, responsive experience and store readiness |

No deadline or provider is committed. Before making a module live, confirm actual functionality, test isolated workflows, operations and user adoption strategy.

## Future candidates (no change to approved sequence)
See [exploratory initiatives](FUTURE_INITIATIVES.md) for problem, audience, integration, dependencies, possible monetization and open questions. Evaluate after committed development milestones.

## Development 06 — Mapa Interativo
Development 06 — Mapa Interativo: implemented as a gated preview with live approved opt-in domestic business entries; future work includes real international persistence, released module data adapters, detailed municipal polygons and production tile capacity. See [MAP.md](MAP.md).

## Development 07 — Pesquisa Global
Development 07 — Pesquisa Global: shared discovery, module and geography filters, autocomplete and map links. Next: personal account area; later indexed and semantic search. See [SEARCH.md](SEARCH.md).

## Development 08 — Perfis de Utilizador e Área Pessoal Adaptativa
One free personal account, private profile, favorites and ownership-based business management. Future commercial scope: optional promotions and sponsorships; provisional 75% instructor / 25% konekta.cv on course sales after payment provider approval. Course sales and all future publishing functionality remain separate phases.

## Development 11 — Aulas e Atividades Recorrentes

Módulo funcional independente, com publicação gratuita, agenda semanal, pesquisa, mapa, área pessoal e moderação. Ver [ACTIVITIES.md](ACTIVITIES.md). Próximo: Development 12 — Redesign UX/UI e Experiência Digital.

## Development 12 — Redesign UX/UI e Experiência Digital

Nova linguagem visual, navegação, homepage modular, perfis, descoberta e refinamento responsivo. [Documentação](UX_REDESIGN.md). Próxima fase proposta: Development 13 — Identidade Visual e Branding.

## Development 13 — Identidade Visual e Branding
Public identity migrated to **konekta.cv**, with original vector network mark, sharing
artwork, icons, Manrope and the existing Concept D compact layout. See
[BRAND_GUIDELINES.md](BRAND_GUIDELINES.md). Domain, DNS and professional email
configuration remain Development 14; no domain registration or deployment in this phase.

## Kria Negócio — private microbusiness management

- Foundation (preview): professional workspace, public listing management, clear entry to Kria and business selection.
- Kria 01: private, business-scoped cashbook with dated income/expense entries, amounts in CVE initially, category, optional note, month totals and opening balance. Define access rules, migration, exports and tests before launch. Keep customer contacts and public listings separate.
- Kria 02: optional clients and work orders (including home orders and service calls), simple statuses and unpaid amounts.
- Kria 03: agenda, tasks, recurring appointments and internal products/services; inventory purchased only if users need it.
- Kria 04: useful reports, exports, backup/recovery, and optional paid features after validating demand. Finance records must never become public; platform analytics should be aggregated.
- Kria Administração remains a separate future management workspace for the platform operator.
