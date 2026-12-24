# konekta.cv - Backend

Backend API for a local business discovery platform, with a Next.js frontend in `frontend/`.

## Start the local web app

On Windows, extract this branch and double-click `START-DEMO.cmd` (Java 21 and Node.js 22+ required). The launcher starts the original Spring Boot API with an isolated local H2 demo database, starts the frontend, and opens the browser. See [frontend/README.md](frontend/README.md) for testing the user registration, owner business management, admin approval and user management flow.

For a demo where links open quickly, use `START-DEMO-FAST.cmd` instead. It uses the same local data but prepares every page first (about a minute), so code changes appear only after closing both windows and running it again. Run only one of the two at a time.

## 🚀 Features

- User registration and login
- JWT authentication
- Role-based authorization (ADMIN / BUSINESS_OWNER)
- Business creation and management
- Ownership-based access control
- Admin approval system (PENDING → APPROVED / REJECTED)
- Global exception handling
- Automatic timestamps

## 🛠 Tech Stack

- Java 21
- Spring Boot
- Spring Security
- JWT
- PostgreSQL
- Maven

## 🔐 Security

- JWT authentication
- Role-based access control
- Business ownership enforcement

## 📦 API Examples

- POST /api/users → Register
- POST /api/users/login → Login
- POST /api/businesses → Create business
- GET /api/businesses/my → Get my businesses
- PUT /api/businesses/{id} → Update business
- PUT /api/businesses/{id}/approve → Admin approve
- PUT /api/businesses/{id}/reject → Admin reject (optional body `{"reason": "..."}`)
- PUT /api/businesses/{id}/resubmit → Owner sends a rejected business back to review

## 📌 Status

Backend MVP with frontend integration in development.


## Business catalog

The public `GET /api/catalog` endpoint serves the directory's category/subcategory and island/municipality options from four relational lookup tables. The initial seed includes 18 business categories and 80 subcategories (a directory-specific taxonomy), all 10 islands, and the 22 municipalities. Santa Luzia has no separate municipality and is not a business location option. Catalog seeding is insert-only; stable IDs and existing custom records are preserved.

Business create/update requests require `categoryId`, `subcategoryId`, `islandId`, and `municipalityId`. For example: `food-drink`, `cafes-bakeries`, `santiago`, `praia`. The API validates parent/child relationships, stores the subcategory and municipality foreign keys, and derives the parent IDs and display names for responses. `address` is now optional street/neighborhood/landmark detail.

Existing businesses remain intact and visible according to their prior status, with nullable classification fields until their owner edits them. Original sample listings are classified automatically only in the demo profile. Hibernate's existing update mode adds tables and nullable foreign keys to the existing database; always back up your database before updating. The frontend supports dependent selectors in the owner form, directory filtering, and category/location labels on business details.

## Business images

Business owners and administrators can upload a logo, a cover image and up to 15 ordered gallery photos per business. Save a new business first; the owner dashboard then opens its image manager. Existing listings have an **Images** action. The admin dashboard also exposes image management for pending, approved and rejected listings. The directory and business details use thumbnail/full-size variants and placeholders.

### Configuration and storage

- `MEDIA_DIRECTORY` — local persistent private directory (default `./media-data`, relative to the backend working directory). Mount it on a persistent volume and back it up with the database. Do not expose it as a static web directory.
- `conecta.media.cleanup-delay-ms` — interval for retrying committed file deletions, default 60000 ms.
- Multipart limits: 10 MiB per file, 11 MiB per request. The application also rejects files above 24 megapixels or 12,000 pixels per axis.
- JPEG, PNG and WebP are decoded from actual content using ImageIO (WebP reader provided by TwelveMonkeys). Images are re-encoded as JPEG or PNG when transparency is needed, with longest sides limited to 1600 px (display) and 480 px (thumbnail), no original metadata retained. Animated images use the first frame; the EXIF orientation of JPEG and WebP phone photos is applied before the metadata is discarded. Photos uploaded before this fix lost that information and must be uploaded again.
- The database holds IDs, business relationships, types, positions, storage keys, dimensions, byte count and upload timestamps. The filesystem stores the optimized variants only. `MediaStorage` is the interface to replace with a future cloud storage adapter; keep the same keys and migrate the existing objects.
- Replacements create new objects before committing metadata. Failed transactions delete new objects; old objects are queued for removal in the same database transaction as replacement/deletion, and a scheduled job retries deletion. A business deletion queues all its assets. A hard process crash during an uncommitted upload or an unavailable disk during rollback can leave unreferenced files; stop writers and compare the directory to the `business_images` and `media_deletions` tables before manually removing such files.
- Approval behavior is preserved: pending/rejected images are visible only to the owner and admins; approved images are public. When the owner of an approved business adds, replaces or removes a photo, the business returns to PENDING; reordering and staff changes do not. Responses use no-store for image content so approval status is rechecked.

### Database upgrade

The existing application uses Hibernate `ddl-auto=update`. This change adds `business_images` (foreign key to businesses and unique business/type/slot) and `media_deletions`; no existing columns or rows need to change. As with the preceding catalog update, back up the database and test the additive schema update on a copy before deploying to production.

### Image endpoints

Base path: `/api/businesses/{businessId}/images`.

| Method | Path suffix | Behavior |
|---|---|---|
| GET | (none) | Image metadata within the business visibility rules |
| POST | /LOGO, /COVER, /GALLERY | Multipart field `file`; logo/cover replace; gallery appends; returns 201 |
| GET | /{imageId} | Optimized display image |
| GET | /{imageId}/thumbnail | Thumbnail |
| PUT | /order | JSON `{"ids":["uuid1","uuid2"]}` with every gallery ID once |
| DELETE | /{imageId} | Removes metadata and queues storage cleanup; returns 204 |

The existing business response adds an `images` array. Admin-only `GET /api/businesses/admin` lists businesses of all statuses for image management. The Next.js same-origin proxy forwards multipart requests and binary responses without exposing the JWT to browser JavaScript.

### Local verification

Run `./mvnw test` (or `mvnw.cmd test` on Windows) for Java tests, including upload formats, actual decoding, thumbnail sizing, permissions, visibility, gallery limit, ordering, replacement and deletion. Start the backend with `./mvnw spring-boot:run -Dspring-boot.run.profiles=demo`, then `cd frontend && npm ci && npm run dev`. In another terminal run `node frontend/scripts/smoke-flow.mjs` from the repository root to exercise the connected frontend and backend. Run `npm run build` inside `frontend` to verify the production frontend.

## Business Profile 2.0

Public profiles now present a responsive mini-website with a cover, logo or initials, business identity, section navigation, a photo gallery with keyboard-accessible viewing, contact actions, and related approved listings. Owners can populate optional tagline, products/services (one per line), opening hours (one per line), website, international WhatsApp number, and Facebook/Instagram/LinkedIn URLs under **Enhance your public profile**. Missing optional sections remain hidden. Hours are owner-entered text; the page does not infer current open/closed status. Location links search the stated address or municipality in Google Maps and do not assert a verified pin.

The existing owner create/update API accepts these optional strings: `tagline`, `services`, `openingHours`, `website`, `whatsapp`, `facebook`, `instagram`, `linkedin`. The response includes them. Missing or null values leave the existing optional fields unchanged; an empty string clears them. External URLs must use HTTP(S), and WhatsApp must be an international number starting with +. The existing Hibernate additive schema update creates nullable columns on the businesses table; no old data is removed. Back up the database before upgrading. The media files and image records from the earlier release remain in place.

The connected demo smoke test now verifies profile field persistence, URL and phone validation, public rendering, and compatibility with older update requests.

## Homepage redesign

The homepage now provides a new konekta.cv visual identity, a search-led introduction, category and island discovery, the existing directory with all dependent filters, and a roadmap for future features. Category and island shortcuts use the existing catalog and approved business records; listing counts are calculated from the actual results. The homepage's hero search and shortcut buttons set the directory filters directly. Unavailable services remain informational future plans; no empty routes or placeholder modules were introduced.

The locally bundled WebP hero is AI-generated illustrative imagery inspired by Cabo Verde's coast, not a photograph of a specific location. It does not require a third-party image service. The directory, profile pages, user accounts and existing media remain unchanged. No new database migration is needed for this release.

### Portuguese interface and compact homepage
The public interface, owner and administrator areas, image management and validation messages are in Portuguese. Built-in category and subcategory display labels are translated from their stable identifiers without changing saved classifications or custom labels. User-entered business content remains as entered; in demo mode alone, original unchanged sample descriptions are localized. The homepage banner is full-width with square corners and compact search, navigation and directory statistics.

### Independent professionals and local producers
The homepage prioritizes twelve service and producer shortcuts (home baking and ice cream, handmade décor and shoes, electricians, plumbers, personal trainers, dance teachers, tutors, tailoring, cleaning and computer repair). Each shortcut applies real category and subcategory IDs; registration and search expose the entire expanded taxonomy (20 categories and 108 subcategories). The seed adds new IDs on existing databases without deleting or reclassifying existing listings. A one-time demo-only upgrade creates twelve fictional provider examples with AI-generated photographs even in an existing demo database. Existing user-created listings, edits and uploaded images are preserved. New example data is marked "(exemplo)" and uses reserved example.test addresses. The bundled photographs are imported through the normal image processing and storage pipeline. Restarting does not duplicate or restore deleted examples. Set `conecta.demo.provider-examples=false` to disable initial seeding; production never runs the demo seed. The public directory uses compact cards with five columns on typical desktop widths, six on wide desktops and two on most phones.

### Platform navigation and future module previews

konekta.cv has one shared module navigation, contextual navigation and a personal account. The directory at `/negocios` is functional. Mercado and Aulas e Atividades are functional when enabled; Experiências, Escola Digital, Comunidade and Eventos remain independent previews. See [current feature inventory](docs/FEATURES.md) and [project status](docs/PROJECT_STATUS.md).

The local demo shows all five previews by default; outside demo mode they are hidden by default. To override the server-side preview allowlist, create/edit `frontend/.env.local`:

```dotenv
CONECTA_PREVIEW_MODULES=experiencias,escola-digital,mercado,comunidade,eventos
# Or only selected previews:
# CONECTA_PREVIEW_MODULES=comunidade,eventos
# Or hide all previews:
# CONECTA_PREVIEW_MODULES=none
```

Restart the frontend after a configuration change. Hidden previews are removed from navigation, direct routes return 404, and the homepage vision retains non-clickable planned cards. Visible previews are marked noindex; this is not an authentication or security boundary. Bundled fictional public images are not private. The module registry in `frontend/lib/modules.ts` centralizes navigation, visibility, status and contextual links; each actual module can be implemented and released independently. No database migration is required.

Run `node --experimental-strip-types --test scripts/modules.test.mjs` from `frontend` for preview visibility and filtering tests (Node.js 22+).

## Engineering foundations and design system

Start with [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md) for contributor/AI instructions. Read [HANDOVER](docs/HANDOVER.md), [product strategy](docs/PRODUCT_STRATEGY.md), [ecosystem](docs/ECOSYSTEM.md), and [current project status](docs/PROJECT_STATUS.md). The [vision](docs/VISION.md), [architecture](docs/ARCHITECTURE.md), [design system](docs/DESIGN_SYSTEM.md), [features](docs/FEATURES.md), [roadmap](docs/ROADMAP.md), [testing](docs/TESTING.md) and [deployment](docs/DEPLOYMENT.md) documents distinguish implemented behavior from future decisions.

The development reference page is available at http://127.0.0.1:3000/design in the demo or development mode. Use `CONECTA_DESIGN_ENABLED=false` in `frontend/.env.local` to hide it; explicit true enables it in other environments. It is not linked in public navigation, is noindex, and is disabled by default in non-demo production. It uses shared components and fictional local examples without changing records. No database migration, Java changes or new runtime dependencies.

## Development 05 — Diáspora
International geographical discovery preview at /diaspora; enabled by default in local demo, independently configurable with CONECTA_DIASPORA_ENABLED. The 15-country catalog and cross-module fictional examples do not change the business database. See [geography architecture](docs/DIASPORA.md) and [future product initiatives](docs/FUTURE_INITIATIVES.md).

## Development 06 — Mapa Interativo
Development 06 introduces the Portuguese interactive map at /mapa, with opt-in public business locations, approximate municipality areas and independent discovery layers. See [Map guide](docs/MAP.md).

## Development 07 — Pesquisa Global
Global search at /pesquisa discovers approved businesses and independently enabled illustrative modules. See [Search guide](docs/SEARCH.md).

### Development 08 — Área Pessoal Adaptativa

Registo pessoal gratuito, perfil privado, favoritos de negócios e integração com a gestão existente de negócios. O menu Criar respeita as prévias ativadas; não publica conteúdos dos módulos futuros. Ver [Área Pessoal](docs/PERSONAL_AREA.md) e [migração 008](docs/migrations/008-personal-area.sql). Antes de atualizar uma base de dados persistente, faça uma cópia da base e da pasta de imagens.

### Development 09 — Mercado funcional

O Mercado permite anúncios gratuitos, pessoais ou associados a um negócio aprovado do próprio anunciante. Não processa pagamentos, reservas, mensagens ou comissões. O contacto escolhido no anúncio é público; os dados privados da conta não são copiados automaticamente.

Defina `CONECTA_MERCADO_MODE=functional` **nos dois servidores**. O `START-DEMO.cmd` já ativa esse modo. `preview` mostra apenas a prévia, sem operações reais; `hidden` desativa a página e o API. Sem configuração explícita, o frontend conserva as regras anteriores de prévia e o backend não permite operações do Mercado. `MERCADO_EXPIRY_DAYS` define a validade (60 dias por omissão). O modo demo inclui 30 exemplos fictícios sem contactos reais; produção não cria exemplos.

O Hibernate cria, de forma aditiva, as tabelas market_listings, market_attributes, market_photos, market_favorites e market_reports. As fotografias reais usam o armazenamento privado existente, com miniaturas e remoção transacional. Faça cópias de segurança da base de dados e do volume de imagens antes de migrar. As datas de expiração são verificadas em todas as consultas públicas; os anúncios vencidos podem ser renovados. A pesquisa e o mapa utilizam apenas anúncios publicados não expirados no modo funcional.

API: GET /api/mercado/listings (filtros, page, size), GET /listings/{id} e /images/{id}[/thumbnail]; GET/POST /mine, GET/PUT /mine/{id}, PUT /mine/{id}/action, POST /mine/{id}/images, PUT /mine/{id}/images/order, DELETE /mine/{id}/images/{photo}; GET /favorites, PUT/DELETE /favorites/{id}; POST /listings/{id}/reports; GET /admin/reports e PUT /admin/reports/{id}. Todos estes caminhos estão sob /api/mercado.

Teste com `mvn test`, `npm ci --prefix frontend`, `npm run build --prefix frontend` e `node --experimental-strip-types --test frontend/scripts/*.test.mjs`. O teste MarketTests verifica criação, validação, propriedade, publicação, pesquisa, imagens, favoritos, pausa e moderação.

## Development 10 — Administração

See [Administration documentation](docs/ADMINISTRATION.md) for setup, roles and module controls.

## Development 11 — Aulas e Atividades Recorrentes

Ver [documentação do módulo](docs/ACTIVITIES.md). O módulo é gratuito, com contacto direto, e está oculto por predefinição fora da demo.

## Development 12 — Redesign UX/UI e Experiência Digital

Veja [UX_REDESIGN.md](docs/UX_REDESIGN.md) para a direção visual, nova experiência de descoberta, conceitos internos e verificação responsiva.

## Development 13 — Identidade visual e branding
The public brand is **konekta.cv**. Brand assets, colors and guidance are documented in
[Brand guidelines](docs/BRAND_GUIDELINES.md). Internal names and existing data remain
unchanged. Configure `SITE_URL` only after verifying the deployment origin.

### Development 13.1 — UX refinement
Business cards open a quick preview, with direct contact and a link to the compact full profile. Existing deep links remain valid. The public endpoints `GET /api/businesses/public/{id}` and `GET /api/businesses/public/{id}/related` return approved visible businesses and up to three related records; the primary profile no longer loads the whole directory. Analytics run after the response and supplementary sections stream separately. No schema changes are needed: activities can save `priceMode: "nao-indicado"` with a null amount and an empty rules array (excluded from date-filtered agenda results). Existing prices and schedules remain intact.


## Development 13.2 and Kria foundation
Shared detail widths, square listing images, compact categories and consistent responsive proportions. The professional workspace at /owner includes listing counts, search and on-demand editing/images. Kria Negócio at /owner?view=kria is a private workspace preview only; no finance or client data exists yet. See [Kria roadmap](docs/KRIA_NEGOCIO.md).
