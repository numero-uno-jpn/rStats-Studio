# Development progress

Updated: 2026-12-12  
Working branch: `work/vue3-dashboard-foundation`  
Current plan commit: `d7f00cba0c408a00082267a16a03aa4a88f56e44`  
Pull request: https://github.com/numero-uno-jpn/rStats-Studio/pull/1 (draft; not merged)  
Preview: https://numero-uno-jpn.github.io/rStats-Studio/

## Completed baseline

- [x] Vue 3 + Vite migration foundation; responsive three-pane dashboard.
- [x] Jspreadsheet CE 5.0.4 integrated through its vanilla API; canonical dataset remains application-owned.
- [x] CSV import preview/export, validation, local save/restore, variable metadata, and analysis history.
- [x] rStats.js 1.44.0 adapter and initial descriptive, t-test, ANOVA, nonparametric, correlation, regression, and frequency workflows.
- [x] Eight UI locales and localized Jspreadsheet/jSuites dictionaries.
- [x] 25 Node tests and 5 Playwright browser tests pass on the preview deployment commit.
- [x] GitHub Pages preview deployment succeeded (Actions run 48874560698). The deployed app source is from commit `d4bb0dced74315ef20497072fec4491c9fc6410e`; later documentation commits do not change app assets.
- [x] Main branch remains untouched; PR #1 remains a draft.

## New product direction recorded

- [x] Updated `DEVELOPMENT_PLAN.md` with the product requirements and phased acceptance plan: complete rStats.js data I/O, hierarchical/searchable analysis discovery, concise output by default, worksheet descriptive summaries, statistics-oriented Jspreadsheet integration, and Observable Plot charting.
- [ ] Phase A: inventory the actual public rStats.js 1.44.0 data import/export APIs, supported formats, simple output modes, and statistical exports.
- [ ] Phase A: inventory Observable Plot integration and pin a compatible dependency.
- [ ] Phase B: implement hierarchical analysis catalogue, task-oriented search, synonyms, and variable-aware recommendations.
- [ ] Phase C: integrate selected-column/range descriptive summaries into the worksheet.
- [ ] Phase D: implement all verified rStats.js-supported data formats with preview and round-trip tests.
- [ ] Phase E: make concise output the default and add Observable Plot chart workflows.
- [ ] Phase F/G: expand validated methods, accessibility, localization, performance, and release hardening.

## Current work unit

**Completed:** Product direction and delivery sequence have been added to `DEVELOPMENT_PLAN.md` in commit `d7f00cba0c408a00082267a16a03aa4a88f56e44`.

**Not yet implemented:** The requested product capabilities. The current app remains the baseline with a flat seven-item analysis menu, CSV-specific importer, basic worksheet, hand-built descriptive summary, and no Observable Plot integration. Do not describe the new requirements as implemented.

**Next autonomous action:** Audit the public API and documentation of the pinned rStats.js 1.44.0 release. Build a capability matrix for data import/export formats and concise/simple result output, then update the plan/progress and implement the verified data-I/O adapter. In parallel, inventory exported statistical functions to seed the hierarchical catalogue. Never invent API names or format support.

## Known remaining baseline work

- Extend browser tests for clipboard, editing, sorting/filtering, row/column operations, formulas, and responsive behavior.
- Review all eight locales with native-language readers; complete remaining dialog, validation, and analysis translations.
- Expand statistical edge-case/missing-data tests and independently validate assumptions, effect sizes, confidence intervals, and reporting.
- Resolve or document dependency audit findings before production release.
- Evaluate IndexedDB and additional formats only with fidelity, license, and browser-memory tests.

## Operating rules

- Work only on `work/vue3-dashboard-foundation` unless a deliberate new feature branch is created from its current HEAD.
- Do not push to or modify `main`; do not merge PR #1 without explicit authorization.
- Update this file after each meaningful work unit. Keep `HANDOFF.md` current at the end of each session.
- Keep statistical computation in rStats.js; do not substitute ad hoc Vue calculations for engine methods except clearly labelled descriptive worksheet summaries with independent tests.
- Keep datasets and results local; do not introduce telemetry or server uploads.
- Use exact pinned dependency versions and verify CE licensing/API boundaries.
