# HANDOFF — rStats Studio

Updated 2026-12-12
Branch: `work/vue3-dashboard-foundation` only. Never modify `main` or merge PR #1 without explicit permission.
PR: https://github.com/numero-uno-jpn/rStats-Studio/pull/1 (draft)
Preview: https://numero-uno-jpn.github.io/rStats-Studio/

## Current implementation
- Vue 3.5.47 + Vite 8.4.2; Jspreadsheet CE 5.0.4 + jSuites 5.12.0; rStats.js 1.44.0; Observable Plot 0.6.19 (ISC); eight locales.
- rStats.js `/io` reader adapter: CSV, CSV2, TSV, TXT, XLSX, SAS7BDAT, XPT, SAV, ZSAV, POR, DTA. Excel sheet selection. Metadata fidelity and binary fixtures remain incomplete. rStats.js `/io` provides readers, not writers.
- Hierarchical catalogue and intent/synonym search; only seven existing analyses are executable. Expand from verified rStats.js inventory with honest status.
- Worksheet summaries: numeric n/mean/SD/median/min/max; categorical n/missing/unique/top values. Jspreadsheet `onselection` now captures selected row range and summaries use that interval; add browser test and verify indexes under sort/filter.
- Observable Plot builder: histogram, bar/count, box, scatter, line.
- Results use rStats.js `format()` output directly. Native formatted text is retained for all eight locales and switched with the UI locale; do not replace this with an application-owned structured renderer. The original result object remains available for JSON export.
- Regression attaches rStats.js `/plot` `lmDiagnosticsData` and displays four Observable Plot diagnostic panels.

## Latest commits
App source/test: `8649b828dd8b988fa2815f5f55fa17740f6bc8c9`
Plan: `959e1d36c8782568a722321fbf75109e1e7ff213`
Progress: `4efa6276b01f83eba414c612f8f27e07c1c98f3f`

## Validation
PR Actions run `48883741185` was still running when this handoff was written. Recheck its result and logs; do not call new result/diagnostic/range work verified until all tests pass. Previous chart baseline passed run `48881268435` (8 Playwright tests).

## Next work
1. Verify run 48883741185, fix failures, verify Pages deployment.
2. Add browser range-selection test; verify row indices after sort/filter.
3. Add real byte fixtures for XLSX, SAS7BDAT, XPT, SAV/ZSAV/POR, DTA and delimited edge cases; verify labels, formats, value labels, tagged/user missing values, row names, dates, encoding, selected sheet and warnings.
4. Expand the catalogue from pinned rStats.js exports/ROADMAP: task families, plain-language descriptions, synonyms, variable requirements, implemented/planned status.
5. Add rStats.js `/plot` adapters for distribution, survival, time series, and more model families.
6. Complete detailed results, result export, reference-based statistical tests, missing-data behavior, accessibility, localization, performance.
7. Update DEVELOPMENT_PLAN.md, PROGRESS.md, HANDOFF.md after each work unit.

Keep all data in-browser; no telemetry/server upload. Preserve Jspreadsheet CE license boundary. Pin dependencies. Correctness before feature count.

## Product decision: result presentation

The primary result display MUST preserve rStats.js `format()` output directly. Generate the native formatter output for each of the eight locale objects and display the active locale's output as preformatted text. Do not parse the formatted text, convert it into application-owned cards/tables, or translate/rewrite its terminology. The temporary `toBlocks()` UI experiment was reverted. Use `toBlocks()` only if a future concrete interaction requires it and keep native formatted text as the default showcase.
