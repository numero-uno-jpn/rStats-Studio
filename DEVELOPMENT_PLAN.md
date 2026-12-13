# rStats Studio — Development Plan

- Status: Baseline development plan
- Updated: 2026-12-12
- Repository: https://github.com/numero-uno-jpn/rStats-Studio
- Public URL: https://numero-uno-jpn.github.io/rStats-Studio/
- Application license: MIT
- Statistical engine: rStats.js, initially pinned to 1.44.0
- Audience: Researchers and clinicians who need a practical browser-based statistical workbench.

## 1. Product vision

rStats Studio will become a polished, multilingual, browser-based statistical workbench. It will combine familiar spreadsheet-based data preparation with a structured statistical analysis workflow. Users should not need to install desktop software or upload research data to an application server.

The product is not intended to clone Excel or replace every specialist statistical package. Its purpose is to make common and advanced statistical workflows accessible, reproducible, and understandable while keeping statistical computation in rStats.js.

### Product principles

1. Statistical correctness before feature count. Every analysis needs a documented input contract, correct missing-data behavior, and reference-based tests before it is called complete.
2. Familiar data handling. Data entry and editing should feel close to a conventional spreadsheet.
3. Separation of concerns. The spreadsheet is a data editor, not the statistical engine or canonical data model.
4. Local-first privacy. Processing takes place in the browser. No telemetry or data upload is introduced by default.
5. Progressive disclosure. Keep the default workflow clear while exposing advanced options when appropriate.
6. Accessible, multilingual UI. Prioritize contrast, keyboard operation, clear labels, and consistent translations.
7. Static hosting. The production application must work on GitHub Pages under the repository subpath.

## 2. Confirmed technical decisions

| Area | Decision |
|---|---|
| UI framework | Vue 3 |
| Build tool | Vite |
| Hosting | GitHub Pages; static files only |
| Main layout | Dashboard with three panes |
| Worksheet | Jspreadsheet CE, MIT-licensed Community Edition |
| Statistical engine | rStats.js, initially 1.44.0 |
| Styling | Application-owned CSS using Grid and Flexbox |
| Languages | Match rStats.js output locales: English, Japanese, Simplified Chinese, Korean, Spanish, German, French, Brazilian Portuguese |
| Data handling | Browser-side; no application backend |
| App license | MIT |

### 2.1 Jspreadsheet CE: license and edition boundary

The selected worksheet library is Jspreadsheet CE, not Jspreadsheet Pro. The upstream jspreadsheet/ce repository and package manifest identify the Community Edition as MIT-licensed. The upstream project also contains a Vue integration package, but the separately published @jspreadsheet-ce/vue package currently has no declared license in npm metadata. The app therefore uses the MIT-licensed CE core directly from a Vue lifecycle component.

- Repository: https://github.com/jspreadsheet/ce
- License: https://github.com/jspreadsheet/ce/blob/master/LICENSE
- Package manifest: https://github.com/jspreadsheet/ce/blob/master/package.json
- Vue wrapper package: https://www.npmjs.com/package/@jspreadsheet-ce/vue (license metadata must be verified separately)

The upstream package manifest identifies the CE package as version 5.0.4 and declares MIT. Pin the core and its required dependencies exactly. The separate Vue wrapper is not a runtime dependency unless its own license is later verified. Do not use a Pro package, Pro key, Pro-only API, or Pro-only feature in the MIT build.

Do not assume XLSX import/export, the complete Excel formula catalogue, collaboration, or every feature shown in Pro marketing material is available in CE. The first release will use only CE features verified against the exact pinned package and its documentation. CSV import/export will be implemented and tested independently if necessary. XLSX support is a separate later decision and must not silently introduce a non-MIT dependency or paid feature.

### 2.2 rStats.js integration boundary

- Pin a known rStats.js release; do not depend on a floating latest CDN URL.
- Keep all statistical computation in rStats.js. Do not reimplement statistical procedures in Vue components.
- Create a thin adapter layer that converts the canonical dataset into the exact argument format expected by each rStats.js function.
- Confirm every function name, argument order, return shape, and option against the actual pinned release.
- A function returning without throwing does not prove that a result is correct.
- Upgrade rStats.js deliberately, with regression tests for all dependent analyses.

## 3. Current repository baseline

The inspected main branch contains an early prototype:

- A single index.html contains markup, styles, translations, a custom data table, and analysis logic.
- It imports rStats.js 1.44.0 from jsDelivr as a browser ES module.
- The current data table is a custom HTML table, not Jspreadsheet.
- CSV import is lightweight and browser-local.
- The sample dataset has 24 observations and five variables.
- Navigation includes Data, Descriptives, T-Tests, ANOVA, Nonparametric, Correlation, Regression, and Frequencies.
- UI locale options are English, Japanese, Simplified Chinese, and Korean.
- A GitHub Actions Pages workflow currently publishes the repository root.
- There is no package.json, Vite configuration, or existing DEVELOPMENT_PLAN.md on main at the time of inspection.

The prototype is a useful functional starting point, but its calculations and UI must be treated as unvalidated prototype behavior. Statistical calls, data coercion, missing-value handling, result interpretation, and CSV parsing require independent review before production use.

## 4. Target user experience

### 4.1 Three-pane dashboard

Use a full-height application shell with a compact top bar and three panes on desktop.

1. Left pane — Navigation and project:
   - Project/dataset overview.
   - Data and variable management.
   - Analysis categories and analysis history.
   - Clear active-state indication; collapsible navigation.

2. Center pane — Main workspace:
   - Data worksheet when Data is active.
   - Analysis results, tables, plots, and interpretation when an analysis is active.
   - Tabs or a workspace switcher for multiple outputs when useful.
   - Receives the largest share of available width.

3. Right pane — Inspector and options:
   - Selected-variable properties in the data view.
   - Analysis-specific variable selectors and options in analysis views.
   - Contextual help, assumptions, and warnings.
   - Must not become a second navigation menu.

The top bar contains product identity, current project/dataset, language selector, and a small number of global actions. Avoid overcrowding it.

### 4.2 Responsive behavior

- Wide desktop: show all three panes.
- Medium width: allow the left pane to collapse and keep the center workspace dominant.
- Small screens: convert left and right panes into drawers or stacked panels; do not squeeze three narrow columns onto a phone.
- Preserve keyboard access and visible focus indicators.
- Tables scroll within their own region rather than forcing page-wide horizontal overflow.

### 4.3 Visual design and accessibility

Use a calm research-software aesthetic: neutral surfaces, readable dark text, navy/blue accents, restrained status colors, and consistent spacing. Avoid low-contrast gray text and excessive decoration.

Use the Digital Agency of Japan design system and accessibility guidance as references, while applying practical judgment to dense statistical tables. Font-size guidance must not make essential statistical information unreadable. Support keyboard navigation, semantic headings, labels, error announcements, reduced motion, and adequate contrast. Color must not be the only way to communicate status or significance.

## 5. Worksheet requirements

### 5.1 Library integration

Integrate Jspreadsheet CE 5.0.4 through its vanilla JavaScript API inside a Vue 3 component lifecycle. The separately published Vue wrapper is not required and must not be added unless its own license and compatibility are independently verified.

Create and destroy the spreadsheet instance with the Vue component lifecycle. Avoid duplicate instances after section changes, and remove event listeners on unmount.

### 5.2 First-release worksheet scope

Required baseline capabilities:

- Excel-like cell selection and editing.
- Keyboard navigation and common clipboard shortcuts.
- Rectangular range copy/paste where supported by CE.
- Add, delete, and rename columns and rows.
- Column resizing and appropriate row sizing.
- Multiple sheets/datasets if supported by the pinned CE build; otherwise provide an application-level workbook abstraction.
- Sort and filter, if supported by CE without Pro dependencies.
- Type-aware display/editing for numeric, text, date, and categorical values.
- Clear representation of missing values.
- Undo/redo where supported by CE and verified for the operations exposed.
- CSV import and export.
- Large-data usability tests and documented limits.

Do not expose a toolbar command until it is implemented and tested. Do not promise complete Excel compatibility.

### 5.3 Data integrity rules

- Preserve original column names and values unless the user explicitly changes them.
- Distinguish empty cells, missing values, zero, and text values.
- Do not silently convert identifiers, leading-zero codes, dates, or categorical labels into numbers.
- Make type inference visible and reversible.
- Spreadsheet display formatting must not change the underlying statistical value.
- Ensure edits are committed to the canonical dataset before an analysis runs.
- Warn when an edit invalidates a previously computed result.
- Provide an explicit reset/undo path for destructive operations.

## 6. Application architecture

Use a feature-oriented Vue 3 project structure. Filenames may evolve, but responsibilities must remain separated.

    src/
      app/
        App.vue
        router.js
        layout/
          AppShell.vue
          TopBar.vue
          LeftNavigation.vue
          MainWorkspace.vue
          RightInspector.vue
      components/
        common/
        data/
        analysis/
        results/
      features/
        dataset/
          datasetStore.js
          datasetSchema.js
          importCsv.js
          exportCsv.js
          validation.js
        worksheet/
          WorksheetView.vue
          jspreadsheetAdapter.js
        analyses/
          descriptives/
          ttests/
          anova/
          nonparametric/
          correlation/
          regression/
          frequencies/
      services/
        rstats/
          rstatsClient.js
          adapters/
          resultNormalization.js
        persistence/
          projectRepository.js
      i18n/
        index.js
        locales/
          en.js
          ja.js
          zh.js
          ko.js
      styles/
        tokens.css
        global.css
        layout.css
      tests/
        unit/
        integration/
        fixtures/
    index.html
    vite.config.js
    package.json

### 6.1 Canonical dataset model

Create an application-owned dataset model independent of Jspreadsheet's internal representation. At minimum it represents:

- Dataset ID and display name.
- Ordered variables with stable IDs, names, declared types, labels, and optional measurement metadata.
- Rows with stable row IDs and typed cell values.
- Missing-value state and supported missing-value codes.
- Dataset revision/version for invalidating stale analyses.
- Import metadata and source filename where applicable.

The spreadsheet adapter translates between this model and Jspreadsheet. The statistical adapter translates the same model into rStats.js inputs. Neither adapter depends on the other.

### 6.2 State and lifecycle

- Use Vue 3 Composition API and one clear source of truth for project/dataset state.
- Add a small state-management library only if cross-component state requires it.
- Keep transient UI state (selected cell, open panel, dialog) separate from dataset content.
- Each analysis result records the dataset revision and options used to produce it.
- Never mutate the canonical dataset from a computed result renderer.

### 6.3 GitHub Pages and Vite

Configure Vite with the production base path /rStats-Studio/. Use safe asset references and test refresh/deep-link behavior. GitHub Actions should build the app and publish only the generated dist directory. Preserve the current public URL.

The development server must work locally with documented commands. Production must not depend on a server-side API.

## 7. Statistical analysis roadmap

All analyses follow one consistent workflow:

1. Select the analysis.
2. Select variables and options.
3. Validate types, sample size, group structure, and assumptions.
4. Show an actionable warning/error for invalid inputs.
5. Run the rStats.js adapter.
6. Normalize the result into a stable application result model.
7. Display estimates, uncertainty, test statistics, degrees of freedom, p-values, sample sizes, and relevant diagnostics.
8. Provide a concise method description and reproducibility details.
9. Store the analysis specification and dataset revision with the result.

### 7.1 Initial analysis set

Retain and validate the prototype's initial categories:

- Descriptive statistics and distribution summaries.
- Independent-samples t-test (Welch default; equal-variance Student option).
- One-way ANOVA; add post-hoc workflows only after their implementation is verified.
- Nonparametric two-group and multi-group tests.
- Pearson correlation.
- Simple linear regression.
- Frequency tables.

### 7.2 Subsequent expansion

After the initial set is reliable, add methods in coherent groups, prioritizing user value and actual rStats.js support. Candidate groups:

- Paired and one-sample comparisons.
- Multiple-comparison procedures and effect sizes.
- Confidence intervals and distribution diagnostics.- Categorical-data tests.
- Multiple linear regression and model diagnostics.
- Generalized linear models.
- Survival analysis.
- Multivariate analysis.

This is a candidate roadmap, not a promise that every method will be included. Each method needs an implementation and validation assessment.

### 7.3 Statistical result standards

- Report exact p-values to sensible precision; never display p = 0.
- Display effect estimates and confidence intervals where appropriate, not only significance.
- Clearly identify test variant and assumptions.
- State analysis sample size and missing-data policy.
- Do not equate statistical significance with clinical importance.
- Avoid unsupported automated conclusions.
- Include enough detail for a knowledgeable user to reproduce the calculation.

## 8. Import, export, and persistence

### 8.1 First-release formats

- CSV import with quoted fields, escaped quotes, line endings, delimiters, UTF-8, and Japanese text support.
- CSV export with correct escaping and stable column order.
- Import preview and type-inference review before replacing the active dataset.
- No silent loss of rows or columns.

### 8.2 Later formats

Excel (XLSX), SPSS, Stata, SAS, and other formats are separate workstreams. Evaluate parser license, browser compatibility, memory behavior, metadata fidelity, and test fixtures before adoption. Do not advertise support until fidelity tests pass.

### 8.3 Local persistence

Add optional browser-local project persistence only after the canonical model is stable. IndexedDB is a candidate for larger datasets; localStorage is for small preferences only. Provide explicit save/open/delete controls and explain that browser storage is not a backup. Do not add cloud sync or server upload by default.

## 9. Privacy and security

- No application backend is required for the core product.
- Do not transmit datasets, cell values, or analysis results to analytics or telemetry services.
- Pin dependencies and review their licenses; consider vendoring or a controlled dependency strategy for production reliability.
- Treat imported files and cell contents as untrusted; render as text, not executable HTML.
- Avoid unsafe HTML injection in tables, labels, variable names, and results.
- Document external requests (for example, loading rStats.js from a CDN).
- Do not claim that local browser processing alone guarantees compliance with every institutional policy.
- State clearly that the app is a research aid, not a validated medical device or substitute for expert statistical review.

## 10. Internationalization

The application must align its language coverage with the locales already supported by rStats.js. Do not limit the product to the four languages present in the initial prototype.

### Required application languages

Provide the following eight locales:

| Locale | Language |
|---|---|
| en | English |
| ja | Japanese |
| zh | Chinese (Simplified) |
| ko | Korean |
| es | Spanish |
| de | German |
| fr | French |
| pt-BR | Portuguese (Brazil) |

The rStats.js `/locales` area provides `localeEn`, `localeJa`, `localeZh`, `localeKo`, `localeEs`, `localeDe`, `localeFr`, and `localePt`. The latter six cover Simplified Chinese, Korean, Spanish, German, French, and Brazilian Portuguese. Its documented locale support concerns human-readable output from `format` and `print`; it does not automatically translate the rStats Studio application interface.

### Implementation requirements

- Use the rStats.js locale implementation for statistical result wording wherever applicable; do not maintain a competing translation of the same statistical output.
- Build a separate application UI translation catalogue for navigation, dialogs, worksheet controls, validation messages, analysis options, help, and accessibility labels.
- Keep locale identifiers and user-facing language names consistent with the rStats.js locale API. Confirm the exact import paths and locale bundle availability for the pinned rStats.js version during implementation.
- Use stable translation keys; do not scatter user-facing strings through components.
- Keep statistical notation, units, and numeric formatting consistent. Use locale-aware number/date formatting without changing underlying numeric values.
- Do not translate established symbols or method names in ways that create ambiguity.
- Check layout expansion, text wrapping, and worksheet toolbar fit for all eight languages.
- English may be the development fallback, but missing translations must be visible in tests and must not silently ship.
- Translate accessible names, validation errors, import/export messages, and keyboard shortcut help.
- The initial prototype's four available UI languages are a baseline observation, not a constraint on the target product.


## 11. Testing and quality gates

No analysis is complete until its relevant gates pass.

### Unit tests

- Dataset type inference, missing values, and coercion.
- CSV parsing/export escaping and round trips.
- Dataset revision and stale-result invalidation.
- Each rStats.js adapter's input and output normalization.
- Translation-key completeness.

### Statistical verification

For every analysis, create deterministic fixtures and compare results against independent, trusted reference calculations or published examples. Include normal, edge, and invalid cases:

- Small samples, unequal group sizes, unequal variances, and unbalanced designs.
- Missing observations and all-missing variables.
- Constant variables and zero variance.
- Ties and exact/asymptotic test boundaries.
- Non-finite values and invalid factor levels.
- Rank-deficient or singular models where applicable.

Record tolerances and explain expected differences. A test that merely checks for no exception is insufficient.

### Integration and end-to-end tests

- Spreadsheet edits update the canonical dataset.
- Analysis consumes edited data, not stale spreadsheet state.
- Dataset changes mark old outputs as stale.
- CSV import/export preserves expected data.
- Three panes work at desktop, tablet, and mobile widths.
- Keyboard navigation, focus order, and accessible labels work.
- Production loads correctly from the GitHub Pages subpath.
- No production code attempts to contact an application backend.

### Release gate

A release candidate requires a successful production build, passing unit/integration tests, verified statistical fixtures for every enabled method, clean browser console, GitHub Pages smoke test, dependency/license review, and updated documentation/changelog.

## 12. Phased implementation plan

Phases are ordered by dependency. Complete and review one phase before starting dependent work. Estimates are intentionally not fixed; actual scope depends on audit findings.

### Phase 0 — Baseline audit and decisions

- Inventory prototype, analysis calls, translations, and Pages workflow.
- Verify rStats.js 1.44.0 API usage and create a known-good fixture set.
- Verify Jspreadsheet CE and Vue wrapper package, versions, dependencies, license, and CE feature boundaries.
- Record the CE-only feature matrix; exclude Pro-only features.
- Define canonical dataset and analysis-result schemas.

Exit criteria: technical decision record exists; exact dependency versions and license evidence are recorded; no unresolved blocker remains for a minimal Vue + Vite + CE worksheet proof of concept.

### Phase 1 — Project foundation

- Add package.json, lockfile, Vite, Vue 3, and production build.
- Configure /rStats-Studio/ as production base path.
- Move current app into a Vue shell without changing statistical behavior unnecessarily.
- Update Pages workflow to build and publish dist/.
- Preserve the public deployment URL.

Exit criteria: local development and production build work; GitHub Pages loads CSS, JS, and assets under the repository subpath.

### Phase 2 — Dashboard shell and design system

- Implement top bar, left navigation, center workspace, and right inspector.
- Add responsive collapse/drawer behavior.
- Establish design tokens, typography, spacing, borders, focus states, and accessible controls.
- Add the eight-language translation framework.

Exit criteria: all primary sections render in the three-pane shell on desktop and remain usable on tablet/mobile; no analysis business logic is embedded in the shell.

### Phase 3 — Canonical data model and worksheet

- Implement dataset and variable schemas.
- Integrate Jspreadsheet CE 5.0.4 through its vanilla JavaScript API inside a Vue 3 component lifecycle. Do not depend on the separately published @jspreadsheet-ce/vue wrapper unless its own license is explicitly declared and verified; npm currently reports no license metadata for that wrapper.
- Implement spreadsheet/model synchronization and lifecycle cleanup.
- Add cell editing, row/column operations, clipboard behavior, and supported CE controls.
- Add CSV import preview and CSV export.
- Verify missing values, type inference, and identifier preservation.

Exit criteria: users can import CSV, inspect/edit the worksheet, export it, and recover the expected canonical values in tests. No Pro dependency is present.

### Phase 4 — Statistical adapter and validation framework

- Centralize rStats.js imports and version pinning.
- Implement typed adapters and result normalization.
- Add variable-role validation and missing-data policy.
- Add dataset revision tracking and stale-result detection.
- Build independent reference fixtures.

Exit criteria: every enabled analysis has an explicit input contract, adapter tests, reference fixtures, and documented limitations.

### Phase 5 — Initial analysis workflows

- Rebuild descriptive statistics.
- Rebuild Welch and Student independent-samples t-tests.
- Rebuild one-way ANOVA.
- Rebuild supported Wilcoxon/Kruskal-Wallis workflows.
- Rebuild Pearson correlation and simple linear regression.
- Rebuild frequency tables.
- Add result tables, estimates, confidence intervals, warnings, and method details as appropriate.

Exit criteria: all enabled analyses pass statistical reference tests and run against data edited in the worksheet.

### Phase 6 — Results workspace and reproducibility

- Improve tables, plots, and result navigation.
- Store analysis settings, dataset revision, engine version, and timestamp with each result.
- Add copy/export of analysis output in documented formats.
- Add method notes and transparent warnings.
- Distinguish stale outputs from current outputs.

Exit criteria: users can identify which dataset revision and options produced each result.

### Phase 7 — Persistence and expanded data formats

- Add optional IndexedDB-backed local projects.
- Add explicit save/open/delete and recovery behavior.
- Evaluate XLSX and statistical-package formats independently.
- Add only formats whose licenses, parsers, metadata behavior, and fidelity are tested.

Exit criteria: local projects survive reloads as documented; supported formats pass fixtures; unsupported formats are not advertised.

### Phase 8 — Advanced statistical modules

- Prioritize additional analyses by user value and rStats.js readiness.
- Add effect sizes, confidence intervals, diagnostics, and post-hoc workflows where justified.
- Keep each method in its own feature module and adapter.
- Publish method-specific validation notes.

Exit criteria: every new method meets the same statistical and UX gates as the initial analyses.

### Phase 9 — Hardening and release

- Complete accessibility, responsive, browser, and performance checks.
- Review dependencies and licenses.
- Review privacy behavior and external network requests.
- Improve onboarding, help, documentation, and changelog.
- Run release gate and deploy.

Exit criteria: reproducible build, passing tests, validated enabled analyses, clean Pages deployment, and transparent product limitations.

## 13. Prioritization

When trade-offs arise, prioritize:

1. Correct data model and statistical correctness.
2. Reliable worksheet editing and CSV workflow.
3. Three-pane usability and accessibility.
4. Clear, reproducible analysis outputs.
5. Local persistence and broader import formats.
6. Advanced statistical coverage and convenience features.

Do not polish charts or add a new test before the underlying calculation and input validation are trustworthy.

## 14. Initial-release exclusions

- User accounts, authentication, collaboration, and cloud synchronization.
- Server-side dataset storage or statistical computation.
- Full Excel formula compatibility.
- Guaranteed XLSX import/export through the MIT CE build.
- Automatic clinical recommendations.
- Claims of regulatory certification or institutional compliance.
- Features available only in commercial Jspreadsheet Pro.

Reconsider these only through an explicit product and license review.

## 15. Immediate next actions

1. Run browser-level checks for cell editing, clipboard, row and column operations, sorting/filtering, responsive behavior, and lifecycle cleanup.
2. Add independent numerical reference fixtures for descriptive statistics and Welch/Student two-group t-tests.
3. Complete native-language review of all eight UI and Jspreadsheet toolbar locales, including accessibility labels and validation feedback.
4. Implement and validate one-way ANOVA and nonparametric tests using the documented rStats.js APIs.
5. Add correlation and simple regression workflows with reference fixtures and reproducibility metadata.
6. Evaluate IndexedDB project persistence, XLSX import/export, and additional statistical data formats as separate workstreams.
## 16. Plan maintenance

Update this document when a major architecture or product decision changes. Keep implementation status in a separate progress log or roadmap so this remains the stable target plan. Record material deviations with their reason, impact, and any new license or validation implications.

## References

- rStats Studio: https://github.com/numero-uno-jpn/rStats-Studio
- rStats.js: https://github.com/numero-uno-jpn/rStats.js
- Jspreadsheet CE: https://github.com/jspreadsheet/ce
- Jspreadsheet CE package manifest: https://github.com/jspreadsheet/ce/blob/master/package.json
- Jspreadsheet CE direct Vue lifecycle integration: https://bossanova.uk/jspreadsheet/docs/vue
- Vue: https://vuejs.org/
- Vite: https://vite.dev/
- Vite static deployment guide: https://vite.dev/guide/static-deploy.html
- GitHub Pages: https://docs.github.com/en/pages

---

# Product direction update — 2026-12-12

This section supersedes earlier interface assumptions wherever they conflict with the product requirements below.

## Product objective

Build a capable statistical workbench, not a spreadsheet with a handful of test buttons. Users should be able to discover an appropriate method from the question they want to answer, prepare and inspect data efficiently, and produce concise, readable, reproducible results. rStats.js is the authoritative engine for data import/export and statistical computation wherever its supported APIs provide the capability.

## Confirmed product requirements

1. **Use the complete rStats.js data I/O capability.** Audit the exact pinned release's public API, documentation, supported formats, options, metadata handling, and browser compatibility. Replace the CSV-only application-owned import path with adapters to rStats.js for every supported format. Preserve import preview, type/metadata review, error reporting, and loss-awareness. Do not claim support for formats or metadata that the engine cannot round-trip.
2. **Hierarchical analysis catalogue.** Organize methods by user intent and statistical family, not as a flat list. Initial top-level paths should include: Describe data; Compare groups; Relationships; Prediction and modelling; Categorical data; Nonparametric methods; Time-to-event; Multivariate methods; and Data diagnostics. Expand/collapse groups, show method names with plain-language descriptions, and keep advanced methods discoverable without overwhelming new users.
3. **Task-oriented discovery.** Provide search across method names, synonyms, research questions, variable requirements, and short descriptions. Include a guided “What are you trying to find out?” entry point and contextual recommendations based on selected variable types/measurement levels. Recommendations must explain why a method fits and must not silently choose or run an analysis.
4. **Concise output first.** Use rStats.js simple/concise output formats proactively wherever supported. Present a clear primary result, key estimate, uncertainty, sample size, and concise interpretation first; provide expandable detailed/statistical output, diagnostics, and reproducibility information. Never hide warnings, assumptions, or important caveats to make output look simple.
5. **Worksheet descriptive-statistics inspection.** Add an at-a-glance summary for selected columns and selected ranges: n, missing, mean, SD, median, quartiles, min/max, and frequency summaries where appropriate. Prefer a Jspreadsheet-integrated status/summary panel or contextual selection inspector so users can inspect data without leaving the worksheet. Recalculate efficiently after edits and distinguish selected-cell/range statistics from whole-column statistics.
6. **Statistics-oriented Jspreadsheet experience.** Treat Jspreadsheet CE as an editing surface, not the product design. Add statistical affordances around it: variable labels/type/measurement badges, missingness and value previews, selection summaries, quick filters, variable roles, category counts, data-quality warnings, and clear actions. Keep canonical data outside the grid; preserve CE licensing/API boundaries and test every exposed grid operation.
7. **Observable Plot charts.** Integrate Observable Plot for analytical graphics. Build a chart workflow with sensible chart suggestions, variable mapping, grouping/faceting, labels, scales, themes, and export. Start with histogram/density, box/violin, dot/strip, bar/count, scatter with smooth/regression, line, and residual/diagnostic plots. Charts must be generated from the canonical dataset or normalized analysis results, be responsive/accessibility-conscious, and show units/missing-data decisions. Do not reimplement statistical calculations in chart code.
8. **Continuity and progress records.** Update DEVELOPMENT_PLAN.md when product decisions or priorities change. Update PROGRESS.md after each meaningful work unit with completed items, current branch/commit, verification, blockers, and next autonomous action. Maintain a concise HANDOFF.md with exact branch/HEAD, project state, decisions, files touched, tests/deploy state, and the next concrete task so a new conversation can resume without relying on chat history.

## Architecture implications

- Add a data-I/O adapter around rStats.js public import/export APIs; retain application-owned canonical dataset validation and preview workflow.
- Create a metadata-backed analysis catalogue (stable method ID, category, intent tags, synonyms, description, input schema, supported output modes, implementation/validation status).
- Separate catalogue search/recommendation, analysis configuration, execution adapters, result normalization, and result presentation.
- Introduce a concise result view plus expandable detailed output; use engine-provided simple output rather than hand-formatting statistical objects where available.
- Add a worksheet selection-summary service and Jspreadsheet integration layer; avoid putting statistical logic inside the grid component.
- Add Observable Plot as a pinned dependency and isolate plot specifications/render lifecycle in chart components.
- Keep all computation local in the browser. Do not send datasets to remote services. Review all new dependencies and formats for license, size, privacy, and static-host compatibility.

## Delivery sequence and acceptance gates

### Phase A — API and product inventory
- Inspect rStats.js 1.44.0 public documentation/exports for all import/export formats and simple output modes.
- Inventory all exported statistical functions and group them into a searchable catalogue; classify implemented, adapter-ready, unsupported, and requiring validation.
- Inspect Observable Plot compatibility/licensing and define a minimal pinned integration.
- Acceptance: evidence-backed capability matrix; no guessed APIs or unsupported feature claims.

### Phase B — discoverability foundation
- Implement hierarchical catalogue, search/synonyms, task-oriented question flow, and variable-aware method hints.
- Keep existing analyses working during migration.
- Acceptance: a user can find an analysis by method name or research question in a few interactions; keyboard and mobile navigation work.

### Phase C — worksheet as a statistical workspace
- Add selection and column descriptive summaries, missingness, category distributions, and data-quality indicators.
- Integrate summaries into the worksheet experience without obscuring editing.
- Acceptance: summary values update after cell edits, row operations, variable changes, and selection changes; independent fixtures verify calculations.

### Phase D — import/export completeness
- Implement all rStats.js-supported data formats and options through its public APIs; add format detection, preview, metadata mapping, and round-trip tests.
- Keep CSV fallback only where needed and clearly identify engine vs app-specific behavior.
- Acceptance: every advertised format has import/export fixtures, documented fidelity limits, and no silent loss.

### Phase E — concise results and charting
- Make concise/simple output the default with expandable details and diagnostics.
- Add Observable Plot chart gallery, mappings, and chart-specific configuration.
- Acceptance: representative analyses have concise and detailed views; chart fixtures cover numeric/categorical combinations and missing values.

### Phase F — broaden methods and validation
- Populate the full catalogue from the pinned engine's actual exports, then implement methods in coherent families.
- Add independent numerical fixtures, missing-data tests, edge cases, and reproducibility metadata before marking a method complete.
- Acceptance: catalogue status is honest; no method is labelled implemented merely because an export exists.

### Phase G — hardening and release
- Complete accessibility, localization, responsive, privacy, performance, dependency, and browser tests.
- Preserve GitHub Pages preview deployment from the work branch; do not merge into main without explicit authorization.
- Acceptance: all tests pass; documentation, progress, and handoff are current.

## Priority order

Start with Phase A, then build the discovery foundation (Phase B) and worksheet statistics (Phase C) early because they reshape the core experience. In parallel, establish the Observable Plot integration boundary. Complete data-I/O API inventory before replacing the current CSV importer. Do not expand statistical method count until navigation, output, and validation architecture can support it.


## Phase A audit findings — 2026-12-12

The verified API inventory is maintained in [docs/RSTATS_CAPABILITY_MATRIX.md](docs/RSTATS_CAPABILITY_MATRIX.md). The pinned rStats.js release exposes a separate `/io` entry point with readers for delimited text (readTable/readCsv/readCsv2/readDelim/readDelim2), Excel .xlsx (readXlsx/excelSheets), SAS .sas7bdat, SAS transport .xpt, SPSS .sav/.zsav/.por, and Stata .dta. These readers return column-oriented data plus type/label/value-label/missingness/warning metadata. They are browser-compatible and consume file bytes.

**Critical boundary:** rStats.js 1.44.0 exposes import readers but no file writers in its `/io` entry. Therefore the application will use rStats.js for every supported import format, while export remains an independent application/library capability. XLSX export and other writer formats must not be represented as rStats.js features.

For readable output, the verified `/format` entry provides `format`, `toBlocks`, `resolveText`, and `print`. Studio's primary result view deliberately uses rStats.js `format` output directly, with the locale objects supplied by rStats.js. The library's formatting, terminology, and output conventions are part of the product showcase and must not be recreated by an application-owned renderer. `toBlocks` remains available as an optional future integration only if a concrete use case requires structured interaction that the native formatter cannot provide. Numerical values for computation must always be read from result properties, never parsed from formatted text.

The rStats.js README documents its `/plot` entry as plot-ready data for Observable Plot and Plotly. Observable Plot 0.6.19 is present only as an upstream development dependency, so Studio must add its own pinned runtime dependency. See the capability matrix for detailed API evidence and integration constraints.


## Implementation checkpoint — 2026-12-12

- Phase A API audit: complete at the documentation level; see `docs/RSTATS_CAPABILITY_MATRIX.md`.
- Phase B: first implementation slice complete — hierarchical category navigation, intent/synonym search, expandable groups, and eight-language labels. The catalogue currently contains the seven existing executable analyses; expanding it to the full verified rStats.js method inventory remains future work.
- Phase D: first import adapter slice implemented — rStats.js readers are wired for delimited text, XLSX, SAS, SPSS, and Stata families. Excel sheet enumeration/selection is wired. Source column names are retained separately from normalized unique Studio variable names.
- Verification: GitHub Actions run 48878243706 passed Node tests, production build, all six Playwright tests, Pages artifact upload; deployment was still running at this checkpoint. Pull-request validation run 48878257136 passed build and all six Playwright tests (deployment correctly skipped for PR event).
- Not yet complete: dedicated fixtures for each import format and metadata round-trips; browser verification of worksheet selection summaries; full analysis catalogue; broader rStats.js `/plot` showcases; and complete statistical validation.

Next priority: add real format fixtures and robust metadata mapping tests, then worksheet descriptive summaries and full task-based method discovery. Add Observable Plot as a direct pinned runtime dependency when the first chart feature is implemented.


## Phase C first implementation slice — 2026-12-12

The worksheet now has a compact column-summary panel directly beneath Jspreadsheet. For continuous numeric variables it calls the pinned rStats.js descriptive functions (n, mean, SD, median, minimum, maximum); for categorical/text variables it shows n, missing count, unique count, and the three most frequent values. The summary refreshes when the selected variable or canonical dataset revision changes.

This is an initial column-level summary, not yet a selected-cell/range summary. Range-aware summaries and richer distribution charts remain planned. The panel must remain subordinate to the spreadsheet and must not obstruct cell editing. GitHub Actions run 48879037771 passed Node tests, production build, all seven Playwright tests, and Pages artifact upload; deployment was in progress at the time of this update. PR validation run 48879042072 also passed all seven browser tests.


## Phase E first implementation slice — 2026-12-12

Studio now declares Observable Plot 0.6.19 (ISC) as an exact-pinned runtime dependency and lazy-loads it in `src/components/ChartBuilder.vue`. The first chart builder supports histogram, categorical bar/count, box plot, scatter plot, and line chart; variable mapping, data-driven refresh, responsive re-rendering, accessible SVG labeling, and SVG download are included. The chart builder is integrated below the worksheet summary.

GitHub Actions PR validation run 48881268435 passed all eight Playwright tests, including the chart workflow. The browser test verifies that all five chart types render and that the SVG download action is enabled.

**Boundary:** These are exploratory charts rendered directly from the canonical dataset. Statistical/model-specific plot data from rStats.js `/plot` (e.g. regression diagnostics, QQ, density, survival, forest, and time-series plots) remains a subsequent integration task. Do not duplicate statistical calculations inside the chart layer.


## Implementation checkpoint — native rStats.js output and model diagnostics (2026-12-12)

The result display uses rStats.js `format()` output directly. The application asks rStats.js to format the same numerical result for each of the eight supported locale objects and switches the displayed text when the UI language changes. The output is preserved in a whitespace-preserving text region; Studio does not parse, translate, reorder, or recreate the library's statistical presentation. The application retains the original result object separately for calculations, JSON export, and future interactions. An application-owned `toBlocks()` renderer was prototyped and then removed after product review: the library's native output is the more important showcase.

The linear regression workflow now lazy-loads the pinned rStats.js `/plot` entry and calls `lmDiagnosticsData(fit)`. The four standard diagnostic panels (residuals vs fitted, normal Q–Q, scale-location, residuals vs leverage) are drawn with Observable Plot using only the plot-ready layers supplied by rStats.js. This keeps statistical derivation in rStats.js and visual rendering in Observable Plot.

The worksheet selection callback now captures the Jspreadsheet CE selection rectangle. The summary panel reports the number of selected rows and computes the selected numeric variable's descriptive statistics for that row interval; categorical summaries are likewise restricted to the selected rows. When no cell range is selected, the existing whole-column summary remains the default.

**Validation boundary:** CI must pass the new structured-output and regression-diagnostics browser tests before this slice is marked verified. Range selection behavior is based on the documented Jspreadsheet CE `onselection(instance, x1, y1, x2, y2, origin)` event; a dedicated browser interaction test remains to be added.

---

# Full rStats.js Showcase and Formula Workbench Extension

Updated: 2026-12-12  
This section is a binding extension to the baseline plan above. Where the baseline's initial-release scope or candidate wording is narrower, this extension defines the long-term product target requested for rStats Studio.

## Product objective

Deliver a complete, approachable showcase of the pinned rStats.js public API. Every public runtime function and every documented option in the pinned release must be discoverable and usable from the Studio. The UI must provide both a guided graphical workflow and direct formula/function-call entry. This is not limited to the seven analyses currently executable in the prototype.

The application must not claim that a function is integrated merely because it appears in a catalogue. Each item has an explicit state: `ready`, `partial`, `engine-only`, `unsupported-input`, or `blocked`. Only tested `ready` workflows are presented as fully integrated.

## Interaction model: GUI and Formula are peers

Every analysis workspace provides two synchronized modes:

1. **Guided GUI** — variable roles, method choices, and common options are rendered as appropriate controls.
2. **Formula / API call** — users can enter an rStats.js formula or direct function call, inspect the parsed call, and execute it without rewriting it as a GUI workflow.

Both modes compile to the same normalized analysis specification. Switching modes must preserve all options, including values that have no dedicated visual control. An option must never be silently discarded when the user switches modes.

### Complete option access

- Every function argument is represented in the analysis specification.
- Common, well-understood values use suitable controls (variable picker, number, text, boolean, enum, array, matrix, data-frame mapping, formula, or file selector).
- All remaining and nested options remain editable in a structured argument/options editor, including arbitrary documented nested objects.
- Provide an advanced JSON/object editor as a lossless escape hatch. This is a first-class GUI control, not a hidden developer-only facility.
- Unknown keys are rejected by rStats.js and must be surfaced verbatim; the UI must not silently normalize or rename option keys.
- Show the library default when known; distinguish an omitted option from an explicit value equal to the default.
- Function documentation and option help link to the exact pinned rStats.js API reference.
- The UI schema is metadata for presentation only. It must not redefine statistical defaults or validation rules owned by rStats.js.

### Formula surface

Support two related formula forms:

- **Model formula strings** accepted by rStats.js, e.g. `lm("y ~ x + age", data)`, including the documented terms and safe-prediction semantics of the pinned release.
- **Direct API calls**, e.g. `tTest(groupA, groupB, { varEqual: false })`, `pnorm(1.96)`, or `coxph("Surv(time, status) ~ treatment", data)`.

The console uses a restricted parser and explicit API allowlist; it must not use `eval`, `new Function`, or unrestricted JavaScript execution. Identifiers resolve only to documented Studio bindings (dataset columns, matrices/data frames, prior result handles, and approved constants). Errors include the function name and source location where possible. Preserve the original source formula in result provenance.

## API inventory and registry

The pinned engine is rStats.js 1.44.0 at this plan revision. The inventory is generated from the package's published TypeScript declaration entry points and checked against runtime exports. It covers at least:

- `distributions`, `tests`, `linalg`, `descriptive`, `numerics`, and `special`
- `mixed`, `regression`, `multivariate`, `timeseries`, `smoothing`, `causal`
- `plot`, `emmeans`, `io`, `format`, and `locales`

The catalogue includes functions, not erased TypeScript-only types. Non-function runtime exports (locale factories, constants, handlers) are separately identified. Each inventory row records its entry point, export name, description/reference, input contract, option schema, formula eligibility, UI workflow, result type, implementation state, and verification evidence.

A version-change check must compare the pinned release's declaration exports with the checked-in inventory and runtime registry. A newly added, removed, or changed export must fail the completeness check or produce an explicit review report. Do not silently mark a new release complete.

## Full showcase coverage

The showcase navigation is organized around user tasks and statistical domains, not around a flat list of hundreds of function names. It includes:

- Data import, metadata, transformations, and data-frame utilities.
- Descriptive statistics, summaries, frequency/contingency tables, and data quality.
- Probability distributions, quantiles, random generation, RNG state and streams.
- Hypothesis tests, confidence intervals, equivalence/non-inferiority, multiple comparisons, effect sizes, and power/sample-size design.
- Linear, generalized linear, robust, ordinal, multinomial, nonlinear, quantile, GEE, penalized, negative-binomial, and mixed models.
- Repeated-measures ANOVA, estimated marginal means, contrasts, and post-hoc inference.
- Survival, competing risks, time-dependent ROC, diagnostic accuracy, and agreement.
- Meta-analysis, meta-regression, and network meta-analysis.
- Multivariate analysis, dimension reduction, classification, clustering, and correspondence analysis.
- Time series, forecasting, spectra, state-space models, smoothing, and splines.
- Causal inference, matching, weighting, mediation, moderation, and balance diagnostics.
- Statistical plot-data functions, numerical optimization, linear algebra, and special functions.
- Native result formatting and all eight rStats.js locales.

Do not create duplicate statistical implementations in Vue. Statistical calculations and plot-ready data come from rStats.js. Studio-only code handles input binding, workflow orchestration, rendering, accessibility, and persistence.

## Runtime architecture requirements

- Use one coherent loading strategy for rStats.js entry points. Do not mix the monolithic CDN bundle with area bundles when the upstream package warns that doing so duplicates shared code or RNG state.
- Load large or specialist entry points lazily, cache each module promise, and reset failed promises so users can retry.
- Keep fitted-model objects intact in memory when follow-up methods require their internal state; do not structured-clone or JSON-round-trip them before model methods.
- Record the exact rStats.js version, entry point, function, original formula, positional arguments, options, dataset revision, locale, and timestamp with every result.
- Keep the raw result object available for downstream methods and machine-readable export. Use rStats.js `format()` output as the primary human-readable output.
- Use rStats.js `/plot` functions for statistical plot data. Observable Plot (or another reviewed renderer) only renders the returned data.
- File readers are exposed through an import workflow with file selection, parsing options, sheet selection, metadata and warnings. Do not force binary file input into a text formula field.
- Keep all research data and calculations in the browser. No telemetry or dataset uploads.

## API completeness and validation gates

A release is not a complete showcase until:

1. Every runtime public function in every pinned entry point is inventoried and discoverable.
2. Every documented argument and option has a lossless GUI representation; common options additionally have purpose-built controls.
3. Every applicable function can be called through the direct Formula/API surface.
4. Every function has a documented input contract, result contract, and capability status.
5. Every workflow marked `ready` has deterministic unit tests and a reference/example verification appropriate to that function.
6. GUI-generated calls and equivalent Formula calls produce equivalent normalized specifications and results.
7. No formula execution path uses arbitrary JavaScript evaluation.
8. All eight locales (en, ja, zh, ko, es, de, fr, pt-BR) are complete for Studio-owned UI text; native rStats.js formatting uses its own locale factories.
9. Lazy-loaded modules do not create duplicate RNG states or duplicate shared implementations.
10. The catalogue/inventory completeness check passes against the exact pinned rStats.js release.

A function that needs a file, model object, callback, random state, or specialized data structure may have a dedicated workflow rather than a simple variable picker. Such a workflow still counts only when its required inputs and options are accessible and tested.

## Implementation sequence for this extension

1. Generate the complete export inventory from the pinned rStats.js declaration entry points and compare it with runtime exports.
2. Build a lazy-loaded area registry and an API metadata model with explicit capability states.
3. Build the restricted Formula/API-call parser and dataset/result binding environment.
4. Build reusable GUI field renderers for scalar, enum, vector, matrix, data-frame, formula, nested-object, and file inputs.
5. Add a universal lossless options editor for every function.
6. Migrate the current seven workflows onto the shared specification/execution/result pipeline.
7. Expand specialist workflows in dependency order, using rStats.js examples and tests as implementation evidence.
8. Add the matching rStats.js plot-data showcases and native formatter demonstrations.
9. Add parity tests between GUI and Formula, export-inventory drift tests, and function-specific statistical verification.
10. Publish the coverage dashboard and keep it current with every engine upgrade.

The existing baseline phases remain valid for the worksheet, persistence, accessibility, and deployment work. This extension adds the full-API and Formula workstream and supersedes any interpretation that the seven prototype analyses or a curated subset constitute the final product.
## Implementation decisions and current state (2026-12-12)

The first API Workbench implementation establishes these shared mechanisms:

- API inventory: all 17 published rStats.js 1.44.0 subpath entry points are represented. The generated declaration inventory contains 927 per-entry export names and 923 unique names before runtime filtering. Tests compare each declaration list with callable runtime exports and compare the six root-package areas with the root export surface.
- Lazy loading: the Studio imports the same 17 package subpaths through one deduplicating loader. The former mixed monolithic-CDN/core-plus-tests loading path has been removed. The six root-package areas remain available through the existing analysis adapter.
- GUI: method search, area navigation, guided positional arguments, dataset-column/data-frame/file/JSON/expression/previous-result bindings, curated controls for common method options, a generic typed key/value options builder, and an advanced raw JSON editor.
- Formula: one-call API syntax, nested API calls, area-qualified duplicate exports, dataset bindings, previous-result chaining, arrays/objects, arithmetic, array indexing, and safe arrow callbacks. The parser uses an allowlist and does not evaluate arbitrary JavaScript.
- Synchronization: the GUI serializes to Formula; Formula calls can be parsed back into GUI rows while preserving nested expressions. File handles remain a GUI-only input.
- Documentation: docs/RSTATS_API_INVENTORY.md and docs/FORMULA_LANGUAGE.md define the API surface and expression contract.

This is a foundation for full coverage, not completion. Every method still needs signature/option metadata, purpose-built controls where warranted, representative workflows, output presentation, and statistical validation. The generic typed option editor is the lossless fallback for options that do not yet have curated controls. Completion remains governed by the 100% public function/argument/option criteria in Section 11.
### Declaration-driven UI metadata

The API Workbench now derives signatures and option fields from the pinned rStats.js TypeScript declarations rather than relying only on hand-written metadata. The generator follows all 17 entry-point re-exports and extracts overloads, parameter names/types/optionality, JSDoc descriptions, and option-interface fields. It runs before development, test, and production-build commands. Curated controls remain overrides for common workflows; generated controls cover the rest, and the typed key/value plus raw JSON editors remain universal fallbacks. The API Workbench is lazy-loaded so this metadata does not inflate the initial dashboard bundle.


Latest verification checkpoint (2026-12-12): the declaration parser produces 1,040 overload signatures and 2,823 option fields across the 17 entry points. API capability labels now account for generated metadata. The full browser suite (13/13), Node tests, production build, Pages artifact, and branch preview deployment passed at implementation head `808f03f37ed1732092d6c6ff2cb29bafa87af1b4`. This verifies the metadata pipeline and foundation only; per-method correctness, complete option semantics, and statistical coverage remain open.

### Optional positional argument semantics (2026-12-12)

Generated positional metadata now merges all overloads and retains optionality across overload variants. The GUI exposes optional arguments as disabled-by-default slots; disabled slots resolve to `undefined` so later positional arguments keep their correct positions and the library's defaults remain authoritative. Formula mode accepts and serializes the same safe `undefined` literal. Curated presets are overlays on the generated signature, not replacements. The overload/optional round-trip is covered by a `quantile` browser test. Rest parameters and dedicated vector/matrix controls remain future work; the generic Add argument and JSON controls are still the fallback.


### Rest and type-aware argument controls (2026-12-12)

The GUI now represents generated rest parameters as an array of repeated positional arguments and expands them for execution/Formula serialization. Declaration-driven kind inference supplies numeric, boolean, string, enum, vector, matrix, data-frame, sample/column, callback, formula, and file hints. Purpose-built controls are available for scalar and array types, with the generic JSON and expression editors retained as fallbacks. These are presentation hints only; rStats.js remains authoritative for validation and calculation. The current 15-test browser suite, Node tests, production build, and Pages deployment pass at implementation head `15fc0f996b88c7a80cd6019bc0afc27068622dfa`. Real API rest-parameter coverage and a complete kind-by-kind audit remain open.


### Declaration coverage audit (2026-12-12)

The pinned 1.44.0 declaration inventory now extracts signatures for all 927 exported name occurrences (923 unique names) across 17 areas, including 1,040 overload signatures. The audit found 2,507 positional parameter occurrences, 2,823 option-field occurrences, 144 optional positional parameters, and 15 rest parameter occurrences. Raw kind counts and representative rest signatures are recorded in `docs/RSTATS_API_INVENTORY.md`. The real `linalg.cbind` rest workflow passes browser round-trip and execution. Remaining coverage work is deduplicating overload option fields, improving generic/nested JSON inference, and validating enum/vector/matrix controls.


### Overload-aware option metadata (2026-12-12)

Option fields are now merged across overloads by method/key. The pinned 1.44.0 declaration set has 2,823 raw option-field occurrences and 2,373 unique method/key fields after deduplication. Literal values are unioned; optionality and source types are retained. Two kind conflicts (`tests.lm.weights`, `tests.survfit.id`) are conservatively exposed as JSON. The positional inventory separately counts 1,846 argument occurrences after excluding options/control objects. Remaining work is nested-object/discriminated-union editors and validation of generic JSON fields.


## Chart workflow expansion — 2026-12-12

The chart builder now uses rStats.js `/plot` output for distribution/statistical derivations wherever the pinned release provides it:

- Density, ECDF, and normal Q–Q plots use `densityPlotData`, `ecdfPlotData`, and `qqPlotData`.
- Histogram bins use `histPlotData`; boxplot hinges, whiskers, and outliers use `boxplotData` (including an overall ungrouped box plot).
- Scatter regression lines and confidence bands use `/tests` `lm` and `/plot` `predictionBandData`, including separate fits for each selected group.
- Scatter and line charts support categorical grouping; numeric axes support linear, log, sqrt, and symlog scales. Log scales validate positive values.
- All controls and validation text are localized for the eight supported locales.

CI run `48918487765` passed Node tests, production build, all 27 Playwright tests, Pages artifact upload, and deployment. Build job `150451499909`; deploy job `150451965447`.

**Next implementation priority:** add ROC plotting from a binary outcome and numeric score, then ACF from an explicitly ordered numeric series. Survival and meta-analysis visualizations must be driven by their corresponding fitted model results and must not be improvised from arbitrary columns.


## ROC workflow — 2026-12-12

The chart builder now includes a binary-outcome ROC workflow. The user selects a categorical outcome, a numeric predictor, the positive/case level, and the direction. Exactly two observed outcome levels are required; additional levels are rejected to avoid silently dropping categories. rStats.js `/tests` `roc()` computes the fit and `/plot` `rocPlotData()` supplies the curve, chance diagonal, and Youden-optimal point. The AUC is shown with the chart. All eight UI locales are covered.

CI run `48919116223` passed Node tests, production build, Playwright, Pages artifact upload, and deployment (build job `150453540235`, deploy job `150453868351`).

**Next:** add ACF/PACF from an explicitly selected numeric series, making the worksheet row order/time-order assumption visible; then connect survival plots to actual fitted survival objects.


## ACF/PACF workflows — 2026-12-12

The chart builder now exposes autocorrelation (ACF) and partial autocorrelation (PACF) plots. It uses rStats.js `/timeseries` `acf()` / `pacf()` and `/plot` `acfPlotData()`; Observable Plot draws the returned bars and white-noise bounds. The UI exposes maximum lag, correlation/covariance for ACF, and missing-value policy (fail or pairwise omission), and displays the number of observations used. It explicitly warns that current worksheet row order is interpreted as time order. All eight UI locales are covered.

PR validation run `48919542892` passed Node tests, production build, and browser tests (job `150455051013`). The corresponding push run `48919537735` remains pending; Pages deployment is not yet verified for this milestone.

**Next:** add cross-correlation (CCF) from two numeric series, then connect survival curves to fitted survival-analysis results.


## ACF/PACF/CCF workflows — 2026-12-12

The chart builder supports autocorrelation (ACF), partial autocorrelation (PACF), and cross-correlation (CCF). ACF/PACF use rStats.js `/timeseries` `acf()` / `pacf()`; CCF uses `ccf()` on two distinct numeric series. All three use `/plot` `acfPlotData()` for the bars and confidence bounds. Controls include maximum lag, correlation/covariance where applicable, and explicit missing-value policy. The UI displays observations used and warns that current worksheet row order is interpreted as time order. The correlation charts use linear axes. All eight locales are covered.

Push CI run `48919962880` passed Node tests, production build, all 30 Playwright tests, Pages artifact upload, and deployment (build job `150456734717`, deploy job `150457247782`). PR run `48919968972` also passed all 30 browser tests.

**Next:** add survival visualizations through the analysis-result workflow, where an actual `survfit`/Cox model fit is available; use `survPlotData()` rather than trying to infer a survival fit from arbitrary columns.


## Kaplan–Meier survival analysis — 2026-12-12

A dedicated Survival analysis workflow is now available in the catalogue. It accepts numeric time, numeric 0/1 event status, optional categorical strata, and curve transformations (survival probability, cumulative event probability, cumulative hazard, complementary log-log). The demo dataset contains an explicit Event indicator; imported-data defaults prefer variables named event/status and avoid ID columns. Missing time/status/selected-group rows are omitted together, and invalid status/time values are rejected.

The fit is computed with rStats.js `survfit()`; `survPlotData()` supplies step curves, confidence bands, censor marks, and number-at-risk rows. A dedicated renderer displays the grouped Kaplan–Meier curves and risk table; localized result summaries report records, events, median confidence limits, and restricted mean. All eight locales are covered.

CI run `48922171268` passed Node tests, production build, all 31 Playwright tests, Pages artifact upload, and deployment (build job `150463781537`, deploy job `150464266524`).

**Next:** add Cox proportional-hazards regression using `coxph()` with formula/covariate controls and diagnostics, keeping it separate from nonparametric Kaplan–Meier estimation.


## Cox proportional-hazards analysis — 2026-12-12

Added a Cox PH analysis method separate from Kaplan–Meier estimation. GUI inputs include time/status, covariates, optional strata, Efron/Breslow tie handling, confidence level, and robust variance. A formula builder is paired with an editable formula field. Since the rStats.js formula parser does not support backtick-quoted names, the app maps worksheet columns to stable `v1`…`vN` aliases and displays the alias map; the formula data frame uses the same aliases.

The fit uses rStats.js `coxph()` and forest data uses `coxphForestData()`. A dedicated renderer displays the hazard-ratio forest plot and a table of coefficients, HR, confidence limits, p-values, records, and events. All eight locales are covered.

CI run `48923848603` passed Node tests, production build, all 32 Playwright tests, Pages artifact upload, and deployment (build job `150469384010`, deploy job `150469770203`).

**Next:** add proportional-hazards assumption diagnostics with `cox.zph()` and residual plots from the same fitted model.


## Phase 6 first slice — analysis provenance — 2026-12-13

- Implemented persistent provenance on each Notebook analysis record: dataset ID, input revision, result revision, options, dependencies, execution timestamp, rStats.js name/version, Studio version, and execution locale.
- Results panel now shows the engine and Studio versions, input dataset revision, execution timestamp, and saved locale. JSON download includes the structured record and provenance; copy continues to copy localized formatted output.
- Added a dependency-version synchronization test so the displayed rStats.js version cannot silently drift from package.json.
- Added a portable JSON analysis export: it includes the saved result/provenance and, only when dependency freshness can be proven, the minimum required input columns and rows. Stale/fixed-after-edit/unknown-dependency records do not receive a misleading snapshot and carry an explicit reason.
- Remaining Phase 6 work: project-level schema/versioned persistence and complete project snapshots; deterministic seed capture where stochastic APIs are used; compare saved result with current-engine rerun; richer result comparison/navigation; CSV/TSV/SVG/PNG/PDF exports and output fidelity checks.
- The provenance checkpoint is a first slice, not completion of Phase 6 or a release claim.

## Phase 6.2 — Versioned project snapshots

Implemented the first portable project-file format:

- Stable format identifier: `rstats-studio-project`; current `schemaVersion: 1`.
- Snapshot envelope stores software provenance, locale preference, the complete canonical dataset, ordered Notebook records, and bounded Undo/Redo transition snapshots.
- Dataset variable IDs, row IDs, types, values, revision, Notebook analysis options/results/notes/order, and provenance are preserved.
- Legacy unversioned local project objects are migrated to v1; missing legacy variable and row IDs receive deterministic IDs.
- Future schema versions are rejected explicitly. Failed/unsupported loads leave the existing project intact.
- Data-view controls export a complete `.rstatsproj` JSON file and import it after structural and dataset validation. Local browser save/load uses the same versioned format.
- Unit tests cover round-trip fidelity, legacy migration, malformed structures, duplicate stable IDs, and future-version rejection. Playwright covers export/import with a Notebook and legacy migration.

Remaining work: verify the latest CI and browser tests; add explicit v1 migration fixtures before any schema evolution; consider persistence of the bounded Undo/Redo history only after its storage and memory implications are specified; then implement saved-result/current-engine comparison and richer exports.

The initial project-file milestone now also persists the existing bounded Undo/Redo stack (up to 30 before/after dataset transitions). This allows a reopened project to continue undoing and redoing edits rather than restoring only the current worksheet. Detailed long-term audit history remains separate from this bounded operational history.

Phase 6.2 validation completed on 2026-12-13: push run `49073090917` passed unit/API metadata tests, production build, all browser E2E tests, Pages artifact upload, and deployment; PR run `49073094459` passed unit/API metadata tests, build, and browser E2E. The next workstream is saved-result/current-engine comparison, beginning with immutable original input snapshots captured at analysis execution time.

## Phase 6.3 — immutable execution input snapshots

Every new Notebook result must retain the exact data used to produce it. Capture the minimum dependency columns when dependency metadata is proven; capture the entire dataset for dataset-wide or uncertain analyses. Snapshot the selected options at execution start as well. Preserve row IDs/order, variable metadata, dataset ID/revision, and values. Never reconstruct a historical result's inputs from a later edited worksheet.

Analysis JSON export should prefer this stored snapshot even when a block is stale. Project snapshots already serialize Notebook records, so the same data must survive project save/load. Current-engine comparison will use this immutable snapshot and create a separate comparison record; it must never overwrite the historical record.

## Phase 6.4 — saved-result/current-engine comparison

A user may compare a historical analysis only after explicitly fixing its Notebook result. This protects the source from the automatic recalculation queue and avoids silently changing the historical result. The comparison must:

1. Validate that the source has a versioned execution-time input snapshot whose dataset ID/revision match the source record.
2. Clone the snapshot dataset; never read the current worksheet for the rerun.
3. Restore the exact saved analysis options and saved locale before execution.
4. Run with an isolated dataset revision guard so unrelated live worksheet edits do not invalidate the comparison.
5. Create a separate fixed Notebook record containing the source record ID, structured comparison, current engine/studio versions, and the exact input snapshot used for the rerun.
6. Never patch the source record's result, options, provenance, or input snapshot.
7. Compare structured result fields recursively and show total difference count, bounded detail, numeric absolute/relative deltas, missing fields, type changes, and array length changes.
8. Localize the action, prerequisite explanation, and comparison summary in all currently supported locales.

The comparison engine must remain deterministic and must not apply a tolerance unless a future feature explicitly exposes and records that tolerance. The original and comparison records must both survive local Notebook persistence and versioned project-file round trips.

## Phase 6.4 — verified current-engine comparison

The current-engine comparison workflow is implemented and CI-verified. Source results must be explicitly fixed. Comparison reruns are performed against a clone of the saved execution-time dataset, saved options, and saved locale; they are isolated from current worksheet revisions. A comparison becomes a separate fixed Notebook record with `comparisonOf`, structured differences, current engine provenance, and its own input snapshot. The source record is not patched.

The comparison UI reports equivalence, total difference count, bounded path-level differences, before/after values, and absolute/relative numeric deltas. Labels and the fixed-result prerequisite are localized across all eight supported locales. The browser E2E test verifies that the source record is unchanged.

Validation:
- Push workflow `49078451418`: full tests/build/Playwright/Pages deployment passed.
- PR workflow `49078454927`: full tests/build/Playwright passed; deployment skipped as expected.

Next phase:
- Show source and current engine/studio versions in the comparison summary.
- Add direct navigation from a comparison to its source Notebook record.
- Add JSON reproducibility export and project-file round-trip tests for comparison metadata.
- Add deterministic seed capture where supported, then implement CSV/TSV/SVG/PNG/PDF result exports with fidelity tests.

## Phase 6.5 — deterministic random seed provenance

For currently supported ETS forecast workflows, the app must capture the random seed whenever forecast simulation can affect reported prediction intervals.

- Use a cryptographically generated 31-bit seed when the user leaves the seed field blank; preserve explicit valid seeds.
- Validate the range accepted by rStats.js `setSeed` (absolute value no greater than 2,147,483,647).
- Pass the effective seed into `forecastEts`, persist it in the execution options, and include it in result randomness metadata.
- Reruns and current-engine comparisons must restore the saved seed rather than generate a new one.
- Distinguish a seed that was actually used by simulation from one recorded but unnecessary for analytic intervals.
- Seeded ETS simulation reproducibility is verified by both a direct rStats.js integration test and a browser rerun test.

TSCV currently uses only `forecast.mean`; it discards stochastic interval output, so its reported accuracy values are deterministic and do not depend on simulation. Add seed capture only if TSCV begins retaining stochastic forecast quantities.
