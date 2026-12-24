# Authoritative current status — 2026-12-24
Baseline feature/kria-professional-workspace (see HANDOVER.md). Implemented means demo/code, not public deployment.

| Area | Status |
|---|---|
| Negócios e Serviços | Functional permanent profiles, owner CRUD, moderation, images, contacts, classification |
| Mercado | Functional free temporary classifieds, ownership, photos, expiry, favorites, reports, contact consent; hidden/preview/functional modes |
| Aulas e Atividades | Functional recurring classes, optional schedules/prices, weekly agenda, related business links |
| Diáspora | Geography and fictional discovery preview; international business persistence not implemented; Mercado supports international geography |
| Mapa | Functional opt-in approved business locations and enabled module layers; exact/area/none consent; Mercado layer bounded to 200 |
| Pesquisa Global | Functional cross-module discovery, filters and suggestions; respect visibility |
| Área Pessoal | Functional private account, avatar, favorites, adaptive activity sections |
| Administração | Functional separate role-gated workspace, module settings and moderation; verify individual sections before claiming functionality |
| Área profissional | Functional listing management, compact rows, on-demand editor and image panels |
| Kria Negócio | Preview only, authenticated business selector; no finance/customer records |
| Experiências, Escola Digital, Comunidade, Eventos | Preview only; keep hidden in public launch |
| Production | Not deployed or certified; domain/DNS/email, security, persistence, backups and operations outstanding |

Latest UI: konekta.cv brand, Manrope, full-width hero, compact 6/7 desktop discovery columns, two phone columns, square photo cards, centered 800px detail layouts, quick business preview dialog. Latest CI passed backend, frontend and connected Mercado/activities/browser tests. No database change or runtime dependency in professional workspace update. Existing architecture docs contain historical descriptions; inspect current code for exact APIs and migrations.
