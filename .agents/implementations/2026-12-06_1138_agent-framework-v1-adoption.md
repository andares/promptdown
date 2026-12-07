# 2026-12-06T11:38+08:00 — Adopt agent-framework v1: memory contract, plan/memory index, coverage table, budget debt

Adopted agent-framework v1 in a conservative pass (no section moved, no prose rewritten). Driven by `.agents/framework/plans/plan-2026-12-06T11-33-52-08-00.json`.

## What changed

**AGENTS.md** (+45/-1 lines)
- Added the framework's 3-line memory contract verbatim from `.agents/memory/README.md` / `tokens.CONTRACT_LINES` under the intro.
- Added `## 计划与记忆索引`: plan table (`specs/PLAN.md`, `specs/<unit>.md`) + one row per existing `.agents/memory/` file (README.md, ARCHITECTURE.md, FINISHED.md, FUTURE.md). This clears the audit's E-INDEX-01.
- §变更日志约定: one records-section path correction — the sentence still says CHANGELOG is the only home for release-facing changes, and now names `.agents/implementations/` as the agent-side evidence home (framework record, does not replace CHANGELOG). Nothing deleted; listed in the coverage report.
- Ask workflow block untouched (markers at lines 239 / 259, block body byte-identical).

**.agents/memory/ARCHITECTURE.md** — filled the `## 分层` seed (it instructed the init round to fill it from evidence) with the three-layer summary read from the manifests, and added `## 版本基线（2026-12-06 实测）`: promptdown 1.0.2 / pdfoundation 1.0.2 (same-number, one `vX.Y.Z` tag) / pdeditor 0.5.0 (independent `pdeditor-vX.Y.Z` line), sourced from the three package.json files and the tag checks in `.github/workflows/publish.yml`. The file tree is NOT copied — it points at `AGENTS.md#Architecture`.

**specs/PLAN.md** — new `## 技术债` with the measured budget overflow and the deferred commit warning.

**.agents/framework/reports/coverage-2026-12-06T11-33-52-08-00.md** — all 10 generated rows filled as `declared` with destination `AGENTS.md §<heading>（原地保留）` plus the intended owner for a later pass; 2 extra sections documented in prose (framework-owned `Ask workflow` block, and the new index). 0 open.

## Evidence

- `framework_audit`: 0 errors, 2 warnings (was 0 errors / 4 warnings with E-INDEX-01 + W-COV-01 present).
- Remaining warnings, both recorded in `specs/PLAN.md`: W-BUDGET-01 (AGENTS.md 26,149 bytes per the audit, 16,990 codepoints; soft 12,000 / hard 20,000) and W-STATE-01 (`.agents/memory/` not yet committed).
- Section byte sizes measured with `awk` over `^## ` boundaries; the audit's own top-3 (Release Flow 3,811 / Web 输入框组件 1,826 / Architecture 1,578) recorded as authoritative.
- Survey sources read: `package.json` (scripts, bin, publishConfig), `pnpm-workspace.yaml` (allowBuilds), `LICENSE` (MIT, 2026), `.github/workflows/ci.yml` (build:all → typecheck:all → test:all), `.github/workflows/publish.yml` (tag triggers, OIDC, version/tag checks), `git log --oneline -20`, directory tree depth 3.
- `grep -n "implementations\|memory\|specs/\|todos/\|\.agents" AGENTS.md` before editing: the only path references were already framework paths, so no legacy path migration was needed.

## Deliberately not done (debt, in specs/PLAN.md)

Section moves that would pay the budget debt (§Release Flow → `docs/RELEASE.md`; §Web 输入框组件 + §Architecture → `.agents/memory/ARCHITECTURE.md`; §pd 语法要点 → pointer to `docs/SPEC.md`).
