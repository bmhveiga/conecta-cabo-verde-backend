# Development 10 — Administração e Gestão da Plataforma

## Demo local
Execute `START-DEMO.cmd`. Use **demo.super@example.test / DemoSuper123!** and open
`/admin` for all sections. Existing demo admin retains operational permissions.
The expenses and support examples are fictional. Never use the demo profile online.

## Roles
USER/BUSINESS_OWNER are ordinary accounts. MODERATOR can moderate listings, businesses and support.
ADMIN also manages ordinary accounts, catalog and highlights. SUPER_ADMIN controls settings,
roles, modules, infrastructure, costs and audit. Public signup cannot grant staff roles.
Role grants and suspensions are enforced against the current database role on requests.
Suspending an account hides its approved businesses and pauses advertisements; reactivation
does not automatically republish them. Super-admin accounts cannot be modified through the UI.

For a non-demo installation, explicitly set CONECTA_BOOTSTRAP_SUPER_ADMIN_EMAIL to an existing
active ADMIN email before startup, only if no super-admin exists. Remove the variable afterward.
No default production credentials are created. Back up the database first. This application uses
Hibernate schema update; verify the existing PostgreSQL users.role check constraint permits
USER, BUSINESS_OWNER, ADMIN, MODERATOR and SUPER_ADMIN before migrating. Do not recreate tables or drop records.
New tables store settings, audit, highlights, aggregate discovery metrics, expenses and support.
Existing user suspension and catalog archive fields are additive.

The reason given when rejecting a business is shown to its owner; do not include internal notes.
The owner can correct the listing and resubmit it. See [TRUST](TRUST.md).

## Module and content settings
The administrator can hide or publish implemented modules, and hide or preview future modules.
`conecta.modules.emergency-hidden` is a comma-separated deployment override (CONECTA_MODULES_EMERGENCY_HIDDEN). Existing environment
defaults remain until an explicit selection is stored. Home banner, title, description, internal
link and announcement are stored in the database; image uses the existing persistent media service.
Active business highlights are prioritized on the homepage and directory. Future modules remain nonfunctional.

## APIs
Staff: /api/admin/{identity,dashboard,users,businesses,market,reports,catalog,geography,modules,
settings,banner,featured,audit,infrastructure,expenses,support}. Public: /api/platform/public,
 /api/platform/banner. Authenticated: /suporte in the website (Área pessoal → Suporte), /api/platform/support and ticket replies. Analytics counters
are aggregate, not unique visitors; no raw arbitrary search text is retained. Public counters can
be inflated and must not be used as billing data. Health reports local DB/filesystem only;
backup monitoring requires external configuration. Expenses are manual and grouped by currency,
not a payment system. Geography is read-only. No payment or subscription functionality is added.

## Verification
`mvn test`, `npm ci --prefix frontend`, `npm run build --prefix frontend`,
`cd frontend && node --experimental-strip-types --test scripts/*.test.mjs`.
GitHub Actions includes existing regressions and the new administration tests.
