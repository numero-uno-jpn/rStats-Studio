# Development progress

Updated: 2026-12-12  
Working branch: `work/vue3-dashboard-foundation`  
Pull request: https://github.com/numero-uno-jpn/rStats-Studio/pull/1  
Target: `main` (not merged)

## Completed

- [x] Created a dedicated migration branch; the application work is isolated from `main`.
- [x] Added Vue 3.5.47 and Vite 8.4.2 with exact direct dependency versions and GitHub Pages base path `/rStats-Studio/`.
- [x] Replaced the old static entry point with a Vue application entry point on the work branch.
- [x] Built the responsive three-pane dashboard: left navigation/history, central worksheet/results workspace, and right variable inspector.
- [x] Integrated Jspreadsheet CE 5.0.4 and jSuites 5.12.0 through the CE JavaScript API in a Vue lifecycle component. No Pro package, Pro key, Pro-only feature, or separately published Vue wrapper is used.
- [x] Added Excel-like cell editing, clipboard support, row insert/delete/move, column resizing/reordering, sorting/filtering, and toolbar; custom variable add/rename/delete/type/measurement-level controls.
- [x] Added stable hidden row IDs so worksheet edits and row operations stay synchronized with the canonical dataset.
- [x] Added CSV import preview/export, delimiter detection, quoted and multiline fields, UTF-8 BOM handling, conservative type inference, identifier/leading-zero preservation, and reserved internal row-ID handling.
- [x] Added canonical dataset validation for variable metadata, row identities, numeric/integer values, and categorical/text values; validation runs before analysis and local save.
- [x] Added explicit local project save/restore and in-session analysis history with dataset revision/options metadata and JSON result copy/download.
- [x] Aligned the UI with all eight rStats.js output locales: English, Japanese, Simplified Chinese, Korean, Spanish, German, French, and Brazilian Portuguese.
- [x] Added Jspreadsheet/jSuites dictionaries for all eight locales and locally bundled one Material Icons WOFF2 font.
- [x] Pinned browser rStats.js bundles to 1.44.0 and integrated `/format`, `/locales`, and the hypothesis-test entry point.
- [x] Implemented descriptive statistics, Student/Welch two-group t-tests, one-way ANOVA, Wilcoxon rank-sum, Kruskal–Wallis, Pearson correlation, simple linear regression, and frequency tables.
- [x] Added 25 Node tests covering CSV, dataset validation, formula-safe data mapping, descriptive summaries, t-tests, ANOVA, rank tests, correlation, regression, frequencies, and locale coverage.
- [x] Added 3 Playwright browser smoke tests covering the three-pane layout, Jspreadsheet initialization, CSV preview/confirmation, locale switching, and mobile navigation.
- [x] Expanded Playwright coverage to include row insertion, variable creation/renaming, and local save/restore. The first run exposed a case-sensitive assertion mismatch in the test (not an application failure); the assertion was corrected. A fresh CI run for the corrected commit is still pending.
- [x] GitHub Actions passed dependency installation, all 25 Node tests, Vite production build, and the original 3 Playwright smoke tests.
- [x] Confirmed the latest completed npm audit reported zero vulnerabilities.
- [x] Reviewed the attempted `npm ci` switch: the repository has no package-lock.json, so CI correctly rejected it. Restored `npm install`; adding a committed lockfile remains a separate dependency-management task.
- [x] Optimized production output with lazy-loaded Jspreadsheet and a single WOFF2 icon font. Latest measured output: main JS 136 KB (49 KB gzip), Jspreadsheet chunk 475 KB (126 KB gzip), icon font 128 KB.
- [x] Added `DEVELOPMENT_PLAN.md`, `THIRD_PARTY_NOTICES.md`, and updated README/roadmap documentation.

## Remaining review items

- [x] Obtain a fresh CI result for the expanded 5-test Playwright suite after the assertion correction; all five tests pass.
- [ ] Extend Playwright coverage to clipboard behavior, cell editing, row/column reordering, sort/filter, formula entry, and deeper responsive interactions.
- [ ] Review Jspreadsheet toolbar wording with native-language readers in all eight locales.
- [ ] Complete translation review for every remaining dialog, validation message, and analysis option.
- [ ] Expand edge-case and missing-data tests for each analysis; review assumptions, effect sizes, confidence intervals, and reporting details.
- [ ] Review the Jspreadsheet CE direct-eval warning. The worksheet explicitly enables `secureFormulas: true`; the dependency-level warning is documented in `THIRD_PARTY_NOTICES.md`.
- [ ] Investigate the two high-severity npm audit findings reported during dependency installation before production release.
- [ ] Add IndexedDB project storage and evaluate XLSX and other statistical file formats as separate workstreams.
- [ ] Add post-hoc procedures and additional statistical methods only with independent reference fixtures.

## Current status

The migration foundation builds successfully and passes 25 automated Node tests plus the original 3 browser smoke tests in GitHub Actions. Two further browser tests have been added; their first run passed 4 of 5 tests, with the sole failure caused by a case-sensitive expected-label mismatch. The corrected 5-test Playwright suite now passes in GitHub Actions. The working branch is published as a GitHub Pages preview at https://numero-uno-jpn.github.io/rStats-Studio/ (deployment run 48874560698, commit d4bb0dced74315ef20497072fec4491c9fc6410e). The preview is deployed from `work/vue3-dashboard-foundation`; `main` remains unchanged and the draft PR is not merged. This is not yet a production statistical release; browser interaction coverage and broader statistical validation remain necessary.

## Next actions

1. Investigate and resolve or explicitly document npm audit findings.
2. Expand browser tests for spreadsheet editing, clipboard, row/column operations, and sorting/filtering.
3. Complete eight-language native-language review.
4. Improve statistical diagnostics, missing-data reporting, effect sizes, confidence intervals, and post-hoc workflows.
5. Add IndexedDB persistence and evaluate XLSX/statistical data formats.

## Preview deployment

- [x] Published the working branch to GitHub Pages for hands-on review: https://numero-uno-jpn.github.io/rStats-Studio/.
- [x] Deployment uses the dedicated `github-pages-preview` environment so the draft branch can deploy without changing the existing `github-pages` environment rules for `main`.
- [x] Verified GitHub Actions run 48874560698 succeeded, including all 25 Node tests, production build, all 5 Playwright tests, Pages artifact upload, and deployment.
- `main` was not modified or merged; PR #1 remains a draft.
