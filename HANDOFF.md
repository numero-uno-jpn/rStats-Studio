# HANDOFF — rStats Studio

Updated: 2026-12-12
Current feature/test commit: `14c985e371c9808c5b237d07164f1d31e2455657`
Latest docs commit: `6a90dda1c6a19741fa1637f5f73ce9baea189ef5`
Latest docs commit: `d59e203bd5ae8ab4fc4c8fc35fdd60e0586bf528`
Latest docs commit: `2e4b10694aba3c8fe0ffacbd7ecf2ef721c2da46`  
Repository: https://github.com/numero-uno-jpn/rStats-Studio  
Working branch: `work/vue3-dashboard-foundation`  
Base/target: `main` (do not merge)  
PR: https://github.com/numero-uno-jpn/rStats-Studio/pull/1 (draft)  
Preview: https://numero-uno-jpn.github.io/rStats-Studio/

## Latest known commits
- Product plan update: `d7f00cba0c408a00082267a16a03aa4a88f56e44`
- Progress update: `404b0c1d4dda3ea2151d7a68468c72170a60ca0a`
- Last verified application deployment: `d4bb0dced74315ef20497072fec4491c9fc6410e`, Actions run 48874560698 (successful; 25 Node tests, 5 Playwright tests, build and Pages deploy).

## Product requirements from the user
- Use all data import/export capabilities provided by rStats.js.
- Replace the flat analysis list with a hierarchical catalogue.
- Make methods easy to find by task/research question, synonyms, and variable context.
- Prefer rStats.js concise/simple output formats.
- Show basic descriptive statistics directly in the worksheet, ideally integrated with Jspreadsheet.
- Adapt Jspreadsheet into a statistics-oriented workspace rather than exposing it unchanged.
- Expand charting and integrate Observable Plot.

## Current architecture
Vue 3.5.47 + Vite 8.4.2; Jspreadsheet CE 5.0.4 + jSuites 5.12.0; rStats.js 1.44.0; eight UI locales. The canonical dataset is application-owned. Current importer is CSV-specific. The existing analysis navigation is flat. Worksheet is primarily an editable grid. No Observable Plot integration yet.

## What changed this session
- Appended a detailed product direction, architecture implications, delivery sequence, and acceptance gates to `DEVELOPMENT_PLAN.md`.
- Rewrote `PROGRESS.md` to distinguish the completed baseline from newly requested work and state the next task.
- No application source code changed in this work unit.

## Immediate next task
Phase A API audit:
1. Inspect rStats.js 1.44.0 public exports/docs (not guessed internals) for data import/export, format support, metadata fidelity, and concise/simple output APIs.
2. Build a verified capability matrix with exact public API names, input/output contracts, supported environments, and gaps.
3. Inventory exported statistical methods and group them into a hierarchical catalogue with implementation status.
4. Check Observable Plot package/API compatibility and define the pinned integration.
5. Update DEVELOPMENT_PLAN.md, PROGRESS.md, and this HANDOFF.md with findings before implementing the data I/O adapter.

## Safety/working constraints
- Work on this branch only. Do not modify/push main or merge PR #1 without explicit user authorization.
- Do not claim a format or API is supported until verified against the pinned release.
- Keep all data processing local; no dataset upload or telemetry.
- Preserve Jspreadsheet CE licensing boundary; no Pro APIs/features.
- Statistical correctness and independent tests take priority over feature count.
- Update PROGRESS.md after every meaningful work unit; update HANDOFF.md so a new conversation can resume immediately.
