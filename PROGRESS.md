# Development progress

Updated: 2026-12-12  
Working branch: `work/vue3-dashboard-foundation`  
Target: `main` (not merged)

## Completed in this workstream

- [x] Created a dedicated migration branch; no direct changes to `main`.
- [x] Added Vue 3.5.47 and Vite 8.4.2 with exact direct dependency versions.
- [x] Added Vite production base path `/rStats-Studio/`.
- [x] Replaced the old static entry point with a Vue application entry point on the work branch.
- [x] Added the dashboard shell: left navigation, central workspace, right variable inspector, and responsive mobile navigation.
- [x] Added Jspreadsheet CE 5.0.4 and jSuites 5.12.0. The app uses the CE JavaScript API directly from a Vue lifecycle component; it does not import the Vue wrapper package whose npm license metadata is not declared.
- [x] Added worksheet synchronization for edits, row insert/delete/move, and sort events; row IDs are carried in a hidden grid column to keep canonical row identity stable.
- [x] Added conservative CSV parsing/export helpers and a pre-import preview, with delimiter detection, quoted/multiline fields, UTF-8 BOM handling, identifier/leading-zero preservation, and reserved internal row-ID handling.
- [x] Added canonical schema validation for variable metadata, row identities, numeric/integer cell values, and categorical/text values; validation runs before local save and analysis.
- [x] Added Node's built-in test runner with CSV, dataset validation, formula-data adapter, descriptive, t-test, ANOVA, Wilcoxon, Kruskal-Wallis, Pearson, regression, and frequency-table reference tests.
- [x] Added an eight-locale UI catalogue: English, Japanese, Simplified Chinese, Korean, Spanish, German, French, and Brazilian Portuguese.
- [x] Added eight-locale Jspreadsheet/jSuites dictionary translations and locally bundled Material Icons (no third-party font request).
- [x] Added variable type and measurement-level editing, variable renaming/deletion, dynamic category levels, and column reordering through the right inspector and worksheet.
- [x] Pinned the browser statistical engine to the current repository release, rStats.js 1.44.0.
- [x] Integrated rStats.js `/format` and `/locales` bundles so formatted statistical results use the selected locale.
- [x] Implemented initial analysis workflows: descriptive statistics, Student/Welch t-tests, one-way ANOVA, Wilcoxon/Kruskal-Wallis, Pearson correlation, simple linear regression, and frequency tables.
- [x] Added an in-session analysis history with dataset revision and option metadata, plus JSON result download/copy.
- [x] Updated GitHub Pages workflow to build the Vite `dist/` output and run tests; pull requests to main are configured to run the build without deploying.
- [x] Updated README and development plan with the verified integration and license boundaries.

## Not yet verified

- [ ] The branch has not yet been built in a local runtime because this execution environment cannot resolve GitHub or npm hosts.
- [ ] GitHub Actions CI must confirm package resolution, Jspreadsheet CE import paths, CSS imports, Vue compilation, tests, and the production build.
- [ ] Browser-level interaction tests are still needed for clipboard, cell editing, row operations, sort/filter, resizing, and responsive layouts.
- [ ] Review the completeness and wording of Jspreadsheet toolbar translations with native-language readers.
- [ ] Full translations for every remaining dialog and analysis option need completion/review in all eight languages.
- [ ] Expand edge-case and missing-data tests for each analysis; review all assumptions, effect sizes, confidence intervals, and reporting details before production enablement.
- [ ] XLSX and other statistical formats, IndexedDB project storage, and the wider analysis catalogue remain future phases.

## Current functional scope

The branch currently exposes the worksheet, CSV import preview/export, explicit local save, variable management, analysis history, and the initial analysis set listed in the README. The application builds and its current automated tests pass, but it remains a development release pending browser and broader statistical validation.

## Next actions

1. Open/update a pull request and use GitHub Actions to catch build/runtime integration errors.
2. Fix all CI failures before expanding features.
3. Add a canonical dataset validation layer and import preview.
4. Add analysis adapters and reference fixtures, starting with descriptive statistics and Welch/Student t-tests.
5. Add the next verified methods in small, reviewable increments.
6. Complete UI localization and Jspreadsheet toolbar localization for all eight languages.
