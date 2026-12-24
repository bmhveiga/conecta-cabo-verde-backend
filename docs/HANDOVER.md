# Handover — 2026-12-24

Start from `main` once the pull request from `feature/home-page` is merged; until then use `feature/home-page`, which contains all accepted work. Test evidence and limitations are in [PROJECT_STATUS](PROJECT_STATUS.md). No production release exists.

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
git switch main
git pull --ff-only
.\START-DEMO.cmd
```

Before the merge, use `git switch feature/home-page` instead. `START-DEMO-FAST.cmd` opens pages faster but does not follow code changes; run only one of the two at a time.

Open http://127.0.0.1:3000. Java 21 and Node 22+; if dependencies change run npm ci --prefix frontend. See DEPLOYMENT for ports, database and media. Demo login examples are documented in the existing README and administration guide. Use demo only, never online.

## Continue development

The founder chooses the next phase. Kria 01 cashbook is the recommended first functional ERP module; production preparation is a separate priority. Verify current branch and working tree, do not discard data, branch from the latest accepted work, implement only requested scope, test and document. CI runs on `main`, on pull requests and on the feature branches listed in `ci.yml`; add a new branch there, or open a pull request, to have it tested. Update PROJECT_STATUS, FEATURES, ROADMAP and appropriate guides at each accepted milestone. Preserve the original evidence for past results and report any limitations.

The repository is public. Keep confidential strategy and private brand concepts out of it.
