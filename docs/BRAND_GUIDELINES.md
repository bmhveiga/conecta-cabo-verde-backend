# konekta.cv — Identidade visual e branding

## Propósito
Uma plataforma digital para aproximar profissionais independentes, artesãos,
produtores, pequenos negócios, pessoas e oportunidades nas ilhas de Cabo Verde
e na diáspora. A identidade é moderna, humana, acessível e profissional.

**Nome público:** `konekta.cv` (minúsculas, com ponto). Formerly Conecta Cabo Verde.
The public rebrand does not rename the repository, package, environment variables,
routes, cookies, search storage keys, database or media paths.

**Mensagem principal:** Descubra. Conecte-se. Faça parte.
**Mensagens complementares:** Um país. Mais possibilidades. · Nas ilhas e na diáspora.

## Logótipo
The nine-node abstract connected network represents the nine inhabited islands and
their links with people and opportunities. It is an original symbolic network, not
a geographically accurate map. A warm gold central node signals connection. Manrope
wordmark outlines render consistently without installed fonts.

Assets are in `frontend/public/brand/`.
- `logo.svg`: principal, on white/light surfaces; `logo-dark.svg`: on dark surfaces.
- `logo-mono.svg`: single ink color. Use for printing or limited-color reproduction.
- `symbol.svg`, `symbol-dark.svg`, `symbol-mono.svg`: standalone network.
- `compact.svg`: green square for small contexts and app/favicons.
- `logo*.png`: 560px transparent exports. `favicon-32.png`, `apple-touch-icon.png`,
  `app-icon-192.png`, `app-icon-512.png`: raster exports.
- `social.svg` and `social.png`: 1200×630 sharing artwork.
- SVG masters are editable vector paths; font outlines use Manrope (OFL license in
  `frontend/public/fonts/manrope-OFL.txt`). No external graphics or fonts required.

Keep at least one node diameter of clear space around the mark. Use the full wordmark
at 125px or wider where space permits; use the compact symbol in tiny square contexts.
Do not stretch, rotate, recolor individual nodes arbitrarily, add shadows or use the
light-background version on a dark field. Do not use gold as text on white.

## Cores
| Role | HEX | CSS token |
|---|---|---|
| Esmeralda da marca | #124843 | --cv-brand-emerald |
| Ouro da marca | #F4CF77 | --cv-brand-gold |
| Botões e ligações | #176451 | --cv-primary |
| Hover primário | #10483B | --cv-primary-hover |
| Atlântico | #123343 | --cv-navy |
| Verde mar | #08766F | --cv-teal |
| Fundo | #FCFDFB | --cv-canvas |
| Superfície | #FFFFFF | --cv-surface |
| Texto | #172E33 | --cv-ink |
| Secundário | #52646A | --cv-muted |
| Divisor | #DCE2DF | --cv-line |
| Controlo | #849C91 | --cv-control-line |
| Sucesso | #176451 | --cv-success |
| Aviso | #775917 | --cv-warning |
| Erro | #8D332D | --cv-danger |
| Informação | #204858 | --cv-info |

Use semantic colors with readable text and labels, not color alone. Normal white-on-emerald,
emerald-on-white and gold-on-emerald brand combinations meet WCAG AA contrast.
The complete token system remains in `frontend/styles/tokens.css`.

## Tipografia e experiência
Manrope (local 400/700) is shared for headings and body. Retain Concept D and compact
viewing density at 100% browser zoom: body 15px, controls 13–15px, metadata 11–13px,
section headings 21–26px desktop, homepage hero up to 44px. Use actual hierarchy rather
than artificial zoom. Profile card maximum width 1040px, 6–7 business columns desktop,
2 on phones. Do not reduce readable body text to fit more.

## Iconografia, fotografia e módulos
Use simple, consistent action icons with text labels or accessible names. Keep realistic
photography of Cabo Verde, local work and communities; do not imply fictional imagery
depicts a real listing. Circular module/category images and the existing module
navigation remain the distinction between areas. All modules share the same brand,
and upcoming areas retain existing preview/hidden controls—no separate sub-brands.

## Tom de voz
Natural Portuguese appropriate for Cabo Verde, concise and practical. Promote
connection and accessibility without implying guaranteed outcomes, real transactions
in previews, or a verified commercial relationship. Keep submitted content intact.

## Identidade digital
Set server variable `SITE_URL` to the actual HTTPS deployment origin after domain
ownership and DNS are verified. Metadata, Open Graph, favicon and manifest are
configured; domain registration, DNS, email provisioning, native mobile apps and
service-worker/offline/PWA functionality are outside this development.

Internal settings with user-configured values are preserved. The default display name
for a fresh platform configuration is konekta.cv. Existing administrator-entered
announcement/banner/support text may be edited in the admin panel, not migrated.
