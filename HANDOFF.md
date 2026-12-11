# HANDOFF — rStats Studio

Updated 2026-12-12
Repository: https://github.com/numero-uno-jpn/rStats-Studio
Working branch: `work/vue3-dashboard-foundation` only.
PR #1: https://github.com/numero-uno-jpn/rStats-Studio/pull/1 (draft, do not merge without explicit authorization)
Preview: https://numero-uno-jpn.github.io/rStats-Studio/

## Product direction
The goal is a multilingual browser-based statistical workbench and, importantly, a showcase for the full rStats.js capabilities. Prefer direct use of rStats.js public APIs, locale objects, formatted output, and plot-data functions. Avoid rebuilding library functionality in Studio unless there is a clear UX reason. Statistical correctness and transparent implementation status take precedence over the number of visible methods.

## Current stack
Vue 3.5.47, Vite 8.4.2, Jspreadsheet CE 5.0.4, jSuites 5.12.0, rStats.js 1.44.0, Observable Plot 0.6.19 (ISC). Eight locales: en, ja, zh, ko, es, de, pt-BR, fr. Static Pages deployment; data remains browser-local. Jspreadsheet Pro APIs are out of scope.

## Current implementation
- rStats.js /io readers wired for CSV/CSV2, TSV/TSV2, TXT, XLSX, SAS7BDAT, XPT, SAV, ZSAV, POR, DTA. Excel sheet selection; metadata preservation needs real format fixtures.
- Hierarchical method catalogue and intent/synonym search; currently seven executable analyses only. Expand from verified rStats.js API inventory.
- Worksheet summaries for numeric and categorical variables. Jspreadsheet selection range is captured and row-range summaries are implemented, but need browser interaction tests and sort/filter index verification.
- Observable Plot exploratory chart builder: histogram, bar/count, box, scatter, line.
- Regression uses rStats.js /plot lmDiagnosticsData and displays four diagnostic panels via Observable Plot.
- Primary result display uses rStats.js format() output directly. The wrapper builds output for all eight rStats.js locale objects; UI language selects the corresponding native formatter text. Preserve wording, headings, terminology, tables and spacing. Do not parse or re-render formatted output.
- The original result object remains available for JSON export and calculations. Do not derive values from the formatted text.
- An application-owned toBlocks renderer was prototyped and removed following product review. Do not restore it as the default output.

## Latest work
- Native formatter integration: `2db961fb2b58251d7e8d57d77355f45951ec3ecc`
- Formatter browser test: `1daa64ab05ad9324613f7b5ef3b6419e370f3dac`
- Removed ResultBlocks: `9acf61a84936c2122303e48f206717401b2701c0`
- Capability matrix update: `3a0c7b80bb49203d62664d2342486072a666de1f`
- Plan: `09c00a39309152f7d2e80ae09b61137d2b8c5806`
- Progress: `f62909c8f5f04c0be7a01dc9afa8ddbd3950feeb`

## Validation
Latest Pages workflow on the work branch: run `48884993166` (pending at handoff update). Earlier native-output run `48884753388` passed npm tests and Vite build but was cancelled during Playwright browser installation when a newer push superseded it. Another PR run was similarly cancelled. Recheck latest Actions before claiming the browser test passed.

## Next autonomous work
1. Confirm latest Actions run, including Playwright tests and Pages deployment.
2. Expand the method catalogue from the pinned rStats.js README/API and ROADMAP: distributions, descriptive/statistical summaries, hypothesis tests, contingency tables, multiple comparisons, ANOVA, effect sizes/power, GLM, mixed models, survival, meta-analysis, multivariate, time series, causal inference, control charts, plot data. Label each accurately as integrated or available in engine but not yet wired into a Studio workflow.
3. Integrate more rStats.js functions directly: descriptive distributions, robust/paired/multiple-comparison tests, GLM, repeated/mixed models, survival, meta-analysis, multivariate, time series, power/sample size. Use the native formatter and native locale objects for results.
4. Showcase rStats.js /plot data functions beyond lm diagnostics: distribution/QQ, survival, forest, time series, Bland–Altman, control charts, as supported by pinned release.
5. Add real import fixtures for XLSX, SAS, SPSS, Stata and delimited edge cases; verify labels, formats, value labels, tagged/user missing values, row names, dates, encoding, sheet selection, warnings.
6. Add browser tests for worksheet editing, range selection, sorting/filtering, import formats, and locale switching.
7. Update DEVELOPMENT_PLAN.md, PROGRESS.md, HANDOFF.md after each meaningful unit.

## Constraints
- Work only on `work/vue3-dashboard-foundation`; never modify or push to `main`.
- Do not merge PR #1 without explicit authorization.
- Keep data in-browser; no telemetry or application-server uploads.
- Keep dependencies exact-pinned and preserve CE licensing.
- Showcase rStats.js itself; do not duplicate its formatting, statistical methods, or plot-data calculations in application code.
