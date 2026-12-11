# Development progress

Updated: 2026-12-12  
Working branch: `work/vue3-dashboard-foundation`  
Current plan commit: `22e07516be364c1df9f244532179e7fbcf67b601`  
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
- [x] Phase A: audited the public rStats.js 1.44.0 I/O and output APIs; findings are in `docs/RSTATS_CAPABILITY_MATRIX.md`.
- [x] Phase A: verified rStats.js plot-data APIs and Observable Plot 0.6.19 integration guidance; Studio runtime dependency still to be added.
- [ ] Phase B: implement hierarchical analysis catalogue, task-oriented search, synonyms, and variable-aware recommendations.
- [ ] Phase C: integrate selected-column/range descriptive summaries into the worksheet.
- [x] Phase D first slice: wired rStats.js readers for CSV/CSV2, TSV/TSV2, TXT, XLSX, SAS7BDAT, XPT, SAV/ZSAV, POR, and DTA; Excel sheet selection and import warnings/metadata are exposed. [ ] Format-specific fixtures and metadata round-trip tests remain.
- [ ] Phase E: make concise output the default and add Observable Plot chart workflows.
- [ ] Phase F/G: expand validated methods, accessibility, localization, performance, and release hardening.

## Current work unit

**Completed:** Product direction and delivery sequence added to `DEVELOPMENT_PLAN.md`; Phase A API audit recorded in `docs/RSTATS_CAPABILITY_MATRIX.md`. Latest plan audit commit: `432661525115c0579d56cf6568468f1c4a2862bb`.

**Implementation in progress:** The rStats.js multi-format reader adapter and the first hierarchical/searchable analysis menu are implemented. CI verifies the app build and six browser tests, including CSV import and method search. The other binary import formats are not yet covered by dedicated fixtures. Worksheet selection summaries, the full method catalogue, `toBlocks`-based results, and Observable Plot charts remain unimplemented. Do not describe the new requirements as implemented.

**Next autonomous action:** Verify the multi-format reader adapter with fixtures/browser tests, including labelled SPSS/Stata/SAS metadata and date fields. Then implement the hierarchical analysis catalogue and task-based search. Keep the capability matrix as the authoritative import/API inventory.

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
