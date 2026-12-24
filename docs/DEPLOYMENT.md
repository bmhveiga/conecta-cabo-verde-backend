# Local development and deployment

## Windows demo (persistent, fictional data)
Java 21 JDK, Node 22+, Git. From repository root (contains pom.xml), close older backend and frontend server windows. Run `START-DEMO.cmd`. It binds localhost ports 8081 and 3000, starts Spring demo profile and Next dev, then opens browser. Demo H2 persists as conecta-demo.mv.db, media in media-data/ unless configured. Keep both server windows open. Stop both before backup, branch switching or restarting. Do not delete H2 or media directories; back them up together.

For a demo where links open quickly, use `START-DEMO-FAST.cmd` instead. It uses the same local data but prepares every page first (about a minute), so code changes appear only after closing both windows and running it again. Run only one of the two at a time.

Manual alternatives (separate shells):
```sh
./mvnw spring-boot:run -Dspring-boot.run.profiles=demo
cd frontend
npm ci
NEXT_PUBLIC_DEMO_MODE=true npm run dev -- --hostname 127.0.0.1 --port 3000
```
PowerShell: set `$env:NEXT_PUBLIC_DEMO_MODE="true"` in frontend shell; use `mvnw.cmd` for Java.

## Configuration
| Setting | Purpose |
|---|---|
| BACKEND_API_URL | Next server API base; defaults localhost:8081 |
| NEXT_PUBLIC_DEMO_MODE | true for local sample UI, baked into production frontend build |
| CONECTA_PREVIEW_MODULES | comma-separated mercado,experiencias,escola-digital,comunidade,eventos; unset shows all in demo, none otherwise; none disables all |
| CONECTA_DESIGN_ENABLED | unset enables /design only in Next development or demo; true/false explicitly overrides; invalid values disabled |
| DATABASE_URL, DATABASE_USERNAME, DATABASE_PASSWORD | Normal PostgreSQL config; demo profile overrides with local H2 |
| JWT_SECRET | Required non-demo secret; never commit real values, use strong managed secrets |
| MEDIA_DIRECTORY | Persistent private media volume, default media-data |
| PORT | Java API port, default 8081 |

Frontend overrides go in ignored `frontend/.env.local`; restart server after change. Reference page: http://127.0.0.1:3000/design. Do not publish a development or demo build; explicit enablement is not authentication. Hidden preview and design links/routes are not access control. Source and public sample images are not confidential.

## Production considerations — not deployed
Build a normal (non-demo) frontend with preview and design flags unset or disabled. Host Java behind HTTPS/private network, use secure session cookies and real PostgreSQL with least privilege. Add versioned migrations before public launch (`ddl-auto=update` currently); plan rollback/backup and media reconciliation. Back up database and private media together, test restores. Disable demo profile and seed credentials; manage secrets, update dependencies, complete auth/CSRF/rate-limit/security/privacy review, monitoring/logs, alerting, rate limits and moderation before deployment. Choose payment, mapping and video providers only when relevant modules require them. No cloud resources provisioned in this phase.

### Diaspora preview
CONECTA_DIASPORA_ENABLED=true/false overrides the default (enabled only in demo). It acts independently of CONECTA_PREVIEW_MODULES and CONECTA_DESIGN_ENABLED. Restart Next after changing configuration. /diaspora is noindex and returns 404 when disabled. Do not enable unreleased preview on production. No new DB migrations or services.

## Development 06 — Mapa Interativo
Map: CONECTA_MAP_ENABLED=true enables /mapa; default demo only. CONECTA_MAP_STREET_TILES=true exposes opt-in OSM tiles; default off. Apply the additive SQL migration after backup and rehearsal before production. See [MAP.md](MAP.md).

## Development 07 — Pesquisa Global
Set CONECTA_SEARCH_ENABLED=true on Java and Next to release global search; default demo-only. No database migration required. See [SEARCH.md](SEARCH.md).

Brand metadata: set `SITE_URL` to the verified public origin (e.g. the actual HTTPS
site URL) after domain registration and DNS setup; leave unset for local demo.
The repository does not assume possession of the brand's matching domain.

## Current module controls

The Windows demo activates functional Mercado and Aulas e Atividades. For non-demo, configure `CONECTA_MERCADO_MODE` (hidden/preview/functional) on Java and Next and `CONECTA_ACTIVITIES_MODE` (hidden/functional) on Java. The public platform state from Java drives frontend module visibility. Super-admin stored settings take precedence over defaults; emergency `CONECTA_MODULES_EMERGENCY_HIDDEN` overrides them. See [ADMINISTRATION](ADMINISTRATION.md), [ACTIVITIES](ACTIVITIES.md) and README Development 09. Verify actual effective state rather than assuming environment defaults. Leave unreleased previews and fictional diaspora discovery hidden for production; no demo images/data or default demo accounts in public use. Kria preview does not represent a functional ERP release. Domain and real production infrastructure remain unconfigured.
