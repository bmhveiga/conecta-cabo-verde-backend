# Development roadmap — 2026-12-24

See [PROJECT_STATUS.md](PROJECT_STATUS.md) for the current branch and test evidence. Phases are numbered for continuity. Implemented is not the same as released or production-ready.

| Phase | Work | Status |
|---|---|---|
| Initial | Directory, catalog, business images, profile 2.0, homepage | Implemented |
| 01–02 | Engineering foundations and design conventions | Implemented |
| 03 | Navigation and future module previews | Implemented |
| 04 | Classificados preview | Implemented; superseded by functional Mercado when enabled |
| 05 | Diáspora geography | Foundation; discovery preview remains |
| 06 | Mapa Interativo | Implemented with location consent and feature gates |
| 07 | Pesquisa Global | Implemented with bounded discovery |
| 08 | Perfis de Utilizador e Área Pessoal | Implemented |
| 09 | Mercado — Classificados Funcionais | Implemented |
| 10 | Administração e Gestão da Plataforma | Implemented |
| 11 | Aulas e Atividades Recorrentes | Implemented |
| 12 | Redesign UX/UI | Implemented; refined Concept D |
| 13 | Identidade Visual e Branding | Implemented as konekta.cv |
| 13.1–13.2 | Quick preview, speed, compact profiles and consistent scale | Implemented |
| Trust fixes | Re-approval of edits, rejection reason and resubmission, photo orientation, e-mail matching, phone form | Implemented |
| Public pages and homepage | New business list, business page, Mercado ad, homepage and general search | Implemented; accepted by the founder |
| Kria foundation | Área profissional and Kria business workspace | Implemented listing management; ERP preview only |

## Next work — two tracks

The founder may choose their order. Do not start an implementation solely because it is listed here.

### Public beta / launch

- Development 14: domain, DNS, professional email and verified origin. Domain registration deferred; brand use does not establish ownership.
- Development 15: production infrastructure, explicit migrations, persistent database/media, secrets, backups/restores and monitoring.
- Development 16: usability, accessibility, security, moderation, privacy and load testing; verify hidden routes/API and demo isolation.
- **Required before real users: password recovery.** The login page only says it is in preparation. It needs backend work and the professional email from Development 14.
- Development 17: audiovisual material and marketing.
- Development 18: acquire real businesses and genuine initial content; remove all demo data from production.
- Development 19: controlled soft launch.
- Development 20: official launch when operational gates pass.
- Development 21: adoption, feedback, growth and monitoring.

### Kria Negócio

01 — Gestão Financeira Simples is the recommended first functional module. Then clients, work/orders, agenda/tasks, products/services, optional inventory, reporting/exports and possible paid tools. Scope details and conditions are maintained in [KRIA_NEGOCIO.md](KRIA_NEGOCIO.md). Private finance remains separate from listings and moderation.

## Longer term

Experiências (direct arrangements), Escola Digital (protected courses and unresolved payment/video delivery), Comunidade (purpose undecided), Eventos, reviews and other communication tools, real international business location persistence, map/search scaling, native mobile. [Future initiatives](FUTURE_INITIATIVES.md) are discovery candidates. No deadlines, pricing or vendors committed except as specifically approved by the founder.
