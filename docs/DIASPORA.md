# Development 05 — Diáspora and geography (foundation)

**Current status:** the international discovery page remains a labeled example preview. Later personal, Mercado and activities modules persist their international geography selections; Business international registration is still pending. Map/search are implemented in later phases. The original phase-specific scope below is historical where it describes missing backend data or coordinates.

## Delivery and boundaries
Diáspora is an international discovery context, not an island or a new primary module. /diaspora is a read-only preview, with independent server-side visibility, noindex/nofollow and 26 explicitly fictional examples (5 business, 5 market, 4 each experiences, learning, community and events). Existing illustrative media are reused; they do not depict verified providers or actual events. No fake contacts, dates, prices, accounts or database records. No live location tracking.

## Geography
Domestic: country CV → existing island ID → existing municipality ID. Keep the Java catalog authoritative; the business forms and directory pass the fetched catalog to the shared GeographySelector. The existing classifieds offline snapshot is reused only inside the reference/demo if the API is unavailable. Santa Luzia remains uninhabited and is not selectable. No change to seed IDs or API.
International: ISO 3166-1 alpha-2 country → scoped administrative/discovery region ID → scoped city/municipality ID. The catalog is in frontend/lib/geography.ts, separate from fixtures and rendering. Region identifiers are stable konekta.cv identifiers (some correspond to ISO subdivisions; not a promise of universal ISO 3166-2 coverage). Regions represent relevant discovery areas; Portugal uses metropolitan areas and municipalities, not a state/province model. Optional GeoPoint uses decimal latitude/longitude; no exact coordinates or external map dependency supplied.

| Country | Initial discovery areas |
|---|---|
| US | MA: Boston, Quincy, Brockton, New Bedford, Fall River; RI: Providence, Pawtucket; CT: Hartford, Bridgeport; NJ: Newark; NY: New York |
| PT | Lisbon metropolitan area: Lisboa, Amadora, Sintra, Odivelas, Loures, Setúbal; Porto metropolitan area: Porto |
| FR | Île-de-France / Paris |
| NL | Zuid-Holland / Rotterdam, Haia |
| LU | Luxembourg canton / Luxembourg |
| IT | Lazio / Rome |
| SN | Dakar / Dakar |
| AO | Luanda / Luanda |
| ES | Madrid autonomous community / Madrid |
| GB | Greater London / London |
| CH | Geneva canton / Geneva |
| DE | Hamburg city-state / Hamburg |
| BE | Brussels-Capital / Brussels |
| BR | São Paulo state / São Paulo |
| CA | Ontario / Toronto |

This curated list is not exhaustive or a statistical claim about diaspora size. Portugal municipal membership reference: https://www.aml.pt/municipios/ (metropolitan association); for Rhode Island see https://www.ri.gov/towns/. Review names/relationships with official administrative sources before production and expansion. Add countries through the catalog constructor, regions with a country-scoped ID and cities with region-scoped IDs. Do not rename previously assigned identifiers; maintain aliases only if needed for administrative reforms. Add tests for new links and duplicate IDs. Future locality level is intentionally not modeled until a concrete use case exists.

## Shared UI and URL contract
GeographySelector controls domestic or diaspora context, parent-dependent options, required/optional modes, loading/error, clear and stable IDs. GeographyBreadcrumb and CountryCard provide context and selection. CatalogFields uses the domestic variant for registration/editing and directory, preserving islandId/municipalityId fields. /design demonstrates both contexts. Diaspora country cards, selectors and module filters share `/diaspora?country=US&region=US-MA&city=US-MA%3Aquincy&module=negocios`. Invalid parents remove dependent values; unknown or disabled module filters reset to Todos. Clearing restores global discovery. Module switches inside /diaspora retain geography; contextual module navigation provides an entry to its diaspora filter. Standalone domestic module routes still use their existing filters (no global automatic restriction).

## Visibility
CONECTA_DIASPORA_ENABLED unset → true only in demo; explicit true/false override; invalid values off. Hidden route returns 404 and home/directory/module contextual entry is removed. The existing CONECTA_PREVIEW_MODULES allowlist independently controls which example categories are rendered. Business examples are labelled fictitious even though the domestic directory is functional. Source/asset visibility is not an authorization mechanism.

## Persistence and migration
No Java, DB, API or storage changes. Current Business references existing domestic Municipality and category relations; international registration remains unavailable rather than faking persistence. A subsequent delivery needs additive versioned migrations for country/region/city (unique IDs, foreign keys, indexes), a discriminated business location with database/service invariants and compatibility for legacy nullable domestic rows, DTO/filter updates, owner/admin validation and international phone/address handling. Keep existing domestic IDs and relationships; back up DB/media, test forward migration against populated fixtures, rehearse rollback without deleting records, and test authorization for both contexts. Adopt migration tooling before production. The international catalog becomes server-authoritative then; consume it through the shared geography UI rather than duplicating conflicting data.

## Map readiness (Development 06)
Use stable geography IDs as aggregation keys and optional representative centroid coordinates for country, island, region, municipality and city. Separately model public business/venue map locations and approximate private location with consent; never infer a user's nationality from selections. Only published, authorized and enabled module content may appear. Layer toggles independent of geographic filters. Validate coordinate ranges and provenance; no coordinates, map provider or map API introduced here. Future live map must not present preview content as actual pins.
