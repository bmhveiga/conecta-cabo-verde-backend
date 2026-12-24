# Handover — 2026-12-24

The `docs/claude-handover` branch extends the last tested application baseline, `feature/kria-professional-workspace` commit `bde3badacb009419fba3bd5a9b9e8958bab371db`. [CI run 51514681762](https://github.com/bmhveiga/conecta-cabo-verde-backend/actions/runs/51514681762) passed backend, frontend and connected Mercado/activities/responsive browser checks. Handover updates docs only. No production release or new application test is implied.

## Read in this order

1. [AGENTS](../AGENTS.md) and [CLAUDE](../CLAUDE.md) for contributor workflow.
2. [Current status](PROJECT_STATUS.md) and [features](FEATURES.md).
3. [Vision](VISION.md), [strategy](PRODUCT_STRATEGY.md), [ecosystem](ECOSYSTEM.md), [decisions](DECISIONS.md), [roadmap](ROADMAP.md).
4. [Architecture](ARCHITECTURE.md), [design](DESIGN_SYSTEM.md), [Kria](KRIA_NEGOCIO.md), [testing](TESTING.md), [deployment](DEPLOYMENT.md).
5. Domain guides linked from the feature inventory. Phase-specific descriptions preserve history; inspect current APIs and code for exact behavior.

## Local Windows demo

Stop previous backend/frontend and preserve H2/media. From the repository root:

```powershell
git fetch origin
git switch docs/claude-handover
git pull --ff-only
.\START-DEMO.cmd
```

Open http://127.0.0.1:3000. Java 21 and Node 22+; if dependencies change run npm ci --prefix frontend. See DEPLOYMENT for ports, database and media. Demo login examples are documented in the existing README and administration guide. Use demo only, never online.

## Continue development

The founder chooses the next phase. Kria 01 cashbook is the recommended first functional ERP module; production preparation is a separate priority. Verify current branch and working tree, do not discard data, branch from the latest accepted work, implement only requested scope, test and document. Existing CI triggers explicit feature branches; when a new development branch is created, arrange equivalent CI coverage. Update PROJECT_STATUS, FEATURES, ROADMAP and appropriate guides at each accepted milestone. Preserve the original evidence for past results and report any limitations.

The repository is public. Keep confidential strategy and private brand concepts out of it.
