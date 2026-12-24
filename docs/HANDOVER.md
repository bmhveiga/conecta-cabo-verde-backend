# AI development handover — 2026-12-24
Baseline: feature/kria-professional-workspace, commit bde3badacb009419fba3bd5a9b9e8958bab371db. All three CI jobs passed: https://github.com/bmhveiga/conecta-cabo-verde-backend/actions/runs/51514681762 . This documentation-only handover does not itself certify production readiness.

Read ../AGENTS.md, PROJECT_STATUS.md, PRODUCT_STRATEGY.md, DECISIONS.md, KRIA_NEGOCIO.md, DESIGN_SYSTEM.md, ARCHITECTURE.md, TESTING.md and DEPLOYMENT.md. Older phase documents are historical; inspect current implementation before changing it.

Windows local demo: close previous demo, git fetch origin, switch to the handover branch, git pull --ff-only, run .\\START-DEMO.cmd from repository root; http://127.0.0.1:3000. Preserve local data and launcher. Check git status before editing. Use existing CI workflow and add new development branches to push triggers if needed. Never report green tests without evidence.

Next candidate: Kria 01 simple cashbook, subject to founder approval. Production preparation remains a separate priority; ask whether to prioritize beta launch or ERP. No automatic implementation of future modules.
