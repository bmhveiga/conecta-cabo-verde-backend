# Development 06 — Mapa Interativo

**Current status:** later Mercado and activities modules add actual published content layers when enabled. Preview entries remain clearly labeled. See [current features](FEATURES.md), [Mercado](CLASSIFIEDS.md) and [activities](ACTIVITIES.md). Earlier phase descriptions below record Development 06.

## Current design

The map fills the window under the header; the normal footer is not shown on /mapa. `app/mapa/interactive-map.tsx` holds the panel, areas, filters, list and card; `components/map/explore-canvas.tsx` draws the map with Leaflet and markercluster; `lib/map-explore.ts` has the pure helpers and `styles/map.css` the look (every rule starts with `.mp-`). The business location chooser and /design keep the older `map-canvas.tsx` with its light look.

- Below zoom 9.6 Cabo Verde shows one photo and count for each island; an island, or a closer view, shows each result. Results in the same place are grouped and open around it. A chosen result inside a group is lifted above its place.
- "Tudo" is an empty choice of areas and leaves `layers` out of the address. Old addresses with every area, or `layers=none`, open as "Tudo". `exact=1` is "Só locais exatos".
- Solid ring: public point. Dashed ring: approximate area. The list and the card say it in words.
- Diáspora arcs are drawn only to cities with results in the current choice.
- The list shows 30 results at a time. Up to 700px it is a sheet at the bottom, and the filters open over the map.

Descriptions below record earlier phases; the layout they describe was replaced.

## Scope and navigation
The Portuguese /mapa route integrates domestic business discovery with independent layers for Negócios e serviços, Mercado, Experiências, Escola Digital, Comunidade and Eventos. Use the Cabo Verde, Diáspora and global views, parent-dependent geographic selectors, text/category filters, viewport filtering, cluster zoom, result selection and reset. Filters are shareable URL parameters. The diaspora scope follows the existing diaspora flag independently; the preview module allowlist governs non-business layers. Entries from unreleased modules are explicitly fictional, read-only previews. There are no live international business registrations or purchases in this delivery.

## Provider and data
Leaflet 1.9.4 plus Leaflet.markercluster 1.5.3 is a small, mature, vendor-neutral raster/vector solution with no mandatory key. MapLibre GL is an alternative when vector street rendering becomes necessary; commercial hosted maps (e.g. Mapbox) add a provider/account, usage limits and potentially billing. The demo requires neither an account nor external tile requests. The default geographic outline is local, not a street map. Optional detailed OpenStreetMap raster tiles are activated by the user only where enabled by configuration; attribution is visible. Review the [OSM tile policy](https://operations.osmfoundation.org/policies/tiles/) before public use; no bulk downloads, prefetch or service-level guarantee. Choose an appropriately licensed, capacity-planned provider before substantial production traffic.

* frontend/public/maps/world.json: Natural Earth 1:10m Admin 0 Countries v5.1.1, public domain, simplified to 0.18 degrees globally and 0.003 degrees in Cabo Verde. Source: https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/ and https://naturalearth.s3.amazonaws.com/10m_cultural/ne_10m_admin_0_countries.zip. Boundaries are illustrative geopolitical outlines, not a legal boundary dataset.
* frontend/lib/map-coordinates.ts: representative island, municipality seat and diaspora city points from GeoNames (CC BY 4.0), source IDs included next to coordinates. Sources: https://download.geonames.org/export/dump/CV.zip, PT.zip and cities15000.zip; attribution: https://www.geonames.org/export/. These are representative geographic points, never verified storefronts or exact venues. Sintra uses the administrative municipality point. City and island locations are not user location tracking.
* The existing domestic catalog remains authoritative. New geography can be mapped by adding reviewed stable IDs and representative coordinates. Missing coordinates are not fabricated.

## Privacy and compatibility
Existing business create/update API and owner/admin authorization are reused. Additive DTO fields: mapVisibility (NONE, AREA, PUBLIC), mapLatitude, mapLongitude. NONE excludes the business from map results; AREA uses only the representative municipality point; PUBLIC uses an explicitly consented point. The owner can choose a point on the map or enter decimal coordinates, change their mind and remove it. Do not enter a private home address as a public point. No automatic GPS, geocoding, tracking, or exact private marker storage. Coordinate pairs must be finite and within the archipelago bounding box; matching precise municipality polygons and verified storefront addresses are future work. Geography changes clear an omitted previous exact point. Public DTOs omit the street address when NONE or AREA is explicitly selected; the authenticated owner/admin retains access to existing business data. Legacy rows (NULL map visibility) are excluded from the real map unless the owner opts in; legacy public address behavior is preserved for backward compatibility. Clearly fictional demo business fixtures may use representative points. Only approved public businesses are supplied to the map. No additional API endpoint is required.

## Configuration and rollout
CONECTA_MAP_ENABLED unset enables only in demo; true explicitly shows the feature, false hides it and returns 404 on /mapa. This works independently of CONECTA_DIASPORA_ENABLED and CONECTA_PREVIEW_MODULES. The map has noindex/nofollow during preview. CONECTA_MAP_STREET_TILES=true makes the optional street tile control available; default false is entirely local. Feature flags do not constitute authorization.

Before deployment back up the DB and media and apply docs/migrations/006-business-map-location.sql to PostgreSQL with the usual migration review. This only adds nullable columns; no existing record, ID or address is changed. H2 demo Hibernate schema update adds the same fields. Test against a populated copy of the real DB before release. Disable via the feature flag without deleting columns or losing user choices. This repository still needs a production migration framework and managed tile provider for substantial live traffic.

## Verification
Frontend: npm ci; node --experimental-strip-types --test scripts/*.test.mjs; npm run build; node scripts/design-routes.mjs. For real rendering: npm install --no-save --package-lock=false playwright@1.56.1; npx playwright install chromium; node scripts/map-browser.mjs. Backend: mvn package; connected demo: node frontend/scripts/smoke-flow.mjs (both local servers running). The CI workflow executes these tests. Browser tests exercise layers, result selection, geographic filters, URL persistence, layout and location editor. Java integration tests cover map consent, permissions, compatibility, validation and additive migration.

## Development 07 — Pesquisa Global
Global search links preserve compatible filters and exclude online-only courses; map privacy remains authoritative. See [SEARCH.md](SEARCH.md).
