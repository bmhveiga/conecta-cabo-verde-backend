# Conecta Cabo Verde - Backend

Backend API for a local business discovery platform, with a Next.js frontend in `frontend/`.

## Start the local web app

On Windows, extract this branch and double-click `START-DEMO.cmd` (Java 21 and Node.js 22+ required). The launcher starts the original Spring Boot API with an isolated local H2 demo database, starts the frontend, and opens the browser. See [frontend/README.md](frontend/README.md) for testing the user registration, owner business management, admin approval and user management flow.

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
- PUT /api/businesses/{id}/reject → Admin reject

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
- JPEG, PNG and WebP are decoded from actual content using ImageIO (WebP reader provided by TwelveMonkeys). Images are re-encoded as JPEG or PNG when transparency is needed, with longest sides limited to 1600 px (display) and 480 px (thumbnail), no original metadata retained. Animated images use the first frame; EXIF orientation is not applied.
- The database holds IDs, business relationships, types, positions, storage keys, dimensions, byte count and upload timestamps. The filesystem stores the optimized variants only. `MediaStorage` is the interface to replace with a future cloud storage adapter; keep the same keys and migrate the existing objects.
- Replacements create new objects before committing metadata. Failed transactions delete new objects; old objects are queued for removal in the same database transaction as replacement/deletion, and a scheduled job retries deletion. A business deletion queues all its assets. A hard process crash during an uncommitted upload or an unavailable disk during rollback can leave unreferenced files; stop writers and compare the directory to the `business_images` and `media_deletions` tables before manually removing such files.
- Approval behavior is preserved: pending/rejected images are visible only to the owner and admins; approved images are public. Image editing does not change the existing listing's approval status. Responses use no-store for image content so approval status is rechecked.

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

The homepage now provides a new Conecta visual identity, a search-led introduction, category and island discovery, the existing directory with all dependent filters, and a roadmap for future features. Category and island shortcuts use the existing catalog and approved business records; listing counts are calculated from the actual results. The homepage's hero search and shortcut buttons set the directory filters directly. Unavailable services remain informational future plans; no empty routes or placeholder modules were introduced.

The locally bundled WebP hero is AI-generated illustrative imagery inspired by Cabo Verde's coast, not a photograph of a specific location. It does not require a third-party image service. The directory, profile pages, user accounts and existing media remain unchanged. No new database migration is needed for this release.

### Portuguese interface and compact homepage
The public interface, owner and administrator areas, image management and validation messages are in Portuguese. Built-in category and subcategory display labels are translated from their stable identifiers without changing saved classifications or custom labels. User-entered business content remains as entered; in demo mode alone, original unchanged sample descriptions are localized. The homepage banner is full-width with square corners and compact search, navigation and directory statistics.

### Independent professionals and local producers
The homepage prioritizes twelve service and producer shortcuts (home baking and ice cream, handmade décor and shoes, electricians, plumbers, personal trainers, dance teachers, tutors, tailoring, cleaning and computer repair). Each shortcut applies real category and subcategory IDs; registration and search expose the entire expanded taxonomy (20 categories and 108 subcategories). The seed adds new IDs on existing databases without deleting or reclassifying existing listings. A one-time demo-only upgrade creates twelve fictional provider examples with AI-generated photographs even in an existing demo database. Existing user-created listings, edits and uploaded images are preserved. New example data is marked "(exemplo)" and uses reserved example.test addresses. The bundled photographs are imported through the normal image processing and storage pipeline. Restarting does not duplicate or restore deleted examples. Set `conecta.demo.provider-examples=false` to disable initial seeding; production never runs the demo seed. The public directory uses compact cards with five columns on typical desktop widths, six on wide desktops and two on most phones.

### Platform navigation and future module previews

Conecta has one shared navigation and account area, with the existing directory (Negócios e serviços) and three independent preview routes: `/experiencias`, `/escola-digital`, and `/mercado`. Each preview has six fictional listings, AI-generated illustrative photography, sample prices in CVE, and local search/category filters (plus island filters where relevant). No bookings, course delivery, payments, marketplace listings or backend tables are implemented. Community remains a future module.

The local demo shows all three previews by default; outside demo mode they are hidden by default. To override the preview allowlist, create/edit `frontend/.env.local` and set one of the following:

```dotenv
# Show all three previews explicitly:
CONECTA_PREVIEW_MODULES=experiencias,escola-digital,mercado
# Or only one preview:
# CONECTA_PREVIEW_MODULES=experiencias
# Or hide all previews:
# CONECTA_PREVIEW_MODULES=none
```

Restart the frontend after a configuration change. Hidden preview links are removed from the shared navigation and homepage, and hidden routes return not found. Visible preview routes are marked noindex; this is not an authentication or security boundary, and the bundled fictional public images are not private. Each actual module can later be implemented and released independently, reusing the existing identity and authentication. No database migration is required for these previews.

Run `node --experimental-strip-types --test scripts/modules.test.mjs` from `frontend` for preview visibility and filtering tests (Node.js 22+).

## Engineering foundations and design system

Start with [AGENTS.md](AGENTS.md) for contributor/AI instructions. The [vision](docs/VISION.md), [architecture](docs/ARCHITECTURE.md), [design system](docs/DESIGN_SYSTEM.md), [features](docs/FEATURES.md), [roadmap](docs/ROADMAP.md), [testing](docs/TESTING.md) and [deployment](docs/DEPLOYMENT.md) documents distinguish implemented behavior from future decisions.

The development reference page is available at http://127.0.0.1:3000/design in the demo or development mode. Use `CONECTA_DESIGN_ENABLED=false` in `frontend/.env.local` to hide it; explicit true enables it in other environments. It is not linked in public navigation, is noindex, and is disabled by default in non-demo production. It uses shared components and fictional local examples without changing records. No database migration, Java changes or new runtime dependencies.
