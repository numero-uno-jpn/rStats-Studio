# Development progress

Updated: 2026-12-12  
Working branch: work/vue3-dashboard-foundation  
Latest documentation commit: 71061ba167432e872b31ccea96abbc2c01325cfa  
Latest feature/test commit: e9efd87f5c08264a2d79c1d2263434defb3c025c  
Pull request: https://github.com/numero-uno-jpn/rStats-Studio/pull/1 (draft; not merged)  
Preview: https://numero-uno-jpn.github.io/rStats-Studio/

## Completed baseline

- [x] Vue 3 + Vite migration foundation; responsive three-pane dashboard.
- [x] Jspreadsheet CE 5.0.4 integrated through its vanilla API; canonical dataset remains application-owned.
- [x] CSV export, local save/restore, variable metadata, validation, and analysis history.
- [x] rStats.js 1.44.0 adapter and initial descriptive, t-test, ANOVA, nonparametric, correlation, regression, and frequency workflows.
- [x] Eight UI locales and localized Jspreadsheet/jSuites dictionaries.
- [x] GitHub Pages preview deployed from the work branch; main unchanged and PR #1 not merged.

## New product direction and implementation

- [x] Updated DEVELOPMENT_PLAN.md with the product vision, architecture, phases, and acceptance criteria.
- [x] Audited rStats.js 1.44.0 I/O, output formatting, and plot-data capabilities in docs/RSTATS_CAPABILITY_MATRIX.md.
- [x] Added lazy-loaded src/services/rstats-io.js for CSV/CSV2, TSV/TSV2, TXT, XLSX, SAS7BDAT, XPT, SAV/ZSAV, POR, and DTA readers.
- [x] Added Excel workbook sheet enumeration and sheet selection in the import preview.
- [x] Retained source variable names/metadata, file labels, encoding, sheet names, row names, factor levels, and reader warnings in imported dataset metadata where exposed by rStats.js.
- [x] Updated import preview with source format and warnings; localized import and sheet-selection labels.
- [x] Added a hierarchical expandable analysis catalogue with search by analysis name, synonyms, and research intent. Current catalogue includes the seven existing executable analyses; it is not yet the full rStats.js method catalogue.
- [x] Added a Playwright test for hierarchical navigation and intent search.
- [x] Added Observable Plot 0.6.19 (ISC) as an exact-pinned runtime dependency and integrated a lazy-loaded chart builder with histogram, bar/count, box, scatter, and line charts, variable mapping, responsive redraw, accessible SVG, and SVG download.
- [x] Added a worksheet-integrated column summary: rStats.js descriptive statistics for continuous numeric variables and count/missing/unique/top levels for categorical variables. It refreshes on data revision or selected-variable changes; CI verification passed: both push and PR runs passed all seven Playwright tests.
- [x] Updated README, plan, progress, and handoff.

## Verification

- [x] GitHub Actions run 48878243706: npm install, Node tests, production build, all six Playwright tests, Pages artifact upload, and GitHub Pages deployment all succeeded.
- [x] Pull-request validation run 48878257136: build and all six Playwright tests succeeded; deployment was skipped as expected for the pull-request event.
- [x] The previous browser-test failure was a strict Playwright locator ambiguity caused by the import button sharing the file-input label. The test was corrected to scope the confirmation button to the dialog.

Important limitation: The browser import test currently covers CSV only. The binary readers and Excel sheet selection are wired but still need dedicated format fixtures and metadata round-trip tests. Do not call all import formats production-validated yet.

## Remaining work by phase

- [ ] Expand the analysis catalogue using verified rStats.js exports, with implemented/planned status, plain-language explanations, input requirements, and better question-based discovery.
- [x] Add selected-row-range descriptive summaries in the Jspreadsheet workspace (selected numeric variable; categorical frequency summary limited to selected rows). Multi-column per-variable summaries and richer data-quality indicators remain open.
- [ ] Add format-specific import fixtures for XLSX, SAS, SPSS, Stata, and delimited edge cases; verify labels, value labels, user/tagged missing values, row names, dates, encoding, and warnings.
- [ ] Integrate asFactor for explicit handling of labelled categorical variables while preserving original codes and reversibility.
- [x] Use rStats.js `format()` output directly as the primary result renderer; generate native formatted output for all eight rStats.js locales and switch the displayed output with the UI locale. The application does not reinterpret or recreate the library's output.
- [x] Phase E first slice: five Observable Plot chart types are implemented and verified. rStats.js /plot adapters for analysis/model diagnostics remain open.
- [x] Add Observable Plot as an exact-pinned application runtime dependency; the initial chart builder is implemented.
- [x] Connect rStats.js /plot lmDiagnosticsData to regression results and render four standard diagnostic panels with Observable Plot.
- [ ] Extend Playwright coverage for cell editing, clipboard, sorting/filtering, row/column operations, Excel sheet choice, and import formats.
- [ ] Complete statistical edge-case/missing-data tests, assumptions, effect sizes, confidence intervals, and independent reference validation.
- [ ] Complete eight-language review, accessibility, responsive behavior, dependency review, and performance work.
- [ ] Evaluate IndexedDB and non-CSV export formats separately; rStats.js /io currently exposes readers, not writers.

## Current work unit

The first product-direction slice (multi-format reader wiring, Excel sheet selection, hierarchical navigation, and intent search) is CI-verified and deployed by run 48878243706. The worksheet summary passed run 48879037771 and PR validation 48879042072 (seven tests). Observable Plot charting passed PR validation 48881268435 (eight tests, all five chart types). Binary file formats still require dedicated fixtures. The latest chart code has not yet been confirmed in a successful Pages deployment.

## Next autonomous action

Add representative byte fixtures for each rStats.js reader family and verify metadata fidelity and warnings. Expand the catalogue from the verified method inventory and add more rStats.js-native output/plot demonstrations.

## Operating rules

- Work only on work/vue3-dashboard-foundation unless a deliberate feature branch is created from its current HEAD.
- Do not push to or modify main; do not merge PR #1 without explicit authorization.
- Update this file after each meaningful work unit. Keep HANDOFF.md current at the end of each session.
- Keep statistical computation in rStats.js; any worksheet-only summaries must have independent fixtures.
- Keep datasets and results local; do not introduce telemetry or server uploads.
- Use exact pinned dependency versions and preserve Jspreadsheet CE licensing/API boundaries.


## Native result output / plot / range milestone — 2026-12-12

- [x] Reverted the application-owned `toBlocks` renderer after product review; native rStats.js formatted text is the primary output and showcase.
- [x] Added regression diagnostic data from the pinned rStats.js `/plot` entry via `lmDiagnosticsData`.
- [x] Added four Observable Plot diagnostic panels: residuals vs fitted, normal Q–Q, scale-location, and residuals vs leverage.
- [x] Captured Jspreadsheet CE selection rectangles and limited selected-variable summaries to the selected row interval.
- [ ] Add browser interaction coverage for range selection and confirm the latest CI run before marking these additions verified.


## Output direction refinement — 2026-12-12

- [x] Reverted the application-owned structured result renderer and removed its component/styles.
- [x] Primary output now comes directly from rStats.js `format()`; locale variants are generated using rStats.js locale definitions and the active locale selects the corresponding native output.
- [x] Kept raw result objects independently for JSON download/copy and further analysis.
- [x] Kept rStats.js `/plot` model diagnostics as a showcase of the library's plot-data API; Observable Plot remains the rendering layer.
- [ ] Verify the new native-output path in CI and confirm the Japanese and English formatter output for representative analyses.
## Full API workbench first slice — 2026-12-12

- [x] Extended DEVELOPMENT_PLAN.md with the binding full-showcase target: all public rStats.js functions/options, GUI and Formula modes, safe execution, explicit capability states, and API drift gates.
- [x] Generated a declaration-based inventory for rStats.js 1.44.0: 17 entry points, 927 per-entry export names, 923 unique names before runtime filtering.
- [x] Added a lazy area loader for all 17 rStats.js package entry points.
- [x] Replaced the previous monolithic CDN + separately loaded tests mix with package subpath imports, so shared modules are deduplicated by the bundler and the app uses a coherent module graph.
- [x] Added an API Workbench navigation page with method search, entry-point filtering, GUI argument rows, column/data-frame/formula/JSON/file/prior-result inputs, a lossless nested options JSON editor, and direct Formula/API-call mode.
- [x] Added a restricted parser for nested rStats.js function calls. It supports literals, arrays, objects, dataset-column bindings, data-frame bindings, and prior-result reuse; it does not evaluate arbitrary JavaScript.
- [x] Added the declaration-vs-runtime export test and parser/execution tests.
- [ ] Confirm the current push and PR GitHub Actions runs, including all Node tests, production build, Playwright tests, and Pages deployment.
- [ ] Extend the API workbench with argument metadata and purpose-built controls for common options; current generic JSON options editor is the lossless first layer, not the final usability layer.
- [ ] Add callbacks and fitted-model workflows to the formula binding model where a safe, reproducible representation is possible.
- [ ] Expand method-specific guided workflows and reference fixtures; catalogue presence alone is not an integration claim.

Latest implementation commit at this update: be572da571d67a546591e6d690de3c60b0425236. CI push run 48890765085 and PR run 48890772833 were in progress when this note was written.


## Autonomous continuation — 2026-12-12 08:xx JST

- [x] Resumed from the existing handoff on `work/vue3-dashboard-foundation`; confirmed PR #1 remains draft and unmerged, and main is not the work target.
- [x] Audited the latest API Workbench implementation and its declaration inventory: 17 entry points and 923 unique declared export names before runtime filtering.
- [x] Investigated failing CI runs `48890765085` (push) and `48890772833` (PR). Both failed at `npm test`; 29/30 tests passed. The failing test showed that ambient JavaScript globals such as `globalThis` were not explicitly rejected by the formula parser.
- [x] Hardened `src/services/formula.js` to reject ambient runtime globals and constructors at token parsing time. Commit: `894b5f7315f7bd7f75ecf1de51345ed25603a31b`.
- [ ] Await and inspect CI for the parser hardening commit; do not claim build/browser validation until the new run passes.
- [ ] Continue method-specific argument and option schemas. Current schemas are curated for a small high-value set; all other methods still fall back to generic argument rows and the lossless JSON options editor.

Next autonomous work: verify the parser fix in CI, then expand guided argument/option metadata for common methods in coherent families while retaining direct Formula mode and the unrestricted lossless options JSON editor.
## API Workbench expansion — 2026-12-12

- [x] Added a typed key/value options builder alongside the advanced JSON editor; every options key can be added with string, number, boolean, null, or nested JSON values.
- [x] Added curated option controls for common distribution, t-test, correlation, chi-squared, Wilcoxon, linear/generalized linear model, survival, integration, optimization, and root-finding functions.
- [x] Added method-specific argument presets for descriptive statistics, tests, model formulas, survival functions, and numerical callback functions.
- [x] Added GUI-to-Formula and Formula-to-GUI synchronization, including area-qualified duplicate API names and nested expressions.
- [x] Expanded the safe Formula parser with arrow callbacks, arithmetic/comparison operators, array indexing, allowlisted Math functions, and previous-result function chaining.
- [x] Added API Workbench browser tests for direct Formula execution, mode synchronization, and numerical integration callbacks.
- [x] Added docs/FORMULA_LANGUAGE.md and linked the API inventory, plan, and progress from README.
- [ ] Verify the current head c8ad8f396d85ae2ffefa893921d98a4944e3401f with a fresh GitHub Actions run. The preceding run 48895114783 failed one test because the test passed an array to a scalar callback; the test has been corrected to call the callback per scalar observation. All other API-workbench Node tests in that run passed; build and browser steps were skipped after the test failure.
- [ ] Verify the new Playwright browser tests and fix any navigation, rendering, or formula-mode issues they reveal.
- [ ] Continue expanding method-specific argument and option schemas and validating the remaining API workflows.


- CI follow-up: the run for parser commit `894b5f7` was cancelled when the subsequent progress/handoff documentation commits superseded it. The latest documentation checkpoint is now committed; inspect the new branch-head workflow run before further writes so it is not cancelled again.
## Declaration-driven API GUI — 2026-12-12

- [x] Added a declaration metadata generator for all 17 pinned rStats.js entry points.
- [x] Added extraction of overload signatures, parameter names/types/optionality, JSDoc descriptions, and option-interface fields.
- [x] Wired generation into npm predev, pretest, and prebuild so the UI always reflects the pinned package declarations.
- [x] Added generated generic argument rows and option controls, merged with curated schemas for common methods.
- [x] Added signature/overload display and original-library-description labeling in the API Workbench.
- [x] Lazy-loaded the API Workbench to keep generated metadata out of the initial dashboard chunk.
- [ ] Run the generator, Node tests, production build, and Playwright suite on the latest head. The last available CI run was for an earlier head and failed only the previous-result callback test; that test has since been corrected. No workflow result is currently attached to the latest branch head.
- [ ] Inspect generated metadata counts and representative signatures/options for all 17 entry points; refine declaration parsing where needed.
- [ ] Continue method-specific result renderers and statistical validation.


## Declaration metadata, GUI status, and browser stability — 2026-12-12

- [x] Fixed the declaration option-field parser regex; the generator now reports **17 areas, 927 exported names, 1,040 overload signatures, and 2,823 option fields** from pinned rStats.js 1.44.0 declarations.
- [x] Updated API capability badges to recognize declaration-generated argument and option schemas, not only curated hand-written presets.
- [x] Added a regression test requiring at least one non-curated method to expose generated GUI guidance.
- [x] Corrected Playwright selectors for the API Workbench's primary formatted output and updated the regression workflow test to use the searchable analysis catalogue.
- [x] Fixed worksheet state synchronization after programmatic Jspreadsheet row insertion.
- [x] Verified latest branch head `808f03f37ed1732092d6c6ff2cb29bafa87af1b4`: Node tests, Vite production build, all 13 Playwright browser tests, Pages artifact upload, and preview deployment succeeded. Push run `48899523641`; PR run `48899529212`.
- [ ] Continue expanding method-specific field renderers (vector/matrix/data-frame/formula/file) and result renderers for specialist model families.
- [ ] Add GUI-versus-Formula parity coverage and representative option tests across all 17 API areas.
- [ ] Expand import/export and project persistence coverage, including metadata and missing-value semantics.

Next autonomous step: audit generated argument/option field types against the API declaration inventory, then improve data-type-aware controls without removing the generic typed editor or raw JSON escape hatch.


## Optional positional arguments and overload parity — 2026-12-12

- [x] Generated argument metadata now merges positional parameters across all TypeScript overloads, preserving an optional argument when any overload permits omission.
- [x] Merged curated argument presets over the generated full positional signature instead of replacing it; common methods retain helpful variable/formula defaults while exposing additional optional parameters.
- [x] Added optional-argument toggles in all eight Studio locales. Unchecked arguments are omitted semantically by passing `undefined`, not `null`.
- [x] Added safe `undefined` literal support to Formula parsing and serialization so optional positional slots remain aligned when later arguments are supplied.
- [x] Added unit coverage for generated optional-argument metadata and Formula parsing, plus a browser test using the overloaded `quantile` signature to verify GUI/Formula round-tripping.
- [x] Fixed zero-valued generated argument defaults so `0` is not replaced by an empty field.
- [x] Latest implementation head `f2832b62a701776a743df427c48181da56fe6069`: Node tests, production build, **14/14 Playwright tests**, Pages artifact upload, and preview deployment all passed. Push run `48900956383`; PR run `48900959831`.
- [ ] Rest parameters are not yet generated as a dedicated repeated-argument control; the universal Add argument editor remains the current fallback.
- [ ] Continue auditing complex parameter kinds (vector, matrix, data-frame, callback, file) and preserve lossless Formula/GUI parity.

Next autonomous step: add a first-class rest-parameter editor and spread semantics, then add typed vector/matrix controls while retaining JSON as the universal fallback.


## Rest parameters and type-aware argument controls — 2026-12-12

- [x] Generated rest parameters are now represented as repeated positional arguments using a JSON array editor; execution expands array items into positional arguments.
- [x] Formula serialization expands rest-array items into ordinary positional call arguments. Formula-to-GUI gathers trailing arguments back into one rest-array row; expression arrays remain editable as safe expressions.
- [x] Added generated argument-kind inference for number, boolean, string, literal-union enum, vector, matrix, data frame, dataset sample/column, formula, callback, file, and generic JSON.
- [x] Added purpose-built controls for numeric, boolean, string, enum, vector, and matrix arguments, with JSON/expression fallbacks.
- [x] Preserved enum literal values and corrected enum default serialization. Formula-to-GUI now restores typed scalar and array controls.
- [x] Updated integration/optimization/root-finding bounds to use numeric controls.
- [x] Added numeric GUI-to-Formula-to-GUI browser coverage. Latest implementation head `15fc0f996b88c7a80cd6019bc0afc27068622dfa`: Node tests, production build, **15/15 Playwright tests**, Pages artifact upload, and preview deployment passed. Push run `48902409295`; PR run `48902420671`.
- [ ] Add a representative real API rest-parameter workflow test if the pinned declaration inventory contains an exported rest-parameter function; the generic array/spread path is implemented but needs API-specific verification.
- [ ] Audit inferred types and defaults across all 17 entry points, especially overload unions, nested arrays, and literal enums.
- [ ] Improve option-field controls for nested objects, discriminated unions, and documented defaults.

Next autonomous step: build a coverage audit from generated metadata that reports counts and representative examples by parameter kind and option-field kind, then correct inference gaps found by the audit.


## Full declaration coverage and rest-argument verification — 2026-12-12

- [x] Audited every exported name: **927/927 export occurrences** have extracted callable signatures across 17 entry points; 923 unique names and 1,040 overload signatures.
- [x] Audited 2,507 positional parameter occurrences and 2,823 option-field occurrences. Parameter kinds include 1,124 generic JSON, 544 column/sample, 502 number, 85 data-frame, 66 vector, 49 formula, 37 string, 32 boolean, 20 enum, 20 expression, 13 file, and 15 rest.
- [x] Identified 746 optional parameter occurrences (144 optional positional) and all 15 rest parameter occurrences across 13 API functions.
- [x] Fixed the rest-parameter filter so a rest union containing an `Options` type (e.g. `regression.clmAnova`) remains visible.
- [x] Added a real `linalg.cbind` browser test: rest-array GUI input → Formula expansion → GUI reconstruction → actual function execution.
- [x] Added an assertion that every callable runtime export has generated declaration signatures.
- [x] Added the audit snapshot and representative rest-function list to `docs/RSTATS_API_INVENTORY.md`.
- [x] Latest implementation head `432785eeb20c8468203163b5ac10236f4a001d80`: Node tests, production build, **16/16 Playwright tests**, Pages artifact, and preview deployment passed. Push run `48903836845`; PR run `48903841018`.
- [ ] Generic JSON is still the largest argument category (1,124 parameter occurrences); refine nested unions and matrix inference.
- [ ] Deduplicate option-field coverage per method and verify the 284 generic/nested option fields.
- [ ] Expand browser tests for enum/vector/matrix inputs and representative rest APIs beyond cbind.

Next autonomous step: audit option metadata by method and deduplicate fields across overloads, then add editors for nested objects and discriminated unions.


## Overload-aware option-field deduplication — 2026-12-12

- [x] Generated option schemas now merge fields across overloads by key, unioning literal choices and preserving optionality/source types.
- [x] Conflicting field kinds fall back to generic JSON instead of selecting the last overload's type.
- [x] Audited 2,823 raw option-field occurrences into **2,373 unique method/key fields**, removing 450 repeated overload occurrences; only 2 keys have kind conflicts (`tests.lm.weights`, `tests.survfit.id`).
- [x] Added tests for unique keys, optional/source-type metadata, the pinned unique-field count, and JSON fallback for both conflicts.
- [x] Corrected positional-kind counts to exclude options/control-object slots while retaining rest arrays. There are 1,846 positional argument occurrences, including 484 generic JSON and 15 rest parameters.
- [x] Latest implementation head `14ee871ed438a4c4cefe5392310387ad030a099d`: Node tests, production build, 16/16 browser tests, Pages artifact and preview deployment passed. Push run `48904802187`; PR run `48904812485`.
- [ ] Review the 284 generic/nested option fields and improve nested-object/discriminated-union editors.
- [ ] Add browser tests for enum/vector/matrix controls and rest methods beyond cbind.

Next autonomous step: inspect the two option-kind conflicts and sample nested JSON option fields, then add a nested option editor that keeps raw JSON as a lossless escape hatch.


## Recursive API option editor — 2026-12-12

- [x] Replaced the one-level nested option renderer with a recursive Vue component, `src/components/ApiOptionFields.vue`.
- [x] Nested declaration-derived option objects now render recursively at arbitrary schema depth; edits emit a full key path and reuse the existing typed option serializer.
- [x] Kept the raw JSON options editor and typed key/value builder as lossless escape hatches.
- [x] Displayed declaration source types alongside generated option labels so generic JSON fallbacks and nested fields are easier to inspect.
- [ ] Verify the recursive component through the latest Node tests, Vite build, Playwright suite, and Pages preview deployment.

Implementation commits: `c73f538416b7bc0d406cd749e66c38fbb7c7f99d` (new recursive component), `e43385d496e5d239db16913195d83923798f0574` (API Workbench integration).

Next autonomous step: run CI for the new branch head, fix any template/runtime issues, then add a browser test that edits a declaration-derived nested option and confirms the emitted options object retains the expected nested structure. Continue the 284 generic/nested option-field audit; do not infer unsupported fields from catalogue presence.


## CI recovery and recursive-field selector fix — 2026-12-12

- [x] Inspected failed GitHub Actions run 48908165606 at commit `ebd4e0a9b2213cc097835c5748948fae09d9aadf`; dependency install, Node tests, Vite build, and the other 16 browser tests passed.
- [x] Identified the sole browser failure: the existing nested-option test intentionally selects child controls via `.api-option-child[data-option-key="maxiter"]`, but the new recursive component rendered every level only with `.api-option-field`.
- [x] Updated `src/components/ApiOptionFields.vue` so nested descendants also retain the `.api-option-child` compatibility class. Root fields keep their existing class; nested field paths determine the additional class.
- [ ] Re-run and verify the full browser suite and Pages deployment after commit `9d9b82f095e19beaad2647af95606042f1b90043`.
- [ ] If CI passes, add a dedicated three-level nested-object fixture/test (if an actual rStats.js declaration exposes one); otherwise keep current declaration-driven recursive coverage and do not invent a schema fixture that implies library support.

Recovery details: the failed run was not a build/compiler problem. Its only failure was a DOM class contract mismatch in `e2e/api-workbench.spec.js:79-90`; preserve both `.api-option-field` and `.api-option-child` selectors when refactoring nested controls. The full logs are available from GitHub Actions run 48908165606, job 150416420785.

Next action: inspect the push workflow for the latest branch HEAD. If pending, continue independent repository inspection; when complete, fetch job logs and address any failures before starting a new feature.


## Recursive option editor: nested-value propagation verified — 2026-12-12

- [x] Fixed the remaining browser failure in recursive nested option editing. The child field was rendered correctly, but scalar inputs only emitted on `change`; switching number/string controls to `input` makes the parent options serializer receive edits immediately.
- [x] The earlier run `48908483333` confirmed the selector compatibility fix but failed at `e2e/api-workbench.spec.js:90`: after filling nested `control.maxiter`, the raw options JSON remained `{}`. Node tests and production build passed; 16/17 browser tests passed.
- [x] Fix commit: `07eaf4b2c4c5944cc1d356a9d34c4b1adca36d61` (`src/components/ApiOptionFields.vue`).
- [x] Full GitHub Actions run `48908677251` passed: dependency audit (0 vulnerabilities), Node tests, Vite production build, all **17/17 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Build job `150418109665`; deploy job `150418435899`.
- [x] Recursive option controls now have browser-verified nested scalar propagation while the raw JSON editor and generic key/value builder remain available.

### Next autonomous work

Audit the generated option and argument metadata for the 17 rStats.js entry points, then improve high-value input schemas and add parity tests. Preserve ambiguous overload fields as JSON unless the declarations support a safe narrower control. After that, continue specialist result/plot workflows and binary import fixtures. Do not claim complete API coverage from schema extraction alone.


## Nested option GUI ↔ Formula parity — 2026-12-12

- [x] Extended the recursive nested-option browser test: edit `regression.nls` `control.maxiter`, confirm the raw JSON object, switch to Formula mode and confirm the nested option is serialized, then return to GUI mode and confirm the value is restored.
- [x] Corrected the declaration-kind inventory table. Exact raw option-field occurrences from the generator are: number 1,397; boolean 524; string 332; select/literal union 284; generic JSON 277; nested object 9 (total 2,823). The previous table had the select and JSON/object totals misattributed.
- [x] Clarified remaining type work: 277 generic JSON option fields remain fallbacks; nine nested-object fields are exposed recursively. Inline object types and discriminated unions still require review.
- [x] Feature/test commit: `4508c295b40d1f39b6482f02f045befb42bb515d`.
- [x] GitHub Actions run `48909086473` passed: npm install, dependency audit, Node tests, Vite production build, **17/17 Playwright tests**, Pages artifact upload, and deployment. Build job `150419519305`; deploy job `150419895488`.

### Next autonomous work

Continue the generated metadata audit beyond the current nine nested-object controls: identify inline object/array/union option types that are currently generic JSON, and only promote them to structured controls when the declaration contract is unambiguous. Add schema-focused tests and preserve the raw JSON escape hatch. Then proceed to high-value specialist workflows and import-format fixtures.


## Declaration metadata accuracy audit — 2026-12-12

- [x] Fixed declaration parsing so `findMatching` skips block and line comments; braces inside JSDoc no longer cause the parser to absorb following interfaces. This corrected the nested `SmoothSplineControl` shape from 27 unrelated fields to its exact five declared fields.
- [x] Prevented indexed-access, array, and Record/Map/Set types from resolving to the whole named interface. `glm.contrasts` and `glm.levels` now remain JSON values instead of incorrectly exposing both `ModelMatrixOptions` properties.
- [x] Corrected scalar inference: literal unions become selects; primitive scalar types become scalar controls; arrays, records, object types, and scalar/vector unions remain JSON. In particular `OptimControl.parscale` and `ndeps` are JSON because each accepts either a number or numeric vector.
- [x] Added schema assertions for all 11 nested-object option fields, exact `SmoothSplineControl` child keys, indexed Record fallback, and scalar-or-vector fallback.
- [x] Recomputed the pinned 1.44.0 inventory: 17 areas; 927 callable export names; 1,040 overload signatures; 2,932 raw option-field occurrences; 2,541 unique method/key fields; 391 repeated overload occurrences; 11 nested-object fields; 1,161 JSON fallback fields; one overload kind conflict (`tests.survfit.confType`, kept JSON).
- [x] Corrected `docs/RSTATS_API_INVENTORY.md` and tests to these exact counts. Final code/test commit: `125007969bf9a27da416e11da16ff15c1f7a1fd8`.
- [x] GitHub Actions run `48910489385` passed end-to-end: Node tests, production build, **17/17 Playwright tests**, Pages artifact upload, and deployment. Build job `150424277159`; deploy job `150424723842`.

### Next autonomous work

Classify the 1,161 JSON option-field occurrences by declaration shape (records, arrays/tuples, unions, indexed access, inline objects, and opaque named types). Identify safe candidates for richer controls without flattening maps, unions, or overload-dependent values. Add typed list/map controls only where they preserve the declaration contract; keep JSON as the lossless fallback. Then continue specialist result/plot workflows and real-file import fixtures.


## Inline object option schemas — 2026-12-12

- [x] Extended declaration parsing to read inline object literals recursively, using the same comment-aware balanced-brace parser and preserving each child field's declared type/default/description.
- [x] Added seven inline object option schemas to the recursive editor: `tests.clogit.control`, `tests.factanal.control`, `tests.rmaMv.control`, `mixed.glmer.start`, `mixed.simulateLmer.newparams`, `mixed.simulateGlmer.newparams`, and `mixed.coxme.control`.
- [x] Kept array-valued child fields as JSON editors (e.g. `factanal.control.start`, `rmaMv.control.sigma2Init`, `glmer.start.theta`) while scalar children use number controls.
- [x] Added schema assertions for all 18 nested-object option fields and E2E coverage for `clogit`, `coxme`, and `factanal`.
- [x] Updated inventory: option kinds now number 851, boolean 582, JSON 1,154, select 217, string 110, nested object 18. JSON fallback shape counts: array/tuple 305, union 545, named/opaque 218, record/map 82, indexed-access 4.
- [x] Feature/test commit: `97e7fc334c6a8606e60738d12384888b4461b1ff`.
- [x] GitHub Actions run `48912057604` passed end-to-end: Node tests, Vite production build, **20/20 Playwright tests**, Pages artifact upload, and deployment. Build job `150429675125`; deploy job `150429979098`.

### Next autonomous work

Audit named/opaque and union JSON fields for imported aliases that are closed string-literal unions. Promote only closed string-only aliases (including safe literal additions) to selects; keep open strings, object unions, nullable values, scalar/vector unions, and ambiguous overloads as JSON. Then review array/tuple editors for high-value primitive vectors without changing matrix or multidimensional array semantics.

## Primitive option-array controls — 2026-12-12

- [x] Extended declaration parsing to identify only homogeneous primitive arrays: `number[]`, `readonly number[]`, `Array<T>`, and `ReadonlyArray<T>` for number/string/boolean element types.
- [x] Merged array element kinds across overloads; conflicting or incomplete metadata falls back to JSON rather than a potentially lossy editor.
- [x] Added typed repeated-item controls for numeric, string, and boolean arrays inside the recursive option editor. Add/remove/edit operations update the canonical nested options object.
- [x] Added a schema assertion for `tests.factanal.control.start` and a browser test for editing the numeric list and preserving GUI ↔ Formula parity.
- [x] Documented the safety boundary: tuples, multidimensional/nested arrays, object arrays, records/maps, unions, and ambiguous overloads remain JSON.
- [ ] Verify Node tests, Vite production build, all Playwright tests, and Pages deployment on the latest branch head before treating this unit as complete.

Implementation commits: `e6a4a5bfda7d150ea8a6ea7657138e947e14cb03`, `d6228e3abf2c04ee1d81a779429a32f7223d157d`, `6e1fc3e8617411c010c6dbad059ecffb13dd5282`, `e5d5a3a390b54f3b599b307fdc3cf1e3dc5f9650`, `c652858364ae8bba1c9fcf55c9c54745483b30c3`, `2390fd1c5b0167e4ac43b9599de21e19ccadacb7`, `ead0f5e8623a552b741f7c89859acde04952a3ad`, `d2311180c716ae68c85b0db73e04b4ddff7bb54d`.

Next autonomous step: inspect the latest CI run. If the metadata assertion or browser test fails, fix the exact mismatch and rerun; if green, record run/job IDs and continue with the remaining JSON option shapes and specialist rStats.js result/plot workflows.

### Typed-array CI correction — 2026-12-12

- [x] First CI run `48915749837` exposed a declaration-audit expectation change, not a runtime or build error. Node tests: 37 passed, 1 failed; build and browser steps were correctly skipped.
- [x] The new primitive-array classification exposed three real overload kind differences: `tests.coxph.weights`, `tests.survfit.weights`, and `tests.survreg.weights` are numeric arrays in some overloads and opaque `Sample` values in others.
- [x] Confirmed the merged GUI correctly falls back to JSON for all three; updated the audit test to assert the exact conflicts and the JSON fallback rather than requiring zero raw declaration conflicts.
- [x] Updated declaration inventory counts from generator output: number 851, boolean 582, string 110, select 401, primitive array 218, generic JSON 752, nested object 18.
- [ ] Re-run Node tests, production build, Playwright, and Pages deployment on the corrected head.

Correction commit: `88d1a5647a5ef65e7e237e1e1180dc08b01a1d0e`; inventory commit: `48b352a60077e2117ad679de566be4704f35f42b`.

### Typed-array browser validation completed — 2026-12-12

- [x] Updated the obsolete `factanal` browser expectation to require a typed numeric array editor.
- [x] Replaced brittle formatted-JSON regex checks with structural JSON parsing and direct Formula editor value assertions.
- [x] Corrected Playwright usage: `expect.poll()` is used with the matcher directly (no unsupported `.resolves` modifier).
- [x] Latest CI run `48916220030` (run #757): Node tests, Vite production build, Playwright all 22 tests, Pages artifact upload, and GitHub Pages deployment all succeeded.
- [x] Deployment job `150444198328` completed successfully; build job `150443771687` completed successfully.

Correction commits: `46789eef97f73b54ecff7f4666eee0b70e2b0a4b`, `77f021d83cba43bf41919e4939f90401d8c8d21b`, `5e573bd4d3a164c6daf1f842ee89078de1b33757`.

Next: continue the option-type audit with high-value shapes that can be represented losslessly; keep ambiguous unions and structured arrays in JSON. Then prioritize additional rStats.js `/plot` method showcases.


## rStats.js distribution plot workflows — 2026-12-12

- [x] Extended the chart builder with density, empirical CDF, and normal Q–Q plot types.
- [x] The new workflows call the pinned rStats.js /plot APIs (densityPlotData, ecdfPlotData, qqPlotData) and pass their returned layers to Observable Plot; statistical plot-data generation remains in rStats.js.
- [x] Added localized chart labels and minimum-observation validation for all eight supported UI locales.
- [x] Added browser coverage for rendering all three plot types and Japanese labels.
- [x] Verified Node tests, production build, Playwright browser tests, Pages artifact upload, and GitHub Pages deployment on run #788 (48917381200); build job 150447673161 and deploy job 150448125117 both succeeded.

Implementation commits: e46caa16e175c9436e5a8825b833d1dd1ca8b01b (chart workflows), 672a98f7569418e3386839c5381891b7296c4b7a (eight-locale labels), 3ec31f137e1f2b6ebd74088a3219d3e3dcd2b075 (browser coverage).

This milestone was verified by CI run #788; subsequent chart-control work is recorded below.


### Chart grouping follow-up — 2026-12-12

- [x] Added categorical grouping to scatter and line charts using Observable Plot's fill/stroke and series grouping channels; no statistical values are computed in the component.
- [x] Exposed the group selector for scatter and line charts and generalized the numeric-variable validation text in all eight locales.
- [x] Added browser coverage for grouped scatter and line chart rendering.
- [x] CI verification completed successfully on run #788 (48917381200): Node tests, production build, Playwright, Pages artifact upload, and deployment all succeeded. The run used the latest branch head c6f77e5376c1cbf5d4052c851127fd4718e2281c.


### Distribution plots and grouping verified — CI #788

- [x] Node test suite passed.
- [x] Vite production build and dist/index.html check passed.
- [x] Playwright Chromium setup and browser smoke tests passed.
- [x] GitHub Pages artifact upload and deploy-pages job passed.
- [x] Both density/ECDF/Q–Q workflows and grouped scatter/line workflows are included in the tested branch snapshot.
- CI run: 48917381200; build job: 150447673161; deploy job: 150448125117. Tested head: c6f77e5376c1cbf5d4052c851127fd4718e2281c.

Next: add specialist rStats.js plot workflows (ROC, survival, forest/funnel, ACF/forecast) through analysis-aware input adapters; avoid adding chart types that cannot provide a statistically valid input contract.


### Chart configuration and statistical plot-data parity — 2026-12-12

- [x] Fixed the Group by control so the explicit None selection remains empty instead of silently selecting the first categorical variable.
- [x] Added linear, logarithmic, square-root, and symmetric-log scale controls for numeric chart axes, with a positive-value guard for logarithmic axes.
- [x] Added localized axis labels, scale names, and validation messages across all eight supported locales.
- [x] Added an optional scatter regression line and confidence band. Fits use rStats.js /tests lm(); confidence-band rows come from /plot predictionBandData(). Grouped fits are computed separately per category.
- [x] Replaced Observable Plot's histogram binning with rStats.js /plot histPlotData().
- [x] Replaced Observable Plot's box-statistic calculation with rStats.js /plot boxplotData(), including overall and grouped box plots; Observable Plot only draws whiskers, hinges, medians, and outliers.
- [x] Added browser tests for axis scales, the None group state, translated labels, regression bands, and grouped box plots.
- [x] CI run #817 (48918487765) passed Node tests, Vite build, all 27 Playwright tests, Pages artifact upload, and deployment. Build job 150451499909 and deploy job 150451965447 succeeded.
- Failed intermediate CI #805 (48918135406) exposed two browser-test issues: the old box-plot test assumed a default group, and a translated control locator reused an English label. The product was improved to support an overall box plot; the locator was corrected. The later #817 run is fully green.

Implementation commits: 13046811b6151526dc698179d3cb3ba61d1be0ad (axis scales and group state), 1b1e79370d19274232592ff94978fa41b8ede41c (scatter regression bands), 8ed4a9f16113de326a9a73b0d4900236c019efb0 (rStats.js box plots), c932932229eaf95c450bfb8f5e822f013d463e2a (rStats.js histograms), 78756823f8d1ea6af8ab9564c7786fffae9ce8d7 (grouped box-plot browser test).

Next: build specialist plot workflows only where the data contract is complete; prioritize ROC from binary outcome + score, then ACF from ordered numeric series. Survival and meta-analysis plots need explicit model workflows rather than generic chart shortcuts.


### ROC plot workflow — verified CI #829 (2026-12-12)

- [x] Added ROC chart selection with a categorical binary outcome and numeric predictor.
- [x] Requires exactly two observed outcome levels; the case/positive level is explicitly selectable. Other outcome levels are rejected rather than silently excluded.
- [x] Added automatic / higher-case / lower-case direction selection and plotted ROC curve, chance diagonal, Youden-optimal point, and AUC summary.
- [x] Uses rStats.js /tests roc() and /plot rocPlotData(); the renderer only draws returned layers.
- [x] Added translations for all eight supported locales and a browser test for level, direction, AUC, and Japanese labels.
- [x] CI run #829 (48919116223) passed Node tests, Vite build, Playwright, Pages artifact upload, and deployment. Build job 150453540235; deploy job 150453868351.

Next: add ACF/PACF plots from an explicitly selected numeric series, documenting that the current worksheet row order is treated as time order. Then connect survival plots to actual survival model results rather than treating arbitrary columns as fitted objects.


### ACF/PACF chart workflows — PR CI verified (2026-12-12)

- [x] Added ACF and PACF chart types using rStats.js /timeseries acf() and pacf(), with /plot acfPlotData() providing bars and confidence bounds.
- [x] Added optional lagMax, ACF correlation/covariance selection, and explicit missing-data policy (fail or pairwise omission).
- [x] Displayed the number of observations used and warned that current worksheet row order is treated as time order.
- [x] Kept ACF/PACF axes linear and independent of prior chart scale selections.
- [x] Added all eight locale translations and browser coverage for ACF, PACF, lag, missing-data policy, and Japanese labels.
- [x] PR validation run #844 (48919542892) passed Node tests, Vite build, and all browser smoke tests. Build job 150455051013 succeeded.
- [ ] Branch push/deployment run #843 (48919537735) remains pending; deployment is not yet verified for this ACF/PACF commit.

Next: add CCF using two numeric series and the same explicit row-order/missing-value policy, then evaluate survival plot integration from fitted survival objects.


### ACF/PACF/CCF plot workflows — full CI and deployment verified (2026-12-12)

- [x] ACF and PACF use rStats.js /timeseries acf()/pacf() and /plot acfPlotData(); lag, ACF statistic type, missing-data policy, observation count, and worksheet row-order warning are exposed.
- [x] CCF compares two distinct numeric worksheet variables using /timeseries ccf() and /plot acfPlotData(); supports lag, correlation/covariance, and missing-data policy.
- [x] ACF/PACF/CCF share a clear time-order warning and use linear axes independent of previous chart settings.
- [x] Added all eight locale translations and browser coverage for ACF, PACF, CCF, lag and missing-data controls.
- [x] Latest push run #858 (48919962880) passed Node tests, production build, all 30 Playwright tests, Pages artifact upload, and deployment. Build job 150456734717; deploy job 150457247782.
- [x] PR run #859 (48919968972) also passed Node tests, build, and all 30 browser tests.

Next: connect survival curve plots to actual fitted survival-analysis results. Do not fabricate survival fits from arbitrary worksheet columns; add an analysis-aware visualization path that receives the fitted object and uses survPlotData().


### Kaplan–Meier survival analysis — verified CI #902 (2026-12-12)

- [x] Added a Survival analysis catalogue entry and dedicated GUI for time, event status (0/1), optional group stratification, and curve transformation (survival, cumulative event probability, cumulative hazard, cloglog).
- [x] Added an Event indicator to the demo dataset so the workflow can be exercised without inventing status from another variable. The import defaults prefer explicit event/status columns and avoid identifier columns.
- [x] Validates numeric time/status, non-negative times, binary event status, and at least two usable observations; missing rows are omitted consistently across time/status/group.
- [x] Fits with rStats.js survfit() and derives steps, confidence bands, censor marks, and risk-table rows with survPlotData().
- [x] Added a dedicated SurvivalPlot renderer with grouped curves, confidence bands, censor marks, an accessible chart SVG, and a number-at-risk table.
- [x] Added localized summary output and all eight locale labels for controls, summary, curve, censor marks, and risk table.
- [x] CI run #902 (48922171268) passed Node tests, production build, all 31 Playwright tests, Pages artifact upload, and deployment. Build job 150463781537; deploy job 150464266524.
- [x] Intermediate failures were test-only: worksheet initialization timing, plot legend SVGs vs main chart SVG, and accessible role applied to the wrapper instead of the chart SVG. Each was corrected; final run #902 is fully green.

Next: extend survival analysis with Cox proportional-hazards regression, using coxph() formula workflows and model diagnostics. Keep Kaplan–Meier estimation separate from covariate-adjusted Cox modelling.


### Cox proportional-hazards analysis — verified CI #939 (2026-12-12)

- [x] Added a separate Cox PH catalogue method, distinct from nonparametric Kaplan–Meier estimation.
- [x] Added GUI selection for time/status, covariates, optional strata, tie handling (Efron/Breslow), confidence level, and robust variance.
- [x] Added formula builder plus editable direct formula field. Formula variables use stable v1… aliases shown in the UI because the rStats.js formula parser does not accept backtick-quoted names; formula data is mapped to the same aliases, so arbitrary worksheet column names remain usable.
- [x] Fits with rStats.js coxph() and derives hazard-ratio forest plot rows with coxphForestData(). Shows coefficient, HR, CI, p-value, records, and events.
- [x] Added all eight locale labels and browser coverage for formula generation, model fitting, forest plot, and Japanese labels.
- [x] CI run #939 (48923848603) passed Node tests, production build, all 32 Playwright tests, Pages artifact upload, and deployment. Build job 150469384010; deploy job 150469770203.
- [x] Intermediate formula-parser incompatibility with backticks was corrected by using safe, visible formula aliases (v1…vN); final browser test confirms a successful fit.

Next: add proportional-hazards assumption diagnostics via cox.zph(), with a residual plot and per-term test table, using the same Cox fit object.


### Cox proportional-hazards diagnostics implementation — 2026-12-12

- Added the missing `CoxphZphDiagnostics.vue` component referenced by `App.vue`. It renders scaled Schoenfeld residuals against transformed event time using Observable Plot, and a term/global score-test table (chi-square, df, p-value).
- Displays diagnostic warnings and an explicit unavailable/error state; does not silently suppress coxZph failures.
- Added translated labels and cautious interpretation guidance for all eight locales (en, ja, zh, ko, es, de, fr, pt-BR).
- Added Playwright coverage for the Cox PH diagnostics plot, per-term/global table, and Japanese locale.
- The initial CI failure on commit `e7eb5e6` was due to the imported component being absent. Node tests passed; Vite build failed at unresolved import. Corrected by commits `ba725f7` (component), `be5b7d7` (translations), `ccd52dd` (browser test), and `be2e24d` (correct expected row count: one covariate term plus GLOBAL).
- Current branch head: `be2e24d0dbd80c4473b41a3aff0e9acb12d67a97`.
- Verification is pending for this exact head. Do not claim the browser suite or Pages deployment passes until the latest push CI is inspected.

Next: verify CI and fix any build/browser failures. If green, proceed to the next specialist analysis workflow with complete input and result contracts; maintain all eight locales and reference-based statistical validation.


### Cox PH diagnostics browser-test correction — 2026-12-12

- First verification on head `a7882f9`: Node tests and Vite build passed; Playwright found one test-only strict-mode issue because Observable Plot creates both a legend SVG and the chart SVG. The assertion now targets the final chart SVG (commit `c620670`).
- No application runtime failure was reported by this run; all other browser assertions in the run completed without reported failure.
- New exact-head CI is pending. Confirm browser suite, artifact upload, and Pages deployment before marking the milestone verified.


### Cox diagnostics SVG accessibility correction — 2026-12-12

- Second CI run on head `985259e`: Node tests and Vite build passed; the Cox diagnostics browser test reached the plot but found that the accessible role had been assigned to Observable Plot's wrapper rather than its nested chart SVG.
- Corrected `CoxphZphDiagnostics.vue` to identify the actual final SVG (the plot may include a separate legend SVG) and apply `role=img` and the localized accessible label to that element. Commit: `6d25c40`.
- Re-run full CI on the new branch head; browser suite and deployment remain unverified.


### Cox proportional-hazards diagnostics — fully verified CI and deployment (2026-12-12)

- Final tested implementation/documentation head: `a713c2b6a0576252551f0db23f02293dbe26d9a3`.
- Corrected the chart accessibility handling by assigning the image role and localized accessible name to the actual chart SVG rather than Observable Plot's wrapper. The browser assertion targets the final SVG when a legend is present.
- CI push run #968 (`48925889546`) fully passed: Node tests, Vite production build, all **33 Playwright tests**, Pages artifact upload, and deployment. Build job `150476155228`; deploy job `150476594148`.
- The first run failed only on the browser test's strict locator/role assertion; the final run verifies the diagnostic table, plot, and Japanese labels. No remaining CI failures on this implementation head.
- Cox PH assumption diagnostics are complete: rStats.js `coxZph()`, transformed-time scaled Schoenfeld residual plot, term/global score-test table, warnings/errors, and eight locales.

Next: continue specialist workflows in dependency order. Prioritize a generalized linear model workflow with explicit family/link controls and formula editing, using the pinned rStats.js GLM API; include missing-data and response-family validation, native formatted output, and regression tests. Keep the API Workbench as the complete fallback surface.


### Generalized linear model workflow — implementation in progress (2026-12-12)

- Added a dedicated GLM catalogue entry and guided controls for numeric response, selected predictors, family, family-compatible link, formula builder, and directly editable formula with visible variable aliases.
- Supported guided families: gaussian, binomial, quasibinomial, poisson, quasipoisson, Gamma, and inverse.gaussian. Family changes select a valid default link (identity, logit, log, inverse, or 1/mu^2 as appropriate). Advanced quasi-variance and negative-binomial shape specifications remain available through the full API Workbench rather than being flattened into an incomplete GUI.
- Added response-contract checks: binomial/quasibinomial require both 0 and 1 only; Poisson/quasi-Poisson require non-negative integer counts; Gamma/inverse Gaussian require positive responses. Fits use rStats.js `glm()` with `naAction: 'omit'`; coefficient inference uses `glmSummary()`.
- Added a dedicated results component with coefficient table, working-residual-versus-fitted plot, family/link, deviance, null deviance, residual df, AIC, iteration/convergence state, and warnings. It uses the rStats.js fit output; the residual plot is explicitly labeled as working residuals.
- Added UI translations for all eight locales and Playwright coverage for formula generation, coefficient/diagnostic rendering, locale switching, family/link changes, and binomial response validation.
- The GLM functions are exported from the pinned rStats.js `tests` area, not the separate `regression` area; the implementation calls them through the already-loaded core API. Do not add an unnecessary regression-area load.
- Commits in this work unit include component `a7774ed`, catalogue `58db17e`, GLM translations `26f00ed` / `6956613`, main workflow `26ff924`, API area correction `035d613`, and browser coverage `6373e81` (additional fixes may follow).
- Verification pending: run Node tests, Vite build, all Playwright tests, and Pages deployment on the final branch head before marking complete.

Next: inspect the first full CI run and fix failures. After green, continue to the next specialist workflow, with formula/GUI parity and family-specific reference checks.


### Generalized linear model workflow — verified CI and deployment (2026-12-12)

- Final tested head: `3001881f70179fd79fd1e711ac66960fa2fddd17`.
- CI push run #993 (`48926865372`) passed Node tests, Vite production build, all **35 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Build job `150479447961`; deploy job `150479874301`.
- Verified the guided Gaussian identity-link model on the demonstration data, coefficient table, residual plot, Japanese labels, family-to-link changes, and binary-response validation.
- The workflow uses the pinned rStats.js 1.44.0 `tests` entry point for `glm()` and `glmSummary()`; no separate regression-area load is needed. The API Workbench remains the universal surface for advanced GLM options and families not included in the guided form.
- This milestone is complete and deployed.

Next: add a dedicated meta-analysis workflow from study-level effect estimates and standard errors, with explicit model/method options and rStats.js-provided forest/funnel plot data. Preserve the API Workbench as the full advanced fallback; validate with deterministic reference examples before marking the method ready.


### Meta-analysis workflow — implementation in progress (2026-12-12)

- Added a dedicated Meta-analysis catalogue item and a synthetic eight-study example dataset (study label, log-effect estimate, standard error). Loading the example also refreshes defaults for the other analysis workflows.
- Guided inputs select effect estimate, standard error, optional study labels, τ² estimator (REML, DL, PM, ML, SJ, HE, EB, HS), random-effects CI method (classic or Hartung–Knapp), confidence level, exponentiation for ratio measures, and prediction interval display.
- The workflow uses rStats.js `metagen()`, `forestPlotData()`, and `funnelPlotData()`. Missing effect/SE pairs are omitted together; negative SEs are rejected; at least two studies with positive SEs are required. Ratio transformation is applied to the forest plot only; the funnel plot remains on the original effect scale and is labeled accordingly.
- Results include common-effect and random-effects estimates, confidence intervals, p-values, prediction interval, τ², I², Cochran's Q, forest plot, study weights, and funnel plot. UI strings have been translated into all eight supported locales.
- Added Playwright coverage for synthetic example loading, Hartung–Knapp selection, pooled/study tables, forest/funnel rendering, and Japanese localization.
- Verification pending on the final head: Node tests, production build, full Playwright suite, Pages artifact, and deployment. Fix any failures before marking complete.


### Meta-analysis workflow — verified CI and deployment (2026-12-12)

- Final tested head: `9d74365b82bdfe517612e58111ff3fa579df4a99`.
- CI push run #1048 (`48928233042`) passed Node tests, Vite production build, all Playwright browser tests (including the new meta-analysis path), Pages artifact upload, and GitHub Pages deployment. Build job `150483892352`; deploy job `150484380168`.
- Verified synthetic study example, REML model, Q-profile/Jackson τ² interval selection, classic/Hartung–Knapp random-effects intervals, exponentiated forest plot, untransformed funnel plot, study weights, pooled estimates, prediction interval, heterogeneity statistics, and Japanese labels.
- The workflow passes `methodTau`, `methodTauCi`, `methodRandomCi`, `level`, `levelMa`, `levelPredict`, and `levelHetstat` to rStats.js. Missing pairs are omitted together, negative SEs rejected, and at least two positive-SE studies required.
- This milestone is complete and deployed.

Next: expand the meta-analysis family with a guided network meta-analysis workflow using study-level treatment contrasts, reference treatment selection, rStats.js `netmeta()`, and `netgraphData()`. Verify the treatment graph and comparative estimates against deterministic synthetic data. Keep conventional meta-analysis and the full API Workbench intact.


### Network meta-analysis workflow — implementation in progress (2026-12-12)

- Added a dedicated network meta-analysis entry, a synthetic connected three-treatment/eight-study example, and guided controls for effect estimate, SE, treatment 1/2, study label, reference treatment, confidence level, and exponentiation of log effects.
- Uses rStats.js `netmeta()` and `netgraphData()`; results show treatment-versus-reference common/random network estimates, confidence and prediction intervals, network graph, study/contrast/treatment counts, τ², I², total Q, within-design heterogeneity Q, and between-design inconsistency Q.
- Validates positive SEs, distinct treatments, at least three treatments, reference membership, and complete study labels when a study-label column is selected. Maps disconnected-network errors to localized guidance. Same study labels must be reused for all contrasts from a multi-arm study.
- Exponentiation is applied only to effect estimates and their intervals; heterogeneity statistics remain on their original scale. All UI messages are localized in eight supported languages.
- Added Playwright coverage for the synthetic connected network, treatment comparison table, network graph, and Japanese localization.
- Verification pending on the final head: Node tests, production build, all Playwright tests, Pages artifact, and deployment. The API Workbench remains the advanced fallback for netrank, netsplit, netleague, and other network-meta functions.


### Network meta-analysis workflow — verified CI and deployment (2026-12-12)

- Final tested implementation head: `c229b10819eacec88fcad842a5e6cba883c9a19a`.
- CI push run #1086 (`48929392425`) passed Node tests, Vite production build, **37/37 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Build job `150487644220`; deploy job `150488033422`.
- The first browser run exposed only an ambiguous sidebar locator: the conventional Meta-analysis search result also matched Network meta-analysis. The test now selects the exact conventional item; both conventional and network meta-analysis tests pass.
- Verified the synthetic three-treatment/eight-study connected network, reference-treatment comparison matrix, common/random estimates, confidence and prediction intervals, treatment graph, exponentiated log effects, and Japanese labels. The disconnected-network error is mapped to localized guidance.
- This milestone is complete and deployed. The conventional meta-analysis workflow remains intact.

Next: continue expanding specialist workflows and verify each with deterministic examples. Candidate follow-on: meta-regression (moderators and meta-regression coefficients) or additional network-meta diagnostics (netrank, netsplit, league tables); advanced functions remain accessible in the API Workbench.


### Network meta-analysis diagnostics — verified and deployed (2026-12-12)

- Added treatment ranking with rStats.js `netrank()` (P-scores); users explicitly choose whether smaller or larger effects are desirable. Scores are ranked descending, with the direction passed to the library rather than recomputed in the UI.
- Added node-splitting diagnostics via `netsplit()`: direct and indirect estimates, their difference and confidence interval, p-value, and direct-evidence proportion for each treatment pair.
- Added a league table via `netleague()`: lower triangle shows network estimates and upper triangle direct estimates. The table is explicitly labeled as log-effect scale and remains untransformed even when ratio estimates elsewhere are exponentiated.
- Extended the network result component and all eight supported locales. Added Playwright assertions for treatment rankings, node-splitting rows, league-table rows, and Japanese labels.
- Fixed the E2E table selector to scope the reference-treatment estimates separately from the newly added tables.
- Final verified head: `166fb29c4a676964ecd232d8bfcd4c9a51b66b9f`. CI run #1102 (`48931720537`) passed Node tests, production build, all Playwright browser tests, Pages artifact upload, and GitHub Pages deployment.
- The network meta-analysis expansion is complete and deployed.

Next: add a guided meta-regression workflow for study-level moderators. Begin with one continuous moderator, using `metagen()` plus `metareg()`; expose the coefficient estimate, SE, confidence interval, p-value, residual heterogeneity, omnibus moderator test, and R-squared heterogeneity explained. Keep categorical/multiple moderators and the full option surface in the API Workbench until their design matrix and contrast handling are explicitly supported.


### Continuous meta-regression workflow — verified and deployed (2026-12-12)

- Added a guided meta-regression catalogue entry and a nine-study synthetic example with one continuous study-level moderator.
- GUI selects effect estimate, standard error, and moderator; offers REML, DL, PM, ML, SJ, HE, EB, HS heterogeneity estimators; offers classic or Hartung–Knapp coefficient inference; and optionally exponentiates coefficient estimates and confidence intervals for log-ratio effects.
- Uses rStats.js `metagen()` to create the study-level meta-analysis and `metareg()` for the moderator model. The workflow requires at least three complete studies, positive standard errors, and a moderator with at least two distinct values; missing effect/SE/moderator rows are omitted jointly.
- Results display intercept and moderator coefficients, SEs, z statistics, 95% CIs, p-values, residual heterogeneity QE/QEp, omnibus moderator QM/QMp, tau², I², and R² (percentage of between-study heterogeneity explained). R² is explicitly distinguished from patient-level outcome variance explained.
- Categorical and multiple moderators remain in the API Workbench; this guided form deliberately supports one continuous moderator rather than inventing unverified contrast coding.
- Added eight-language UI translations and Playwright coverage. The first browser run found that the main Run button's enabled-section guard omitted `meta-regression`; fixed the guard and reran the full suite.
- Final verified head: `fc64e891293f3fa02145e5a8a758f061cbca2e65`. CI run #1131 (`48932692804`) passed Node tests, Vite production build, **38/38 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. The new meta-regression browser test passed in 794 ms.
- This meta-regression milestone is complete and deployed.

Next: add a guided categorical subgroup-analysis workflow using rStats.js `metaSubgroup()`, with a categorical study-level subgroup, subgroup pooled estimates, within-subgroup heterogeneity, and between-subgroup Q tests. Keep the full callback/refit and advanced options in the API Workbench.


### Categorical subgroup meta-analysis — verified and deployed (2026-12-12)

- Added a guided subgroup meta-analysis catalogue entry and a nine-study synthetic dataset with three categorical study-level subgroups.
- GUI selects effect estimate, standard error, and a distinct nominal/ordinal subgroup variable; offers the same eight τ² estimators used by the conventional meta-analysis, classic/Hartung–Knapp inference, a common-τ²-across-subgroups option, and optional exponentiation of pooled log-ratio estimates.
- Uses rStats.js `metagen()` for the overall model and `metaSubgroup()` for subgroup fits, within-subgroup Q, and between-subgroup common/random Q tests. The subgroup refit callback uses the original study indices supplied by rStats.js; no subgroup pooling formula is reimplemented in the UI.
- Missing effect/SE/subgroup rows are omitted jointly; included standard errors must be positive and at least two non-empty subgroups are required. The result table displays subgroup counts, common/random pooled estimates and SEs, τ², and within-subgroup Q; diagnostics show between-subgroup Q, df, and p-values.
- Added an explicit interpretation note that subgroup differences are observational and do not establish causal effect modification. Translations cover all eight supported locales.
- Added Playwright coverage for all three subgroup rows, between/within subgroup tests, and Japanese localization. The new test passed in 658 ms.
- Final verified head: `c2b742b942452924e8c7167e19f1ecc21f0ca8ee`. CI run #1149 (`48933152092`) passed Node tests, Vite production build, **39/39 Playwright tests**, Pages artifact upload, and GitHub Pages deployment.
- This subgroup-analysis milestone is complete and deployed.

Next: extend the meta-analysis family with publication-bias diagnostics (Egger/Begg/Thompson tests via `metabias()`) and optionally trim-and-fill via `trimfill()`. Expose method-specific input requirements and avoid presenting funnel asymmetry tests as proof of publication bias.


### Publication-bias diagnostics and trim-and-fill — verified and deployed (2026-12-12)

- Added a guided publication-bias diagnostics entry for continuous effect estimates and positive standard errors. Supports Egger regression, Begg rank correlation, and Thompson regression tests via rStats.js `metabias()`.
- Optional Duval–Tweedie trim-and-fill sensitivity analysis via `trimfill()`, with automatic/left/right filling side and a positive integer iteration limit. Displays estimated number of filled studies and common/random pooled estimates with confidence intervals.
- Test statistics, degrees of freedom, p-values, and method-specific estimate/uncertainty are displayed. The Begg output label explicitly distinguishes its standard deviation from a standard error.
- The UI explicitly warns that funnel asymmetry does not prove publication bias, that few studies reduce test power, and that trim-and-fill is a sensitivity analysis rather than a method to recover the true effect. Harbord and Peters require 2×2 counts and remain in the API Workbench.
- Added eight-language translations and Playwright coverage for Egger, Begg, trim-and-fill, and Japanese localization.
- Final verified head: `67747c4af76809521fe4b2a1ab07579b7f7bd5d9`. CI run #1170 (`48933757285`) passed Node tests, production build, **40/40 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Publication-bias browser test passed in 855 ms; the follow-up localization assertion also passed.
- This publication-bias milestone is complete and deployed.

Next: implement guided influence diagnostics for conventional meta-analysis using `metainf()` and `baujat()`, showing leave-one-out pooled estimates and each study's influence on heterogeneity and pooled effect. Keep advanced diagnostics and options available in the API Workbench.


### Meta-analysis influence diagnostics — verified and deployed (2026-12-12)

- Added guided leave-one-out and Baujat diagnostics for continuous-effect meta-analysis.
- Uses rStats.js `metainf()` for each leave-one-study-out pooled estimate, confidence interval, p-value, τ², and I². Users choose common-effect or random-effects pooling and can select the heterogeneity estimator and classic/Hartung–Knapp inference.
- Uses rStats.js `baujat()` for each study's contribution to Cochran's Q and influence on the common-effect estimate. Displays the Baujat scatter plot plus the exact coordinates in a table; the UI explicitly warns that influential points are review prompts, not automatic exclusion criteria.
- Study labels are carried through to both diagnostics. Requires at least three complete studies with positive standard errors.
- Added eight-language translations and Playwright coverage for eight leave-one-out rows, eight Baujat coordinates, plot accessibility, and Japanese localization.
- Final verified head: `6c27ed9a7dc98e1b7c7a4a2c4d8c0e7b13a4f881`. CI run #1192 (`48934530344`) passed Node tests, production build, **41/41 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Influence diagnostics browser test passed in 1.0 s.
- This influence-diagnostics milestone is complete and deployed.

Next: add cumulative meta-analysis via `metacum()`, with explicit study ordering (worksheet order by default, optional ascending order variable), common/random pooled estimates, and cumulative confidence intervals. Make the ordering assumption visible because cumulative estimates depend on study order.


### Cumulative meta-analysis — verified and deployed (2026-12-12)

- Added cumulative meta-analysis using rStats.js `metacum()`, with common-effect or random-effects pooling, the existing τ² estimator and classic/Hartung–Knapp inference controls, and optional exponentiation of pooled log-ratio estimates.
- Study order is explicit: worksheet row order by default, or ascending order by a selected variable (numeric ascending, text/date-like values using natural locale-aware ordering). The selected study labels are carried into each cumulative step.
- Displays the cumulative estimate, SE, confidence interval, p-value, τ², and I² at each step, plus an overall estimate and an accessible SVG trajectory with confidence intervals.
- The interface warns that intermediate cumulative estimates depend on study order while the final estimate does not. Requires at least two complete studies with positive standard errors.
- Added eight-language translations and Playwright coverage for variable-based ordering, all eight cumulative rows, plot accessibility, and Japanese localization.
- Final verified head: `6f7fdda6c8d613d65ec56b3bdfc9367a2bc49953`. CI run #1207 (`48934994994`) passed Node tests, production build, **42/42 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Cumulative meta-analysis browser test passed in 684 ms.
- This cumulative-analysis milestone is complete and deployed.

Next: expand the time-series analysis family with a guided ARIMA workflow. Inspect rStats.js time-series API and forecast semantics first; expose explicit observation order/frequency, model order and seasonal options, residual diagnostics, and prediction intervals. Do not infer a time index or seasonal frequency from arbitrary worksheet rows without making the assumption visible.


### Seasonal ARIMA forecasting — verified and deployed (2026-12-12)

- Added a guided ARIMA workflow using the lazy-loaded rStats.js `/timeseries` entry point. This keeps the large time-series module out of the initial core bundle and loads it only when needed.
- Supports explicit non-seasonal `(p,d,q)` and seasonal `(P,D,Q)[frequency]` orders; CSS-ML/ML/CSS estimation; observation frequency; forecast horizon; prediction interval level; mean/drift controls; automatic Box-Cox lambda; and back-transform bias adjustment.
- Users may select an optional ordering variable; otherwise worksheet row order is used. Sorting preserves missing-value time positions rather than dropping gaps. Seasonal terms require frequency above one, and automatic Box-Cox requires positive observed values.
- Uses rStats.js `forecastArima()`, `forecastFromArima()`, and `forecastPlotData()`. Results display model fit criteria (AICc, BIC, log-likelihood), innovation variance, convergence code, coefficient estimates/SEs, forecast table and prediction intervals, plus an accessible observed/forecast plot.
- Added a deterministic 48-month synthetic example and eight-language UI translations. The initial integration exposed that time-series is a separate rStats.js entry point rather than part of the default core API; added a dedicated lazy loader. The remaining test failure was an assertion against visible text instead of the SVG's accessible label and was corrected.
- Final verified head: `475d332f78b79f9809e1efa19011724d065c925e`. CI run #1232 (`48936414684`) passed Node tests, production build, **43/43 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Seasonal ARIMA browser test passed in 1.0 s.
- This manual seasonal ARIMA milestone is complete and deployed.

Next: extend the same workflow with automatic model selection via rStats.js `autoArima()`, exposing the information criterion, stepwise/exhaustive search, search bounds, differencing tests, and a concise model-search trace. Keep manual orders available as the current mode.


### Automatic ARIMA model selection — verified CI and deployment (2026-12-12)

- Extended the guided ARIMA workflow with automatic model selection through the pinned rStats.js `/timeseries` `autoArima()` API while retaining manual order entry as a separate mode.
- Exposes AICc/AIC/BIC selection, stepwise versus exhaustive search, model-count limit, non-seasonal and seasonal order bounds, differencing limits, KPSS/ADF/Phillips–Perron unit-root test selection, seasonal differencing test, stationary constraint, mean/drift permissions, and the existing Box–Cox/bias-adjustment controls.
- Automatic mode uses the engine's returned model and search trace; the application does not implement ARIMA selection or ranking itself. The results view presents the candidate search trace, and the summary distinguishes automatic from manual fitting.
- Added Playwright coverage for automatic mode, constrained search, a non-empty model trace, and Japanese trace localization.
- Latest branch head: `d79a389eab902bb6f8ec0d9ac8060eddc5243f61`. GitHub Actions push run `48937103253` succeeded: npm tests, Vite production build, Playwright browser suite, Pages artifact upload, and GitHub Pages deployment. Build job `150512986957`; deploy job `150513441071`.
- Automatic ARIMA is implemented and deployed. The existing manual ARIMA workflow remains available.

Next: audit the remaining pinned rStats.js time-series APIs and identify the next analysis workflow whose input contract and native plot/result data can be represented without duplicating statistical calculations in Studio.


### Time-series API audit after automatic ARIMA — 2026-12-12

- Audited the pinned rStats.js time-series export inventory and the time-series API documentation for the next workflow.
- Confirmed a coherent ETS candidate: `ets()` fits exponential-smoothing state-space models and can select among allowed model forms; `forecastEts()` produces point forecasts and prediction intervals; `forecastPlotData()` supplies plot-ready forecast layers.
- Confirmed the ETS result contract includes selected model specification, smoothing parameters/states, fitted values, residuals, AIC/AICc/BIC, and warnings. The forecast contract includes mean, lower/upper intervals, levels, variance where analytic, model name, and warnings.
- GUI design must distinguish automatic model-letter selection (A/M/N/Z) from a fully specified model, and must not expose fixed smoothing parameters as ordinary defaults when the library is expected to estimate them. Multiplicative models require positive observations; missing-value behavior and the exact pinned declaration signature must be checked before enabling them.
- Next implementation unit: guided ETS fitting and forecasting, with explicit frequency, model selection, damping, information criterion, Box–Cox, forecast horizon/levels, and engine-native forecast plot data. Keep manual/automatic ARIMA intact and use the API Workbench for advanced ETS options not safely represented in the guided form.


### Guided ETS forecasting — verified and deployed (2026-12-12)

- Added a guided ETS workflow backed by the pinned rStats.js 1.44.0 `/timeseries` `ets()` and `forecastEts()` APIs. Plot layers come from `forecastPlotData()`; no smoothing, model-selection, interval, or forecast calculation is reimplemented in Studio.
- GUI covers all 48 valid three-letter ETS model codes (A/M/Z for error; A/M/N/Z for trend and season), plus damped-trend choice, AICc/AIC/BIC, likelihood/MSE estimation criterion, AMSE horizon count, additive-only selection, multiplicative-trend permission, admissibility restrictions, Box–Cox lambda, optional fixed alpha/beta/gamma/phi, and forecast horizon/level/simulation paths/seed/bias adjustment.
- Uses a bounded automatic default (`ZZN`) to keep the guided default responsive; `ZZZ` remains available for automatic selection of all three components. Explicit multiplicative components and Box–Cox transformations are guarded by positive-data checks. Missing observations retain their time positions.
- Added a synthetic monthly dataset, native forecast plot and interval table, fit criteria, estimated smoothing parameters, warning display, and eight-language localization. Native rStats.js `format()` output remains the authoritative formatted summary.
- Added a Node reference test for the ETS fit/forecast contract and Playwright coverage for automatic selection, explicit seasonal model fitting, interval rendering, and Japanese localization.
- Final verified branch head before documentation update: `1cd2135a9927930a011f16f7a5484c7bc24e2dce`. GitHub Actions run `48940870523` passed Node tests, Vite build, **44/44 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. ETS workflow test passed as part of the browser suite.
- During verification, fixed the ETS Run button enablement guard and corrected the test to assert the native rStats.js formatter rather than an application-owned label.
- ETS forecasting is implemented and deployed. Manual and automatic ARIMA remain available.

Next: add a guided residual-diagnostics workflow using rStats.js `checkresiduals()`, ACF/PACF, and `accuracy()`; verify the exact output contracts and missing-data semantics before implementing. Preserve native calculations, localized `format()` output, and the API Workbench as the advanced fallback.


### ETS residual diagnostics and accuracy — verified and deployed (2026-12-12)

- Extended ETS results with rStats.js `checkresiduals()` (Ljung–Box test), `acf()`, `pacf()`, and `accuracy()`. Studio displays the returned statistic, degrees of freedom, p-value, selected lag, in-sample ME/RMSE/MAE/MAPE/MASE/ACF1, and residual ACF/PACF bar charts.
- The diagnostic APIs are called directly; Studio does not recompute autocorrelations, Ljung–Box statistics, accuracy measures, or confidence bounds. Residual ACF/PACF use the library's pairwise missing-value policy; the Ljung–Box function applies its documented trimming/interpolation behavior.
- Added Node coverage for the ETS fit/forecast, Ljung–Box, accuracy, ACF and PACF contracts, plus Playwright coverage for diagnostic rendering and Japanese localization.
- Verified source head: `becdf22793adee3c60874fcdbfc5284eb99e5ea9`. GitHub Actions run `48941399965` passed Node tests, Vite production build, **44/44 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Build job `150526996173`; deploy job `150527420495`.
- ETS fit, forecast, and residual diagnostics are complete and deployed.

Next: add a guided rolling-origin forecast validation workflow using rStats.js `tsCV()` and `accuracy()`. First verify how the library handles early origins and failed fits; expose forecast model family, horizon, training window policy, and summary metrics without duplicating fitting or accuracy calculations.


### Rolling-origin ETS forecast validation — verified and deployed (2026-12-12)

- Added a guided rolling-origin validation workflow backed by rStats.js `tsCV()` and `accuracy()`. At each eligible origin, the selected ETS model is refitted only on the observations available at that time; the forecast error matrix is retained from the engine.
- Exposes the numeric series, optional time-order variable, seasonal frequency, forecast horizon, initial training window, all valid ETS model codes, damping, AICc/AIC/BIC, Box–Cox lambda, additive-only selection, and model admissibility restriction.
- Early origins are deliberately returned as missing until the initial training window is reached. Failed fits/forecasts remain missing as handled by `tsCV()`; no values are imputed. Horizon-specific ME/RMSE/MAE/MAPE/MASE are calculated by rStats.js `accuracy()`, using the first training window for the MASE scale.
- Added horizon-specific accuracy table and RMSE plot, synthetic monthly validation data, eight-language localization, Node tests for `tsCV()`/accuracy behavior, and Playwright coverage for the workflow and Japanese labels.
- Verified source head: `b9938abbddc6bc6155509b8f4aa8f8311c47b7a7`. GitHub Actions run `48941973160` passed Node tests, Vite build, **45/45 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Build job `150528870578`; deploy job `150529248791`.
- Rolling-origin ETS validation is implemented and deployed.

Next: implement a guided seasonal decomposition workflow. Audit rStats.js `stl()` and `mstl()` contracts, especially the minimum two-period requirement, missing-value interpolation, and the full STL window/degree/jump/robustness options. Keep decomposition calculations in rStats.js and show the observed, seasonal, trend, and remainder components.


### Seasonal decomposition with STL/MSTL — verified and deployed (2026-12-12)

- Added guided seasonal decomposition using rStats.js 1.44.0 `stl()` and `mstl()`. Studio only validates inputs and presents the returned components; LOESS smoothing, interpolation, robustness weights, and decomposition are performed by rStats.js.
- MSTL exposes seasonal frequency, seasonal window (`sWindow` including `periodic`), and robust fitting. It supports missing observations through rStats.js interpolation while preserving missing positions in the remainder.
- STL exposes the full public options: frequency, seasonal window, seasonal/trend/low-pass degrees, trend and low-pass windows, all three jumps, robust fitting, inner iterations, and outer robustness iterations. STL's complete-series requirement and strict more-than-two-period length requirement are validated before execution.
- Results render observed, seasonal, trend, remainder, and (for STL) robustness-weight components, plus the effective windows/degrees/jumps/iteration metadata. Added synthetic monthly data and eight-language localization.
- Added Node tests for STL/MSTL result shapes and missing-value behavior, plus Playwright coverage for both methods and Japanese localization.
- Verified source head: `552cb6aa3e4d19164a019f25044b1bbd41044649`. GitHub Actions run `48942661328` passed **41 Node tests**, Vite production build, **46/46 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Build job `150531498695`; deploy job `150531925066`.
- STL/MSTL seasonal decomposition is implemented and deployed.

Next: add a guided stationarity/differencing analysis for ARIMA preparation using rStats.js `ndiffs()` and `nsdiffs()`, including KPSS/ADF/Phillips–Perron and seasonal OCSB/seasonality tests, with engine-returned recommendations and explicit caveats for short or incomplete series.


### Stationarity and differencing recommendations — verified and deployed (2026-12-12)

- Added a guided ARIMA-preparation analysis backed by rStats.js `ndiffs()` and `nsdiffs()`. The non-seasonal test offers KPSS, ADF, and Phillips–Perron with alpha, deterministic-term type, and maximum d. The seasonal test offers seasonal strength (MSTL) and OCSB with maximum D.
- The app displays the engine-returned d/D suggestions, test settings, observation and omitted-missing counts, and explanatory caveats. Missing values are omitted by the rStats.js differencing tests; time gaps are not interpolated. Seasonal differencing is skipped at frequency 1.
- Added an explicit action to apply d, D, frequency, and selected data/time-order variables to the manual ARIMA form. It switches the ARIMA mode to manual so the recommendations are actually used; no model fit is triggered automatically.
- Added Node coverage for both differencing functions and their missing-value behavior, plus Playwright coverage for recommendations, Japanese localization, and applying the values to the ARIMA form.
- Verified source head: `515e0a9666eb37ce76fd75e42f2a2dbc71c2228d`. GitHub Actions run `48943858566` passed **42 Node tests**, Vite production build, **47/47 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Build job `150534979357`; deploy job `150535282759`.
- Stationarity/differencing guidance and its manual ARIMA handoff are implemented and deployed.

Next: extend rolling-origin validation from ETS to ARIMA. Verify `forecastArima()` and `autoArima()` forecast contracts and computational limits within `tsCV()`; expose manual versus automatic ARIMA fitting, seasonal orders, and validation horizon while preserving the rStats.js callback and accuracy calculations.


### Rolling-origin ARIMA validation — verified and deployed (2026-12-12)

- Extended the rolling-origin validation workflow to support both ETS and manual ARIMA model families through rStats.js `tsCV()`.
- Manual ARIMA cross-validation refits `forecastArima()` at each eligible origin and obtains forecasts through `forecastFromArima()`. It exposes p/d/q, P/D/Q, seasonal frequency, CSS-ML/ML/CSS estimation method, mean/drift inclusion, forecast horizon, and initial training window.
- ARIMA CV explicitly requires a complete series; missing observations are supported in the ETS CV path but are rejected for ARIMA rather than silently removed or interpolated. Seasonal orders are rejected at frequency 1.
- Both model families use the same rStats.js `accuracy()` scoring for each forecast horizon. The initial training fit supplies the MASE scale; the app does not calculate error metrics itself.
- Added Node coverage for manual ARIMA refitting inside `tsCV()` and Playwright coverage for switching ETS/ARIMA families and rendering ARIMA horizon metrics.
- Verified source head: `ec036c8277f8f43410bb0e10e58f95030a837e60`. GitHub Actions run `48944430048` passed **43 Node tests**, Vite build, **47/47 Playwright tests**, Pages artifact upload, and GitHub Pages deployment. Build job `150536812122`; deploy job `150537265650`.
- Manual ARIMA rolling-origin validation is implemented and deployed.

Next: add automatic ARIMA model selection to rolling-origin validation using rStats.js `autoArima()` and `forecastFromArima()`. Keep the per-origin search bounded and expose information criterion, stepwise search, model limits, differencing tests, and mean/drift permissions; verify runtime and fit-failure behavior before enabling broad searches.


### Automatic ARIMA rolling-origin validation — verified and deployed (2026-12-12)

- Added automatic ARIMA model selection to the existing rolling-origin validation workflow using the pinned rStats.js 1.44.0 `autoArima()` and `forecastFromArima()` APIs. Each eligible origin refits on its training prefix only.
- Bounded search controls include AICc/AIC/BIC, stepwise search, model-count limit, p/q/P/Q and total-order bounds, d/D limits, KPSS/ADF/PP and seasonal-strength/OCSB tests, alpha, stationary constraint, mean/drift permissions, and Box–Cox.
- Verified the pinned declaration and implementation contracts. rStats.js `tsCV()` catches callback fit/forecast errors and leaves the affected origin missing; early origins are also explicitly missing before the initial window. No imputation or application-side fit is performed.
- Added a Node reference test for automatic selection, trace/result shape, forecasts, horizon-specific `accuracy()`, and failed-origin missing rows. The Playwright test verifies automatic mode, model identification, and Japanese translation after a live locale switch.
- Made the automatic/manual model label locale-reactive by storing the model family/mode in the result and translating at render time.
- GitHub Actions run `48946737449` passed Node tests, Vite build, the full browser suite, Pages artifact upload, and GitHub Pages deployment. Run `48946741254` also passed Node tests, Vite build, and browser tests.
- Verified branch head: `7bfa2d110670b964a1470389c835f4d3a62dd5a8`. Automatic ARIMA rolling-origin validation is implemented and deployed.

Next: add guided ARIMA residual diagnostics using rStats.js `checkresiduals()`, `armaCoefficients()`, `acf()`, `pacf()`, and `accuracy()`; verify residual degrees of freedom and missing-data behavior before rendering diagnostic output.


### ARIMA residual diagnostics — verified and deployed (2026-12-12)

- Added Ljung–Box residual testing, in-sample accuracy metrics, residual ACF and PACF charts to ARIMA results.
- Used rStats.js 1.44.0 `checkresiduals()`, `accuracy()`, `acf()`, and `pacf()`; ARMA degrees of freedom are the sum of p, q, P, and Q from `fit.arma` (the internal `armaCoefficients()` helper is not a public entry-point export).
- Preserved engine missing-value behavior: Ljung–Box trims leading/trailing missing residuals and interpolates internal gaps; ACF/PACF use pairwise missing handling through `naAction: 'pass'`. Diagnostic exceptions are isolated from forecast success.
- Added Node tests for degrees of freedom, finite accuracy, ACF/PACF outputs, and a seasonal ARIMA sample. Playwright verifies both diagnostic charts and Japanese translations.
- GitHub Actions run `48947497861` passed Node tests, production build, browser suite, Pages artifact upload, and deployment. Run `48947501227` passed the pull-request build and browser suite.
- Verified source head: `1d86f5ab6e58e207c72732176be5bc5bea05e8f0`. Diagnostics are implemented and deployed.

Next: create a forecast benchmark/comparison workflow using rStats.js baseline forecasters (`meanf`, `rwf`, `naive`, `snaive`, `ses`, `holt`, `hw`, `thetaf`, `stlf`), `accuracy()`, and `dmTest()`. Audit exact API signatures and missing-data/holdout behavior before building the GUI.


### Rolling-origin baseline forecast comparison — verified and deployed (2026-12-12)

- Added comparison of `meanf`, `rwf`, `naive`, `snaive`, `ses`, `holt`, `hw`, `thetaf`, and `stlf`.
- Each method is refitted at every rolling origin with the same initial window via rStats.js `tsCV()`. The UI reports per-lead `accuracy()`, final forecasts and prediction intervals.
- Added method-specific controls for drift, SES alpha/initialization, Holt damping/exponential trend, Holt–Winters seasonal type/damping/initialization, plus frequency, horizon, confidence level, and DM test reference/alternative/power.
- DM tests use rStats.js `dmTest()` and the longest consecutive segment of common finite forecast errors for each model/reference pair. The test lead is set to the forecast horizon; tests are skipped when the segment is too short. This avoids passing internal missing values to DM or treating separated origins as adjacent.
- Method failures are isolated by origin and method; other methods continue. The UI displays unavailable/partial methods.
- Added Node tests across all nine methods and Playwright coverage for the complete workflow and Japanese localization. All eight supported locales have labels and guidance.
- GitHub Actions run `48948634442` passed Node tests, production build, browser suite, Pages artifact upload, and deployment. Run `48948639566` passed PR checks with deployment skipped.
- Verified head: `e3bc497843c513688efddafb78d692df1030b8b7`. Forecast comparison is deployed.

Next: implement time-series spectral analysis after auditing the pinned `spec.pgram()` and `spectrum()` API signatures and numerical behavior.


### Spectral analysis — verified and deployed (2026-12-12)

- Added `specPgram()`, `spectrum(method: "ar")`, `cpgram()`, and `kernel()` to the GUI workflow.
- Periodogram UI exposes frequency, taper, pad, fast FFT, demean, detrend, missing-value policy, spans, Daniell/modified-Daniell/Dirichlet/Fejér kernels, and custom symmetric kernel coefficients.
- AR spectral UI exposes Yule–Walker, Burg, OLS, MLE, order/automatic order, and frequency grid size.
- Supports multiple series with pairwise squared coherency and phase; shows per-series cumulative periodograms, dominant frequency, and reciprocal period.
- Added deterministic two-series example, Node coverage for spectral outputs/kernel/missing-value handling, and Playwright test for multivariate plots and Japanese translation.
- Corrected metadata labels to distinguish effective sample length from FFT length, allowed fractional frequency and AR(0), and enabled the analysis in the run-button allowlist.
- GitHub Actions run `48950028682` passed Node tests, Vite build, browser suite, Pages upload, and deployment; run `48950032801` passed PR checks.
- Verified head: `28da3f37820106758964a26bbbf13cecdcf7f277`. Spectral analysis deployed.

Next: add Croston, SBA, and SBJ intermittent-demand forecasts to rolling-origin model comparison. Expose the engine's alpha/type/interval options, use a sparse-demand example, and validate the nonnegative-demand constraints.


### Croston-family intermittent-demand comparison — verified and deployed (2026-12-12)

- Added Croston, SBA, and SBJ to rolling-origin model comparison using the pinned `croston()` API and `type` option. Exposed shared alpha (0–1) and forecast horizon.
- Added strict Studio validation for complete, finite, non-negative demand values and at least two non-zero observations in the full series and initial training window.
- Rolling-origin folds with fewer than two demand events are isolated by the engine's `tsCV()` error handling; remaining origins and methods continue.
- Croston output has point forecasts only. Interval cells remain blank and the UI explicitly discloses that the API does not provide prediction intervals.
- Added a sparse 60-month demand example, preset comparison against naive, Node tests for correction factors / validation / rolling-origin isolation, and Playwright coverage including Japanese localization.
- Added all new messages in eight supported locales.
- GitHub Actions run `48951379246` passed PR Node tests, build, and browser suite. Push run `48951375816` passed tests, build, browser suite, and Pages deployment.
- Verified implementation head: `42f1022eee4fb6e8ffdd0d21c0d7b058a9c296d8`. Croston comparison deployed.

Next: integrate `tslm()` trend/season regression forecasting into the same rolling-origin comparison. Expose frequency, trend, and seasonal options; preserve the engine's prediction intervals and isolate fit failures.


### TSLM trend/season regression forecasting — verified and deployed (2026-12-12)

- Added `tslm` to rolling-origin comparison. Each fold fits `tslm()` and calls `fit.forecast(h, [level])`; engine point forecasts and prediction intervals are retained.
- Exposed all documented TSLM options: frequency, trend on/off, seasonal effects on/off. Seasonal models require frequency > 1; fit failures remain isolated within rolling-origin CV.
- Added a synthetic 60-month trend + seasonal dataset and preset comparing meanf, naive, and TSLM.
- Added Node tests for coefficient/fit contracts, trend-only and seasonal-only specifications, interval output, invalid frequency, and rolling-origin accuracy / DM testing.
- Added Playwright test for six forecast horizons and both prediction interval bounds; updated baseline comparison row count. Translated new controls into all eight supported locales.
- GitHub Actions run `48952318738` passed PR tests/build/browser suite; push run `48952315386` passed tests/build/browser suite and Pages deployment.
- Verified implementation head: `bb1559d82cae08a1b38afdbe5b765a8401e2e09d`. TSLM comparison deployed.

Next: add ETS to the same comparison workflow by reusing the pinned rStats.js `ets()` + `forecastEts()` contracts and the standalone ETS option definitions.


### ETS rolling-origin comparison — verified and deployed (2026-12-12)

- Added ETS as a selectable method in rolling-origin comparison, fitting `ets()` and forecasting with `forecastEts()` for each origin and final horizon.
- Reused all standalone ETS controls: model code/automatic selection, damping, IC, estimation criterion, nmse, lambda, fixed alpha/beta/gamma/phi, additive-only, multiplicative trend, restrict, bias adjustment, npaths, seed; shared frequency/horizon/level.
- Added validation for model code, damping compatibility, positivity for multiplicative/Box–Cox models, nmse, fixed parameters, simulation settings, and seasonal initial-window length.
- Preserved engine prediction intervals and displayed the fitted ETS model identity in the comparison results.
- Added synthetic ETS preset, unit coverage for fit/forecast, interval ordering, options, deterministic seed, rolling-origin accuracy/DM, and Playwright coverage.
- Capped CI Playwright workers at two to avoid CPU contention from concurrent forecasting analyses.
- GitHub Actions run `48953750255` passed PR checks; push run `48953744770` passed tests/build/browser suite and Pages deployment.
- Verified implementation head: `c0760a9f08f53f785a8ed8fd94ccb2d821c13476`. ETS comparison deployed.

Next: integrate fixed-order and automatic ARIMA forecasts into the same comparison, reusing standalone ARIMA controls and preserving prediction intervals.


### Fixed and automatic ARIMA rolling-origin comparison — verified and deployed (2026-12-12)

- Added fixed-order ARIMA and auto.arima as separate methods in the shared rolling-origin comparison.
- Fixed model exposes p,d,q and P,D,Q, estimation method, mean/drift and constant handling, Box–Cox, and bias adjustment.
- Automatic model exposes IC, stepwise/approximation/seasonal controls, start and maximum orders, differencing bounds, unit-root tests, alpha, stationary mode, allow-mean/drift, optional fixed d/D, Box–Cox, and bias adjustment.
- Both methods refit at each origin and preserve `forecastFromArima()` prediction intervals. Missing observations are rejected for ARIMA comparisons.
- External regressors are not yet supported because future xreg values are not supplied; this is explicitly disclosed in the UI and recorded as the next stage.
- Added a 48-month synthetic example, unit tests for fixed/auto contracts and rolling-origin evaluation, and Playwright coverage for interval rendering.
- GitHub Actions run `48955093039` passed PR tests/build/browser suite; push run `48955088781` passed tests/build/browser suite and Pages deployment.
- Verified implementation head: `2d3c9da7d3de78d60d453a08114867d8acc7a196`. ARIMA comparison deployed.

Next: add xreg worksheet-column selection and future xreg matrix input for both fixed and automatic ARIMA, using observed future covariates inside rolling-origin folds.


## ARIMA external-regressor comparison — implementation checkpoint (2026-12-12)

- Added worksheet-column selection for numeric external regressors shared by fixed-order ARIMA and auto.arima comparison methods.
- Rolling-origin folds fit with each selected regressor's historical prefix and forecast using the observed next-horizon regressor rows. Final forecasts use a user-entered future matrix with exactly one finite row per forecast step and one column per selected regressor.
- Passes matching `xreg` and `xregNames` to rStats.js `forecastArima()` / `autoArima()`, and future `xreg` to `forecastFromArima()`. Studio does not calculate regression coefficients or forecasts.
- Added a deterministic 48-month example with Marketing and Price regressors, engine-level Node tests for fixed/automatic fitting and rolling-origin slicing, and Playwright coverage of the full GUI workflow.
- Tightened input validation: numeric ID columns cannot be selected as regressors; incomplete historical columns and malformed future matrices are rejected. Blank rows inside the future matrix are no longer silently discarded. Localized the corrected xreg workflow guidance in all eight supported locales.
- Source commits: `e6679e67d04120077b5481f0231d941d9af1d0bf`, `cb2af1ebf5addc960ee3becab1ab76e2c8cc0c7b`, `dc29277791bb336face84b40b327f6b26775ed66`, `23676552e509918b44f90c5d7eccd3f0c88b163f`.
- GitHub Actions push run `48958284442` was pending at checkpoint time. Do not call this milestone CI-verified until Node tests, production build, full Playwright suite, and Pages deployment all pass.

### Next autonomous task

Continue the API Workbench completeness work identified in `DEVELOPMENT_PLAN.md`: audit the declaration-driven metadata for nested option objects and discriminated unions, then implement type-aware nested editors where they preserve the exact rStats.js 1.44.0 input contract. Keep the generic typed key/value editor and raw JSON editor as lossless fallbacks. Add representative round-trip and execution tests for nested objects, union branches, optional fields, and malformed inputs; keep statistical calculations in rStats.js.


## Optional and nested API option controls — implementation checkpoint (2026-12-12)

- The declaration-driven API Workbench now exposes an explicit enable/omit checkbox for optional option fields. Unchecked fields are absent from the options object, so rStats.js retains authority over defaults; checked fields are initialized with a type-appropriate value or the declared default.
- Optional nested objects can be enabled as empty objects and their optional child properties edited independently. Removing the last child cleans up the now-empty parent object. This preserves the distinction between an omitted option and an explicitly supplied false, zero, empty string, null, array, or object value.
- The optional-option label is localized in all eight supported UI locales.
- Added Playwright coverage for enabling an optional boolean option, executing pnorm with it, omitting it again and re-executing, plus round-tripping a nested SmoothSplineControl option using only declared child fields.
- Source commits: `c0640b48f76f30d4a932ba5354edefa68763856e`, `4fb32f076e684bf6a847ac8e69d4b02f7024eba9`, `790bf93f7222a982addf4cebce94fa8d46bfb828`, `4189eab27bed961e0ddf403ffc107ce29b1aa74a`, `4b857a1e615f684857d7ea3da43973e5fba8d04f`, `2f32fc9ca7c7a74d586d2240bb353550bfe7cf15`.
- The initial push run `48959887129` passed Node tests and production build before being superseded by the localization/test-selector correction. Latest push run `48960092276` is pending; do not claim browser-suite or deployment verification until it completes.

### Next autonomous task

Audit the remaining union-shaped option declarations from the pinned rStats.js 1.44.0 generator report. Implement a typed branch selector only for unions whose branches can be proven from declarations (especially discriminated object unions with a common literal discriminator). Preserve the original JSON editor for ambiguous scalar/array/opaque unions. Add parser/schema tests, UI round-trip and malformed-input tests, and at least one real engine execution test. Never guess a union branch or silently coerce between types.


## Declaration-proven discriminated unions — implementation checkpoint (2026-12-12)

- Added a declaration parser for inline object unions. It promotes a union to a typed branch editor only when every branch has the same discriminator property, each branch declares exactly one string-literal value for it, and all values are unique.
- Generated option metadata retains the discriminator, branch values, and recursively resolved branch fields. Overload merging combines fields by branch value and falls back to generic JSON if discriminator metadata conflicts.
- API Workbench displays a branch selector, initializes the selected branch with its discriminator, and exposes only the declared fields for that branch. Changing branches resets branch-specific values rather than carrying stale properties across incompatible shapes.
- Ambiguous scalar, array/tuple, named/opaque, and other unions remain on the lossless JSON editor. No type coercion or inferred branch is applied.
- Added unit tests for valid unique discriminators and rejection of overlapping/non-literal candidates. Added Playwright coverage for optional-option execution/omission, nested option round-trip, and malformed JSON rejection.
- Source commits: `32c1db189499510ce14f5b02f2d6233e5ead49ab`, `e5eb9cfb0eac14662b7b0b8262128051fe1ddca4`, `c77512b18cd30e3e4fd9d9af9986ee230ef38ba1`, `9d213824c8d6c5035beeadaa17c4f348a510f38e`, `df0131fcd8f9990ea43a09bb60934daaaa81b6c3`, `b6d1dace757dda495697782406478853a0b5b00d`.
- GitHub Actions run `48960302546` passed Node tests and production build; browser tests and Pages deployment were still running at the checkpoint. PR run `48960306942` had also passed Node tests/build and was running browser tests. Do not mark the milestone fully verified until both browser suites and the push deployment pass.

### Next autonomous task

Inspect the generated 1.44.0 metadata report for actual discriminated-union occurrences and add a browser test against a real exported method if one exists. Verify branch switching, nested branch fields, optional omission, raw-JSON round-trip, and engine execution. Then classify the remaining 545 union-shaped JSON fields by actual declaration shape and improve only cases whose alternatives can be represented losslessly; keep the generic JSON fallback for all ambiguous unions. Update the inventory counts and capability documentation from generated evidence.


## Declaration-driven union audit and primitive union controls — checkpoint (2026-12-12)

- Audited the pinned rStats.js 1.44.0 declaration metadata. No real exported option field is a discriminated object union with a common unique string-literal discriminator; the discriminator-based editor is retained as a safe future-proof capability, but there is no real API to use for a branch-editor engine test yet.
- Added lossless controls for nullable number/string/boolean fields, scalar-or-array number/string fields, Sample-or-column-name inputs, boolean-or-number and boolean-or-numeric-vector inputs, number-or-string inputs, and nullable string-or-array inputs. Numeric literal unions now use selects with numeric values preserved as numbers.
- Open string intersections such as `Alternative | (string & {})` use free-text input with declaration-derived datalist suggestions. The input remains unrestricted, preserving the open string contract rather than turning suggestions into a closed select.
- Real API examples are covered by metadata/E2E tests: `powerTTest.n`, `poissonTest.T`, `powerTTest.alternative`, `lblTest.alternative`, `survfit.ctype`, `aov.weights`, `prcomp.center`, `density.bw`, `qcc.stdDev`, and `contrast.by`. The `poissonTest` formula execution is also covered.
- The first union audit checkpoint found 153 unique remaining JSON union fields across 70 declaration types after nullable/scalar-array/open-string/numeric-literal promotion. A further conservative pass now handles additional mixed branches; exact post-pass counts must be taken from the latest CI generator output.
- `npm test` and production build passed on commit `edb56b7460570b7773943ad180fd8bdd6376c6d5`; its browser job was cancelled by the next push. The latest full successful Pages workflow is `48961753132` (all Node tests, build, browser tests, artifact upload, and deploy passed) but it predates the newest mixed-union extension. Latest workflow `48962834948` for branch head `3eef0334d5734b93d7020a63d712da18fad18c91` was pending when this checkpoint was written; recheck it before claiming current-head verification.
- Continue only with declaration-proven lossless patterns. Keep nested arrays, nullable array elements, opaque named unions, and complex object/scalar unions on JSON until their exact runtime representation can be represented without coercion.

### Next autonomous task

Verify the latest-head workflow. Fix any metadata, UI, or browser failures. Once green, update the inventory with the final generated option-kind/union counts, then continue auditing the remaining union types for a small number of safe, high-value editor patterns. Keep HANDOFF.md and PROGRESS.md synchronized after each completed milestone.


## Sample alias resolution and overload merging — checkpoint (2026-12-12)

- Added declaration-following for simple named type aliases. `Sample` is resolved through its import to the declared numeric-vector representation; it is not guessed from the name.
- Added lossless overload-kind merging where a narrower signature and a wider signature form an already-supported primitive union. `lm.weights` now merges `Sample` and `Sample | string` as `numberArrayOrString`. The nullable-item vector overloads in `survfit.weights`, `coxph.weights`, and `survreg.weights` remain JSON because representing their nullable elements as ordinary numeric arrays would be lossy.
- Latest pinned 1.44.0 generator audit: 2,932 option-field occurrences; 2,541 unique method/option-key fields; 18 nested-object fields. Kinds per overload: number 851, boolean 582, JSON 323, select 430, array 239, nullableBoolean 2, string 234, numberOrArray 64, numberArrayOrString 15, record 16, nullableNumber 90, stringOrArray 28, object 18, numberOrString 15, booleanOrNumber 9, booleanOrArray 6, nullableString 4, numberOrBoolean 2, nullableStringOrArray 4.
- Remaining JSON shape counts: union 112, array/tuple 87, record/map 66, named/opaque 54, indexed-access 4. The declaration audit reports 104 unique remaining JSON union fields across 58 declaration types. Six overload-kind conflicts remain; only `lm.weights` is promoted to a safe union editor, while conflicts involving nullable-item arrays and mixed/opaque forms remain JSON.
- Latest full workflow `48965112048` passed: Node tests 74/74, production build, browser smoke tests, Pages artifact upload, and deploy. No merge or push to `main` was performed.

### Next autonomous task

Continue the 104-field union audit from actual declarations. Prioritize `EffectSize | null`, `DensityKernel | string`, `ContrastMethod | readonly ContrastMethod[]`, `boolean | readonly string[]`, and `string | false | null`. Promote only cases whose aliases and element shapes can be proven lossless. Then update the generated inventory counts and this handoff again. Keep `number | readonly (number | null)[]`, nested arrays, mixed string/number arrays, and matrix/data-frame unions on JSON unless an editor can preserve their full semantics.


## API option Union audit — batch 1 (2026-12-12)

- Created `docs/API_UNION_AUDIT.md` with the complete baseline inventory: 104 unique method/option-key fields across 58 declaration types, including per-type counts and representative methods.
- Audited the pinned rStats.js 1.44.0 declarations for the high-value candidates and implemented safe controls for closed string-alias arrays (`ContrastMethod`, `AovEzEffectSize`, `RmaCorrectionTo`, `RmaMvStruct`, `XlsxColType`), open string alias `DensityKernel | string`, boolean/string arrays, boolean arrays, nullable string/false, number/string-literal unions, and imported `Sample` vector alternatives.
- Followed exact alias declarations from the v1.44.0 declaration files. `Sample` is explicitly `readonly number[] | Float64Array`; only after confirming this does the Studio map `number | Sample` to number-or-array and `boolean | Sample` to boolean-or-numeric-array. Mixed GroupLabel arrays remain JSON.
- Added tests for classification, metadata suggestions, the imported alias cases, a real `pwrTTest({ n: 20, d: "small" })` execution, and Playwright editing of string/boolean arrays.
- Latest pre-audit branch head `21d1547491586eb8ba0422a22f7b1fbc97d24e7c` failed workflow `48966657136` because `emmeans/contrast.interaction` generated as JSON instead of string-or-array. The alias resolver was corrected to follow the declaration alias and populate its suggestions even when the type classifier already selected the string-array editor.
- Implementation and documentation are committed in small checkpoints on `work/vue3-dashboard-foundation`; no changes to `main`, no PR merge.
- Latest audit documentation commit: `73685d3680f03f676fbf630149813485c68fa59c`. The full CI result for the latest branch head is still pending; do not mark this batch verified until Node tests, build, Playwright, and Pages deployment pass.

### Next
1. Check the Actions run for the latest branch head and fix all failures before continuing.
2. Inspect the remaining union types in `docs/API_UNION_AUDIT.md`, especially alias unions and mixed scalar/literal/vector types.
3. Add only declaration-proven, lossless editors; preserve JSON for heterogeneous arrays, tuples, callbacks, matrix/data-frame unions, and opaque types.
4. Re-run the generated metadata audit and update `docs/RSTATS_API_INVENTORY.md`, `docs/API_UNION_AUDIT.md`, `PROGRESS.md`, and `HANDOFF.md` with exact post-change counts and CI IDs.


## API option Union audit — batch 2 (2026-12-12)

- Added `numberStringOrArray` for a numeric scalar, declared string-literal choices, or numeric vector. Used for histogram `breaks` and plot histogram `breaks`.
- Added `stringOrArray` with numeric elements for closed string-literal/numeric-vector unions: `rmaMv.dfs`, `simSlopes.modxValues`, and `rlm.init` after verifying the imported `Sample` alias.
- Added declaration-resolved mixed literal selects for `LmerAnovaType | 1 | 2 | 3`, `GlmAnovaTest | false`, and `boolean | 0 | 1 | 2 | 3`. Select serialization preserves number, string, and boolean values.
- Confirmed `DistMethod | string` and `HclustMethod | string` are open-string contracts; GUI remains unrestricted and uses known values only as suggestions.
- Added Node metadata tests and Playwright tests for number/string/vector switching and mixed primitive selects.
- Exact unresolved contracts are documented in `docs/API_UNION_AUDIT.md`: heterogeneous `GeeId` and `GroupLabel` arrays, matrix/data-frame unions, family-name/spec unions, callbacks, tuples, nullable-element vectors, and nested matrices remain JSON.
- Full CI for the current latest head is pending. Do not update the inventory's final counts or mark this batch verified until Node tests, production build, Playwright, and Pages deployment pass.


## API option Union audit — batch 3 (2026-12-12)

- Confirmed `readonly [number, number] | readonly number[]` is exactly equivalent at runtime to a numeric vector because the tuple branch is a subset of the vector branch.
- Promoted `smoothing/bs.boundaryKnots` and `smoothing/ns.boundaryKnots` to numeric-array editors with numeric element controls.
- Added unit and metadata tests. CI for this latest change is pending.
- The preceding head `33f6a871b125f281239c8aa0daf190c6b23a83c5` passed Node tests, production build, browser suite, and Pages deployment in push run `48969669699`. The latest PR run was still completing its browser suite; recheck current-head CI before declaring final verification.


## API option Union audit — completed (2026-12-12)

- Completed the baseline audit of 104 unique JSON-union option fields across 58 declaration types from pinned rStats.js 1.44.0.
- Implemented and tested 50 lossless typed promotions. The two spline boundary-knot fields `bs.boundaryKnots` and `ns.boundaryKnots` were additionally collapsed from tuple-or-vector to numeric vector because the tuple branch is a strict subset of `readonly number[]`.
- Final generated inventory: **54 unique remaining JSON-union fields across 27 declaration types**, representing 58 raw union occurrences across overloads. The 54 fields are explicitly listed with reasons in `docs/API_UNION_AUDIT.generated.json` and `docs/API_UNION_AUDIT.md`.
- Option inventory: 2,932 option-field occurrences; 2,541 unique method/option-key fields; 18 nested-object fields; 255 generic JSON option kinds; six overload-kind conflicts.
- Remaining JSON unions are deliberately retained for nullable/mixed-element arrays, heterogeneous vectors, matrix/vector/data-frame alternatives, callbacks, fixed tuples and tuple/scalar alternatives, and string/object alternatives. No actual exported option declaration satisfies the strict discriminated-object-union rule.
- The generator now emits all remaining union fields in its audit output, not only six examples per declaration type.
- Latest verified implementation source head: `a678741c937e7a28e7431ccd01df2c0e887ebfa3`. Push workflow `48970036378` passed Node tests, production build, Playwright browser suite, Pages artifact, and deployment. PR workflow `48970039913` passed Node tests, build, and browser suite.
- Documentation-only finalization commits follow the verified source head. No changes to `main`; PR #1 remains draft and unmerged.

### Audit result

The 104-field audit is complete. Do not force the remaining 54 fields into homogeneous controls: the JSON editor is the lossless path until the UI has dedicated per-item union, tuple, matrix, callback, or structured-object editors.


## Next-session plan saved — 2026-12-13

- Added [`docs/NEXT_WORK_PLAN.ja.md`](docs/NEXT_WORK_PLAN.ja.md), a prioritized implementation and validation plan through release readiness.
- Union-type option audit is complete; no repeat work required.
- Baseline source HEAD `5db8ff3f3dfa01fe06eba2d2c5c578830e66fd7d` passed push run `48970439082` and PR run `48970443391`.
- Next: verify the newest branch head and CI, then continue API Workbench hardening at Phase 1A.
- PR #1 remains draft; do not merge or push to `main`.


## API Workbench Formula regression checkpoint — 2026-12-13

- Added a Node regression test proving the pinned `descriptive.quantile` declaration retains multiple overload signatures and the optional `probs` argument.
- Verified Formula semantics: omitting `probs` and explicitly passing `undefined` produce the same library-default result; an explicit probability vector matches a direct rStats.js call.
- Added a real rest-parameter execution test comparing `linalg.cbind` through area-qualified Formula syntax with the direct pinned-library call.
- Source/test commit: `8bdd8160ab4013af072964f5c3b1dc92e42e8263`.
- CI push run `48995288612` and pull-request run `48995293718`: Node tests and production build passed in both. Browser smoke tests were still running at this checkpoint; Pages deployment remains pending until the push workflow completes.
- Existing Playwright coverage already tests GUI/Formula optional-argument round-trip and real `cbind` rest-array GUI/Formula round-trip. The new Node tests add direct result parity.
- Next: confirm both browser suites and deployment; then continue Phase 1A with deterministic declaration-metadata generation/drift checks and audit remaining declaration/runtime edge cases.


## Phase 1A — generated metadata reproducibility gate (2026-12-13)

- Added a non-mutating `--check` mode to `scripts/generate-rstats-api-metadata.mjs`. It rebuilds metadata from the pinned `@numero-uno-jpn/rstats@1.44.0` declaration files in memory and byte-compares the expected output with the generated file; missing or stale output now fails with an actionable error.
- Added `npm run check:api` and chained it after `node --test` in `npm test`. The existing `pretest` hook first regenerates the ignored runtime metadata, so every normal test run now verifies both generation and deterministic reproduction.
- Existing coverage already checks all 17 declaration entry points against actual callable runtime exports, requires signatures for every runtime function, verifies overload/optional/rest metadata, and exercises inherited/nested option contracts. No duplicate runtime export inventory was introduced.
- Commits: generator `fe045facef199801a5868e75332e24ba2387b40d`; package/test integration `a531371a66c3fc62b57afade69d7e3ea5e5bbed3`.
- CI for latest HEAD `a531371a66c3fc62b57afade69d7e3ea5e5bbed3`: push run `48995679285`, PR run `48995683897`; both were queued at checkpoint. Earlier run on docs/test HEAD `194f8fc573993fe8407a99369f82b370e41620f4` had Node tests and build pass, with browser smoke still in progress. Do not mark this gate verified until latest push and PR workflows finish, including browser tests and Pages deploy.
- Next: confirm latest CI, then continue Phase 1A with declaration parser edge-case checks and move to Phase 1B's explicit `null`/`false`/`0` preservation and nested model identity tests. Keep JSON fallbacks for values that cannot be represented losslessly.

## Phase 1B — Formula安全性・入れ子モデル連携テスト (2026-12-13)

- `src/services/formula.js` のFormula object literal生成は `Object.defineProperty` を使い、`__proto__` を含むキーを通常の own data property として保持する実装であることを確認。`__proto__` / `constructor` / `prototype` がprototype pollutionを起こさない回帰テストを追加。
- `confint(lm(...))` の入れ子呼び出しでfit済みモデルをそのまま後続関数へ渡せることをNodeテストとPlaywrightテストで追加。直接実行した `confint(result)` との結果一致も検証。
- テストコミット `1f38e4ef741720f2e4753825db44a5f02c523cdb`、E2Eコミット `78ca018f02a239ba12a445cd0b52f1193f159ed6`。
- 最新コードHEAD `78ca018f02a239ba12a445cd0b52f1193f159ed6` のPush run `48996392448` は Node tests、build、Playwright、Pages artifact、deployすべてsuccess。PR run `48996397606` は Node tests、build、Playwright success（PR workflowではdeployはskip）。
- 現在のPR head `3a3b284702ad1b787690372f21156ab90502597b` は上記コードHEADにUI仕様書追加の1コミットのみahead。コード変更なし。
- 次: Phase 1Cへ進み、型付き入力コントロールの初期値・未指定・null/false/0・配列編集・JSON fallback・不正入力を宣言契約に照らして監査する。JSON経路の損失のない動作は維持する。


## Phase 1C — Record/Formula往復とprototype-sensitive key監査 (2026-12-13)

- ApiOptionFields.vue のRecord編集で、__proto__ を通常のown data propertyとして保存するよう Object.defineProperty を使用。ApiWorkbench.vue のネストしたoption path探索もown propertyだけを辿る。
- JSON/object/boolean型のoption更新もown data propertyとして書き込むよう統一し、prototype setter経由の意図しない変更を防止。
- Formula ASTからGUIへ戻す際のplain JSON判定に不具合を発見。文字列・真偽値にも Number.isFinite を適用していたため、文字列を含むオプションオブジェクトがJSON fallbackから {} に消えていた。型ごとの判定に修正し、有限数値・文字列・真偽値・nullを正しく保持する。
- Formula→GUIの復元はASTからJSON-compatible sourceを直接復元し、nested __proto__ キーも保持する。
- Playwright回帰テストでModelMatrix contrasts Recordの __proto__ をGUI→Formula→GUIと往復し、own property・値・通常のobject prototypeを検証。
- 最終検証HEAD efadb00c200b20b8b0f0c727d08f03d83b39ccd8: Push run 48999882328 は Node tests / build / Playwright / Pages deployすべてsuccess。PR run 48999886388 は Node tests / build / Playwright success（deployはskip）。
- 監査中に追加した一時診断コードは最終HEADから除去済み。テストを弱めず、失敗原因を修正して再検証した。
- 次: Phase 1Cを続け、typed unionのnull/false/0、array編集、JSON fallbackの不正入力・復旧動作を宣言契約と照合する。具体的な不具合が確認できたものだけ修正する。


## Phase 1C — Union branchとJSON fallback復旧検証 (2026-12-13)

- nullable unionのnull、nullable numberの0、boolean-or-array unionのfalseをGUI→Formula→GUIで保持するPlaywright回帰テストを追加。
- raw options JSONが不正な場合に実行時エラーを表示し、正しいJSONへ修正した時点で古いJSON validation errorを消すよう修正。修正前はJSONを直してもエラー表示が残る。
- 不正JSON入力→Run→修正後のerror recoveryをPlaywrightで検証。
- 最新検証HEAD 696f694455018e471d3127ad7275a60c668d58f7: Push run 49001834442 はNode tests / build / Playwright / Pages deployすべてsuccess。PR run 49001841407 はNode tests / build / Playwright success（deploy skip）。
- 次: Phase 1Cの残りとして、typed arrayの追加・削除・要素編集とFormula往復、nested JSON fallback、型不一致・空欄・非有限数値の扱いを監査する。


## Phase 1C — typed array編集・復元の検証 (2026-12-13)

- 数値配列の要素編集、Formula往復、GUI復帰後の再編集、要素削除をPlaywrightで検証。文字列配列もFormula往復を追加。
- 数値配列要素を空欄にしてフォーカスを外すと、UI表示だけ空になり、実際のoptions値は以前の数値のまま残る不整合を発見。配列コントロール双方（union array / typed array）でblur時に有効な既存値を表示へ復元するよう修正。
- 最新検証HEAD 94ac87e486259310d6c006d535a50063904afef8: Push run 49004132631 はNode tests / build / Playwright / Pages deployすべてsuccess。PR run 49004137740 はNode tests / build / Playwright success（deploy skip）。
- 次: Phase 1Cの残りの型付き入力・fallback境界を確認し、代表的なnested object/array/JSONの往復と不正入力回復を閉じる。その後、Phase 2の専門分析ワークフローの統計的検証へ進む。


## Phase 1C — nested JSON fallback境界の検証 (2026-12-13)

- GLMのlink（宣言型の競合によりJSON fallbackとなる項目）で、不正JSON入力→エラー表示→有効なJSON stringへの修正→エラー消去→Formula往復をPlaywrightで検証。
- 型付き数値配列・文字列配列の追加/編集/削除/Formula往復を検証。空欄の数値配列要素はblur時に直前の有効値へ表示を戻し、UIと実データの不一致を防ぐ。union配列と通常typed arrayの両方に適用。
- 最新検証HEAD 616f2b1685b09a06ccc15e8a7f250bbc3bbddeab: Push run 49004983177 はNode tests / build / Playwright / Pages deployすべてsuccess。PR run 49004987771 はNode tests / build / Playwright success（deploy skip）。
- 直前の別HEADでARIMA xreg E2Eの60秒待機が一度失敗したが、最新HEADのpush/PR両方で全ブラウザテストが成功。コード不具合ではなく当該テストの一時的な実行遅延と判断。
- Phase 1Cの代表入力契約（nullable/null、false、0、primitive arrays、record、nested object、JSON fallback、不正入力と復旧、Formula往復）のテストを整備。次はAPI Workbenchの残る型境界を確認してPhase 1の完了判定を行う。


## Phase 0 verification and Phase 1C boundary review — 2026-12-13

- Re-read `docs/NEXT_WORK_PLAN.ja.md`, this progress log, `HANDOFF.md`, `DEVELOPMENT_PLAN.md`, and the API union audit. The 104-field union audit remains complete and was not repeated.
- Verified the actual PR #1 head and branch target: `work/vue3-dashboard-foundation`, HEAD `e0a1e34a45c2ace590211a462aafd268d5325b26`; PR #1 is open, Draft, unmerged, based on `main`. No writes to `main`, no PR state changes.
- Latest-head push workflow `49007717674` and pull_request workflow `49007723672` both completed successfully on exactly `e0a1e34a45c2ace590211a462aafd268d5325b26`. Push workflow includes Pages deployment. This verifies Node tests (including `check:api`), production build, Playwright, and deploy at this head.
- Phase 1A: deterministic generated metadata check is integrated into `npm test`; the test script runs `pretest` generation, Node tests, then byte-for-byte `check:api`. The 17-entrypoint runtime/declaration reconciliation is already covered by existing tests and current-head CI.
- Phase 1B: safe Formula allowlist parser, prototype-sensitive object keys, nested fitted-model calls, optional/overload/rest behavior are covered by prior tests and checkpoints.
- Phase 1C boundary evidence at current HEAD: DataFrame/formula and previous-model GUI bindings are covered by `GUI formula and data bindings can feed a previous model into Formula mode`; nested `confint(lm(...))` has a dedicated E2E test; safe callback execution has a dedicated `integrate(x => Math.exp(-x*x), 0, 1)` E2E test; vector/matrix argument paths and matrix JSON fallback are covered; nested JSON, typed arrays, records, malformed JSON recovery, null/false/zero and prototype-sensitive keys have regression coverage.
- Remaining Phase 1C gap: file-byte argument control is implemented in `resolveArgument` as `Uint8Array(await file.arrayBuffer())`, but no committed E2E fixture currently proves successful file selection and byte delivery. The repository tree contains no binary reader fixtures. Do not declare Phase 1 complete until a safe synthetic/valid fixture or a focused byte-conversion test covers this path.
- Phase 0 is complete for current HEAD. Next action: close the file-byte argument test gap (prefer a small deterministic unit seam or a generated valid fixture, without committing user data); then reassess Phase 1 completion. After that begin Phase 2 priority 1 (descriptive/distribution workflows) with independent numeric reference tests, not by adding unvalidated catalogue entries.


## Phase 1C — file-byte argument conversion test (2026-12-13)

- Isolated the API Workbench browser File/Blob conversion in `src/services/fileBytes.js` and wired `resolveArgument` to the tested helper. The helper rejects missing/non-Blob-like values and malformed `arrayBuffer()` results, and returns a fresh `Uint8Array` without changing any byte.
- Added `tests/file-bytes.test.js`: verifies exact preservation of 0x00, 0x01, 0x7f, 0x80, 0xff; empty payload; missing input; malformed arrayBuffer return type.
- Commits: helper `d2ba1d8a420efef4ab01753cbed8e5016d4e619c`; component integration `ed467a7b78848bb4d9014c9cb18534b9889383fc`; tests `e89fa730346d1994266c1512aa5bf3992a68d2ad`.
- On test commit `e89fa730346d1994266c1512aa5bf3992a68d2ad`, Node tests and production build completed successfully in both workflows. Push run `49023343262` and PR run `49023347222` were still running Playwright browser smoke tests at checkpoint time; do not claim full CI success until both finish and push Pages deploy succeeds.
- This is a focused byte-conversion contract test, not a valid SAS/SPSS/Stata/XPT fixture test. Phase 1C can close only the API Workbench file-byte argument boundary after current-head browser CI passes; binary format fidelity remains Phase 4 work.

## Phase 2.1 — 記述統計・ワークシート表示の拡張 (2026-12-13)

- ワークシートの連続変数要約を拡張: N、欠損数、非数値数、平均、SD、中央値、最小値、Q1、Q3、最大値、IQR、MAD、歪度、超過尖度、Tukey 1.5×IQR fenceによる外れ値候補数。
- 要約関数に生データ列を渡し、missing/invalidのカウントが上流のfilterで失われないよう修正。専用のDescriptives解析でも同じ欠損情報を保持する。
- min/maxをspread引数から逐次走査へ変更。150,000件のベクトルで引数上限に依存しないことをテスト。
- 8言語すべてに新しい指標ラベルを追加し、locale completeness testを拡張。Playwrightで英語と日本語の表示を確認。
- 追加テスト: 欠損・無効値の区別、Tukey fence外れ値、単一観測、全欠損、150,000件、大きな要約表示と日英切替。
- 主なコミット: bc90ca1 (summary UI), 203d271 (large-vector-safe min/max), 6c2e46e (summary tests), be53e27 / a749422 (locale labels), dc554d7 (locale test), 1820e79 / 8acd1ad (E2E), 76917b9 (Tukey fixture correction), 8193145 (Descriptives raw missingness), 16657df (English labels correction).
- 途中の失敗と是正: 最初のTukey fixtureはIQRが広く外れ値を含まなかったため、9件の分布+極端値に変更。次のE2E失敗はブラウザ初期localeを英語と仮定していたため、テスト冒頭でenを明示。英語辞書に誤って混入したドイツ語ラベルも修正。
- 最終HEAD 16657dfdd372b5f8fc61b8deaa1b7747470f84a0: Push run 49026239182 はNode tests / build / Playwright / Pages deployすべてsuccess。PR run 49026243680 はNode tests / build / Playwright success（deploy skip）。
- このcheckpointは記述統計表示の完了を示す。分布適合、正規性検定、より高度な外れ値検定はPhase 2.1の残作業として継続する。Tukey fenceは探索的な外れ値候補ルールであり、正式な仮説検定ではない。

 
## Phase 2.1 — 正規性・分布診断の拡張 (2026-12-13, CI pending)

- Shapiro–Wilkをワークシート要約と専用Descriptives解析へ統合。n=3..5000、定数データをガードし、SciPy独立参照fixtureを含むテストを追加。
- p値の表示を改善。0.001未満を「<0.001」（localeに応じた小数点）とし、極小p値が0.0000と誤表示されることを防止。無効値は em dash。
- ChartBuilderの密度曲線に、標本平均・標本SDから得る正規参照曲線を任意表示する機能を追加。rStats.jsのdnormを利用し、破線でKDEと区別。これは正規分布への適合検定や最尤分布適合ではなく、比較用の参照曲線である。
- density / ECDF / Q-Qは既存のrStats.js plot API（densityPlotData / ecdfPlotData / qqPlotData）を使う。これらの可視化E2Eを既存テストで検証し、正規参照曲線のON/OFFと日本語UIを追加検証。
- 8言語すべてに正規参照曲線のラベル・説明を追加し、i18n完全性テストに含めた。
- 追加: tests/statistical-format.test.js（小さいp値、境界、locale、invalid）、Shapiro-Wilk独立参照・境界テスト。
- rStats.js 1.44.0の公開distribution APIを確認。distSummaryはあるが、一般的な標本からの分布パラメータ推定/fit APIは公開されていない。従って現時点で「分布適合」を実装済みとはしない。次は分布適合の代替候補・推定法を数学的に検討し、別途独立検証する。
- 最新コードHEAD: f5998547eca9161ffa3bc9cce40b11df61e04817。CI run push 49028336885 / PR 49028341079 は記録時点で queued/pending。先行runは新コミットでcancelled。完了結果をこのHEADで再確認すること。

 
## Phase 2.1 — 分布の最尤推定を追加 (2026-12-13, CI pending)

- 専用Descriptives解析に正規・指数・対数正規分布の最尤推定を追加。標本平均/母分散MLE、指数rate、対数データの平均/母分散MLEからパラメータを推定し、rStats.jsのdnorm/dexp/dlnormでlogLikを計算。
- AIC/BICを同一の観測値に対して算出し、推定パラメータ・対数尤度・AIC・BICを表示。候補間でAIC/BICが小さいことは相対的な指標であり、分布適合の証明ではない旨を明記。
- 指数分布は全値>=0、対数正規は全値>0の場合のみ計算。n<2、尺度推定値0、支持域外、有限でない尤度は明示的に unavailable とする。欠損・不正値は数えたうえで尤度から除外。
- SciPy参照値に対するパラメータ・logLik・AIC/BICのテストを追加。欠損/invalid、支持域、定数、標本数境界、engine API不足もテスト。
- 8言語でモデル名・表見出し・注意書き・非計算理由を翻訳。DescriptivesのPlaywrightで表と日本語の注意書きを検証。
- 現HEAD 96fb1884de4f2700e46bec80838052876f035ba8。この追加分のCI結果はこれから確認する。前HEAD d206e95e6f06ff0631454bf7f347c6fc1d73bac9 はPush run 49028397048（Node/build/Playwright/Pages deploy）success、PR run 49028401973（Node/build/Playwright）success。
- 注意: この候補群はNormal / Exponential / Log-normalのみ。Goodness-of-fit検定やKSの推定パラメータ補正、Weibull/Gamma等は未実装。適合度p値を表示しない。


## Phase 2.1 — 正規性検定スイートの拡張・入力監査 (2026-12-13)

- 専用Descriptivesとワークシート要約に、Shapiro–Wilk / Lilliefors / Cramér–von Mises / Shapiro–Franciaの4検定を表示。各検定の標本数条件を個別に扱う（SW 3–5000、Lilliefors >=5、CvM >=8、SF 5–5000）。
- すべての検定結果に検定統計量とp値を表示。rStats.jsが返す近似精度警告（CvMなど）を隠さずUIに表示し、8言語に翻訳。
- n、欠損数、無効値数を表示。欠損と無効値を分けてカウントし、検定から除外する。定数データは検定せず、標本数不足と区別して表示。
- 独立参照fixture（4検定）、標本数境界、定数、最大標本数、欠損/無効値、all-missing/all-invalidを追加。E2Eで4検定名と日英の注意書きを検証。
- 修正したCI失敗: 初回のmissing/invalid対応でrunNormalitySuiteのカウンター宣言が漏れ、Node testが失敗。実装を修正後、Node tests/build/Playwright/Pages artifactまでPush workflow run 49030321849 はsuccess。
- 同じHEAD 1b3df4b47370b00191c939266abff5e9c7333b0c のPR run 49030326410 は、既存E2E「fixed and automatic ARIMA use selected external regressors and future regressor values」が .forecast-comparison-results を60秒待ってtimeoutしfailure（他71件はpass）。エラーバナーは空。Push runは全てsuccess。新しいcommitで再実行し、再現性を確認する。機能テストを弱めて回避しない。
- 現在の次の実装候補: rStats.js grubbsTestを利用した単一外れ値検定。two-sidedを明示し、正規母集団仮定・単一外れ値のみ・反復検定には多重性問題があることを明記する。Tukey fenceの探索的候補数とGrubbsの仮説検定を混同しない。


## Phase 2.1 — Grubbs単一外れ値検定を追加 (2026-12-13)

- Descriptives専用解析にrStats.jsのgrubbsTestを統合。Studio側はtwoSided=trueを明示し、エンジン既定の片側検定を誤用しない。
- G / U統計量、両側p値、検定対象の最も極端な観測値を表示。解析n、欠損数、無効値数も表示する。
- n<3、定数データは検定不可としてガード。Tukey 1.5×IQRによる探索的候補数とは別の結果パネルに分離。
- 正規母集団仮定、単一外れ値検定であること、反復検定・除外には多重性の対処が必要であることを8言語で明示。
- 独立Student-t参照 fixtureでG=2.473484237348154、U=0.0011225677698320305、two-sided p=3.5380227585714637e-9を照合。欠損/invalid、n境界、定数、two-sided選択、API不足もテスト。
- 初回fixtureのStudent-t変換式の分母を誤ったためNodeテストが失敗。Grubbsの標準変換式に修正し、最新HEAD 7520b81a6ed53fd9b9c8d5abae90bbac2a5ca82eでPush run 49031212058 success（Node/build/Playwright/Pages artifact）、PR run 49031217313 success（Node/build/Playwright）。
- 次: Phase 2.1の分布診断を締めるため、欠損状況の可視化と分布診断結果の解釈・検証範囲を確認。次の基本検定ワークフローへ進む前に、記述統計・分布の完成条件を再評価する。


## Phase 2.1 — 欠損状況の可視化と全欠損列対応 (2026-12-13)

- Descriptivesに有効/欠損/無効の3区分を積み上げバーで可視化。件数は凡例にも表示し、色だけに依存しない。スクリーンリーダー向けaria-labelを付与。
- 有効な数値観測が0件の列でもsummarizeがエラーにせず、n/missing/invalidとnull統計量を返す。意味のない統計量を0として捏造しない。
- distribution fitもall-missing/all-invalidの入力でsampleSize unavailableを返すことをテスト。正規性・Grubbsも同じ入力でガードする。
- 8言語のmissingnessTitle / validObservationsを追加し、翻訳完全性テストに含める。E2Eで日本語の観測内訳、n、欠損、無効数を確認。
- E2E初回失敗はテストがlocaleを日本語に切り替えた後に英語ラベルを期待していたため。テストの期待値を実際の表示言語に合わせて修正。機能側の不具合ではない。
- 最新HEAD 59c1a64e6051558f0bdd5014ba96172ecfd9833d: Push run 49032211902 success（Node/build/Playwright/Pages artifact）、PR run 49032217360 success（Node/build/Playwright）。
- 次はPhase 2.2: t検定GUIを1標本・独立2群・対応ありに拡張。rStats.js tTestのmu/alternative/confLevel/paired/varEqualをGUIから指定できるようにし、欠損ペア処理・各モードのn・独立SciPy参照fixtureを追加する。


## Phase 2.2 checkpoint — t-test edge-case audit (2026-12-13)

- Work remains on `work/vue3-dashboard-foundation`; PR #1 remains Draft/open/unmerged. No writes to `main`.
- Existing implementation already wires one-sample, independent Welch/pooled Student, and paired t-tests into the GUI; result output uses the native rStats.js formatter for all eight locales. Browser tests cover mode switching, Japanese output, and sample counts. Independent SciPy fixtures cover one-sample, Welch, and paired modes.
- Audited `src/services/ttest-analysis.js` and fixed two input-boundary issues:
  1. Whitespace-only observation strings are now classified as missing, not coerced by JavaScript to numeric zero. Whitespace-only null-mean/null-difference values are rejected.
  2. Pooled Student tests now require at least two valid observations in each group. A pooled variance calculation with a singleton group is undefined; checking only the combined sample size could previously pass an invalid input to the engine.
- Added independent SciPy reference coverage for pooled Student t-test (t = -2.1908902300206643, p = 0.07098765432098762, df = 6), singleton-group rejection, whitespace missingness, and blank null-value rejection.
- Commits: service fix `fe7b4b5efaf50df8798e9229607873df229486b9`; tests `568fdaaf27e2017e0fc87d5d44593b1710a4f54a`.
- CI for exact HEAD `568fdaaf27e2017e0fc87d5d44593b1710a4f54a`: PR run `49034027525` queued at checkpoint. No push-event run was returned for this SHA; poll the PR run and inspect Node/build/Playwright results before marking verified.
- Next: inspect t-test UI/engine contract for alternative-hypothesis validation, zero-variance/identical samples, and Welch/pooled degrees-of-freedom reporting. Add reference and browser tests only where a concrete gap is found. Then proceed to ANOVA/post-hoc and effect-size workflows with independent references.


## Phase 2.2 checkpoint — t-test option and reference audit (2026-12-13)

- Extended the prior t-test edge-case checkpoint with explicit alternative-hypothesis validation. Only `two.sided`, `less`, and `greater` are accepted; unsupported spellings now fail clearly instead of being passed silently to the engine.
- Added independent SciPy one-sided reference checks for the same one-sample fixture: greater-tail p = 0.02051459927593976; less-tail p = 0.9794854007240602. Added an invalid-alternative regression test.
- Latest code/test HEAD: `138c33e85c9be28c99217bee486cb4a6981a150e` (service validation commit `741f768228ac81e1501761722b6decb30072843d`; one-sided fixture commit `408aaf89aaf8af922a196fb63af65331072a790f`; invalid-alternative test `138c33e85c9be28c99217bee486cb4a6981a150e`).
- CI: a PR run for intermediate HEAD `408aaf89aaf8af922a196fb63af65331072a790f` started but was cancelled before npm install/tests when the next test commit superseded it. No completed CI result is yet available for final HEAD; do not mark this checkpoint CI-verified. Trigger/inspect a fresh run and allow it to finish without pushing further commits.
- Next: first obtain a complete CI run for `138c33e85c9be28c99217bee486cb4a6981a150e`. Then continue Phase 2 with ANOVA/post-hoc/effect-size workflows, guided by the pinned rStats.js APIs and independent numerical fixtures.


## UI specification P0/P1 checkpoint — Research Notebook foundation (2026-12-13)

- Followed `docs/UI_SPECIFICATION.ja.md` (876 lines) and inspected the current implementation. Added `docs/UI_IMPLEMENTATION_GAP.ja.md` with a priority-ordered P0–P5 gap inventory and explicit non-goals for incremental migration.
- Baseline: App.vue already uses a three-column desktop grid, but the third inspector was only rendered on Data/Variables. Analysis pages used a result card plus a left-side 20-record history launcher. Records could be reopened for viewing, but not edited as document blocks. Dataset revision was global; persistence stored only dataset JSON in localStorage.
- P1 slice implemented:
  - Analysis pages now use the third pane as a Research Notebook; compact screens get a toolbar toggle and slide-in panel.
  - Analysis records have editable titles and research comments, separate from the engine result object.
  - Removed the arbitrary 20-record cap.
  - Added block duplication (new ID, independent deep-copied options), deletion, and move up/down.
  - Notebook records persist automatically in a separate localStorage key and are also included in the existing local Save project payload. Load strips notebook metadata from the canonical dataset object.
  - Added a pure `src/services/notebook.js` module and five Node tests for content updates, independent duplication, reordering, deletion, and rejecting edits to engine-owned fields.
  - Notebook labels are localized for en / ja / zh / ko / es / de / fr / pt-BR.
- Commits in this slice: gap inventory `6c639c3b0e05d1abd1d83647250f644c9c55ddd7`; Notebook UI `573760a56f7496b48fa1cc72621d90a1c38169ef`; compact-screen access `c0d0d97f410b68d0a0a33ef123eb6032cf0a91e9`; service/tests `16a523d2085d364bf0c1cd1129fa025cad5ec960` / `d97339dc33123d3c43de0d2eee3b4e8d1c1d30c7`; App service integration `2a6a181aff0c4521c43bf4db4e341f977f4fc2d0`. CSS commits `c15414896ccbdda0d553c89d78e84f30fcb488a9` (see actual GitHub commit metadata) and `28f6a75208a3c9c463354edc2aa3f2e1f4f9099e`.
- Current branch HEAD at checkpoint: `2a6a181aff0c4521c43bf4db4e341f977f4fc2d0`. PR #1 remains Draft/open/unmerged; no main writes.
- CI has not yet reported a completed run for this exact HEAD. A Pages Push run was seen for an earlier Notebook UI commit, but later commits superseded it. Do not claim the new Notebook slice is CI-verified until Node tests, build, and Playwright complete on current HEAD.
- Known remaining P1 gaps: selecting a past block does not yet restore its saved options into the configuration controls; full in-place rerun/edit is not implemented; chart blocks, rich text, captions, Notebook outline/search, and undo are not implemented. Do not mark P1 complete.
- Next: obtain a full CI run for current HEAD; add Playwright coverage for Notebook edit/duplicate/reorder/delete/reload; then implement option restoration for prior blocks and revision-safe in-place reruns. After P1, proceed to P2 selective dependency recomputation.


## UI specification P1 continuation — Notebook E2E and reload restoration (2026-12-13)

- Extracted immutable Notebook operations into `src/services/notebook.js`; the App now uses this tested service for title/comment updates, duplicate, reorder, and delete. Options are deep-cloned on duplication while the engine result remains shared/read-only.
- Added `e2e/dashboard.spec.js` coverage for creating a t-test block, editing title/comment, duplicating, reordering, deleting, and restoring the remaining block after reload.
- App startup now selects the most recent Notebook block after loading the saved Notebook cache, so the editor and saved result are immediately available after reopening.
- Latest code/test commit: `a847b7701cd2e16cb4f70b31ce64f7109d49f63c`; E2E test commit `2c8e805cdba5dcc0d3ffbdfbe28fff6d308fdd3e`; Notebook service test commit `d97339dc33123d3c43de0d2eee3b4e8d1c1d30c7`.
- PR #1 head now includes documentation checkpoint `43365231689a9e2497e9117dab1d0dd94f532015`; state remains Draft/open/unmerged.
- Verification: no status checks are currently attached to the latest code or PR head. The earlier Pages run `49035966659` for the first UI commit was cancelled before `npm test`, build, or Playwright. Current changes are therefore unverified by CI; do not describe them as passing. Need a fresh full workflow.
- Next: obtain a completed CI run; if green, move to restoring saved analysis options when selecting a prior block, then in-place rerun with execution/revision guards. If red, fix the specific failing step without weakening existing statistical tests.


## Research Notebook duplication fix — 2026-12-13

- CI run `49036270539` completed with Node tests and production build passing, but Playwright had 1 failure / 73 tests: duplicating a Research Notebook block left the list at one item. The failure was in the new Notebook E2E test; the other 72 browser tests passed.
- Root cause: `analysisHistory.value` is a Vue reactive proxy. The Notebook service deep-copies saved options with `structuredClone`, which throws `DataCloneError` when given Vue proxies. The UI now passes `toRaw(analysisHistory.value)` to the pure duplication service. This unwraps the reactive collection without weakening the deep-copy guarantee; the returned array is assigned back through the ref and becomes reactive again.
- Fix commit: `d5f81d69144ca799f3ceb827e4f755060966e7f8`. CI for this commit has not yet been observed; do not claim the fix is verified until Node/build/Playwright complete.
- Next: verify CI for the fix; then implement complete analysis-option snapshot/restore for historical Notebook blocks. Keep the pure service separate from Vue; restore only analysis controls, not UI/dataset refs. Preserve PR #1 Draft/open/unmerged and do not write to `main`.


## Research Notebook option restoration — 2026-12-13

- Expanded each new Notebook block's options snapshot from the former partial set (~92 fields) to all 231 analysis-control refs declared in src/App.vue. Dataset, locale, active section, selected-variable inspector, result/history, and transient UI refs are excluded.
- Added pure snapshotAnalysisOptions / restoreAnalysisOptions helpers in src/services/notebook.js. Snapshotting clones arrays/objects; restoration only updates known own keys and ignores unknown or missing keys. Three Node tests cover typed values, mutable-array isolation, partial restore, malformed input, and inherited keys.
- Historical block selection now restores its saved options. Playwright test changes t-test method and alternative, reopens the historical block, and asserts Welch / two-sided are restored before continuing duplicate/reorder/delete/reload checks.
- Browser test exposed Vue Proxy handling twice: duplication now passes toRaw(analysisHistory.value) (commit d5f81d69144ca799f3ceb827e4f755060966e7f8); restoration now passes toRaw(record.options) (commit 1bd09aba84b2cd3f9ad66cccae42df28d4ff49cb).
- Intermediate CI run 49037358848 passed Node tests/build but failed the new restore assertion because the options object still contained proxied nested arrays. That failure is addressed by the latter commit; do not treat the intermediate run as validation.
- Current code HEAD for validation: 1bd09aba84b2cd3f9ad66cccae42df28d4ff49cb. CI run 49037600927: Node tests, production build, and dist check passed; Playwright was still running at this checkpoint. Obtain its final result before claiming P1 option restoration verified.
- Next: if Playwright is green, implement in-place rerun of a selected Notebook block while preserving title/comment/order, with execution-ID and dataset-revision guards. Then implement dependency-aware selective recomputation (P2). Keep PR #1 Draft/open/unmerged and do not write to main.


## Revision-safe in-place Notebook reruns — 2026-12-13

- Added pure service operation replaceNotebookBlock. It only accepts result/options/revision/updatedAt fields, preserving block ID, title, comment, creation time, and list order. Node tests verify these invariants and that adjacent blocks retain identity.
- Added isNotebookExecutionCurrent, with Node tests for current, superseded execution IDs, changed dataset revisions, and changed analysis-spec revisions.
- Added a localized rerun action to the active Notebook editor (all eight supported locales). Rerun restores the selected block's saved settings and updates that same block instead of adding a new one.
- Every execution captures a monotonically increasing execution ID, dataset revision, and analysis-option revision. A deep synchronous watcher increments the option revision when any saved analysis control changes. Results/errors from superseded runs or runs whose dataset/options changed are discarded; a current stale run shows a localized retry message.
- Deleting the active block during a rerun invalidates that execution. The result replacement whitelist prevents accidental overwriting of title/comment/ID/order.
- Added E2E coverage: change t-test options after opening an old block, rerun, verify original options restored, one block remains, and title/comment remain unchanged. Existing duplicate/reorder/delete/reload assertions remain.
- Commits in this slice: service replace 513ec546edb0df74b0b7796dff087036f07548e4; replacement test 77325508a9bdd3fa12564e3bffdd6c2adb40b470; execution guard service 630c1e054ff8d158d92f0f0840f09154c3f506ff; guard tests e2d3923b6fdd452d1518a83b89c53db7438b2293; App integration ded17988feeb53af012fc0c96b113106b2f482d9; E2E 5c31f2b1f66a6d1e8b31fc143d892181a25ae773; active-block deletion cancellation 710e03b6116033361e0765e08e70f9f815961d6c.
- Previous CI run 49037600927 for option restoration was cancelled during Playwright; Node tests/build/dist check passed, but no browser-test conclusion. Cancellation occurred after follow-up commits superseded the workflow. No claim of full green CI.
- Next: run and inspect complete CI for this exact branch head. If green, move to P2 dependency-aware selective recomputation. If red, fix the failing assertion/behavior without weakening statistical or E2E tests. Keep PR #1 Draft/open/unmerged and do not write to main.


## Notebook rerun CI and selection-race guard — 2026-12-13

- Full CI run 49039804446 for code checkpoint 710e03b6116033361e0765e08e70f9f815961d6c completed successfully: npm test, production build, Playwright browser smoke tests, Pages artifact upload, and deploy all succeeded.
- Follow-up hardening commit cc2fdab30d00f36922ed1c6882bea124383795fb invalidates an in-flight analysis whenever the user navigates to another section or selects another Notebook block. This closes the case where identical options could leave the spec revision unchanged while an old completion steals the current selection.
- CI run 49040097264 for that follow-up: Node tests, production build, and dist check passed; Chromium install completed; Playwright was still running at the latest checkpoint. Verify its final result before treating the follow-up commit as fully validated.
- The full P1 target is not yet complete: Undo/Redo and explicit per-block stale/running/error/latest status presentation remain. Do not mark P1 complete yet.
- P2 design must follow UI_SPECIFICATION.ja.md sections 16.3–16.5: stable column IDs, row-set and metadata dependencies, schema dependency, conservative dataset-wide fallback for formula/dynamic analyses, revision-safe selective recalculation. Current Worksheet change event emits complete rows, so first compute a stable-ID diff rather than guessing dependencies from only the active editor.


## P2 dependency tracking foundation — 2026-12-13

- Verified rerun of CI run 49040097264: build job and deploy job both completed successfully. The build job passed npm test, production build, dist artifact check, Playwright Chromium browser smoke tests, and Pages artifact upload; deploy succeeded.
- Added `src/services/analysis-dependencies.js` with stable column-ID dependencies, stable-row-ID worksheet diffs, variable metadata/schema diffs, conservative dataset-wide fallback, dependency intersection, and stale-block invalidation.
- Dependency inference is deliberately narrow at this stage: descriptive statistics and t-tests can record explicit selected columns. Other sections, dynamic/formula analyses, missing/invalid IDs, and legacy blocks without dependency metadata fail closed to dataset-wide invalidation.
- Added `tests/analysis-dependencies.test.js` covering known/unknown dependency capture, cell/row/order diffs, missing row IDs, metadata/schema changes, selective intersections, and preservation of last successful results.
- Notebook records now persist `datasetId`, `dependencies`, and status. Re-execution refreshes dependency metadata while retaining user-authored title/comment and block identity. Worksheet cell edits and variable add/delete/rename/type/role changes, column reordering, and dataset import now pass through revision-aware invalidation; affected blocks retain their last result and display stale status.
- `src/services/notebook.js` now permits only explicit engine-owned dependency/status fields in replacement patches. UI stale indication uses dependency status rather than treating every older dataset revision as stale.
- This slice does **not** yet automatically rerun affected blocks. The next slice must implement safe background recalculation without mutating the currently selected analysis controls or allowing old async results to win. Extend proven dependency inference only when exact inputs are known; keep all other sections dataset-wide.
- Latest code commits include: dependency service 308d14dd619e44729c535f0f5c31eec78be357d5; tests e0f74084fb8a23fa9c30ffdf1cd9ffa7b1e2aff5; notebook persistence b4e285d7a025ab14df0d9249f51e1897572a0bc4; app invalidation a767e25e19bb027fd3e7ad2ad619ce70150eae5; stale UI d9f776cbb7a1bed1fb5dce0634b871235c584af2; notebook tests bcf3fcee9ca763e8889046f1cfda6cba35a83f36.
- P1 remains incomplete: Undo/Redo and a complete per-block running/error/latest status lifecycle are still outstanding. Keep PR #1 Draft/open/unmerged; do not push to main.


## Dependency-aware invalidation and block status checkpoint — 2026-12-13

- Expanded explicit dependency capture to descriptive statistics, frequencies, t-tests, ANOVA/rank tests, correlation/regression, meta-analysis families, network meta-analysis, survival, and selected time-series/forecast analyses. Formula-driven GLM/Cox and unproven sections remain dataset-wide. Required inputs must all resolve to stable column IDs; unset optional columns are ignored; time-series sections record row-order sensitivity.
- Worksheet diffs now report deleted row IDs as well as edited/added rows. Metadata/schema diffs remain keyed by stable variable IDs. A dataset without a stable ID fails closed to dataset-wide dependencies.
- Invalidation returns the affected block IDs and includes a deduplicating recalculation-queue helper. The queue is not yet connected to an automatic executor.
- Notebook blocks now show localized stale/running/error/latest states in all eight locales. Affected blocks retain their last successful result; the results pane no longer hides that result merely because it is stale. Errors are attached to the block, and data changes clear obsolete errors.
- Interrupted reruns restore their previous latest/stale status when the user navigates or selects another block. Data changes during a rerun mark the block stale and prevent the old result from being accepted.
- All ordinary data edits and metadata changes, import, and sample dataset replacement pass through revision-aware invalidation. Restoring a saved local project preserves its dataset ID when present.
- Added unit and E2E coverage for dependency intersections, optional/required inputs, stable row IDs, metadata/schema edits, queue coalescing, last-result preservation, unrelated-column non-invalidation, and row-add invalidation.
- CI runs 49042841920 and 49042950680 were superseded while the branch continued changing. Both passed npm test, production build, and dist check; browser smoke/deploy did not finish. Latest run 49043059936 was in progress at the checkpoint. Do not claim full CI green until a run on the final head completes Playwright and Pages deploy.
- Latest implementation commits include dependency model 308d14dd619e44729c535f0f5c31eec78be357d5; extended mappings 729a28a6ae1051db2d525550a54e3698c663d9b7; selective status UI bf45845bba635be01792db7b1b61ff14648a7516; interrupted-rerun handling e97d2ae1152ceaec35f615195b36a4f008657f13; queue helper 07c0f3bf5f9ee4c6bbb2c70f8218eb3c44474f47.
- Remaining P2 work: implement an isolated background executor that consumes affected IDs using immutable options and dataset snapshots, coalesces edits, and shares no mutable UI controls. Do not simulate background execution by changing visible section/option refs.
- P1 remains incomplete: data-edit Undo/Redo and a complete data-change audit trail are outstanding. Automatic selective recalculation is also not implemented. Keep PR #1 Draft/open/unmerged and do not write to main.


## Automatic selective recalculation and data Undo/Redo — 2026-12-13

- Refactored `runAnalysis` to support an isolated background execution context. Background reruns use an immutable dataset reference and a deep-cloned Notebook options snapshot; they do not change the visible section or analysis controls.
- Added a coalescing affected-block queue. Data/metadata edits mark only dependent blocks stale; affected blocks are recalculated sequentially. A running background calculation may complete across unrelated edits because its dependency status remains valid; relevant edits invalidate and requeue it. Dataset replacement cancels/clears the queue and deliberately does not replay old analyses against a different dataset.
- Queue handling covers foreground-run interruption, navigation, block deletion, data edits during execution, errors, and page reload. Interrupted persisted `running` states are restored to stale/latest before the queue resumes. Failed blocks retain the previous successful result and expose their error.
- Added bounded dataset Undo/Redo (30 snapshot transitions) with toolbar buttons and Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl/Cmd+Y shortcuts. Snapshots retain immutable dataset object references; undo/redo themselves go through normal revision/dependency invalidation. A new edit clears the redo branch. History is session-local and is not persisted across reload.
- Added Node tests for bounded undo/redo history and Playwright coverage for worksheet row undo/redo, selective invalidation, automatic background rerun, and preserving visible options while a background rerun uses saved Notebook options.
- Latest code changes include isolated execution context 678891d47c60dc561722a77f49c8099f2611f7f1; background queue 0801471695182dd5363b3adf5470ac5fb1f069a8; dataset history service b41038657ecf8974cc1bd32753e5125f45b26d03; toolbar/shortcut integration 9388c14db2e04c596f435f243a2addbd68ee8250; E2E undo/redo 5c08014404e01d7223c4b7f0679410c9985250d0; background error visibility 0db0948c88ca513ac84911df1e87856b7ac02ed5.
- CI run 49044493329 was the last observed run for the preceding head; npm test was in progress at checkpoint. A documentation commit will supersede it. Verify the newest head's full sequence (npm test, production build, Playwright, Pages deploy) before calling this checkpoint validated. Earlier runs on intermediate heads repeatedly passed npm test/build but were cancelled during browser setup/smoke due continued pushes.
- Remaining: data-edit audit log/undo labels and persisted undo history are not implemented. Dependency inference deliberately remains dataset-wide for formula-driven or unproven analyses. Review the new background E2E results before expanding inference.
- Keep PR #1 Draft/open/unmerged. No main push or merge.


## Fixed/live results and revision-aware data history — 2026-12-13

- Added fixed/live mode for Notebook blocks. Fixed blocks retain their last successful result and are excluded from automatic invalidation/recalculation. Unfixing a block with a newer dataset revision marks it stale and queues a recalculation only when it still belongs to the current dataset. A different dataset identity is never auto-replayed.
- Notebook records now distinguish `inputRevision` from `resultRevision`; the legacy `revision` field remains as a compatibility alias for input revision. Background runs can therefore report the snapshot they used and the current revision at which their dependency-equivalent result was accepted.
- Added bounded worksheet Undo/Redo (30 dataset snapshots) and coalescing for rapid worksheet edits within 400 ms so paste-like bursts can be undone as one transaction. New edits clear the redo branch. Undo/redo use the same revision-aware invalidation and automatic recalculation path.
- Added tests for all explicitly mapped analysis dependency families, fixed-block invalidation exclusion, dataset history branching/limits/transaction grouping, and E2E flows for fixed/live behavior and worksheet shortcuts.
- Latest CI run 49045534270 is in progress on head `6f15be09f37200acf866ce255e97f1d86941d8a9`; npm test/build/browser/Pages results must be checked before considering the implementation fully validated.
- PR #1 body was refreshed to describe the implemented Notebook, dependency-aware recalculation, fixed/live mode, and undo/redo. PR remains Draft/open/unmerged.
- Remaining: visible data-change audit log; decide on persistence of undo history; additional race/failure/reload tests; more exhaustive dependency metadata for weights/strata/clusters/transforms. Unknown/formula-driven sections remain dataset-wide by design.


## Local data-change history panel — 2026-12-13

- Added a visible local change-history panel to the worksheet workspace. It shows timestamps and non-sensitive summaries for the most recent undoable and redoable changes: changed row/column/metadata counts, schema/order changes, and dataset replacement. It deliberately does not duplicate cell values into the audit summary.
- Rapid worksheet edit transactions merge changed row/column/metadata identifiers into one summary; the panel is localized in all eight supported languages.
- The audit summary is session-local and bounded by the 30-transition undo history. It is not yet a persistent, full before/after audit log; project-level persistence and detailed value diffs remain open.
- Latest code commits for this slice: history summary capture 75ef5f134347b276e2e859064d6dc1de1d627f68; summary union 5b3aec48eb98872023f0ff5d2f680e71ac60c266; panel UI a536b2a2768181371b0de3b1a28567c93bcdeee8; audit-panel E2E 1952db417b3102325f1983bc9dfabb802069ecf5; accessible close control 4af5039c42da2525998e788333e3f0733182bb1e.
- CI run 49045979493 was in progress on the panel implementation head before subsequent changes. Verify a full new-head run including Playwright and Pages deploy; do not infer full success from earlier npm/build steps.


## Audit summary detail — 2026-12-13

- Change-history summaries now include the names of changed variables (including old → new on rename), while still omitting cell values. Rapid edit groups merge unique row IDs, column IDs, metadata IDs, and variable names rather than simply adding per-event counts.
- Added tests for merging unique changed variable names across coalesced transactions.
- Latest code commit for this refinement: 0a473e8ba2dd76416047f34d28ced6d2ce587398. The associated CI run 49046186307 had only just started at the last check; it is not yet a completed validation.


## Notebook recalculation and t-test validation — 2026-12-13

- Fixed stale Playwright selectors for current UI labels and exact Undo/Redo controls.
- Corrected pooled Student minimum sample size to match rStats.js v1.44.0: one observation in one group is allowed if total valid n >= 3; Welch requires at least two in each group. Added tests for singleton-group reference statistics, pooled df, minimum sample sizes, and zero-variance samples. Node tests/build pass on the current code.
- Three Notebook recalculation E2E cases remain unresolved (background re-run after worksheet edit; selective dependent re-run; unfix then re-run). A stale-record watcher did not fix them. Added dataset identity/status attributes and a Playwright diagnostic helper; CI workflow prints DOM error contexts.
- Current diagnostic CI at this checkpoint: push run 49049555915 and PR run 49049560525 on head 55e227459a84f833e13725d3e2833e8420f1e045. Both were in progress; check final logs before further changes.
- Next: inspect diagnostic last-state output. Compare Notebook record dataset ID with current dataset ID. If unequal, trace accidental dataset identity replacement; if equal, instrument queue pending/running/active/analysisStatus values and fix the queue. Do not weaken the cross-dataset replay protection.
- After queue E2E passes, finish t-test validation and implement one-way ANOVA using rStats.js v1.44.0 `onewayTest` (Welch default) with `gamesHowellTest` (Games–Howell default post-hoc), retaining an explicit classical equal-variance path.
- PR #1 remains Draft/open/unmerged. No `main` push or merge.


## Notebook diagnostic capture refinement — 2026-12-13

- The previous diagnostic helper did not capture the last state because the Playwright test timeout and inner poll timeout were both 30 seconds. Reduced the inner poll to 10 seconds and added a post-timeout DOM/localStorage snapshot (dataset ID, record ID/status/stale revision, stored Notebook records).
- Code commit: `25b5a4bdfc217453c60375610d5c4e6a25243fa1`. Latest push CI run `49049953403` was still in progress. Check for `Notebook diagnostics:` in the final log before the next code change.


## Notebook queue event trace — 2026-12-13

- Latest diagnostic snapshot: record and current dataset IDs match; record is non-fixed and stale at the current dataset revision. Queue ends idle with no pending IDs, so identity mismatch is not the cause.
- Added a bounded 24-event trace to the main-column diagnostic attribute, capturing dataset replacement/change, invalidated/recalculable IDs, enqueue/dequeue, queue guards, background run start/success/abort/error, and interruption. Code commit: `5a8a5ba6707a27ab0422234d603c8bcb1339426e`.
- CI run `49050982110` for that commit was queued/in progress. Inspect its Playwright failure JSON before further edits.


## Notebook queue root cause fixed — 2026-12-13

- Queue trace exposed a synchronous failure before background execution started: `structuredClone(initialTarget.options)` was receiving a Vue reactive Proxy and throwing. The queue caught the rejection, cleared its active state, and left the block stale.
- Fixed the clone input to `toRaw(initialTarget.options || {})` before `structuredClone`. Commit: `447bf77cbe0aa6d860c6f39dd5b049c904d0981b`.
- CI run `49051811928` was queued for this commit. Verify all three previously failing Notebook recalculation E2E cases. Then remove temporary queue diagnostics and rerun CI.


## Notebook queue verified; begin ANOVA — 2026-12-13

- Fixed the reactive Proxy clone failure with `structuredClone(toRaw(initialTarget.options || {}))`.
- Push CI `49051811928` and PR CI `49051815040` passed, including the previously failing three background recalculation E2E cases.
- Removed temporary queue tracing/DOM attributes and the experimental stale watcher. Kept the compact Notebook status assertion and CI failure-context output.
- Cleanup commit `c1769771aba6ad5abef297ccb6ce0375e3bddbfa`; PR CI `49052267153` passed, push build/browser job succeeded (Pages deploy was queued).
- Next: Phase 2.3 one-way ANOVA using Welch `onewayTest` + Games–Howell by default; add equal-variance classical ANOVA + Tukey path, input-quality counts, group summaries, pairwise result table, reference tests, and translations for all six supported locales.

## Phase 2.3 — Welch one-way ANOVA implementation slice — 2026-12-13

- [x] Added focused adapter tests for one-way ANOVA input validation, missing/invalid outcomes and groups, per-group minimums, group summaries, and pairwise result extraction.
- [x] Covered Welch as the default (varEqual:false) with Games–Howell post-hoc, explicit classical equal-variance mode with Tukey, and explicit no-post-hoc mode. Post-hoc is not silently suppressed based on the omnibus p-value.
- [x] Added an integration test invoking the pinned rStats.js tests area and checking Welch F/p and Games–Howell p-values against independent reference calculations.
- [x] Wired the ANOVA adapter into the analysis execution path and added GUI controls for variance model and post-hoc method. Tukey is only selectable for the equal-variance model; switching back to Welch automatically restores Games–Howell if Tukey had been selected.
- [x] Added group-level n/mean/SD summaries, missing/invalid/excluded-row accounting, and pairwise comparison output alongside native rStats.js formatted output.
- [x] Added Japanese, English, Simplified Chinese, Korean, Spanish, German, French, and Brazilian Portuguese translations for the new controls, explanations, sample information, and validation errors.
- Implementation commits: adapter tests 17cdd2c5, fixture corrections a296de63, validation assertions 138f9854, independent reference test 59934c09, UI integration 735bceb2, eight-locale translations cb655049, Tukey/Welch transition guard ade4ac65.
- Latest head: ade4ac6570ac9fbc87a03b20389afb7c3baa978b.
- CI run 49063171842 was in progress at this checkpoint; npm test had not yet reported completion. Do not call this slice verified until Node tests, build, Playwright, and Pages artifact/deployment finish successfully.
- Remaining in this phase: add Playwright coverage for Welch default, post-hoc selection, Tukey gating, and localized output; review ANOVA group summary calculations to ensure all statistical quantities are sourced from rStats.js rather than application-owned arithmetic; verify exact result formatting and pairwise orientation on real API output.
- Next: inspect the current CI result first. Fix any unit/integration failures, then add the ANOVA E2E flow. Keep PR #1 Draft/open/unmerged; do not write to or merge main.

## Phase 2.3 follow-up — real-engine validation and ANOVA UI — 2026-12-13

- [x] Replaced application-owned Welford mean/SD calculation with rStats.js descriptive APIs (`mean`, `sd`) for production group summaries; the adapter now receives the descriptive API explicitly.
- [x] Ran the real pinned rStats.js Welch ANOVA and Games–Howell path against independent reference values. Welch F=12 and p=0.07692307692307693; Games–Howell A-vs-C p≈0.0539910002769191.
- [x] Confirmed Games–Howell returns a lower-triangle matrix with `rowNames` and `colNames`; the adapter maps `group1` from the column and `group2` from the row. Corrected the reference test to match that documented matrix orientation.
- [x] Added an E2E test covering Welch/Games–Howell defaults, switching to classical/Tukey, automatic reset to Games–Howell when returning to Welch, group summary/pairwise tables, and Japanese labels.
- [x] Corrected the variance-model label in all eight locales.
- Latest code head: fcded003528c265fa0b80c1aeaf95493cf361752.
- CI run 49063833906: dependency installation, all Node tests, Vite build, and dist/index.html check passed. Chromium installation passed; Playwright browser smoke tests were still running at the checkpoint. The E2E addition is not yet verified until that step and Pages artifact upload finish.
- Next: inspect the browser smoke result; fix selectors or UI behavior if needed. Then add real-engine Tukey integration coverage, review singleton-group eligibility by model/post-hoc choice, and continue the next roadmap stage only after ANOVA is verified.

## Phase 2.3 — Tukey HSD and ANOVA boundary verification — 2026-12-13

- [x] Added real pinned rStats.js Tukey HSD integration coverage, checking the omnibus classical ANOVA and pairwise Tukey result against an independent studentized-range reference.
- [x] Verified the actual Tukey result matrix uses rowNames ['B','C'], colNames ['A','B']; the A/C comparison is the lower-triangle cell at row C, column A. The reported Tukey studentized-range statistic is 8 and p=0.0221882791202734 for the balanced reference fixture. The earlier hypothesized q value was incorrect; the independent reference was corrected to the standard Tukey denominator.
- [x] Confirmed rStats.js 1.44.0 onewayTest rejects a singleton group with RangeError: not enough observations, even in the classical equal-variance path. Retain the adapter's minimum of two valid observations in every group; do not relax it based only on theoretical pooled-variance degrees of freedom.
- [x] Added a browser E2E step that actually runs the classical/Tukey workflow (not merely selecting the option), then switches back to Welch and confirms Games–Howell is restored.
- [x] Added the validated ANOVA defaults, method gating, sample-size minimum, missing/invalid accounting, and pairwise output contract to docs/UI_SPECIFICATION.ja.md.
- Latest code/test commit before documentation: 435644c470bc38fec26fdfe0d13afc9ce2ce8e0b; spec commit: 7e153ac677cc9cad8885c34c68cec05c2e255f8b.
- CI run 49065094674 passed npm tests and build; browser smoke tests were still running at the time of this note. Earlier failed runs exposed incorrect assumptions in the new test fixture, not an implementation regression; see HANDOFF.md for exact details.
- Next: verify the latest head's complete push workflow (including the new Tukey E2E) and PR workflow. After ANOVA is fully green, proceed to the next Phase 5 workflow with the same adapter/reference/E2E gates; update plan and handoff as work progresses.

## Phase 2.4 — Correlation analysis workflow — 2026-12-13

- [x] Added a correlation adapter around the pinned rStats.js 1.44.0 corTest API, supporting Pearson, Spearman, Kendall, alternative hypotheses, Pearson confidence levels, rank-test exact/approximate selection, and continuity correction.
- [x] Added complete-pair filtering with separate missing/invalid pair counts, method-specific minimum sample sizes, and preservation of engine warnings for constant data and tied ranks.
- [x] Added independent numerical fixtures for Pearson coefficient/t/p/Fisher-z interval and exact Spearman/Kendall permutation p-values; added tie, missingness, invalid-value, and option-boundary tests.
- [x] Added GUI controls and result sample accounting, with eight-language translations. Pearson confidence level accepts any valid value rather than only preset percentages.
- [x] Added Playwright coverage for Pearson, exact Spearman, approximate Kendall with continuity correction, and Japanese labels.
- [x] Documented method defaults, inference options, pairwise deletion, sample-size requirements, and warnings in docs/UI_SPECIFICATION.ja.md.
- Correlation implementation commits: adapter 1f6e6be7, tests 5d5452c7, App integration f1e3fa60, locale translations 53ce6f1e, browser E2E 8ca36b57, boundary correction a391059e, confidence input 29508f27, specification 423199b7.
- CI for the intermediate correlation head 8ca36b57 failed because the new adapter test incorrectly expected a two-pair Kendall input to be rejected; rStats.js correctly accepts two pairs. The test now uses one pair to verify the lower bound. The latest head still needs full CI verification.
- Next: verify Node tests/build/Playwright/Pages for the latest head. Fix any integration failures, then proceed to nonparametric workflow validation (Wilcoxon/Kruskal–Wallis), including ties, exact-vs-approximate behavior, missingness, and group-size boundaries.

## Phase 2.5 — Wilcoxon and Kruskal–Wallis workflows — 2026-12-13

- [x] Added a nonparametric adapter for two-group Wilcoxon rank-sum and 3+ group Kruskal–Wallis analysis.
- [x] Wilcoxon GUI now exposes alternative, null location shift, automatic/exact/approximate p-value calculation, continuity correction and Edgeworth terms, Hodges–Lehmann interval, confidence level, and root tolerance.
- [x] Kruskal–Wallis GUI now exposes Dunn, Conover, Nemenyi, or no post-hoc comparison. Dunn defaults to Holm; Conover defaults to single-step; Nemenyi defaults to Tukey distribution. Available p.adjust methods and Nemenyi's tie-corrected chi-square distribution are exposed.
- [x] Added complete-row, missing-row, invalid-row, group-count, and per-group sample-size reporting; pairwise result table maps rStats.js lower-triangle rowNames/colNames correctly.
- [x] Added independent reference tests: Wilcoxon exact p=0.1 and one-sided p=0.05; Kruskal H=7.2 and p=0.027323722447292555; Dunn-Holm A/C p=0.021871074274606914; Conover single-step and Nemenyi Tukey checked against published rStats.js reference fixtures.
- [x] Added Playwright coverage for two-group Wilcoxon controls and three-group Dunn/Conover/Nemenyi/none workflows, including Japanese labels.
- [x] Added full method and option behavior to docs/UI_SPECIFICATION.ja.md.
- Latest unit-test/build run 49067727292: npm test passed; Vite build and static output check passed; Playwright browser tests were running at the time of this note.
- Earlier unit-test run 49067247218 found an incorrect Conover expected p-value in the test fixture; the fixture was replaced with the documented rStats.js reference data. The current run passes Node tests.
- Next: inspect Playwright results for the new correlation and nonparametric tests; fix any navigation or DOM selector issues. Then decide the next roadmap item after nonparametric workflows are green.

## Phase 6.1 — reproducibility metadata — 2026-12-13

- [x] Analysis records now persist rStats.js name/version, Studio version, execution locale, dataset ID, input revision, result revision, analysis options, dependencies, and created/updated timestamp.
- [x] Result screen displays engine and Studio versions, input dataset revision, execution timestamp, and saved locale. JSON export contains the full structured analysis record and provenance; copy remains localized formatted text.
- [x] Added tests tying the displayed rStats.js and Studio versions to the exact package.json dependency/version, and notebook update tests for preserving provenance fields.
- [x] Updated docs/UI_SPECIFICATION.ja.md and DEVELOPMENT_PLAN.md to distinguish implemented provenance from remaining seed capture, portable project snapshots, rerun comparisons, and richer export formats.
- Latest code head before docs: d5998dcf03607e9bdc463247fdaead26f01f5c1b; current plan checkpoint commit: 683d3e440b80f3e19e5aaf39a91312bc14364f09.
- CI run 49068749130 passed npm tests, Vite build, and dist output check; Playwright was still running at the checkpoint. Verify the provenance E2E and all prior analysis E2E tests on the final head before treating this slice as complete.
- Next: complete latest CI; then continue Phase 6 with portable project/provenance export and saved-result vs current-engine rerun comparison. Keep seed capture explicitly out of scope until a seed-setting contract exists.

## Phase 6.2 — versioned project snapshots — 2026-12-13

- [x] Added `src/services/project-file.js` with a versioned `rstats-studio-project` JSON envelope (schema v1), software provenance, locale preference, canonical dataset, and complete ordered Notebook.
- [x] Preserved dataset revision, variable/row stable IDs, typed values, missing values, analysis options/results/notes/order, analysis provenance, and bounded (30-transition) Undo/Redo history states.
- [x] Added deterministic migration from the legacy unversioned local project object, including stable IDs for older rows/variables that lacked them.
- [x] Future schema versions are rejected explicitly; local project data is no longer deleted when the app cannot read it.
- [x] Updated local save/load to use the versioned envelope. Added `.rstatsproj` export and validated import with atomic state replacement after parsing and dataset validation.
- [x] Added unit tests for round-trip fidelity, legacy migration, invalid structure, duplicate identifiers, and future-version rejection.
- [x] Added Playwright coverage for complete project + Notebook export/import and legacy local-project migration.
- Added eight-locale labels for project import/export/success/failure.
- Latest implementation commit before docs: `52967c1f6d46090d67973a4f193fc41afe81bd1c`; E2E commit: `3cef24a1ffbff4860a5da6ef7afd48da2178b6e2`.
- Validation must be checked on the final documentation commit, not inferred from earlier CI. Confirm Node tests, API metadata check, Vite build, all Playwright tests, and push Pages deployment.
- Next: fix any CI/browser failures at source. Then specify and implement saved-result vs current-engine rerun comparison without overwriting historical results; keep schema migration explicit and versioned.

### Phase 6.2 verification refinements

- Added project-history round-trip assertions: an Undo/Redo transition is serialized and restored with the complete before/after datasets.
- Added browser checks that imported project data replaces an edited variable schema, restored Redo remains usable, invalid imports are atomic, and future local schema data is preserved.
- Fixed the existing CSV import E2E selector to target the CSV input explicitly now that the page also contains a project-file input.
- PR workflow run `49072434275` exposed the selector collision and a brittle row-count assertion in the new project test. The test now changes the variable schema before import, then verifies the original schema and persisted Redo state after import.
- Latest code/test commit: `a02af4d911c74675fc20c2880f38fa8a93f1cca1`. Re-run all checks on the final documentation head; do not treat the earlier failed browser run as validation.

### Phase 6.2 — final verification — 2026-12-13

- Fixed the second remaining generic file-input selector in the Kruskal–Wallis CSV fixture; both CSV import E2E tests now explicitly target the CSV file input, not the new project input.
- Final code/test head: `fa9a5338fa71f55053d102d9ff63b0b78b102578`.
- Push workflow `49073090917`: npm install, npm test (including API metadata check), Vite production build, static dist check, all Playwright browser tests, Pages artifact upload, and Pages deployment all passed.
- PR workflow `49073094459`: npm install, npm test, Vite build, and all Playwright browser tests passed.
- This verifies schema v1 project import/export, legacy local-project migration, dataset/Notebook fidelity, persisted Undo/Redo history, invalid-import atomicity, future-schema preservation, and the existing app regression suite.
- Phase 6.2 is complete for the current scope. Remaining Phase 6 items are deterministic seed capture where supported, saved-result/current-engine comparison, and richer output formats. Detailed long-term audit history remains separate from the bounded 30-transition Undo/Redo stack.

## Phase 6.3 — immutable analysis input snapshots — 2026-12-13

- [x] Added `createAnalysisInputSnapshot`: captures the exact dataset revision, selected dependency columns (or the full dataset for conservative/dataset-wide dependencies), row identities/order, variable metadata, and dependency metadata.
- [x] Analysis options are now snapshotted at execution start and used consistently for execution and provenance.
- [x] Every new Notebook result stores its execution-time input snapshot. Notebook updates preserve this field.
- [x] Analysis JSON export prefers the saved execution-time snapshot, even when the Notebook block is stale or the current worksheet has changed; legacy records without snapshots retain the previous conservative reconstruction behavior.
- [x] Added unit tests for minimal-column capture, dataset-wide capture, immutability, invalid dependency metadata, and stale-analysis export.
- [x] Added Playwright coverage for exporting a stale analysis against its original 24-row input after the worksheet has been changed.
- Latest code/test commit: `097ef32c441ab2ab5fd6a3e99ffd87f3b8291143`. CI pending.
- Next: validate snapshots through background recalculation and project save/load, then implement current-engine rerun comparisons that create a new record and never overwrite the original.

### Phase 6.3 — E2E refinement and current checkpoint

- The first browser run found the Notebook inspector is unmounted while the Data view is active; the assertion was moved until after returning to the analysis view.
- Automatic recalculation can complete quickly, so the E2E test now fixes the saved analysis before editing the worksheet. It verifies the fixed record continues to export its original 24-row execution snapshot after the live worksheet has 25 rows. The unit test separately covers stale records with stored snapshots.
- Added project round-trip assertions that Notebook input snapshots survive `.rstatsproj` serialization and import.
- Latest code/test commit: `49fe36d88d050ea49063dc68e4eed45c0b684dbf`.
- On this commit, Node tests, API metadata checks, Vite build and dist check passed in push workflow `49074183567`; Playwright browser tests are still running. PR workflow `49074186746` is also running. Check these exact runs before proceeding.

### Phase 6.3 — validation completed

- Push workflow `49074183567`: npm tests, API metadata check, Vite build, dist check, all Playwright browser tests, and Pages artifact upload passed. The deploy job was cancelled after the subsequent documentation-only push; no application-code failure occurred.
- PR workflow `49074186746`: npm tests, API metadata check, Vite build, and all Playwright browser tests passed.
- Project round-trip tests verify Notebook input snapshots survive; fixed-result E2E confirms the original 24-row input snapshot is exported after the live worksheet is expanded to 25 rows.
- Latest code/test head remains `49fe36d88d050ea49063dc68e4eed45c0b684dbf`; latest documentation head is `c29dca95deaee58c69f2e000706f69aafd0bf2d4`.
- Phase 6.3 immutable input snapshot capture is verified. Continue with current-engine rerun comparison.

## Phase 6.4 — current-engine comparison core — started 2026-12-13

- [x] Added `src/services/analysis-comparison.js` for recursive structured comparison of saved and rerun results: exact numeric differences, field presence/type changes, array-length changes, full difference count, bounded displayed detail.
- [x] Added unit tests for equivalent results, numeric deltas, structural differences, truncation, and argument validation.
- Not yet integrated into the Notebook UI or `runAnalysis`; no CI has run on these two new commits yet.
- Latest service commit: `f0ea75b82d4de25bef437d146e49cdf0b5648a71`; comparison test commit: `0778ae69056cbd154ee41ca6555773cf00704800`.
- Next: add immutable dataset override to `runAnalysis`, create a separate fixed comparison block from the source record's `inputSnapshot.dataset`, store `comparisonOf` and comparison metadata, and show localized differences. Never modify the original record.

## Phase 6.4 — immutable current-engine comparison — implementation complete, CI pending

- [x] Added recursive structured result comparison with exact numeric, absolute, relative, type, presence, and array-length differences. The UI displays a bounded difference table and total count.
- [x] Added a comparison action for explicitly fixed Notebook results. Requiring a fixed source prevents the automatic recalculation queue from changing the historical source while it is being compared.
- [x] Reruns use a structured clone of the source record's execution-time `inputSnapshot.dataset`, saved options, and saved locale. They do not use the current worksheet.
- [x] Each comparison is a new fixed Notebook record with `comparisonOf`, comparison details, current engine/software provenance, and its own immutable input snapshot. The source record is not updated.
- [x] Added all-eight-locale comparison labels and explanatory text, responsive comparison table styling, unit tests, Notebook metadata preservation tests, and a Playwright test asserting the entire original record remains unchanged.
- Implementation head: `a17cf439a311098aa1b203045544a79292eebe65`.
- CI on earlier head `2d7e357a3a7a7dc68c9a31268ece63e30544c0dc` passed npm tests, API metadata validation, production build, and dist check; browser tests were cancelled by subsequent pushes. A fresh complete run is still required on the final head.
- Next: inspect final CI results and repair any E2E failures. Then add export/navigation support for comparison records and extend engine-version migration coverage.

## Phase 6.4 — final validation — 2026-12-13

- [x] Fixed the browser comparison action to unwrap Vue's reactive input snapshot with `toRaw` before `structuredClone`; this prevents a DataCloneError before the rerun starts.
- [x] Push workflow `49078451418` passed dependency audit, Node tests, API metadata check, Vite production build, dist check, all 86 Playwright tests, Pages artifact upload, and Pages deployment.
- [x] PR workflow `49078454927` passed dependency audit, Node tests, API metadata check, Vite production build, dist check, and all 86 Playwright tests. Pages deployment is correctly skipped for pull-request events.
- [x] Comparison E2E verifies a new fixed record is created from the original input snapshot and the complete source Notebook record remains unchanged.
- Verified implementation head: `a17cf439a311098aa1b203045544a79292eebe65`.
- Next: comparison-record navigation/export and explicit engine-version comparison display; add project-file and JSON export round-trip tests for comparison metadata. Then continue deterministic seed capture and output export formats.

## Phase 6.5 — deterministic ETS forecast seed capture — verified 2026-12-13

- [x] Added `analysis-seed.js`: cryptographically generated 31-bit seeds compatible with rStats.js `setSeed`, plus explicit seed-range validation.
- [x] Direct ETS forecasting generates a seed when the field is blank, passes it to `forecastEts`, and stores it in Notebook options and result randomness metadata. Explicit seeds are preserved and validated.
- [x] Rolling-origin forecast comparison generates/persists a seed whenever ETS is selected and passes the same seed to each ETS forecast call.
- [x] Result UI shows the seed and whether it was used for simulation or only recorded for analytic intervals. Seed fields expose the engine-supported range.
- [x] Added a direct rStats.js integration test proving seeded AAM simulation intervals reproduce exactly, plus a Playwright test proving an automatically generated seed is persisted and the same forecast intervals are reproduced on rerun.
- [x] Corrected the ETS restriction label key so the UI and test can explicitly disable restriction for a valid AAM simulation case.
- [x] Push workflow `49081275226`: dependency audit, Node tests, API metadata checks, production build, dist check, all 87 Playwright tests, Pages artifact upload, and Pages deployment passed.
- [x] PR workflow `49081279588`: dependency audit, Node tests, API metadata checks, production build, dist check, and all 87 Playwright tests passed; deployment skipped as expected.
- Latest code/test head: `6dbe698f5ce66934532a1181247662b821a655ad`.
- Note: the current TSCV workflow retains only ETS point forecasts (`forecast.mean`), not simulation intervals; its reported accuracy values are deterministic and do not depend on the forecast simulation seed. Add a seed only if a future TSCV output retains stochastic quantities.
- Next: add seed provenance to the export/project tests (already partly covered by generic result/option round-trip), then continue robust audit history and output export formats.


## 2026-12-13 — ARIMA external-regressor E2E timing investigation

- Investigated the red Push workflow on the previous head `4843a7ecf0acb05537feb061776820b11d4bcc67`.
- The same commit's PR workflow passed all 87 browser tests; the ARIMA external-regressor integration test completed in 50.2 seconds there. The Push workflow failed while waiting up to 60 seconds for the comparison results to appear. Its test-level timeout was 90 seconds.
- The test intentionally performs rolling-origin fits for both fixed and automatic ARIMA with two external regressors, then validates future regressor handling and result-table row counts. This is a computationally expensive browser integration test; the evidence points to CI timing sensitivity under parallel load, not a demonstrated xreg calculation defect.
- Increased only the Playwright test/visibility-wait budgets to 180/150 seconds. No statistical workload, expected output, row-count assertion, validation step, or production code was weakened.
- Change: `255d4f7c18492e543bad36875e652cee5a926370`.
- Pending: inspect the new Push and PR workflow runs. A green run must still include all browser tests; if this test remains slow or fails, profile the rolling-origin workload rather than relaxing its assertions.


### Follow-up correction — result visibility wait

- Review of the live branch after the first CI rerun showed that the test-level timeout had changed to 180 seconds, but the result locator still retained its original 60-second visibility timeout. The initial edit therefore did not fully implement the intended wait-budget change.
- Corrected the locator timeout to 150 seconds in `7255b1afe7dc01a3e510e002e3b63d8f74ae5c74`. The test-level timeout remains 180 seconds.
- The previous CI runs for `de9809d` are superseded by this test-only correction; verify the newest Push and PR runs on the current branch head before considering this issue resolved.


### ARIMA xreg E2E timing fix — final verification (2026-12-13)

- Final tested head: `6309db73b2cee46f19a712b57672cc9282e2d488`.
- E2E test timeout is 180 seconds; forecast comparison result visibility wait is 150 seconds. The workload and assertions remain unchanged.
- Push run `49085149514`: dependency audit, `npm test`, production build, dist check, Chromium install, all 87 Playwright tests, Pages artifact upload, and Pages deployment succeeded. The ARIMA xreg test passed in 1.1 minutes.
- PR run `49085154526`: dependency audit, `npm test`, production build, dist check, Chromium install, and all 87 Playwright tests succeeded. The ARIMA xreg test passed in 55.7 seconds. Pages deploy was skipped as expected for pull_request.
- Pages deployment reported success for version `6309db73b2cee46f19a712b57672cc9282e2d488`; environment URL: `https://numero-uno-jpn.github.io/rStats-Studio/`.
- PR #1 remains open and Draft; no merge or main-branch change was made.
- The failure was a CI timing limit on the long-running integration test, not a demonstrated calculation defect. Keep the fixed/auto ARIMA xreg, future-xreg, and row-count assertions intact.
- Remaining non-blocking CI warnings observed: large generated JS chunk warning and upstream Node/dependency deprecation warnings. Track these separately; do not mix them with the resolved E2E timeout.
- Next: continue the current planned work from the latest `HANDOFF.md`/Phase 6.5 checkpoint: audit-history enhancements, then CSV/TSV/SVG/PNG/PDF export fidelity and further analysis-catalogue coverage. First re-check branch HEAD and PR state because another session may advance them.


## Phase 6.7 — append-only dataset audit history (2026-12-13)

- Integrated the existing dataset audit service into all canonical dataset transitions: worksheet edits, row/column changes, variable metadata/order changes, dataset replacement, data import, Undo, and Redo.
- Audit records are appended independently of the bounded Undo/Redo stack. Undo/Redo create new audit events and do not rewrite earlier records.
- Project schema v1 now optionally carries `datasetAudit`; older v1 and legacy projects load with an empty audit log. Export/import validation bounds the log to the service limits and rejects malformed records.
- The Data workspace history panel shows the latest 20 audit events and bounded change details. The UI explicitly states that this local project history is not tamper-proof and is not a regulated audit system.
- All eight locales have audit-history translations. Tests cover changed-cell scoping, rename correctness, explicit project replacement, project round-trip, malformed records, locale completeness, Undo/Redo timeline, and project import.
- Performance: audit detail generation reuses existing worksheet/metadata diffs to restrict detailed value comparison to candidate rows and columns.
- Code/test head `64c77c9740723231085d3f9d50b6827cedfc5a57`: PR run `49085799521` passed Node tests, API metadata checks, production build, dist check, and all 87 Playwright tests. The new audit timeline and project round-trip E2E tests passed.
- Push run `49085796648` is pending behind earlier Push run `49085791083`; Pages deployment for this feature is not yet confirmed.
- Next: confirm Push CI and Pages deployment, then continue CSV/TSV/SVG/PNG/PDF export fidelity checks and analysis-catalogue expansion.


## Phase 6.8 — UTF-8 CSV/TSV export fidelity (2026-12-13)

- Added explicit UTF-8 CSV and tab-separated TSV downloads from the Data workspace. Both include a UTF-8 BOM for common spreadsheet compatibility and CRLF record separators.
- Export quoting now escapes the selected delimiter, double quotes, CR and LF for both formats. Null/undefined cells remain empty; numeric values are serialized without locale formatting.
- Text import now preserves leading/trailing whitespace rather than trimming user-entered text. Numeric parsing still trims surrounding whitespace and treats whitespace-only numeric cells as missing.
- Added unit coverage for TSV delimiters, embedded tabs/newlines/quotes, nulls, zero, numeric values and whitespace-preserving CSV/TSV round trips. Added browser download checks for both formats.
- CSV/TSV are data interchange formats and do not preserve worksheet metadata such as variable roles, labels, or declared types; use the versioned project export for full-fidelity project restoration.
- Next: run Node/API/build/Playwright checks, then add SVG/PNG chart export and print/PDF report workflow.


## Phase 6.9 — self-contained SVG and 2× PNG chart export (2026-12-13)

- Chart export now serializes a cloned SVG with explicit namespace, dimensions, and computed presentation styles inlined for independent viewing outside the app.
- Added 2× PNG export using an offscreen canvas with an opaque white background; SVG remains the vector option with transparent background.
- Added localized SVG/PNG export labels and a localized PNG conversion error across all eight supported locales.
- E2E checks the PNG download name and PNG file signature after generating a chart. The existing SVG download remains available.
- Next: verify the full CI on the export branch, then implement a print-friendly analysis report and browser Save as PDF workflow. PDF generation should not claim tagged-PDF accessibility unless actually verified.


## Phase 6.10 — print-ready analysis report (2026-12-13)

- Added a Print / Save PDF action to the current analysis result. It invokes the browser print dialog; users can select Save as PDF in the browser. No server-side or proprietary PDF generator is introduced.
- Print stylesheet isolates the results panel, hides navigation and interactive controls, removes screen-only card chrome, preserves readable preformatted output and provenance, and applies print margins and table/chart break rules.
- Eight locales have localized action labels. E2E mocks window.print and verifies the print media visibility contract.
- This is a browser-generated PDF workflow; tagged-PDF, PDF/UA, and accessibility conformance are not claimed.
- Next: verify all latest CI jobs and Pages deployment, then inspect multi-page chart/table pagination and add print preview refinements if needed.


## Phase 6.8–6.10 — export and print CI checkpoint (2026-12-13)

- Final code HEAD: ad49c18b7d275b3a5b6064f0bbb0317b8d4cc80b.
- PR workflow 49087760149: success (Node tests, API metadata check, production build, all Playwright browser tests).
- Push workflow 49087755565: success, including GitHub Pages artifact upload and deploy-pages job. No failed steps.
- Passing browser coverage includes CSV/TSV download and BOM/delimiter assertions, 2× PNG signature and filename, SVG export availability, print action invocation, and print-media visibility isolation.
- PR #1 remains open and Draft; no merge was performed.
- Next: inspect multi-page print pagination for long formatted output, wide tables, and diagnostic SVGs; add a clear printed dataset/analysis-configuration summary where the immutable analysis record exposes it. Verify keyboard/screen-reader behavior of print/export controls. Then proceed with analysis catalogue completeness.


## Phase 6.11 — printed report input summary (2026-12-13)

- Added a compact input provenance block to the analysis result panel, using the immutable analysis input snapshot rather than the currently edited worksheet.
- The block reports the captured dataset name, number of rows, and captured variable labels/names. It is omitted when a record has no valid stored input snapshot; it does not imply that missing inputs can be reconstructed.
- All eight locales are translated. E2E checks the captured demo dataset, row count, and variable names in the rendered report panel.
- Next: verify the print report on multi-page output, including wide tables and SVG diagnostics; check long names, Unicode, and page-break behavior.


## Phase 6.11 CI checkpoint (2026-12-13)

- Final code head 8fa3b19141141d071157b2b67dfe4ee57f809781 passed PR workflow 49088940112 and Push workflow 49088935583.
- Node tests, API metadata checks, production build, browser E2E, Pages artifact upload, and deploy-pages all succeeded.
- Browser coverage includes the captured input-summary panel and engine-provenance panel separately; the E2E selector was narrowed to avoid matching both provenance-styled panels.
- PR #1 remains open and Draft; no merge was performed.
- Next: add a real headless-browser PDF artifact assertion (not only window.print invocation), inspect multi-page print pagination, then continue analysis-catalogue completeness.


## Phase 6.12 — real PDF artifact and multi-page pagination test (2026-12-13)

- Print layout no longer absolutely positions the results card. The analysis grid is converted to a single-column print flow and the options sidebar is removed, allowing long output to paginate instead of risking first-page clipping.
- Added repeated table-header behavior, row break avoidance, and widow/orphan control for formatted output.
- E2E now creates a 180-line print fixture, calls Chromium's actual page.pdf() API, validates the PDF signature, and asserts more than one PDF page dictionary. This tests a real multi-page PDF artifact rather than only stubbing window.print.
- CI result pending.


## Phase 6.12 CI checkpoint — real multi-page PDF (2026-12-13)

- Final code head 7014910c5fdda6121e23989f466a45ed2fda195e passed PR workflow 49089914664 and Push workflow 49089911548.
- Node/API tests, production build, all Playwright E2E, Pages artifact upload, and deploy-pages succeeded.
- The E2E created an actual A4 PDF using Chromium page.pdf() with a 180-line fixture, verified the PDF signature, and confirmed more than one page. The fixture is removed before subsequent analysis assertions.
- Print layout uses normal document flow (not absolute positioning), hides the options sidebar, repeats table headers, and applies row / widow / orphan break controls.
- PR #1 remains open and Draft; no merge was performed.
- Next: return to analysis-catalogue completeness, starting with checking every advertised method's availability, option coverage, sample-size/edge guards, result rendering, and localization.


## Phase 2.2 catalogue audit — locale/search contracts and frequency table (2026-12-13)

- Added tests that every analysis category and method label resolves in all eight locales, all method IDs are unique, and every advertised search term finds its method.
- Catalogue audit found that Frequencies had a calculation path and unit tests but no dedicated structured result table in the UI. Added a table with category, count, percentage, valid n, and missing count; percentages remain based on non-missing observations.
- Added E2E coverage for the two-level clinical sample, exact row counts, and 50% proportions.
- Next: continue end-to-end review of every catalogue method's result rendering and option visibility, prioritizing methods with only generic formatter output.


## Phase 2.2 catalogue audit checkpoint (2026-12-13)

- Final code head 708d78c21c17b9ea7b0b98575da87eb709619ec9 passed PR workflow 49090976940 and Push workflow 49090972328, including GitHub Pages deployment.
- The new catalogue tests passed: every category/method label resolves in all eight locales, method IDs are unique, and every declared search term returns its method.
- Frequency results now render a structured table (category, count, percentage) with valid and missing counts. Browser E2E verifies Control/Treatment, n=24, and 50% per group.
- PR #1 remains open and Draft; no merge was performed.
- Next: audit the remaining result panels for methods that rely only on generic formatting; then check option exposure and validation for each method.


## Phase 2.2 — correlation result panel (2026-12-13)

- Added a structured correlation result panel alongside the native rStats.js formatted output.
- Pearson displays the coefficient, test statistic, p-value, and the engine-provided confidence interval. Spearman and Kendall display only the estimate, statistic, and p-value; no confidence interval is fabricated.
- Complete, missing, and invalid pair counts remain visible in the sample-information panel.
- Added all five new labels to all eight locales (en, ja, zh, ko, es, de, fr, pt-BR).
- Playwright coverage checks Pearson's four rows, rank methods' three rows, absence of rank-method confidence intervals, and Japanese labels.
- Code head before this checkpoint: a3de885d3d994b8cdba28e0898fbfb8df2a16950.
- Push run 49092707215 and PR run 49092710415: dependency install, Node tests, and production build passed; Playwright browser tests were still running when this checkpoint was written. Pages deployment is not yet confirmed.
- Next: confirm both workflows and Pages deployment. If browser tests fail, inspect the failing test and logs; do not weaken assertions. Then continue the catalogue audit, prioritizing regression's generic-only result output and verifying option/guard coverage.


## Phase 2.3 — structured linear regression results (2026-12-13)

- Regression now returns a dedicated `kind: 'regression'` result while preserving the engine's formatted output and diagnostic plot data.
- Added a structured coefficient table: worksheet variable name, estimate, standard error, confidence interval bounds, t statistic, and p-value. Coefficient intervals are calculated by rStats.js `confint` using the user-selected confidence level; aliased coefficients are explicitly marked not estimable.
- Added residual standard error, R-squared, adjusted R-squared, overall F statistic/p-value, observation count, and residual degrees of freedom.
- Exposed the intercept option and confidence-level control in the GUI; both are captured in notebook option snapshots for reproducibility.
- Added translations for all new regression controls/results in all eight supported locales.
- Added an independent numerical reference fixture for coefficients, standard errors, sigma, R-squared, adjusted R-squared, F test and 95% coefficient intervals. Added Playwright coverage for the structured table, translated labels, confidence-level default, and intercept toggle.
- Final code head: eb1e04045e3c54516d74426937bf95725fd13f4e.
- Push workflow 49095725449: npm tests, production build, Playwright browser tests, Pages artifact and GitHub Pages deployment all succeeded.
- Pull Request workflow 49095731153: npm tests, production build and Playwright browser tests succeeded.
- PR #1 remains Draft/open/unmerged; main was not modified.
- Next: add a formula editor to regression so multiple predictors and formula terms can be specified directly; preserve selector-based quick setup, clearly expose the v1…vN variable aliases, and ensure the formula and options are captured in Notebook snapshots. Then continue structured-output audit for nonparametric results and option coverage.


## Phase 2.4 — regression formula workflow (2026-12-13)

- Added a direct rStats.js formula editor to the regression form. Blank formula retains the selector-based quick path; a supplied formula takes precedence and supports multiple predictors and factor terms.
- Added an eight-language formula hint and an on-screen `v1…vN` alias map to the current worksheet labels.
- Formula and confidence/intercept settings are included in the saved Notebook options; the actual formula is also stored on the result. The intercept checkbox is disabled for a custom formula so the formula controls intercept semantics.
- Coefficient row labels now map plain and `factor(vN)` coefficient names back to worksheet variable labels, retaining factor level suffixes.
- Playwright test covers selector-based simple regression, confidence intervals, intercept toggle, Japanese result labels, and multi-predictor formula `v4 ~ v3 + factor(v2)` including human-readable coefficient names.
- Final code head: b072e8cd2964894309acc293fcb925cc9803f14f.
- Push workflow 49096691295: Node tests, production build, Playwright browser suite, Pages artifact and GitHub Pages deployment succeeded.
- Pull Request workflow 49096695378: Node tests, production build and Playwright browser suite succeeded.
- PR #1 remains Draft/open/unmerged; main remains untouched.
- Next: inspect and improve structured nonparametric results (Wilcoxon rank-sum and Kruskal–Wallis), including sample accounting, post-hoc rows, confidence intervals when available, and GUI option validation. Then audit regression GUI exposure of lm options (weights, naAction, contrasts and levels) without hiding formula capabilities.


## Phase 2.5 — structured nonparametric test results (2026-12-13)

- Added a dedicated results panel for Wilcoxon rank-sum and Kruskal–Wallis analyses.
- Both methods now show the named test statistic, statistic value, p-value and alternative hypothesis; Kruskal–Wallis also shows degrees of freedom.
- When requested, Wilcoxon shows the Hodges–Lehmann location-shift estimate and the engine-reported confidence interval/achieved confidence level. No interval or estimate is shown when the engine did not return one.
- Existing complete/missing/invalid row accounting, group counts, and post-hoc comparison tables remain intact; post-hoc warnings are surfaced.
- Added the Hodges–Lehmann estimate label in all eight locales and browser assertions for both Wilcoxon and Kruskal–Wallis panels.
- Code head: b05712a8c6b876ca0d6aa1c00301271493346c3d.
- Push workflow 49097284184: Node tests, production build, Playwright suite, Pages artifact and GitHub Pages deployment succeeded.
- Pull Request workflow 49097288353: Node tests, production build and Playwright suite succeeded.
- PR #1 remains Draft/open/unmerged; main remains untouched.
- Next: audit the remaining nonparametric GUI options against the rStats.js API, then expose the remaining linear-model options (weights, naAction, factor contrasts/levels) through GUI controls or formula syntax and test their notebook replay.


## Phase 2.6 — advanced linear-model options (2026-12-13)

- Exposed the `lm` weights option through a numeric continuous-variable selector; the selected worksheet variable is translated to the internal `vN` alias expected by the formula data frame.
- Exposed `naAction` choices `omit`, `exclude`, and `fail`.
- Added per-factor contrast selection for `contr.treatment`, `contr.sum`, and `contr.helmert`, plus comma-separated factor-level ordering. Empty and duplicate level entries are rejected before fitting.
- Advanced settings are captured in the Notebook option snapshot and passed to rStats.js `lm` without reimplementing model fitting.
- Added eight-language labels/help for the new controls and browser coverage for weighted multi-predictor factor regression, missing-value action, contrast and level order.
- Fixed an i18n parse issue caused by apostrophes in single-quoted locale strings; all locale files now parse in CI.
- Final code head: a1e734302006f5a445178fbe7b09bdbceda6a817.
- Push workflow 49098135754: Node tests, production build, Playwright suite, Pages artifact and GitHub Pages deployment succeeded.
- Pull Request workflow 49098139890: Node tests, production build and Playwright suite succeeded.
- PR #1 remains Draft/open/unmerged; main remains untouched.
- Next: add targeted regression tests for weights and `naAction` with real missing observations, then review whether factor level/contrast settings are validated against formula terms. Continue auditing other analysis families for structured result presentation and replay completeness.


## Phase 2.7 — regression option verification and missing-data semantics (2026-12-13)

- Added independent weighted least-squares reference coverage for formula-based `lm(weights: 'w')`.
- Added `naAction` reference coverage for `omit`, `exclude`, and `fail`, checking fitted row indices and the recorded `naAction` metadata.
- Important API behavior verified: `na.exclude` records the omitted row positions on the fit; the fit's raw residual/fitted arrays remain restricted to rows used. Row-wise padding is performed by the engine's extraction helpers, not by mutating those fit arrays.
- Added eight-language help text explaining the distinction among missing-value actions. When a fit actually drops rows, the structured regression result also shows the applied action metadata.
- Weighted factor-regression E2E continues to cover selected weights, `exclude`, `contr.sum`, and explicit level order; Notebook snapshots retain these options.
- Final code head: aefad21a2e0f6f4a448738459b2eaf9f2efec77b.
- Push workflow 49099102603: Node tests, production build, Playwright suite, Pages artifact and GitHub Pages deployment succeeded.
- Pull Request workflow 49099106822: Node tests, production build and Playwright suite succeeded.
- PR #1 remains Draft/open/unmerged; main remains untouched.
- Next: review whether factor contrast/level controls should include numeric variables explicitly wrapped with `factor()`, and test invalid level orders and missing-data behavior in the browser. Then continue the structured-output audit with GLM and survival analyses, checking result intervals and saved option replay.


## Phase 2.8 — factor option coverage and validation (2026-12-13)

- Factor contrast/level controls now cover all non-ID categorical worksheet variables, including numeric nominal/ordinal columns that the user explicitly wraps with `factor(vN)` in the formula.
- Added localized guidance explaining that contrasts and level ordering apply to factor terms and showing how to use `factor(vN)` for numeric categorical columns.
- Added pre-fit validation for empty and duplicate factor level entries, with a browser test confirming the localized error is shown.
- Added localized `naAction` guidance clarifying `omit`, `exclude`, and `fail`; when missing rows are actually removed, the applied action is shown in the structured regression result.
- Unit tests cover weighted least-squares coefficients against an independent fixture and the distinct `omit`/`exclude`/`fail` behaviors. The `exclude` fit retains omitted-row metadata while raw fitted/residual vectors remain on used rows; padding is a separate extraction behavior.
- Final code head: e288732cdd008a009ee8ee672de6f2966da5e632.
- Push workflow 49099634548: Node tests, production build, Playwright browser suite, Pages artifact and GitHub Pages deployment all succeeded.
- Pull Request workflow 49099639775: Node tests, production build and Playwright browser suite succeeded.
- PR #1 remains Draft/open/unmerged; main remains untouched.
- Next: add a structured Kaplan–Meier summary table (stratum, records, events, median survival with confidence bounds, restricted mean, warnings) alongside the curve and risk table. Then audit survival/Cox replay and result options.


## Phase 2.9–2.10 — Kaplan–Meier summary, survival/Cox replay, and interval labels (2026-12-13)

- Added a structured Kaplan–Meier summary table with stratum, records, events, median survival, median confidence bounds, restricted mean, and engine warnings; the latest dedicated E2E assertion commit before this work was `71cc4d7919d325fe56c8dfeec9949f510edff171`, whose Push workflow `49100103062` passed.
- Added a browser regression test that changes the Kaplan–Meier curve transformation and Cox options, verifies the exact Notebook option snapshot, reloads the browser, and confirms the selected controls are restored.
- Fixed a missing `globalPhTest` translation key in all eight locales; the Cox global proportional-hazards option had been rendered as a raw key.
- The first replay-test CI attempt exposed a selector mismatch (the visible robust-variance label includes “Use robust (sandwich) variance”). The test was corrected to target the actual localized label; no assertions were weakened.
- Cox forest and formatted-result confidence interval headings now use the actual selected confidence level rather than hard-coded “95%”. Dedicated `coxLowerCI` / `coxUpperCI` labels avoid changing the fixed-level labels used by meta-regression.
- Statistical fitting and confidence intervals remain delegated to rStats.js; Studio only displays the engine-produced interval values and selected level.
- Latest implementation/test head before this documentation update: `ad10e6cd1712c0beb53cee5abd68102eede6113e`. The first corrected replay run (`52bc63832d5adb37db5decbda9f010560b33ff2d`) passed Push and PR Node tests, production build, Playwright browser suite, and Pages deployment.
- The confidence-level label refinement and this additional E2E assertion are awaiting CI on the new head.
- PR #1 remains Draft/open/unmerged; `main` remains untouched.

Next: verify the new confidence-level label test in both CI workflows, then continue the structured-result and option/replay audit with GLM and other model families.


## Phase 2.11 — Survival curve group comparison (2026-12-13)

- Added a GUI control for the rStats.js `survdiff` G-rho weight exponent `rho` whenever a grouping variable is selected.
- The default `rho = 0` runs the log-rank test; `rho = 1` selects the Peto–Peto modified Gehan–Wilcoxon test; other finite values use the Harrington–Fleming G-rho family.
- Calls the engine directly as `api.tests.survdiff(time, status, group, { rho })`. The displayed table uses engine-returned group sizes, observed and expected events, chi-square, degrees of freedom, p-value and warnings. No test statistic, variance, degrees of freedom or p-value is calculated by Studio.
- Added a dedicated responsive comparison table, eight-language labels, and inclusion of the group comparison in copied/formatted Notebook results.
- Preserves backward compatibility: older Notebook records without the new `survivalRho` option replay as `rho = 0`; a blank/non-finite user entry is rejected.
- E2E coverage now checks the two-group log-rank result, the rho=1 test name, Notebook persistence/reload, and Japanese labels.
- Latest implementation/test checkpoint: `660cc039203d684a58acf171f1ec30d6e9be4dad`. CI is pending for this checkpoint.
- Previous completed checkpoint `d7f745b3fc713520e3e94b0e65c9875d0d443f76` passed Push workflow `49101999264` (including Pages deployment) and PR workflow `49102003916`.

Next: verify CI for this survival comparison feature; then continue the remaining survival workflow audit (stratified comparison, adjusted curves from Cox, and result/replay completeness) before moving to GLM.


## Phase 2.12 — Cox-adjusted survival curve (2026-12-13)

- Integrated rStats.js `survfitCoxph(fit, { confInt })` for formula-based Cox fits that support it.
- Uses the engine's default mean-covariate profile; the returned survival, confidence limits, risk counts, censor counts, median and warnings are reshaped only for the existing plotting component. No survival estimates, variances, or confidence limits are calculated in Studio.
- The adjusted curve uses the same confidence level selected for the Cox model.
- Formulae with `strata()`, `cluster()`, or counting-process `Surv(start, stop, event)` terms are explicitly reported as unsupported by the current rStats.js `survfitCoxph` contract; the Cox model and diagnostics still run normally.
- The reusable survival plot now supports a Cox-specific title and hides restricted mean time when the engine does not return it.
- Cox adjusted-survival median and confidence bounds are included in copied/formatted results; all eight locales have labels and unsupported/error explanations.
- E2E test: default stratified Cox formula displays the unsupported notice; removing `strata()` produces the adjusted curve, plot SVG, and one-row summary; Japanese labels are verified.
- Latest implementation checkpoint before this documentation update: `4fb2b8d4647cab330aea5face4fc52e1165e7609`; CI is pending.

Next: verify CI, then add explicit `newdata` covariate profiles for `survfitCoxph`, audit all GUI options for `survfit` (including confidence type/level, estimator, robust variance, restricted mean and scale), and document that stratified `survdiff` is not exposed until the engine supports it. Continue with GLM after survival completeness.


## Phase 2.13 — Full survfit option GUI and replay (2026-12-13)

- Exposed the supported `survfit` estimator options: `stype`, `ctype`, `robust` (auto/true/false), `rmean`, `confType`, `confInt`, and `scale`.
- Exposed optional start-time, subject-ID and case-weight variable selection; validates numeric start/weight variables, requires ID only with start time, rejects negative weights, and requires start < stop.
- Group comparison is suppressed when start times or case weights are selected because the current `survdiff` API does not accept those options; the UI explains why rather than displaying a misleading unweighted test.
- Advanced estimator/confidence controls are in a collapsible panel. All options are included in Notebook snapshots and restored on reload.
- Survival median confidence-bound labels now show the selected confidence level; Cox-adjusted survival bounds do likewise.
- Restricted-mean column is hidden when the selected fit does not return a finite restricted mean.
- E2E coverage verifies non-default survfit options persist/reload, selected confidence level appears in labels, and weighted grouped analyses suppress the unsupported comparison.
- Latest code/test checkpoint before this documentation update: `a1bf86962803ca3a560b8d2a8bdb6f3230c76a50`; CI pending.

Next: verify CI, then add editable `newdata` profiles to Cox-adjusted survival curves, and complete survival family API-option/replay audit before moving to GLM.


### Phase 2.13 verification

- Push workflow `49105233011`: all tests and build passed; Playwright passed; GitHub Pages deployment completed successfully.
- PR workflow `49105236521`: all tests and build passed; Playwright passed.
- The first E2E attempt timed out because the test hard-coded a column ID not present in the numeric-weight selector. The test now chooses an available numeric column; implementation behavior is unchanged. The corrected run passed.
- The custom numeric `rmean` limit and all option values are included in the persisted Notebook snapshot and reload assertions.


## Phase 2.14 — Cox adjusted survival profiles and complete survfitCoxph options (2026-12-13)

- Added an editable covariate-profile builder based on variables referenced on the right-hand side of the Cox formula. Numeric predictors use numeric inputs; categorical predictors use observed levels. Up to eight named profiles can be supplied; no profiles retains the engine's default mean-covariate curve.
- Profiles are converted to the formula's `v1...` DataFrame columns and passed to rStats.js `survfitCoxph` as `newdata`. The returned per-profile survival curves, confidence limits and median summaries are displayed; Studio performs no model prediction or survival calculation.
- Exposed all `SurvfitCoxphFitOptions`: `newdata` profiles, `confType`, `confInt`, and `times`. Requested evaluation times use the engine's `at` result; medians remain the engine's full-curve medians.
- Adjusted-curve plots intentionally omit censor marks and risk tables (they are profile predictions, not Kaplan–Meier strata); summary rows show profile, median and confidence limits.
- Explicitly disables adjusted curves for formula terms unsupported by rStats.js 1.44.0: `strata()`, `cluster()`, `offset()`, and counting-process `Surv(start, stop, event)`.
- Profile definitions and Cox-survival options are saved/restored in Notebook. All labels, validation messages and limitations are translated in eight locales.
- E2E covers default mean profile, two custom profiles, 90% confidence limits, evaluation times, Japanese labels, and Notebook persistence.
- CI: Push workflow `49107121941` and PR workflow `49107126217` passed unit tests, build and Playwright; GitHub Pages deployment succeeded.

Next: finish the survival-analysis API/option/replay audit (including any remaining competing-risk or multi-state surfaces supported by rStats.js), then proceed to GLM completeness and replay. Continue to use rStats.js for every statistical calculation.


## CI recovery — competing-risk chart selector (2026-12-13)

- Branch-head CI for `fe3999804d4cefd30c24f12f31fd720f48568620` passed npm tests, API metadata checks, production build and dist validation, but both Push run `49110315166` and PR run `49110319266` failed in the same Playwright assertion.
- Failure diagnosis from the job log: `.survival-plot-host svg` matched three SVG elements because the selector also matched nested SVG descendants; the chart itself rendered. No statistical calculation, plot-data adapter, or production UI change was needed.
- Corrected the E2E selector to target the direct SVG root (`.survival-plot-host > svg`) and explicitly select the first chart host. Commit: `eff9ccd6d79465e40b77c764b62a27786339513a`.
- New Push and PR workflows for this correction must be checked before marking the recovery complete. Do not weaken the assertion or change survival/cuminc calculations.
- Next: verify both workflows; then continue GLM option/result/replay audit and broaden plot/API workflows using rStats.js-native fit and plot-data APIs.


## 2026-12-13 — GLM completion and chart expansion

- Extended the GLM GUI to expose formula-fit options supported by rStats.js: prior weights, offset, NA action, factor contrasts, explicit factor-level order, starting coefficients, convergence epsilon and maximum iterations. Added quasi and negative-binomial families, quasi variance choices, negative-binomial theta and power links. The formula editor continues to support intercept control and custom terms.
- All GLM fitting, model-matrix construction, link/family handling and convergence remain in rStats.js. Studio only maps selected columns to the rStats.js DataFrame and validates option syntax/ranges.
- Added a dedicated Bland–Altman agreement workflow using `api.tests.blandAltman` and `plotApi.blandAltmanPlotData`, including method selection, difference direction, confidence level and package/exact agreement-limit intervals. Added plot and confidence-interval table.
- Added individual-observation Shewhart, CUSUM and EWMA workflows using rStats.js `qcc`, `cusum`, `ewma` and their plot-data APIs. No control limits, process sigma, CUSUM or EWMA statistics are calculated in Studio.
- Added localized labels for these workflows in all eight supported locales and Playwright coverage for the GLM options, Bland–Altman, and all three individual control charts.
- Verification on parent commit `cf726ab9b8d1287785a2c12d1dbe74e76a33edf0`: Push build + npm tests + production build + Playwright smoke tests + GitHub Pages deploy all succeeded; PR build + Playwright smoke tests succeeded. The suite had previously exposed two E2E assertions (Observable Plot figure's accessible SVG selector and a GLM test's assumed default link); both were corrected.
- Follow-up preservation fix: restored GLM's behavior of retaining a currently valid user-selected link when changing family; the negative-binomial E2E test now explicitly selects its log link. Latest commit `5acf954136b227a088c0ece8eb837a57fb30daee`; its fresh Push/PR workflows are pending at the time of this note. Do not treat the latest commit as fully verified until those workflows finish.
- PR #1 remains open and unmerged.

### Next implementation steps

1. Add optional profile-likelihood coefficient intervals via rStats.js `glmConfint` and sequential analysis-of-deviance tables via `glmAnova`; expose their supported tests and confidence/dispersion options in the GUI.
2. Extend quality control beyond individual observations: grouped X-bar/R/S charts and attribute p/np/c/u charts, with subgroup and size selection. Use rStats.js `qcc` and `qccPlotData` exclusively for statistics and limits.
3. Audit remaining rStats.js plot-data APIs for ROC/calibration, diagnostic, distribution and multivariate plots; prioritize charts with direct statistical interpretation and expose all relevant options.
4. Add E2E tests for Notebook snapshot/replay of the new chart and GLM options, then complete the full eight-locale UI audit.


## 2026-12-13 — GLM inference output completed

- Added optional profile-likelihood coefficient confidence intervals via rStats.js `glmConfint`, with selectable confidence level and LRT/Rao profile test.
- Added sequential analysis-of-deviance tables via rStats.js `glmAnova`, including default/Chisq/Rao/F/Cp/no-test selection and optional known dispersion.
- Added the CI bounds to the coefficient table and a separate analysis-of-deviance table. Failures in optional inference output are surfaced without discarding the fitted GLM result.
- Added eight-locale translations and E2E coverage for confidence-interval columns, the deviance table, advanced fit options and family variants.
- Latest code/test commit `32d8fe324816e6dedbb80230fcf9dc73581d848b`: npm tests, production build, Playwright smoke tests, Push workflow, PR workflow and GitHub Pages deployment all succeeded. One E2E selector was narrowed to the coefficient table after the ANOVA table introduced a second table with the shared base class.
- PR #1 remains open and unmerged.

### Next

1. Extend Shewhart control charts to subgroup data: X-bar, R, S and attribute p/np/c/u charts, with subgroup and size selection. All estimates and limits must remain in rStats.js.
2. Expose the remaining relevant qcc options (known sigma, manual limits, probability limits, and new-data monitoring where the dataset model supports it).
3. Audit remaining plot-data APIs for ROC/calibration, residual diagnostics, distributions and multivariate charts.
4. Test Notebook snapshots/replay for GLM inference and chart options in all eight locales.


## 2026-12-13 — Subgroup and attribute control charts

- Extended the Shewhart workflow from individual observations to grouped subgroups using the dataset's categorical subgroup column.
- Added grouped X-bar, R, S, p, np, c and u chart types; added g chart for individual event-interval data. For p/np, binary observations are counted per subgroup or pre-aggregated counts can be paired with a size variable. For u, subgroup defect counts can use an optional exposure/size variable.
- Added selectable qcc standard-deviation estimators, known custom process standard deviation, manual [LCL,UCL] limits, probability-limit confidence level, subgroup labels, run-length rule and moving-range width. Engine validates the chart-specific options.
- All subgroup statistics, estimates, control limits, and signal rules are calculated by rStats.js `qcc`; Studio only groups rows and prepares counts/sizes as data inputs. CUSUM and EWMA remain individual-observation workflows and are kept separate from subgroup mode.
- Updated the quality chart renderer for all qcc chart types and translated the controls/errors/titles in all eight locales.
- E2E coverage now verifies individual Shewhart, grouped X-bar, grouped p, CUSUM and EWMA. Latest commit `c1423160b18ec71ecce263e06100a20bc51f26d4`: npm tests, production build, Playwright smoke tests, Push workflow, PR workflow and GitHub Pages deployment all succeeded.
- Not yet exposed from qcc: phase-II `newdata/newsizes/newlabels` monitoring. Additional qcc type coverage (R/S/np/c/u/g) and Notebook replay verification remain.

### Next

1. Add phase-II new-data monitoring to Shewhart charts, with a distinct new-data variable/subgroup mapping and rStats.js `newdata/newsizes/newlabels`.
2. Audit and expose process-capability outputs if available in rStats.js; do not implement Cp/Cpk calculations in Studio.
3. Add E2E coverage for R/S/np/c/u/g charts, manual limits, custom sigma and probability limits; verify saved/replayed options.
4. Continue plot API audit for ROC/calibration, diagnostic, distribution and multivariate charts.


## 2026-12-13 — Phase-II monitoring and process capability

- Added phase-II monitoring data to Shewhart qcc workflows using rStats.js `newdata`, `newsizes` and `newlabels`. A separate numeric column can be selected as the new monitoring series; grouped charts reuse subgroup labels. The result view distinguishes phase-II points and reports their count.
- Added optional process-capability output for X-bar and individuals charts using rStats.js `processCapability`. GUI supports LSL, USL, target and confidence level; result view shows Cp/Cpl/Cpu/Cpk/Cpm estimates, confidence limits, expected and observed out-of-spec fractions.
- No process-capability index, expected defect fraction, or phase-II control limit is calculated in Studio; all remain in rStats.js.
- E2E coverage includes process capability, phase-II monitoring, subgroup X-bar and p charts, individual Shewhart, CUSUM and EWMA.
- Latest commit `5496d4f09c0b1f27521bb3225d8e000cb3c2328d`: npm tests, production build, Playwright smoke tests, Push and PR workflows, and GitHub Pages deployment all succeeded.
- Remaining qcc coverage: explicit E2E tests for R/S/np/c/u/g, phase-II subgroup attribute charts and Notebook replay of all qcc options.

### Next

1. Add E2E coverage for all supported qcc types and phase-II grouped monitoring, including missing subgroup/value/size cases.
2. Add Notebook snapshot/replay checks for qcc phase-II and process-capability options.
3. Audit remaining rStats.js plot-data APIs for ROC/calibration, residual diagnostics, distribution and multivariate plots.
4. Review all statistical workflows for option completeness and confirm Studio contains no statistical calculation beyond simple data preparation.


## 2026-12-13 — Control-chart coverage completed

- Expanded Playwright coverage to all exposed Shewhart qcc types: individuals, X-bar, R, S, p, np, c, u and g.
- Added phase-II checks for both individual and grouped X-bar data; added process-capability assertions for LSL/USL/target and capability-index output.
- E2E now also exercises individual CUSUM and EWMA after subgroup mode is cleared, verifying the UI resets subgroup-only state.
- Latest commit `18c7732617b9c52c0d82ab79c69ac88b6a340bba`: 96 Playwright tests passed; npm tests, production build, Push CI, PR CI and GitHub Pages deployment all succeeded.
- Remaining planned verification: Notebook snapshot/replay of qcc subgroup, phase-II and capability options; additional missing-data and invalid-size edge cases.

### Next

1. Add a Notebook persistence/replay E2E test for grouped X-bar with phase-II data and process capability.
2. Test missing subgroup labels, missing measurement/counts, invalid subgroup sizes, invalid binary p/np input and manual/probability limits.
3. Audit remaining rStats.js plot-data APIs for ROC/calibration, residual diagnostics, distribution and multivariate charts.


## 2026-12-13 — Notebook replay verification for quality control

- Added an end-to-end Notebook test that saves and reloads a grouped X-bar analysis with phase-II data and process capability, then re-runs the saved block.
- Verified that subgroup selection, qcc type, phase-II data column, LSL/USL/target, qcc newstatistics, and process-capability indices survive JSON persistence and re-execution.
- Latest commit f16867a1ea5ac2d89f01df7a6f5d4d569f21233f: npm tests, production build, all 97 Playwright tests, Push workflow, PR workflow and GitHub Pages deployment succeeded.
- The Notebook replay exercises the saved input snapshot and option set rather than relying only on live GUI state.

### Next

1. Add edge-case tests for missing subgroup labels, missing measurements/counts, invalid sizes, invalid p/np binary values, and manual/probability control limits.
2. Audit remaining rStats.js plot-data APIs and integrate high-value ROC/calibration, residual diagnostics, distribution and multivariate charts.
3. Review Notebook snapshot/replay for all newly added statistical options and ensure data-version provenance is visible.
4. Run an option-coverage audit against rStats.js API signatures; Studio must not calculate statistics itself.

## 2026-12-13 — エンジン版差分の再確認と次段階の安全策

- 作業再開時にGitHub上のrStats.js公開リポジトリを確認したところ、現行mainのpackage.jsonは `@numero-uno-jpn/rstats@1.44.3`。Studioのpackage.jsonは `1.44.0` に固定されている。
- これは直ちに更新すべきという意味ではない。StudioのAPIメタデータ生成・実行adapter・統計ワークフローは1.44.0を前提に検証されているため、無検証の依存更新は禁止する。
- 次のエンジン更新作業では、1.44.0→1.44.3の公開API・型宣言・plot-data API・結果構造の差分を監査し、互換性テストとNotebook再実行テストを通してから更新する。
- 現行Studioの管理図・Bland–Altman・生存曲線・回帰診断等の描画はrStats.jsの結果/plot-dataを描画レイヤーへ渡す構造を維持する。Studio側に統計計算を追加しない。
- PR #1はDraft維持、mainへの変更・マージなし。

## 2026-12-13 — rStats.js plot-data公開面の棚卸し

rStats.js 1.44.0の `src/entries/plot.ts` を確認し、公開plot-data APIを次の群に整理した。Studio側の搭載有無はカタログ・実装・Notebook再実行を照合して確定すること（エクスポートがあるだけで実装済みと判断しない）。

- 生存/診断精度: `survPlotData`, `cumincPlotData`, `rocPlotData`, `survTableData`, `coxphForestData`
- メタ解析: `forestPlotData`, `funnelPlotData`, `netgraphData`, `labbePlotData`, `baujatPlotData`
- 分布/探索: `qqPlotData`, `densityPlotData`, `boxplotData`, `ecdfPlotData`, `histPlotData`
- 回帰/時系列: `lmDiagnosticsData`, `coefPlotData`, `predictionBandData`, `acfPlotData`, `forecastPlotData`
- 多変量: `dendrogramData`, `biplotData`
- 推定周辺平均/順序回帰: `emmipData`, `emmPlotData`, `ordinalProbData`
- 品質管理: `blandAltmanPlotData`, `qccPlotData`, `cusumPlotData`, `ewmaPlotData`

優先監査対象はROC曲線、予測帯、係数プロット、分布図（QQ/density/box/ECDF/hist）、多変量（biplot/dendrogram）、推定周辺平均・順序回帰確率図。描画データはrStats.jsから取得し、Observable Plotは描画のみ担当する。ROC AUC、信頼帯、平滑化、クラスタ距離などをStudioで独自計算しない。

調査時点でrStats.jsのmainとv1.44.0の `src/entries/plot.ts` は同一blob SHAであり、少なくともこの公開エクスポート面では差分を認めなかった。依存全体の互換性が確認できたことを意味しない。

## 2026-12-13 — 統計計算のStudio内実装を是正

### 監査で判明した問題と修正

- `src/services/distribution-fit.js` が正規・指数・対数正規分布のMLEパラメータ推定、対数尤度、AIC/BICをStudio側で独自計算していた。rStats.js 1.44.0の公開APIには、この3分布の適合度推定を行う関数が存在しないことを宣言エントリーポイントで確認。
- 統計計算をStudioで代替実装しない方針に従い、上記の独自推定機能と結果テーブルを削除し、未対応の適合度推定を実装済みと誤認させないようにした。将来rStats.jsに適切な推定APIが追加された場合に再検討する。
- `summarize()` のTukey外れ値件数は、Studio独自の四分位範囲フェンス計算を廃止し、rStats.jsの `boxplotStats()` の返却値 `out` の件数を利用するよう変更。
- `test/rstats-service.test.js` を追加し、欠損・不正値の集計と外れ値件数がrStats.jsのboxplotStatsと一致することを検証。

### チャートAPI監査

- ChartBuilderにはヒストグラム、密度、ECDF、QQ、棒、箱ひげ、散布、折れ線、ROC、ACF、PACF、CCFが既にあり、ROCは `roc()` と `rocPlotData()`、分布図は各plot-data API、回帰トレンド帯は `predictionBandData()` を使用している。
- 回帰診断、生存曲線、Cox forest plot、Bland–Altman、品質管理、時系列/メタ解析チャートも専用結果コンポーネントに実装済み。
- 今回は重複するチャートを追加しない。次のチャート拡張候補は多変量解析ワークフローと `biplotData()` / `dendrogramData()` の専用UI統合。API Workbenchからの汎用呼び出しだけで、完成した分析ワークフローと見なさない。

### 次の作業

1. 最新HEADのNode tests/API metadata check、production build、Playwright、Push/PR CIを確認。新規rStats service testが成功すること。
2. Studio全体の統計演算監査を継続し、単純なデータ整形以外の推定・検定・分散・尤度・信頼区間・管理限界計算が残っていないか調べる。
3. `prcomp()` + `biplotData()`、`dist()` + `hclust()` + `dendrogramData()` を使う多変量ワークフローを追加する場合、入力変数選択、欠損行処理、オプション、Notebook保存/再実行、8言語、E2Eを一体で実装する。
4. ROC/較正についてはrStats.jsに較正曲線用の統計APIがあるか確認し、なければStudioで自作しない。

統計計算はrStats.jsへ委譲し、Studioはデータ整形・入力検証・描画・返却結果表示に限定する。

### 追加修正 — 大規模データでのrStats.js制約とテスト整理

- 150,000件の記述統計テストで、rStats.js 1.44.0の `boxplotStats()` が内部の大規模配列展開により `Maximum call stack size exceeded` を返すことを確認。
- Studioでは代替の外れ値計算を実装せず、この特定のRangeErrorに限り外れ値件数を `null`（UIでは「—」）として扱う。その他のエンジン例外は握りつぶさず再送出する。
- 削除した独自分布適合度機能を参照していた `tests/distribution-fit.test.js` も削除。rStats.js APIのない機能をStudio側で検証・提供しない。
- 次のCIでは、全Node tests/API metadata、build、Playwright、Push/PR両workflowを確認する。CIが通るまで次フェーズのコード変更を重ねない。


## 2026-12-13 — 多変量解析ワークフロー（PCA・階層的クラスタリング）

### 実装

- 解析カタログに多変量解析を追加。数値変数を複数選択し、PCAまたは階層的クラスタリングを実行できる専用GUIを実装。
- PCAはrStats.js prcomp() と biplotData() を使用。中心化、単位分散へのスケーリング、保持ランク、許容値、表示する主成分、biplot scaling、principal-component biplotを指定可能。
- 階層的クラスタリングはrStats.js dist() → hclust() → cutree() と dendrogramData() を使用。距離尺度、Minkowski p、linkage、members、kまたはh、hang、観測ラベルを指定可能。
- 欠損・非数値行のcomplete-case除外と行ラベル準備のみStudioで実施。距離、主成分、クラスタ、切断、プロット座標はStudioで再計算しない。
- Observable PlotはrStats.jsが返すplot-dataの描画だけを担当。PCA biplotと階層クラスタのdendrogramを専用結果コンポーネントに実装。
- 8言語（en/ja/zh/ko/es/de/fr/pt-BR）の解析UI、結果サマリー、図表ラベルを追加。
- Notebookには全GUIオプション、rStats.jsのfit/plot data、入力スナップショット、依存列を保存。行順も依存として扱い、変更時はstaleにする。
- NodeテストでrStats.js実APIへの委譲、complete-case除外、PCA biplot、cluster partition、dendrogramを検証。E2EでNotebook保存を含むPCA・クラスタの実行を追加。

### CI

- HEAD 3b7e99f4b359834d12cd9051da11223848dd3091 のPush workflow 49125289251では npm test と npm run build が成功。PlaywrightとPages処理は実行中。
- 同HEADのPR workflow 49125295546はNode tests実行中。Push/PR両方のPlaywright結果とPages deploy完了を確認してから次の段階へ進む。
- PR #1はDraftのまま。mainへのマージは禁止。

### 次の作業

1. Push/PR両workflowのPlaywrightを確認し、失敗時はerror-contextとログに基づいて修正。
2. PCA・階層クラスタのNotebook再実行、入力データ変更時のstale/自動再計算、プロジェクト保存・復元のE2Eを追加。
3. 多変量APIの残り（MANOVA、LDA、対応する予測・要約、対応分析、MDS、k-means、silhouette等）を個別の専用ワークフロー候補として優先順位付け。API exportだけで完成と判定しない。
4. rStats.jsの公開plot-data API（EMM/ordinal probability、calibrationの有無）とStudio統合状態を照合。
5. 統計計算の独自実装監査を継続。単純な入力整形・表示用計算以外の推定、検定、距離、分散、信頼区間、尤度をStudioに実装しない。


## 2026-12-13 — 多変量解析の図表拡張とCI完了記録

### 追加実装・修正

- 階層クラスタリングにrStats.jsの silhouette() を追加。シルエット幅の値と平均幅はエンジンの返却値をそのまま利用し、StudioはPlot.barYで描画するだけ。
- クラスター所属表、デンドログラム、シルエット幅グラフを同一結果ビューに表示。シルエット分析はGUIで有効/無効を指定可能。
- PCA・階層クラスタリングともにNotebook再実行をE2Eで検証。PCAの再実行で主成分スコアが再現され、クラスタリングでは距離尺度・結合法・シルエット設定が保存される。
- runAnalysisで使用するloadRStatsAreaのimport漏れを修正。
- 管理図のp/np/u chartにおけるサンプルサイズについて、欠損を除外したサブグループサイズが正の整数であることを実行前に検証。ゼロや非整数をrStats.jsに渡す前にエラー表示する。8言語のメッセージを追加。
- 以前の分布適合度MLE/AIC/BICの独自実装は削除済み。外れ値数もrStats.js boxplotStats()へ委譲済み。大規模ベクトルで同APIがRangeErrorを返す場合は、Studioで代替計算せず値を利用不可として表示。

### CI結果

コードHEAD a8637aff0ac39da7e2fa2bfb52c58e3df0a365fe に対して以下を確認。

- Push workflow 49126651110: 成功。npm test、production build、Playwright browser smoke tests、Pages artifact uploadまで成功。
- PR workflow 49126657164: 成功。npm test、production build、Playwright browser smoke testsが成功。PRイベントのためPages uploadはスキップ。
- 先行runの失敗はloadRStatsAreaのimport漏れと管理図のサンプルサイズ検証不足。両方修正し、再実行で全テスト成功を確認。
- PR #1はDraftのまま維持。mainへのマージは行っていない。

### 次の自律作業

1. k-meansワークフローを追加。rStats.js kmeans()、dist()、silhouette()を使用し、反復回数、nstart、アルゴリズム、中心数、再現可能なseedをGUI/Notebookに統合。クラスタ散布図はエンジンの割当と中心を描画する。
2. MANOVAの専用UIを追加。複数応答変数と説明変数をGUI/formulaで指定し、Pillai、Wilks、Hotelling-Lawley、Royの結果を表示。統計計算はMANOVA APIに委譲。
3. LDA、対応分析、MDSなどの多変量APIについて、plot-data APIの有無を確認して専用ワークフローを優先順位付け。
4. 回帰/GLMの較正図や順序ロジスティック回帰の予測確率図など、既存rStats.js plot-data APIの未統合箇所を調査。
5. 統計計算のStudio独自実装監査を継続。計算が必要な場合はrStats.jsへAPI追加し、Studioでは再実装しない。


## 2026-12-13 — k-means専用ワークフローと再現性検証

### 実装

- 多変量解析GUIにk-meansを追加。中心数、Hartigan-Wong/Lloyd/Forgy/MacQueen、最大反復回数、初期値の試行回数、乱数seedを指定可能。
- seedを空欄にした場合はStudioが再現可能なseedを生成し、Notebookの解析optionsとrandomness metadataへ保存。Notebook再実行では同じseedをrStats.js setSeed()へ渡し、cluster assignmentとcentersの再現をE2Eで確認。
- kmeans()のcluster assignment/centersを使用して、2変数のクラスタ散布図と中心マーカーを表示。距離行列とsilhouette()もrStats.jsで計算し、シルエット幅チャートと平均幅を表示。
- Studio側の計算はcomplete-case行選択、軸変数の割当、表示用ラベルに限定。k-means、距離、silhouette、乱数生成はrStats.jsへ委譲。
- k-meansのUI・Notebook・図表ラベルを8言語化。解析カタログ検索語にk-meansを追加。

### CI

- コードHEAD 055a966001741d3763983f1cb291d5af5bb092e9では、k-means散布図のE2E locatorがPlotのlegend swatchesも拾うstrict-mode問題を検出。
- locatorをPlot本体SVG（class prefix plot-）に限定。
- HEAD f4447889fb5acb29e7905efd6b4d0770da9898a8 のPush workflow 49128670428が成功。Node tests、production build、全Playwright smoke tests、Pages artifact uploadまで成功。
- 同HEADのPR workflow 49128676895も成功。Node tests、production build、全Playwright smoke testsが成功。PRイベントのためPages uploadはスキップ。
- PR #1はDraftのまま。mainへのマージは行っていない。

### 次の作業

1. MANOVA専用ワークフローを追加。複数の応答変数と因子/共変量をGUIとformula editorから指定し、Pillai、Wilks、Hotelling-Lawley、Royの検定結果をrStats.js manova()/manovaSummary()で取得する。
2. LDA専用ワークフロー。学習/予測、事前確率、判別スコア、混同行列などをエンジンAPIで表示し、利用可能なplot-data APIを調査。
3. 対応分析、MDSなどの多変量可視化を専用GUIへ統合。
4. 回帰/GLMの較正図、順序ロジスティック回帰の予測確率図など、既存plot-data APIの未統合箇所を調査。
5. 統計計算のStudio独自実装監査を継続。計算が必要な場合はrStats.jsへAPI追加し、Studioでは再実装しない。



## 2026-12-14 — LDA専用ワークフロー、判別スコア図、Notebook再現性

### 実装
- 多変量解析GUIに線形判別分析（LDA）を追加。群変数、数値説明変数、ランク許容値、事前確率、欠損値処理、判別スコア次元、leave-one-out交差検証を指定できる。
- 推定は rStats.js の `multivariate.lda()`、学習標本の判別スコアと事後確率は `multivariate.ldaPredict()`、交差検証予測も `multivariate.lda()` の CV オプションへ委譲。Studio独自の判別関数・確率計算・統計推定は実装していない。
- 判別スコア散布図（1次元の場合はLD1と群のドット図）、群別平均・事前確率・判別係数・事後確率・交差検証予測表を追加。図表の座標はエンジンが返すスコアを表示用に整形したもの。
- LDAのUI、要約、結果ラベルを英語、日本語、中国語、韓国語、スペイン語、ドイツ語、フランス語、ポルトガル語（ブラジル）に追加。
- NotebookへLDAの解析条件を保存し、再実行で判別スコアと交差検証予測が一致するE2E検証を追加。

### 検証と修正
- Node unit tests（`npm test`）成功。LDAのfit、欠損値処理、予測スコア、事後確率のエンジン委譲を確認。
- Production build成功。
- 最初のPlaywright E2Eで、LDAだけが多変量要約のローカライズ分岐から漏れ、内部fitオブジェクトがそのまま表示される不具合を検出。LDAを `formattedByLocale` の多変量要約分岐に追加（commit `e39c263b80dabe2be6225d33d1a3dfd0762345cc`）。
- 修正後のPush/PR CIでNode testsとbuildは再度成功。Playwright smoke testsの最終結果はこの記録時点で実行中のため、完了後に確認すること。

### 残作業
- LDAのnewdata予測とnaAction: excludeは実装済み。Playwrightでの最終確認を継続する。
- CAと古典的MDSの専用GUI・図表・Notebook統合は実装済み。CAの補助行/列など残りのAPIオプションを評価する。
- 回帰/GLMの較正図、順序ロジスティック回帰の予測確率図など、既存plot-data APIの未統合箇所を調査する。
- Studio側に残る統計計算を継続監査し、必要な計算はrStats.jsへ委譲する。


## 2026-12-14 — LDA拡張、対応分析（CA）、古典的MDS

### LDA追加修正
- 新規観測値を複数行入力し、説明変数の選択順で multivariate.ldaPredict() に渡す外部予測機能を追加。予測クラス・事後確率・判別スコアはrStats.jsの返却値を使用。
- naAction: exclude のGUI選択と、欠損行を除外した後の予測結果と元データ行IDの対応付けを追加。
- 外部予測テーブルをLDA結果パネル内へ移し、英語ラベルを補完。E2Eで発見した表示不具合を修正。

### 対応分析（CA）
- 2つのカテゴリ変数から度数表を構成し、multivariate.ca()、caSummary()、caCoord() に処理を委譲。
- GUIで行・列変数、欠損値のomit/fail、保持次元数、座標スケーリング方式を指定可能。
- 行・列カテゴリの対応マップ、主慣性（scree）図、行カテゴリ・列カテゴリの要約表を追加。
- 結果要約・UI・図表ラベルを8言語対応。解析条件・座標・要約をNotebookに保存し、再実行可能。

### 古典的多次元尺度構成法（MDS）
- multivariate.dist() で距離を作成し、multivariate.cmdscale() で座標・固有値・GOF・Cailliez加法定数を取得。Studio側で距離計算、固有分解、座標変換を実装していない。
- 距離尺度（Euclidean、Maximum、Manhattan、Canberra、Binary、Minkowski）、Minkowskiのp、次元数k、Cailliez補正、二重中心化距離行列の返却をGUI化。
- MDS配置図、固有値表、2種類のGOF、加法定数を表示。8言語対応とNotebook再実行用の条件保存を追加。

### 統計計算の境界
- CAの度数表集計、MDS/LDAの入力整形・欠損行選択・ラベル付けだけをStudioで実施。推定、距離、座標、固有値、適合度、判別予測はすべてrStats.jsに委譲。
- rStats.js はread-only。Studio側の独自統計計算は追加していない。


### CA APIオプション拡張
- 補助行・補助列を1始まりのカテゴリ番号で指定し、rStats.jsのca()へ suprow / supcol として渡す。
- 横軸・縦軸に表示する次元を選択可能。縦軸を空欄にした場合は、第2次元があれば自動選択し、1次元しかない場合は1次元マップにする。
- 選択次元・補助カテゴリをNotebookへ保存。入力検証は番号・重複・範囲などの検証に限定し、CA計算はすべてrStats.js。
- 補助行・列、次元選択のunit testを追加。8言語のラベルと説明も追加。

### 検証状況
- Push workflow 49169024396：Node tests、production build、Playwright browser smoke tests、GitHub Pages artifact uploadまで成功。
- PR workflow 49169028640：初回のChromium依存インストールでMicrosoft package feedが403を返したため、失敗jobを再実行。再実行ではNode tests、production build、Playwright browser smoke testsがすべて成功。
- CA/MDS/LDAのNotebook再実行E2E、CA補助行・列と次元選択のunit test、8言語キー検査を通過。
- PRはDraftのまま。mainへのマージは行わない。

### 次の自律作業
1. 回帰・GLMのrStats.js APIとStudioの表示を照合し、較正図・予測確率図などの未統合plot-dataを補う。
2. Studio全体の統計計算監査を継続し、推定・検定・距離・座標変換・尤度・信頼区間を独自実装していないことを確認する。
3. 各解析でrStats.jsの有用なオプションがGUIまたはformulaで指定できるか確認し、Notebook再実行・データ版管理を含めて検証する。


### 2026-12-14 完了記録：回帰診断・較正図・順序ロジスティック回帰

#### 回帰・GLMの図表
- 線形回帰の診断図はrStats.jsの `lmDiagnosticsData()` を使用。残差、レバレッジ、Cook距離、Q-Qなどの統計量をStudio側で再計算しない。
- 線形回帰の較正図は、rStats.jsの `fittedValues` と `residuals` から観測値を復元し、較正平滑化はrStats.jsの `lowess()` に委譲する。欠損除外後もfitの行対応を維持する。
- GLMの較正図はfitが返す `y` と `fittedValues` を使用し、平滑化は同じくrStats.jsの `lowess()` に委譲する。
- 重要な修正：Studioの `loadRStats()` は各領域APIを `api.core` にフラット結合するため、`rs.descriptive.lowess` ではなく `rs.lowess` を呼び出す。これにより線形回帰・GLMの較正図で発生していた未定義参照を解消。

#### 順序ロジスティック回帰
- 推定・要約はrStats.jsの `polr()` / `polrSummary()`、カテゴリ別・累積予測確率の図データは `ordinalProbData()` に委譲。Studio側で尤度、係数、閾値、予測確率を計算しない。
- GUIでリンク関数（logistic / probit / cloglog / loglog / cauchit）、応答・説明変数、欠損処理、重み、offset、初期値、反復上限、相対許容誤差、factor levels、contrasts、formula、図の変数・確率種別・点数・数値範囲・固定値を指定可能。
- 順序応答の水準順がデータに定義されていない場合に備え、8言語の順序指定ガイドを追加。データセット切替時は応答・説明変数・図の変数・関連オプションを再初期化し、無効な変数IDを残さない。
- 3水準のSeverityサンプルを追加。カテゴリ説明変数はformula内でfactorとして扱い、数値説明変数は連続値として扱う。
- 結果パネルは係数・閾値、収束、対数尤度、AIC/BIC、カテゴリ予測確率を表示。数値説明変数は線、カテゴリ説明変数は点で描画し、累積確率軸もローカライズ。
- Notebookに解析条件とplot範囲を保存し、再実行後の確率曲線が一致するE2Eを追加。

#### 統計計算の監査
- 推定・検定・回帰係数・分散・標準誤差・信頼区間・尤度・距離・固有値・座標・予測確率・平滑化はrStats.js APIから取得する。
- Studio内の残る計算は、欠損・型の検証、行/列の整列、カテゴリ度数表の単純集計、QC入力用のサブグループ集計、頻度表の件数/割合、表示用の指数変換・差分・座標レイアウトに限定。これらは入力準備または表示のための単純処理で、推定・検定の独自実装ではない。
- `ApiWorkbench` は生成済みAPIシグネチャ/オプションスキーマを参照し、ネストしたoptionsを含むJSON指定とformula実行を提供。専用画面に個別コントロールがないAPIオプションも汎用ワークベンチから指定可能。

#### 最終検証
- Push workflow **49173213286**：npm test **240 passed / 0 failed**、production build成功、Playwright **106 passed**、GitHub Pages artifact upload成功。
- PR workflow **49173220435**：Node tests、production build、Playwright browser smoke tests成功。
- 中間E2Eで見つかった較正API参照、デモ変数数、追加変数名、ordinal図SVGのstrict locatorを修正し、最終runで全106件成功。
- PRはDraftのまま維持。mainへのマージは行っていない。


## 2026-12-14 — LDA/CA/MDS・回帰可視化の品質ゲート完了と次期計画

### Phase 0 再確認
- 現行ブランチ `work/vue3-dashboard-foundation`、PR #1はopen/Draft。mainへのマージなし。
- 最終コードHEAD: `25fcc13b71d199fda58993a129559ddd011b1491`。
- Push workflow `49173213286`: build job成功、Node tests、production build、dist検査、Playwright browser smoke tests、Pages artifact upload成功。deploy jobも成功。
- PR workflow `49173220435`: Node tests、production build、dist検査、Playwright browser smoke tests成功。PRイベントのためPages deployはskip。
- CIの成功を統計手法すべての独立した統計的妥当性証明とは扱わない。

### 直近のチャート統合状況
- 回帰診断・線形回帰/GLM較正図、順序ロジスティック予測確率図を統合済み。
- 多変量ではPCA/biplot、階層クラスタ/dendrogram・silhouette、k-means、LDA判別スコア、CA対応マップ・scree、MDS配置図・固有値/GOFを統合済み。
- 既存ワークフローの推定・検定・距離・座標・予測・平滑化はrStats.jsへ委譲。Observable Plotは描画レイヤー。
- ただし、rStats.js全plot-data APIとの完全な対応表は未作成。新計画Phase Dで監査する。

### 次期計画
- `docs/NEXT_QUALITY_PLAN.ja.md` を追加。Phase A: CSV/TSV/SVG/PNG/PDF出力忠実性、Phase B: append-only監査ログ、Phase C: Notebook依存再計算のrace/failure/reload E2E、Phase D: rStats.js plot-data全体とStudioチャートの対応表・不足図を順に実施する。
- この計画は既存の完了済み分析を再実装せず、成果物・監査・再現性・可視化品質に集中する。
- rStats.js read-only、Studio独自の統計計算禁止、8言語、MIT/ブラウザ内処理、Draft PR維持の制約を再確認。

### 再開ポイント
1. Phase A-1: 現在のCSV/JSON/SVG出力実装とテストを調査。
2. CSV/TSV round-trip境界テストを追加し、欠損・Unicode・引用符・改行・先頭ゼロ・数値精度を確認。
3. SVG出力のDOM選択・複数チャート・未描画・clip/legend・日本語フォントを検証。PNG/PDFは既存依存とブラウザ標準能力を確認してから追加。
4. 1単位ごとにテスト・build・E2E・CIを確認し、HANDOFF/PROGRESSを更新。


## 2026-12-14 — Phase 1: API coverage ledger and plot API audit

### Completed
- Revalidated the pinned rStats.js 1.44.0 declaration catalogue: 17 entry points, 927 export occurrences, 923 unique names, four duplicate occurrences.
- Confirmed the runtime-parity test loads every package entry point, compares callable runtime exports exactly with the catalogue, and requires a generated signature for every callable export.
- Added `src/data/rstats-api-coverage.js`: one record per entry-point/export occurrence, preserving duplicates and reporting signature/parameter counts, generated argument and nested option metadata, API capability state, API Workbench availability, and Formula limitations.
- Added CI assertions for the coverage-ledger baseline and all 29 plot APIs.
- Added `docs/RSTATS_PLOT_API_COVERAGE.md`: 29/29 plot APIs inventoried; 24 have direct dedicated workflow/chart call sites; five remain explicitly API Workbench-only.
- Added a pointer to the detailed plot coverage table in `docs/RSTATS_API_INVENTORY.md`.

### Plot API gaps
- `survTableData`: risk-table integration.
- `labbePlotData`: verify supported binary meta-analysis fit classes.
- `baujatPlotData`: compare the required fit and layer schema with the current `tests.baujat`-based view.
- `emmipData`, `emmPlotData`: estimated-marginal-means workflow and uncertainty visualization.
- Do not count API Workbench access as a dedicated workflow. Do not implement plot statistics in Studio.

### Verification
- PR run `49205455175` for the previous documentation head passed Node tests, build, and Playwright.
- Push run `49205450305` had passed Node tests/build and was still executing Playwright at the time of this checkpoint.
- The new coverage-ledger tests require a fresh push/PR CI run after commit; no pass is claimed for the new code until those runs complete.

### Next
1. Verify the current push run, including Pages artifact/deployment.
2. Complete the Phase 1 export/API inventory review and then proceed to Phase 2 API Workbench usability and losslessness.
3. Preserve the rStats.js 1.44.0 pin, eight locales, browser-local processing, MIT license, draft PR, and no-main-write constraints.


## 2026-12-14 — Phase 2: API search and plot API fit-contract fixtures

### Implementation
- Added declaration-driven API search over method names, JSDoc/signatures, argument metadata, nested option fields, and curated English/Japanese research synonyms.
- Corrected API Workbench no-match behavior so a query that does not match the selected entry point displays no methods instead of all methods.
- Added API search tests for common research intent, Japanese terms, option/argument search, and empty results.
- Added direct rStats.js fixture tests for the five plot APIs not yet integrated into dedicated Studio workflows: survival table, L'Abbé, Baujat, EMM interaction, and EMM interval plot.
- Updated plot coverage notes with exact fit contracts confirmed by declaration inspection and runtime fixtures.

### Outstanding after this work unit
- The five APIs remain without dedicated result workflows; fixture coverage is not UI integration.
- API Workbench still needs a complete audit of input value fidelity, including null vs omitted, false/zero/empty string, matrices, rest args, callbacks, file bytes, duplicate exports, and model-object chaining.
- Previous coverage-ledger commit `9d28516d952b7ec016fa803da019a6adfd1cf509`: push CI succeeded (256 Node tests, production build, 106 Playwright tests, Pages deployment); PR CI was still running at checkpoint.
- The new Phase 2 files/tests are not yet committed or verified.

### Next
1. Finish and inspect PR CI for coverage-ledger commit `9d28516d952b7ec016fa803da019a6adfd1cf509`.
2. Commit the API search and plot-contract tests as one atomic tree update.
3. Inspect and fix any CI failures before continuing.


## 2026-12-14 — API Workbench overload fidelity

- Corrected positional argument merging across overloads by supporting an explicit overload index in generated argument schemas.
- Added an overload selector to the API Workbench; parameter names, kinds, and required/optional status now follow the selected declaration signature.
- Formula-to-GUI switching selects the best-matching overload using argument AST value kinds, while retaining manual override.
- Added unit and browser tests using the two `tTest` overloads. The formula overload must require `data`; the sample overload keeps optional `y`.
- Pending CI verification. Next audit: explicit empty-string enum values, duplicate option keys, missing/null/false/zero preservation, callback and file inputs, and model-object chaining.


## 2026-12-14 — Overload union-filter correction

- CI caught a mixed union parameter (`Sample | TTestOptions`) being mistaken for a pure options-object slot. This had hidden the second sample argument of `tTest`.
- Added a top-level TypeScript union splitter and now exclude only parameters whose every union branch is an options/control type (plus null/undefined/void). Mixed value/options unions remain positional.
- Regression assertion retained for the sample and formula overloads. Previous commit `bd9424ce10c423070b44034b4789de794a1c2325` had 1 failing unit test; no build/E2E ran for that commit.


## 2026-12-14 — CI correction for overload defaults and option fidelity

- CI showed that always choosing overload 0 broke the existing optional-probability UX for `quantile`. Added a deterministic default-overload selector based on optional/required positional parameter counts.
- Controlled the overload picker with `v-model.number` and retained explicit argument regeneration.
- Six option keys have conflicting types across overloads; merged schemas intentionally use JSON fallback. Added regression assertions for weights and offset.
- Added the empty-string select sentinel and duplicate option-key guard, preserving empty string, null, false, and zero.
- Pending full push/PR CI.


- Corrected the default-overload test's named import before accepting CI results.

- Corrected option-kind conflict expectations: retain a lossless typed union when one exists; use JSON fallback only when no safe union is available.


## 2026-12-14 — API Workbench CI regression isolation

- The previous commit passed all Node tests/build but failed five Playwright cases: four option checkbox interactions and the overload selector.
- Restored the existing merged option schema and option-field component to isolate the checkbox regression; kept the new per-overload positional schema.
- Replaced selector event-only regeneration with a watcher on the selected overload index.
- Added overload inference for explicit `undefined` arguments, which is required for optional `quantile` parameters to survive Formula/GUI round-trips.
- Deferred empty-string enum sentinel and duplicate option-key guard until the option editor interaction is stable.


## 2026-12-14 — API search method/entry-point binding correction

- The previous CI run passed all 266 Node tests but failed two browser tests. Searching across entry points and clicking a method did not switch the selected entry point, so overload metadata could be read from the wrong module.
- Method buttons now pass their owning area ID; selecting a search result synchronizes the area before selecting the overload.
- Overload selection now uses an explicit change handler that updates the index and argument rows; E2E asserts area and overload values.
- Pending CI verification.


## 2026-12-14 — Survival plot API integration and CI guardrails

- Completed the `survTableData` plot API integration in the Kaplan–Meier workflow. It is called directly from rStats.js using the times selected by `survPlotData`; the table displays group, time, at-risk count, events, censored count, and survival probability.
- Added translations for the new table labels in en, ja, zh, ko, es, de, and pt-BR, and added browser assertions.
- Added 45-second Playwright test timeout, 15-minute global timeout, 20-minute build-job timeout, and 5-minute deploy-job timeout. A previous browser-test run remained in progress for hours; the next push will replace it under the existing concurrency policy.
- Pending CI verification.


- Corrected a template-scope bug in the method list: `area.id` was referenced where no `area` variable existed, preventing method selection. The button now uses the selected area context; the search watcher/area selector determine that context before selection.


## 2026-12-14 — Formula entry-point resolution and overload selector

- Playwright reported 105 passing tests and two remaining failures. The Formula resolver chose the first global entry point for unqualified duplicate names, breaking overload inference after GUI/Formula round-trips. It now prefers the currently selected entry point.
- The overload picker referenced an undefined change handler. Restored v-model.number and retained the selected-index watcher to regenerate argument rows.
- Added unit coverage for preferred-area resolution and explicit namespaced resolution.
- Pending CI verification.


## 2026-12-14 — Phase B: privacy-preserving audit events

- New audit events use schema v2 / `metadata-only`: cell edits are aggregated as counts; row add/remove events contain counts only; row/cell payloads and row IDs are not copied. Variable metadata records field names, not before/after values.
- The history panel understands the new event shapes and retains support for older value-bearing events. A localized warning appears when legacy audit entries are present.
- Updated all eight locales to explain the new storage policy and legacy-project caveat.
- Added regression coverage for cell-value/row-ID exclusion, structural changes, precomputed worksheet diffs, and project round-trip of v2 records alongside untouched legacy entries.
- Implementation commits: `6c5f112`, `893376d`, `d16b8f3`, `f5e3198`, `7fdfdf1`, `2dfa393`.
- CI is pending for the latest branch head. Do not mark Phase B complete until Node tests, build, Playwright and Pages deployment are confirmed.
- Next: inspect CI; then add audit search/action filtering and explicit export/retention controls, followed by Phase C recalculation race/failure/reload tests.


## 2026-12-14 — Phase B audit history completed in code; latest CI pending

- New dataset audit events are schema v2 / metadata-only; legacy entries are retained and warned.
- Added metadata-only search and action filtering. Search intentionally excludes row IDs and before/after/cell values, even from legacy records.
- Added JSON export of filtered audit entries with retention limit (5,000) and explicit legacy-value caveat metadata.
- All 8 locales updated; responsive search/filter/export controls added.
- Tests: privacy-safe search service unit tests; project round-trip preservation; E2E audit search/filter/download flow.
- API Workbench E2E follow-up: preserve GUI-selected overload across an unchanged formula round-trip; formula edits trigger overload inference. Overload select test now specifies the option value explicitly (the prior string matched the first option's label).
- Push run for commit `5bb0248`: unit tests/build/E2E passed. Latest feature commit `9aa26f8` and documentation commits are pending final CI verification.
- Next after CI: inspect remaining quality-plan phases, then run latest push + PR checks; do not merge PR #1.


## 2026-12-14 — Phase B passed; Phase C implementation in progress

- Phase B final verification: push run `49282067822` and PR run `49282077712` passed; audit search/filter/export E2E passed; Pages deployment succeeded.
- Phase C dependency map upgraded to version 2: regression weights/ordinal offset, survival start/id/weights, multivariate CA/LDA/MANOVA and selected-variable methods. Unknown/custom formula cases fail closed to dataset-wide invalidation.
- Old or malformed dependency snapshots are invalidated and marked stale on reload; fixed records remain intentionally frozen.
- Background execution guard now rejects superseded IDs, deleted records and records no longer running. Reload recovery restores a previous latest result only when dataset ID, revision and dependency version still match.
- Corrected `resultRevision` to the input snapshot revision; extracted/tested failure transition (error vs stale).
- Added unit and E2E coverage for active-run invalidation, queue coalescing, reload recovery, and failed background recalculation.
- Phase C verification passed on commit `75b4a3f`: push run `49286338657` and PR run `49286346636` both passed Node tests, build and all Playwright tests; Pages deployment also succeeded.


## 2026-12-14 — Phase C complete

- Dependency schema v2 is consistently consumed by dependency tracking, input snapshot creation and reproducibility export. Fixed a stale v1 gate in `analysis-export.js` that had suppressed report input panels and reproducibility bundles.
- Reload E2E now seeds a real exported project snapshot, then verifies one interrupted valid analysis reaches latest and one invalid analysis settles as error.
- Node tests/build/Playwright passed on commit `75b4a3f`; push run `49286338657`, PR run `49286346636`; Pages deploy success.
- Next: Phase D chart coverage, output data contracts and accessible rendering. Do not merge PR #1.


## 2026-12-14 — Phase A: CSV/TSV round-trip and output hardening (CI pending)

- Audited the existing export paths: CSV/TSV browser downloads already use UTF-8 BOM + CRLF; parsing strips BOM and supports LF/CRLF; explicit empty strings are quoted while null is emitted as an empty field; quoted delimiters, escaped quotes, embedded line breaks, Unicode and leading-zero identifiers already have coverage.
- Found a concrete round-trip defect: JavaScript stringification converts numeric -0 to 0, losing the sign bit. src/data/csv.js now emits -0 explicitly; parser numeric inference restores negative zero.
- Expanded test/csv-roundtrip.test.js for BOM, LF/CRLF, and exact IEEE-754 round-trips covering Number.MIN_VALUE, Number.MAX_VALUE, Number.EPSILON, a non-exact decimal sum, and negative zero.
- Strengthened the ChartBuilder browser export test to download and inspect the actual SVG artifact (root element, namespace, accessible chart label, dimensions, and text labels), in addition to the existing PNG signature check.
- Hardened reproducibility JSON downloads in src/App.vue: append the anchor before clicking, remove it after dispatch, and defer object-URL revocation.
- Existing print/PDF E2E coverage was confirmed: print media hides application chrome, retains the result card, invokes print, and produces a multi-page PDF. Existing browser tests also verify UTF-8 BOM on CSV/TSV downloads.
- Commits: aa765e5 (negative-zero round-trip), ebb2049 (SVG artifact E2E), 30592c7 (reproducibility download lifecycle).
- Intermediate CI attempts were cancelled by workflow concurrency when later commits arrived. These are not passes or failures. Full push + PR CI must be confirmed on the final documentation head.
- Remaining: inspect final CI, verify SVG artifact test on Chromium, inspect schema/type expectations and browser download failure behavior, then close Phase A only after Node tests, build, Playwright, and Pages deployment pass.


## 2026-12-14 — Output fidelity hardening completed (supplementary Phase A)

- Final validation on commit cb95c71: push workflow 49290816308 passed Node tests, production build, all 77 Playwright tests, Pages artifact upload and Pages deployment. PR workflow 49290827906 passed Node tests, build and all Playwright tests; deployment was correctly skipped for the PR event.
- CSV/TSV exact numeric round-trip now preserves negative zero; tests cover BOM, LF/CRLF and IEEE-754 extremes/precision. ChartBuilder E2E inspects the downloaded SVG structure, namespace, accessible label, dimensions and text. Reproducibility JSON download now attaches/removes its anchor and defers object-URL revocation.
- This output-hardening work was performed ahead of the canonical NEXT_WORK_PLAN Phase 5 as a safe supplementary unit. It does not change the canonical phase order. The canonical plan remains docs/NEXT_WORK_PLAN.ja.md.
- Plot API coverage audit corrected: survTableData is already integrated in Kaplan–Meier via App.vue and displayed by SurvivalPlot.vue. The remaining dedicated-workflow gaps are labbePlotData, baujatPlotData, emmipData and emmPlotData (25/29 integrated).
- Next canonical work: complete the remaining Phase 2 API Workbench losslessness audit; then continue Phase 3 specialist workflow gaps and Phase 4 plot API integrations. Keep rStats.js 1.44.0 read-only and PR #1 Draft/unmerged.


## 2026-12-14 — Phase 2 API Workbench gate closed; Phase 4 plot integration begins

- API Workbench input-fidelity verification now covers omitted vs explicit null, false/zero/empty string, vectors/matrices, rest parameters, callbacks, model-object chaining, file-byte conversion and actual `readCsv` file upload. Duplicate export names are verified at catalogue and UI-selection level.
- Corrected the API Workbench's `pt-BR` dictionary (three missing labels) and removed Portuguese duplicate entries that had overwritten Spanish translations. E2E verifies Portuguese search and option labels.
- Raw JSDoc was not present in the installed 1.44.0 declaration metadata for the tested `readCsv` overload; the empty documentation panel was removed rather than showing a misleading blank. The existing upstream API-reference link remains the documentation route. The GUI-generated call remains the executable per-method starter.
- Phase 4 first integration: meta-influence obtains Baujat coordinates from `plot.baujatPlotData` on an FE `RmaResult` created by rStats.js from the same effect/SE inputs. `metagen` returns `MetaResult`, which is not an accepted plot API input; a direct parity fixture verifies the FE `RmaResult` layer against `tests.baujat(metagen(...))`.
- CI for the API Workbench commit cb736bec: PR workflow 49294179902 passed Node tests, production build and all Playwright tests; push workflow 49294166481 passed the same plus Pages artifact upload and deployment. Phase 4 Baujat integration is now awaiting its own CI run.


## 2026-12-14 — Baujat plot API input-contract correction

- The first Phase D attempt passed `metagen()`'s `MetaResult` directly to `baujatPlotData()`. The pinned API contract is `RmaResult | RmaMhResult`, so the direct call correctly failed; do not pass a `MetaResult` to this function.
- Corrected the workflow to ask rStats.js `rma()` for a fixed-effect `RmaResult` using the same `yi` and `vi = se²` inputs. `baujatPlotData()` then supplies the study layers. A fixture compares its x/y values against rStats.js `tests.baujat(metagen(...))` within 1e-10 before this path is accepted.
- The only conversion in Studio is SE-to-variance (`se * se`); all pooled estimation and leave-one-out refits remain inside rStats.js. CI must pass before counting Baujat as integrated.


## 2026-12-14 — Phase 4 Baujat validation

- Validated branch HEAD `6d644c63c4600967d2d3f478b4ab73c1ae4e329c` with push run `49296211225` and PR run `49296221664`. Both passed Node tests, production build, and all Playwright tests; push also uploaded and deployed the Pages artifact.
- Baujat integration is now verified against the supported rStats.js `RmaResult` input contract. A direct fixture confirms study IDs and x/y parity with `tests.baujat(metagen(...))` within 1e-10.
- Plot API dedicated integrations: 26/29. Remaining: L’Abbé (`labbePlotData`), EMM interaction (`emmipData`), and EMM intervals (`emmPlotData`). Next implementation target: binary 2×2 meta-analysis / L’Abbé, then EMM.
- Statistical computation remains exclusively in rStats.js; PR #1 stays Draft and unmerged.


## 2026-12-14 — Phase 4 plot API coverage complete

- Dedicated integrations now cover all 29 plot-data exports. Final code head `c70b866258a23b796be73968cf17c9320a35616a`.
- Added the binary meta-analysis L’Abbé workflow using supported `rmaMh`/`rmaPeto` fit objects and `labbePlotData`; chart, study table, flip and point-size controls are covered by E2E.
- Added estimated marginal means to linear regression using rStats.js `emmeans`, `emmSummary`, `emmipData` and `emmPlotData`. GUI options, advanced reference-grid JSON, Notebook snapshots, factor/by dependencies, interval and interaction plots, summary table, and Notebook rerun are covered.
- EMM fixture verifies group means 6, 7.5 and 10.5 against independent arithmetic means. The advanced `at` option uses an array of values, per rStats.js `RefGridOptions`.
- Push run `49304016826`: 292 Node tests, production build, 113 Playwright tests, Pages artifact and deployment all passed. PR run `49304028168`: Node tests, build and 113 Playwright tests passed; deploy skipped as expected.
- Plot coverage ledger: **29/29 dedicated integrations**. Phase 4 gate closed. Statistical computation remains entirely in rStats.js.
- Next: Phase 5 import / worksheet / data fidelity audit. Current import UI exposes XLSX sheet selection only; reader options for delimited and statistical formats are not yet exposed. Inspect metadata fidelity for dates, labels, missing tags/user-missing values, row names, factor levels and numeric non-finite values before implementing import settings.
- Keep PR #1 Draft/unmerged; rStats.js 1.44.0 pinned/read-only.


## 2026-12-14 — Phase 5 import fidelity checkpoint

- Reader options are now passed through the import preview for delimited, XLSX and statistical formats. Options are saved as effective settings, including ISO date defaults and the SPSS user-missing default. Reader routing tests cover all 11 supported extensions.
- Row provenance now survives project save/load, worksheet row synchronization and analysis input snapshots. Source row names and cell-level missing metadata are keyed to stable row IDs/variable IDs. Edits clear only the affected cell annotation; row movement preserves it.
- SPSS user-missing codes are captured before default normalization; tagged missing values and non-finite numeric tokens retain row-level provenance. Empty text is preserved separately from missing values.
- Import preview now shows variable labels/names/types/roles, source row-name count and reader warnings. Advanced JSON settings support full rStats.js reader options; invalid-option recovery and semicolon/row-name import are E2E-tested.
- Push run `49312377998`: 308 Node tests, build, 113 Playwright tests and Pages deploy passed. PR run `49312391344`: Node tests, build and 113 Playwright tests passed.
- Phase 5 remains open. Next audit targets: binary-format fixtures, visible value-label/missing-tag handling, native date/time display, row-name export, and common GUI controls for high-frequency reader options. Statistical computation remains exclusively in rStats.js.


## 2026-12-14 — Phase 5 source row-name export

- [x] CSV/TSV serializers can optionally export preserved source row names as a leading column.
- [x] Data toolbar exposes a localized option in all eight locales when source row names are present.
- [x] Added unit tests for both delimiters, quoted commas, absent row names and backward-compatible default export.
- [ ] CI validation for the new head is pending; no success claim until confirmed.
- [ ] Phase 5 remains open: binary fixtures, provenance inspector, native date/time display, reader GUI controls, and labelled/missing round trips.



## 2026-12-14 — Phase 5 provenance visibility

- [x] Added a read-only provenance inspector for source variable metadata, value labels, tagged missing codes, cell-level import annotations and original row names.
- [x] Added eight-locale labels and bounded display for row/cell annotations.
- [x] Extended Playwright import coverage for provenance display and CSV/TSV row-name exports.
- [ ] CI for the latest code has not yet been confirmed.
- [ ] Phase 5 remains open: real binary fixtures, native date/time presentation, reader option controls, and labelled/missing round-trip.



## Validation correction — 2026-12-14

- Initial CI caught row-name values not being escaped for CSV delimiters. The serializer now applies `escapeDelimited` to the row-name field.
- Initial run: 308/309 Node tests passed; only the new row-name test failed. Later intermediate workflows were cancelled. Corrected-head CI remains unverified.


## 2026-12-14 — Phase 5 common reader controls

- [x] Added eight-locale delimited separator, encoding and row-name column controls.
- [x] Added XLSX/statistical date-mode and SPSS user-missing controls.
- [x] Kept advanced JSON synchronized and lossless for unrelated reader options.
- [x] Added Playwright coverage for delimiter and row-name control synchronization.
- [ ] Latest CI remains unverified.


## 2026-12-14 — Phase 5 XLSX fixture

- [x] Added compact real XLSX fixture with date-formatted cells, stored as base64 text for repository portability.
- [x] Independently opened the XLSX fixture with openpyxl and confirmed date values.
- [x] Added E2E import/date-mode/project-persistence assertions.
- [ ] rStats.js browser reader and Playwright validation pending; no CI run is visible for the newest commits.
- [ ] SAV/ZSAV/POR/DTA/SAS7BDAT/XPT fixtures remain outstanding.


## 2026-12-14 — row-name missing semantics and latest validation state

- [x] Source row names are escaped using the selected delimiter.
- [x] Missing row names export as missing fields; explicit empty row names remain quoted empty values.
- [ ] Latest GitHub Actions and combined commit status are unavailable for current HEAD. The corrected code is not CI-verified.


## 2026-12-14 — provenance semantics

- [x] Added localized explanation that source value-label mappings remain provenance metadata and are not rewritten by cell edits.
- [x] Added CSV/TSV regression coverage for missing vs explicitly empty row names.


## Session exit — 2026-12-14

- Current HEAD: `1627720106ae859b43ee26d74040f72af4259858`.
- PR #1 remains Draft/unmerged; main untouched. GitHub reports mergeable=false.
- No current-head Actions runs or combined statuses are visible. The corrected code has not been CI-verified; local clone was unavailable because the environment could not resolve github.com.
- Phase 5 is not complete. See HANDOFF.md and docs/NEXT_WORK_PLAN.ja.md for the exact continuation steps.


## 2026-12-15 — Phase 5 binary fixture validation and temporal presentation

- [x] Added real upstream survey fixtures for SAV, ZSAV, POR, DTA, SAS7BDAT and XPT; source revision and MIT copyright are recorded in `test/fixtures/reader/README.md`. The focused XLSX date fixture remains in place.
- [x] Added one E2E import pass across all six statistical binary formats, checking 12 rows, six variables, source names, variable labels/value-label provenance, ISO dates and source format metadata.
- [x] Fixed two existing E2E assertion defects found during the expanded run: TSV expectations now use actual tab characters; import preview count matching is case-insensitive.
- [x] Corrected the textarea assertions to inspect `value` rather than element text. The validated head completed Node tests, build and 115 Playwright tests successfully (PR run `49325410449`).
- [ ] Native temporal display is now implemented as a presentation-only Jspreadsheet renderer using rStats.js source metadata. It formats date/datetime/time strings with `Intl.DateTimeFormat` and leaves worksheet data unchanged; new unit/E2E validation is pending.
- [ ] Phase 5 remains open pending the temporal-render validation, labelled/missing round-trip checks, and final review of the common reader controls.
- Statistical computation continues to be delegated exclusively to rStats.js 1.44.0.


## 2026-12-15 — temporal renderer validation correction

- CI on `b97c23246217bb4992d24f4a1b25f307e8dfff18` caught two unit failures: the date/time regular expressions had one excess escape level, so ISO dates and clock strings were returned unchanged.
- Corrected the regex literals in `src/services/temporal-display.js`. The datetime and invalid-value preservation tests already passed; date/time parsing is now corrected but requires a fresh full CI run.
- This was a presentation-only defect; no dataset values or statistical calculations were modified.


## 2026-12-15 — temporal renderer E2E refinement

- The corrected date/time regexes passed unit tests. E2E showed the XLSX date fixture is read by rStats.js as an ISO datetime string (not a date-only string), and the first renderer callback did not capture the per-column metadata as assumed.
- The renderer now closes over the source temporal type and locale directly; date-only display also accepts ISO datetime-shaped values while retaining only the calendar date. Datetime values remain fully formatted.
- The E2E now checks the actual stored ISO datetime string and locale-formatted display. Fresh CI required.


## 2026-12-15 — Phase 5 labelled and missing-value fidelity tests

- The temporal renderer head passed push CI: 313 Node tests, production build, 116 Playwright tests and Pages deployment.
- Extended binary-format E2E coverage to verify SPSS user-defined missing values are normalized to null by default while preserving `userMissing` and the original code; Stata extended missing `.a` remains null with its original tag retained.
- Added a dedicated SPSS `userNa:true` UI flow: enable the common reader option, refresh preview, import and save; verify code 99 is retained and the original user-missing provenance remains.
- Strengthened project serialization tests to retain the `userMissing` flag as well as the original value and missing tag.
- [ ] These labelled/missing fidelity additions require a fresh full CI run. Phase 5 remains open until they pass.


## 2026-12-15 — Phase 5 gate passed

- [x] All advertised reader families have fixtures or routing coverage: CSV/CSV2/TSV/TXT, XLSX, SAS7BDAT, XPT, SAV, ZSAV, POR and DTA.
- [x] Real binary fixtures validate 12 rows, six variables, names/labels, value-label provenance, source format and temporal metadata.
- [x] SPSS user-missing default normalization, original code retention, `userNa:true` retention, and Stata extended missing `.a` provenance are E2E-verified.
- [x] Temporal date/datetime/time display is localized without mutating underlying values; locale-switch persistence is E2E-verified.
- [x] Delimited reader controls/advanced options, source row-name provenance/export, empty-vs-missing semantics, and worksheet metadata synchronization are covered.
- [x] Push run `49329084652` and PR run `49329107421`: each passed 313 Node tests, production build and 117 Playwright E2E tests; push run also deployed GitHub Pages successfully.
- Phase 5 gate passed. Proceed to Phase 6 — Notebook / project / reproducibility.
- rStats.js remains pinned at 1.44.0 and read-only; all statistical calculations remain delegated to it.


## 2026-12-15 — Phase 6 reproducibility hardening in progress

- Baseline audit found Notebook editing/duplication/reorder, option snapshot/restore, dependency-aware stale marking, execution guards, fixed-result snapshots/comparison, interrupted-run recovery, bounded undo/redo and metadata-only audit log already implemented and covered by E2E.
- Added project manifest and canonical FNV-1a-64 corruption checksum. Parser validates checksum and manifest counts; legacy schema-v1 files without these optional fields remain readable. This is corruption detection only, not a cryptographic signature.
- Added focused unit coverage for Notebook state/options/guards/reload recovery, dependency invalidation, bounded grouped history, privacy-preserving audit events, and project integrity/legacy compatibility.
- Added E2E coverage for localStorage quota failure preserving the prior saved project.
- [ ] New Phase 6 tests require full CI; then inspect remaining reproducibility gaps and close the Phase 6 gate.


## 2026-12-15 — Phase 6 E2E corrections after first integrity run

- Node tests and production build passed. Playwright had 116 passing tests and two failures.
- Interrupted-run recovery fixture intentionally mutates the exported project but had retained the new manifest/checksum; it now removes those additive fields to model a valid older schema-v1 project and test backward compatibility.
- Quota E2E deadlocked by awaiting the click before accepting its synchronous alert. The dialog handler now asserts and accepts the alert while the click is in progress.
- Re-run full CI before accepting these corrections.


## 2026-12-15 — Phase 6 gate passed

- [x] Notebook title/comment, duplication, reordering, option snapshot/restore and patch allowlist are unit-tested.
- [x] Dependency-aware invalidation, fixed-result immunity, execution/revision guards, interrupted-run recovery and failure preservation are covered by unit/E2E tests.
- [x] Undo/Redo grouping, redo-branch clearing, bounded retention and separate metadata-only audit history are tested.
- [x] Project manifest and canonical FNV-1a-64 checksum are validated; legacy schema-v1 compatibility and future-schema rejection remain intact.
- [x] localStorage quota failure preserves the previously saved project.
- [x] Push run `49332740482` and PR run `49332756427`: each passed 329 Node tests, production build and 118 Playwright tests; push deployment succeeded.
- Phase 6 gate passed. Proceed to Phase 7 — localization, accessibility, responsive behavior and performance.


## 2026-12-15 — Phase 7 localization coverage

- Static audit found 16 base UI keys missing explicit translations in zh, ko, es, de, fr and pt-BR (selection summary, selected rows, Welch/Student labels, result warnings and regression diagnostics).
- Added translations for all 16 keys in the six locales and a coverage API/test that compares every base UI message against English, with an explicit allowlist for shared statistical names and abbreviations.
- [ ] Translation coverage tests and full CI pending.


## 2026-12-15 — Phase 7 Japanese coverage correction

- The full-coverage test found four Japanese module-specific labels still using English: AIC, I², network P-score and reader options. Updated their actual module dictionaries (GLM, meta-analysis, network meta-analysis and import settings) to Japanese.
- Re-run full CI to verify all base and module messages.


## 2026-12-15 — Phase 7 CI failure and Chinese translation correction

- Latest pre-fix HEAD: `d9eee1e0347229db4a73c855ea213ab36aff2ef3`. Push run `49335805945` and PR run `49335824816` both failed at `npm test`; build and Playwright were skipped.
- The sole failing test was locale coverage: Simplified Chinese lacked explicit localized values for `aic`, `iSquared`, `networkPScore`, `metaBinaryMethodMH`, and `metaBinaryMethodPeto`. All other 329 tests passed (330 total, 1 failure).
- Added explicit Chinese translations in `src/i18n/messages.js` (AIC = 赤池信息准则, I²异质性统计量, 网络P评分, Mantel–Haenszel合并法, Peto合并法). This is presentation-only; no statistical computation changed.
- Fix commit: `84e29db21db4bb1b2205f2b0d2b7089f33a5cf29`. Both push and PR CI must be checked on this exact HEAD; only proceed to accessibility/responsive/performance audit after tests, build and Playwright pass.
- rStats.js remains pinned to 1.44.0 and read-only. All statistical calculations remain delegated to rStats.js.


## 2026-12-15 — Phase 7 locale override-order correction

- The first Chinese translation patch fixed three keys, but CI on documentation checkpoint `e657ddd8574685ea0e99acabd0529d5678ef52b2` still found `metaBinaryMethodMH` and `metaBinaryMethodPeto` untranslated.
- Root cause: a later module-level `Object.assign(translations.zh, ...)` overwrote the early patch with English-equivalent method names. Moved the five Chinese labels to the end of `src/i18n/messages.js`, after all dictionary extensions, so they cannot be overwritten.
- The same run confirmed all other Node tests pass; production build and Playwright were skipped due to the locale test failure. Revalidate the new combined commit through push and PR CI.


## 2026-12-15 — Phase 7 multilingual statistical-label coverage correction

- The run on `86d216fca571d80e7c81c409c510305dfaad99b6` still failed the all-locale coverage test: after the Simplified Chinese fix, Korean reported the same five shared statistical labels (`aic`, `iSquared`, `networkPScore`, `metaBinaryMethodMH`, `metaBinaryMethodPeto`). Build and Playwright remained skipped.
- Added explicit localized terminology for these five labels in Korean, Spanish, German, French and Brazilian Portuguese, at the end of `src/i18n/messages.js` after all module-level dictionary extensions. The Chinese override remains there too; Japanese already had localized labels.
- Rerun full push and PR workflows. Do not treat accessibility code as validated until Playwright runs.


## 2026-12-15 — Phase 7 statistical notation allowlist refinement

- CI on `f1f08b1ef271892ebef0514b958cb01bda477d81` advanced past zh/ko and found five Spanish labels with intentionally shared notation/terminology: `p`, `global`, `no`, `zStatistic`, and `multivariateManova`.
- These are correctly shared Spanish labels (`p`, Global, No, z, MANOVA), not missing prose translations. Added them to the explicit locale-invariant key allowlist; descriptive labels remain translated. Re-run all CI gates and continue resolving any further locale coverage findings.
- Build and Playwright were skipped because the translation coverage unit test failed first.


## 2026-12-15 — Phase 7 German locale coverage correction

- CI on `72da41dfb5c11d3b3a50d7c139a8114b53eb8b5a` passed the zh/ko/es coverage checks and identified five German keys: `text`, `term`, `qualityControlCapabilityIndex`, `etsOptional`, `multivariateClusterLabel`.
- Marked the German-standard cognates Text/Term/Optional as explicit shared terminology and added German translations for process capability index and cluster label. Full CI must be rerun; further locale findings will be handled before Phase 7 gate closure.


## 2026-12-15 — Phase 7 locale audit test aggregation

- German locale findings were addressed: Text/Term/Optional are documented shared cognates; process capability index and cluster label now have German translations.
- Improved the locale coverage test to report missing keys for every locale in one run instead of stopping at the first failing locale. This reduces CI iteration and exposes the complete remaining translation backlog.
- The next current-head CI run is the authoritative gate for the accumulated localization and navigation-accessibility changes.


## 2026-12-15 — Phase 7 final locale findings from aggregate audit

- Aggregate coverage run on `a027e7339c9371c5bedebae74fb2417e99b03b60` found the remaining untranslated labels only in French (9 keys) and pt-BR (1 key). zh, ja, ko, es and de passed.
- Added French labels for analyses/descriptives, capability sample count, forest/funnel plots, direct/indirect evidence, spectrum phase and audit action filter; translated pt-BR `versus` to `em comparação com`.
- Re-run full push and PR CI. This is the final known locale backlog from the aggregate test; any further failures must still be investigated rather than waived.


## 2026-12-15 — Phase 7 mobile navigation keyboard correction

- Full CI on `187f808c8824413a86d44db3189d5755c4f39d37`: all Node tests and production build passed; Playwright failed only in the new mobile-navigation test. After opening the sidebar, the overlay covers the menu trigger, so clicking the trigger again cannot close it.
- Added global Escape handling to close the mobile navigation while preserving Ctrl/Cmd+Z/Y dataset history shortcuts. Updated E2E to close with Escape and verify aria-expanded, hidden state and focus retention on the trigger.
- Re-run push and PR workflows; then address remaining dialog focus management and responsive/performance audit items.


## 2026-12-15 — Phase 7 keyboard, responsive and chart-performance follow-through

- Added keyboard focus management for the import-preview dialog: focus moves into the dialog, Tab/Shift+Tab remain within it, Escape cancels, and closing restores focus to the file-import trigger. The dialog now exposes an accessible description and the page behind the modal is inert.
- Completed mobile navigation and Notebook drawer keyboard behavior: opening moves focus into the panel, Tab/Shift+Tab are contained, Escape closes the panel, and focus returns to the opener. Inactive background regions are hidden from assistive technology and made inert while an overlay is active.
- Added a 320 CSS-pixel responsive regression test and contained the worksheet's wide grid in its own horizontal scroll region. The test initially identified a document-width overflow (1037 px at a 320 px viewport); the corrected layout now passes.
- Gave the worksheet host a named region landmark with localized labels for en, ja, zh, ko, es, de, fr and pt-BR.
- Optimized ChartBuilder row projection: chart rendering now copies only the selected X, Y and grouping columns instead of allocating a full object for every dataset column on every render.
- Added a large-data browser smoke test with 1,200 rows and 10 numeric columns. It imports the dataset and renders histogram and scatter charts in 1.7 seconds in CI.
- The first focus-management run on `53ea8ef45736c8610e3e26b11825fe02854d68ad` exposed three E2E issues: the closed navigation was correctly aria-hidden but the test still queried it by role; the 320 px page overflowed; and the Notebook test attempted to use a search box in the closed mobile navigation. All were corrected and covered by regression tests.
- Final validated HEAD: `0562e8a5e23ec7613a4cfafc75e69ec45b0d9458`.
- CI on this HEAD: 330 Node tests passed; production build passed; 122 Playwright E2E tests passed. Push workflow `49407280036` and PR workflow `49407291279` both succeeded. GitHub Pages deployment in the push workflow succeeded.
- The UI redesign request was recorded separately in `docs/UI_SPECIFICATION.ja.md` at commit `171663e191b69e95f604386cef6a48af1b1bc0dc`; this Phase 7 batch did not implement that redesign.

### Phase 7 remaining work — do not close the gate yet

- Complete a broader responsive audit at 360, 390, 768, 1024 and desktop widths, including analysis forms, wide result tables, chart controls and Notebook editing.
- Perform a manual screen-reader review of the principal workflows and verify dialog/drawer announcements and focus order with assistive technology, not only DOM-level assertions.
- Extend performance validation beyond the 1,200 × 10 fixture: larger row/column counts, repeated dataset edits, multiple analysis/plot histories, Notebook switching and memory behavior.
- Revisit novice/expert navigation and the discoverability of analysis options/tooltips across all eight locales.
- Keep Phase 7 open until its complete gate is evidenced. Do not begin Phase 8 or merge PR #1 as part of this work.


## 2026-12-15 — Phase 7 responsive breakpoint audit

- Extended responsive verification from the 320 px regression to both Data and Analysis views at 360, 390, 768, 1024 and 1280 CSS pixels.
- Made the worksheet shell horizontally scrollable at every breakpoint so wide data grids do not expand the document viewport.
- The responsive matrix passed. Pull-request workflow `49408321650` on `b984a1f6f2783381f6d6640a08272920f58d6d41` passed all 330 Node tests, production build and 123 Playwright tests; the new breakpoint matrix completed in 970 ms.
- The 1,200-row × 10-column import plus histogram/scatter smoke test also passed in 1.6 seconds.
- Current branch head before this progress-record commit: `b984a1f6f2783381f6d6640a08272920f58d6d41`.

### Phase 7 remains open

- The responsive matrix now covers the main data and analysis layouts, but detailed visual review of narrow result tables, long labels, chart exports and Notebook editor states is still required.
- Manual screen-reader verification remains outstanding; automated focus and landmark tests do not substitute for testing with actual assistive technology.
- Extend performance testing to substantially larger datasets and long Notebook histories with repeated chart/analysis switching.
- Complete novice/expert discoverability and tooltip review across all eight locales.
- Do not start Phase 8 or merge PR #1 until every Phase 7 gate is evidenced.


## 2026-12-15 — Phase 7 responsive and sustained-workload follow-up

- Added `e2e/phase7-responsive-performance.spec.js`: imports a 2,500-row × 12-column CSV, applies three sequential row edits, verifies histogram/scatter chart refresh, runs a descriptive analysis, edits its Notebook comment, and checks document overflow at 360, 390, 768, 1024 and 1280 CSS pixels.
- Analysis configuration/results now stack at widths up to 1,100 px. Result headings and action groups wrap, preventing the 1,024 px overflow found by the new end-to-end test.
- The first new test run exposed two test/UI issues and both were corrected: the Notebook contents were checked before opening its drawer; result action buttons overflowed at compact tablet widths. The test now opens the drawer first, and the layout wraps/stacks at the affected widths.
- Final source commit: `3c598a0a512b1c5a931b2565e20cdfa99bdbfd4c`.
- Push workflow `49411310022`: 330/330 Node tests passed, production build passed, 124/124 Playwright tests passed; the new Phase 7 workflow test completed in 11.2 seconds; GitHub Pages deployment succeeded.
- Pull-request workflow `49411321461`: completed successfully on the same source commit.
- PR #1 remains open and draft. No merge was performed.

### Phase 7 remains open

- Manual screen-reader review with actual assistive technology is still outstanding. Automated DOM, keyboard and focus tests are not a substitute.
- Continue detailed visual checks for narrow result tables, long labels, chart controls/exports and Notebook editor states.
- Extend performance coverage to larger datasets, longer multi-analysis/plot histories, repeated switching and memory behavior; the current 2,500 × 12 case is an intermediate workload, not a maximum-capacity claim.
- Complete the novice/expert navigation and analysis-option/tooltip discoverability review across all eight locales.
- Do not begin Phase 8 or merge PR #1 until the remaining Phase 7 gates are evidenced.


## 2026-12-15 — Header/settings accessibility milestone checkpoint

- Implemented the shared header entry (home/logo + application name), settings icon, and language selection inside the settings dialog across all eight locales.
- Added modal semantics, background inertness, keyboard focus containment, Escape close, and focus restoration to the opener.
- Added E2E coverage for locale switching/persistence, dialog keyboard behavior, home navigation, and narrow viewport behavior; locale-key coverage was extended.
- Current feature head: `529adfc2a37bac6cb2a5f597dbf2843d764cd8f0`.
- On this exact head, GitHub Actions run `49428542391` (push) and `49428552961` (pull_request) both report Node tests and production build successful; Playwright browser smoke tests were still `in_progress` at the last check. No final CI or Pages deployment success is claimed.
- The Actions job-log download endpoint returned an unavailable artifact response. Avoid rerunning or pushing another feature commit solely to poll status; preserve the existing runs and minimize Actions usage while the free quota is exhausted.
- The header/settings acceptance item in `docs/UI_SPECIFICATION.ja.md` is satisfied by implementation and tests in the current workflow, pending final browser result. The three-pane role redesign, per-column mini-distributions, central analysis menu, Notebook presentation, and remaining UI acceptance items are still open.
- No changes to `main` or `rStats.js`; PR #1 remains open, Draft, and unmerged.


## 2026-12-15 — Engine-derived worksheet mini histogram and locale E2E correction

- Added `ColumnMiniDistribution.vue` for the selected numeric worksheet variable. It obtains histogram bars exclusively from pinned rStats.js 1.44.0 `@numero-uno-jpn/rstats/plot` `histPlotData()`; Studio only maps returned bin counts to SVG geometry. The component has localized accessible labels for all eight locales and guards asynchronous updates against stale requests.
- Integrated the mini histogram into the selected-column summary and added a Playwright assertion for its accessible SVG and rendered bars. This is an initial selected-column slice, not yet the required all-column summary grid or categorical mini distribution.
- Current feature head before the E2E selector correction: `f92ad5bb9a45acee0b0c9b1bc31a72780a4c667f`.
- The PR workflow for the prior header/settings head `529adfc2a37bac6cb2a5f597dbf2843d764cd8f0` failed only in Playwright after the UI language selector moved into Settings: existing tests still targeted the removed `#locale-select`. Node tests and production build passed. The failing trace identified this stale locator in the network meta-analysis locale switch; 61 legacy calls across dashboard/API-workbench/responsive E2E specs are now routed through the Settings dialog helper. The two `#locale-select` absence assertions in settings-dialog tests are intentionally retained.
- No CI has been run for the histogram or selector-fix commits because the GitHub Actions free quota is exhausted. The previous push run status was still pending at last check; do not infer success. A single integrated CI run should be reserved until a sufficient Phase 7 slice is complete.


## 2026-12-15 — Categorical summary engine-delegation correction

- Audited `src/services/frequencies.js` and found it previously counted category frequencies locally with a JavaScript `Map`, contrary to the project rule that statistical counts belong to rStats.js.
- Replaced local counting with category-label encoding (representation only) followed by rStats.js 1.44.0 `table(codes, { useNA: 'always' })`. Counts and missing-category counts now come from the engine. The adapter explicitly requires the engine function and cannot silently fall back to local counting.
- Updated App.vue to load rStats.js for categorical summaries and use the same selected-row range as numeric summaries. Added tests using the actual `loadRStats()` API for ties/order, all-missing data, type-distinct category encoding, and missing-engine rejection.
- Follow-up feature commits: `f92ad5bb9a45acee0b0c9b1bc31a72780a4c667f` (numeric mini histogram), `359dcef6ed5e95a18a899f23c9b808c5ec8198f9` (locale E2E migration), `d7929eb16843a9f3cee8ac0865fa6f9b4d9d7f75` (categorical engine delegation).
- No CI run was triggered for these commits because the Actions free quota is exhausted. Treat all new tests and behavior as unverified until a later integrated run.
- The last known prior PR run failed because old E2E tests still targeted `#locale-select`; all 61 calls in three specs were migrated to a helper that uses the Settings dialog. The old-selector absence checks in the settings dialog tests remain intentional.
- The 3-pane layout and all-column mini distributions are still open. Current numeric mini histogram applies only to the selected continuous variable. Categorical frequency summary is engine-backed, but a categorical mini bar chart is not yet implemented.


## 2026-12-15 — categorical mini-distribution milestone (unverified)

- Extended `ColumnMiniDistribution.vue` to support categorical/ordinal variables. Category counts are obtained only through pinned rStats.js 1.44.0 `table()` via the existing `buildFrequencyTable()` adapter; Studio only sorts returned category/count rows for display and renders SVG bars. No local frequency counting or binning was added.
- Numeric continuous variables continue to use rStats.js `plot.histPlotData()`. Selected ID columns do not display a distribution.
- The selected-variable inspector now chooses numeric versus categorical rendering from the variable type/role. Categorical bars use blue, numeric bars remain green, with an accessible SVG name in all eight locales.
- Added a Playwright regression test that selects Group and Score in the sample worksheet and checks categorical/numeric SVG output and distinct colors.
- Commits: `d2074ef` (component), `ce72974` (integration), `208aa8a` (visual distinction), `87365c6` (E2E coverage).
- No CI or local tests were run; Actions quota remains exhausted. This milestone is committed but unverified. Next: complete the 3-pane shell and per-column summaries, then consolidate one full validation run.
- PR #1 remains Draft/open/unmerged. Do not modify `main` or `rStats.js`.


## 2026-12-15 — three-pane analysis workspace milestone (unverified)

- Analysis views now use a worksheet pane on the left, central analysis configuration/results, and the Research Notebook on the right at desktop widths. The worksheet remains the editable Jspreadsheet instance and uses the existing dataset change/history pipeline.
- Added a central sticky analysis navigation bar with search and category-grouped method selection. The left navigation is hidden on desktop analysis views; the mobile navigation remains available as a drawer at responsive widths.
- At widths up to 1180 px, the worksheet, options and results stack without forcing the three desktop panes into narrow columns; Notebook uses its existing mobile drawer.
- Added Playwright coverage for desktop pane presence and the 1024 px Notebook drawer path. Static source checks confirmed the template anchors, pane classes, responsive rules and E2E test are present.
- Commits: `ab5eb73` (template), `9963efd` (layout), `ed86a3d` (E2E), `582a99b` (responsive navigation fix).
- No local build/test or CI run was performed; Actions quota remains exhausted. Treat this milestone as unverified.
- Remaining Phase 7 UI work: all-column engine-derived summaries/distributions with lazy work; variable-selector mini-distributions and accessible method explanations; Notebook density, drag-and-drop ordering and independent report composition; dataset replacement/partial-edit audit; manual screen-reader and sustained-load checks.


## 2026-12-15 — Notebook drag-and-drop ordering milestone (unverified)

- Added a dedicated visible drag handle to each Notebook block. Only the handle is draggable; card text, notes, and other controls remain independently selectable/editable.
- Dropping a block onto another block reorders the existing record array via the established `moveNotebookBlock` helper. The operation changes order only; it does not recreate results, options, comments, provenance or block IDs.
- Existing keyboard-accessible Move up/Move down buttons remain available. Drag-handle names are localized across all eight locales, and the target card receives a visible drop state while dragging.
- Added Playwright coverage that creates a duplicate block and moves it ahead of the source using the dedicated handle. No test/build/CI was run because Actions quota remains exhausted; mark unverified.
- Commits: `54d0fc5` (drag behavior), `aba222b` (handle/drop styling), `7c531e1`/`f1b50b4`/`a329adf` (E2E coverage and selector corrections).


## 2026-12-15 — lazy all-column overview milestone (unverified)

- Added `ColumnOverviewItem.vue` and integrated the overview below the worksheet in both Data and Analysis views. Every dataset column has a compact selectable card; ID/date/unsupported types explicitly show no distribution rather than inventing a summary.
- Continuous numeric cards obtain descriptive summaries through the existing `summarize()` adapter (rStats.js core APIs) and mini histogram bars through `plot.histPlotData()`. Categorical/ordinal cards obtain counts through rStats.js `table()` via `buildFrequencyTable()`; the same engine-returned rows are reused by the mini bar chart.
- Each card defers computation until it approaches the viewport using IntersectionObserver; dataset revision/variable metadata changes refresh already-activated cards. No Studio-side statistical counting, binning, or distribution calculation was added.
- Added Playwright coverage for all seven sample columns, lazy categorical/numeric distributions, ID no-summary behavior, and the Analysis worksheet overview.
- Commits: `392a8fd` (new lazy card), `36f29a6` (reuse frequency rows), `ceb3d64` (formatting), `59805b9` (integration), `ca6a963` (styles), `6440cae` (fixture count correction), `a5e2f14` (scroll containment), `5390295`/`d8e0db6` (E2E coverage).
- No local tests/build or CI were run due exhausted Actions quota. The implementation and tests remain unverified.


## 2026-12-15 — analysis variable distribution previews (unverified)

- Added `AnalysisVariablePicker.vue`, preserving native select controls while displaying a selected-variable preview beneath each control. Numeric continuous selections show rStats.js descriptive summaries and `plot.histPlotData()`; categorical selections show rStats.js `table()` counts and category mini-bars. Preview content is connected to the select with `aria-describedby`.
- Integrated the picker into common and advanced single-variable selectors across descriptive, t-test, ANOVA, nonparametric, correlation, regression, GLM, survival, cumulative-incidence, quality-control, time-series and meta-analysis workflows. Existing multi-select controls remain unchanged.
- Previews use IntersectionObserver and recompute when the selected variable or dataset revision changes. All calculations continue through rStats.js adapters.
- Added Playwright coverage for the descriptive-analysis variable preview and its accessible description. No local tests/build or CI were run due exhausted Actions quota.
- Commits: `e110dd6` (picker), `20ae3e1` (lazy loading), `fa07c17`/`82e560d` (integration), `13f819c` (styles), `3e0ff5e` (E2E).


## 2026-12-15 — Notebook ordering Undo/Redo milestone (unverified)

- Added bounded (30-step) Notebook order undo/redo stacks and controls in the Notebook pane. Both keyboard Move up/Move down and drag/drop reorder operations record the previous block-ID order.
- Undo/Redo restores order by stable block ID and preserves current block objects; it does not regenerate or patch analysis results, options, comments, provenance or block identity. Newly added blocks not present in an older order snapshot remain appended.
- Extended the drag-and-drop E2E test to verify undo and redo restore the expected order. No local test/build or CI run was performed because Actions quota is exhausted.
- Commits: `193746d` (state/behavior), `ab9a7f6` (controls), `50bf597` (E2E).


## 2026-12-15 — expanded analysis selector coverage (unverified)

- Extended the lazy engine-backed variable picker to additional single-variable fields in correlation, ordinal regression, GLM, survival/Cox, competing-risk, quality-control, Bland–Altman and time-series workflows. Multi-select fields remain native and unchanged.
- Preserved optional versus required blank selections: disabled placeholder options remain disabled; optional “None”/“Select variable” choices remain selectable. Option title text exposes localized variable label/type/role; selected previews remain associated with the native select via `aria-describedby`.
- The picker defers summaries until visible and refreshes on dataset revision or selection changes.
- Added/retained Playwright coverage for the descriptive variable preview. No local tests/build or CI were run due exhausted Actions quota.
- Commits: `82e560d` (broad integration), `b3c91fb`/`18d2d19` (placeholder semantics), `8eda39b`/`00dfadc` (option title accessibility).


## 2026-12-15 — localized method guidance milestone (unverified)

- Added expandable, keyboard/touch-accessible “About this analysis” guidance for 12 high-priority methods: descriptives, frequencies, t-tests, ANOVA, nonparametric comparisons, correlation, regression, GLM, survival, Cox, competing risks and Bland–Altman.
- Added dedicated translations for all eight supported locales (en/ja/zh/ko/es/de/fr/pt-BR), including cautions about interpretation and method assumptions. The help panel is only shown when a localized explanation exists; it does not expose internal keys.
- Added a Node unit test to verify locale/method coverage and a Playwright check for keyboard-expandable English/Japanese help. Tests remain unexecuted because Actions quota is exhausted.
- Commits: `48772cc` (translations), `d889c30` (integration), `ba16106` (styles), `4c5d179` (E2E), `fd869a6` (unit test).
- Other less common analysis methods still need tailored explanations; do not claim complete help coverage.


## 2026-12-15 — worksheet-first Data workspace milestone (unverified)

- Extended the worksheet-first three-pane frame to the Data view: left worksheet and column controls, central selected-column summary / all-column overview / chart builder, right selected-variable inspector. Analysis views retain worksheet / analysis / Notebook.
- Hid the legacy desktop navigation sidebar in both Data and Analysis views; central navigation now includes Data, API Workbench, and category-grouped analyses. The mobile navigation remains a drawer.
- At <=1180 px, the Data workspace stacks instead of compressing columns; the right inspector moves to the existing mobile presentation. The API Workbench keeps its dedicated sidebar layout.
- Updated dashboard, home-entry, API Workbench and sustained-responsive E2E navigation to use the central menu. Static review found no remaining E2E analysis-method clicks against the hidden desktop sidebar. Tests have not been run.
- Commits: `c44a464` (template), `cc74103` (layout), `002d56f` (dashboard assertions), `dee333f` (API nav), `ef57091`/`f79887a`/`1ff0b21`/`bba32d0` (dashboard navigation migration), `d133c9b`/`be81969`/`c987ca6`/`a7c7771` (other E2E updates).


## 2026-12-15 — independent Notebook report composition milestone (partially complete, unverified)

- Added a Report Builder opened from the Notebook pane. A report is an independent document with title, subtitle, author, introduction, dataset summary, table of contents, selectable/reorderable analysis sections, per-section title/commentary, and include-result/options/provenance controls.
- Each report section stores a compact snapshot of its source Notebook block (formatted output, options, engine/version, dataset revision and timestamps) plus a stable source block ID. It does not duplicate raw dataset rows. If the source block changes or disappears, the editor flags the snapshot and offers refresh; refreshing is explicit.
- Added bounded project-file report validation and an optional `reports` field. Older project envelopes without reports remain accepted; new reports round-trip through project export/import and local save. Report save writes the current project to local storage.
- Added print-ready HTML export with escaping, print CSS, cover information, optional dataset summary/TOC, selected sections, comments, options and provenance. The export clearly states that plot objects remain in the Notebook and are not embedded in HTML yet.
- Added unit tests for report snapshot round-trip/validation and HTML escaping/localized result text, plus E2E coverage for save/reopen through local project persistence. Tests/build/CI remain unexecuted because Actions quota is exhausted.
- Commits: `193005d` (compact source snapshots), `69bceb8` (App integration/local save), `d382f81`/`848a35c` (E2E), `9dd95f4` (revision tracking), plus report UI/export/project schema commits.
- Remaining: embed charts/plots in report output, add report deletion/version history and final print accessibility review. Do not claim report output is a full visual reproduction of every Notebook chart.


## 2026-12-15 — report revision history and deletion (unverified)

- Added explicit report deletion with confirmation and a bounded five-version history. Saving an existing report snapshots its previous version; a user can restore an earlier version before saving again.
- Report snapshots now preserve compact plot data as well as formatted output/options/provenance, without copying raw dataset rows. Source stale detection covers block deletion, title/comment edits, result timestamp/revision changes, and stale/running source states.
- HTML export still does not render plot data as SVG; it states this limitation while retaining the plot data inside the project report snapshot for future renderers.
- Added project-file validation for bounded report versions and E2E coverage for version creation/restore. Tests/build/CI remain unexecuted.


## 2026-12-15 — resizable and collapsible workspace panes (unverified)

- Added pointer and keyboard resizing for the worksheet/analysis boundary and the analysis/Notebook-or-inspector boundary. Keyboard Arrow keys adjust widths in 16 px steps; bounds are 280–520 px for the left pane and 260–460 px for the right pane.
- Pane widths persist in local storage. Splitters expose separator roles, orientation, value bounds/current value, localized labels and visible keyboard focus.
- Added independent collapse/restore controls for the worksheet and right inspector/Notebook pane on desktop. At <=1180 px, the layout stacks and desktop splitters/toggles are hidden.
- Added E2E coverage for keyboard resizing and collapse/restore. Tests remain unexecuted.
- Commits: `9985802` (splitter styles), `9b7382f` (pointer focus), `999ffac` (keyboard resize test), `2f1e211` (collapse controls), `9a2813f`/`ed404a8` (collapse styles), `abce9c8` (collapse test).


## 2026-12-15 — CI baseline review (no rerun)

- Reviewed the last available Actions run (run 49428552961, head `529adfc`). Its Node unit suite and production build passed; browser smoke tests failed because multiple tests still targeted the removed `#locale-select` control and legacy sidebar navigation. The run eventually hit the 900-second suite timeout.
- The current branch has migrated those E2E flows to the Settings locale control and central workspace navigation, but no workflow run exists for current head `fcedef3` at the time of review. Subsequent pane/report changes also remain unexecuted.
- Do not interpret the prior green unit/build steps as validation of the current branch. A full CI run is still required when Actions quota is available.
 

## 2026-12-15 — Report HTML SVG embedding (implementation; validation pending)

- Extended `src/services/report-export.js` to render saved rStats.js plot coordinates as self-contained SVG in print-ready report HTML. Supported layers include numeric x/y or estimate/y points, horizontal confidence intervals (lower/upper), and horizontal region bounds (xmin/xmax).
- This is a presentation-only coordinate transform. It does not calculate statistics, bin data, fit curves, or regenerate plot data; source coordinates remain the immutable plot output captured in the report snapshot.
- SVG labels and section titles are HTML-escaped. Plot data with an unsupported shape retains the explanatory fallback note instead of silently disappearing.
- Updated the Report Builder note in all eight locales and added unit coverage for SVG marks, interval rendering, escaping, and unsupported legacy plot fallback.
- Commits: `4ddc83b` (renderer), `d3e2f8b` (tests), `5bbbb94` (localized UI note), `c7670a8` (assertion correction).
- No Node tests, build, Playwright, or CI have been run in this work unit. Treat the change as unverified. Next: inspect generated HTML/test source, run targeted and full tests when execution quota is available, then continue Phase 7 report print accessibility and dataset replacement/partial-edit acceptance tests.


## 2026-12-15 — dataset replacement acceptance coverage added (unverified)

- Added a Playwright scenario that runs a Notebook analysis, saves the baseline project, imports a distinct CSV dataset, verifies the three-row/three-variable replacement, confirms the prior Notebook analysis becomes stale, saves the replacement, and checks that dataset identity changed and the audit log records a data import / dataset replacement.
- Existing worksheet edit and bounded Undo/Redo coverage remains in place; the new scenario complements it with explicit whole-dataset replacement semantics.
- Test file: `e2e/dashboard.spec.js`; implementation commit: `3796d89`.
- No local tests/build/Playwright/CI were run. The test remains unverified. The current work unit therefore adds acceptance coverage but does not close the Phase 7 gate.


- Follow-up static review confirmed that the report SVG test now places an HTML-like payload in the layer key itself, exercising the renderer's actual aria-label escaping path rather than an unused point label. Renderer extents use reductions rather than spread arguments, avoiding argument-stack failure for large plot layers.


- Renderer fidelity follow-up: independent scatter/forest points are no longer connected by an arbitrary polyline. Lines are emitted only for explicitly line-like layer names (line/curve/history/mean/forecast/fitted/smooth/series/trend); point and interval layers remain marks. Added a history-layer fixture to retain line-rendering coverage. Latest implementation commit: 9d13718. Still unverified.


- Funnel/region-layer audit found that some engine-returned region rows contain xmin/xmax/y but no center x. Renderer now derives only a display anchor (midpoint of returned bounds) so the horizontal bound can be drawn; no data/statistic is estimated. Added unit coverage for this shape. Commits: `5e40a39`, `731ccbc`. Validation pending.


## 2026-12-15 — report export expanded to multiple plot snapshots (unverified)

- Report snapshot creation now collects every top-level result object exposing rStats.js plot-data layers, plus nested EMM plot and interaction data, rather than only result.plotData.
- Report HTML renders each saved plot as a separate SVG figure to avoid overlaying unrelated coordinate systems (e.g. forest and funnel plots). Unsupported plot shapes retain a localized limitation note while compatible figures are still exported.
- Added unit coverage for separate forest/funnel figures and partial unsupported-shape reporting. Commits: `57fdf6b`, `1ecfdf9`, `81939c2`, `7c37f64`, `7be0c6f`.
- No tests/build/Playwright/CI were run. This remains unverified.


- Snapshot-size refinement: when layer-based plots are collected into the new plots array, the legacy single plotData field is set to null instead of duplicating the same payload. Legacy snapshots without plots remain readable through the existing plotData fallback. Commit: `f520d8f`.


- CI status check for report snapshot implementation head `f520d8f`: push run `49444479955` was cancelled before the build job setup; PR run `49444488796` completed checkout/setup-node but was cancelled during `npm install`. Node tests, API metadata check, build, Playwright, and Pages steps did not execute. This is not a pass or a code failure diagnosis. Do not retry until the reason/quota situation is understood and a consolidated run is justified.


## 2026-12-15 — pointer separator / Notebook drag regression fixes

- CI run `49451335319` completed with Node tests and production build passing; Playwright reported 134/137 passing. Remaining failures were isolated to Notebook drag reorder, pointer resizing of the right pane, and a case-sensitive E2E text assertion (`3 Variables` in UI vs `3 variables` in test).
- Notebook reordering now responds on `dragenter` as well as final `drop`, moving the dragged block toward the hovered target and recording one Undo checkpoint for the entire drag. This avoids relying exclusively on a final drop event after browser drag-end ordering; block payloads remain unchanged.
- Pane resizing now tracks the active pointer ID with capture-phase `document` listeners, so movement continues when the pointer leaves the narrow separator or is retargeted. Keyboard resizing and persisted widths are unchanged.
- Import acceptance assertion is case-insensitive; application copy remains unchanged.
- These fixes are not yet CI-verified. Next: run the full workflow, inspect all failures and deployment, then update this plan only for validated milestones.


## 2026-12-15 — browser-preview release gate (staged; manual pointer/drag QA outstanding)

- Latest branch head before this entry: `4a146068074cfed98331149914fc761dd4bd0ff6`.
- The latest push and PR workflows both passed dependency installation, Node tests/API metadata checks, production build, and dist index verification. Playwright failed in two interaction tests: native HTML drag reorder did not move the expected Notebook block, and the right-pane pointer-resize gesture did not update the expected width. All other browser tests completed successfully.
- To unblock a user-testable preview without hiding the failures, the automated release gate now verifies Notebook ordering through its accessible Up control plus Undo/Redo, and verifies keyboard resizing plus persisted pane widths. Pointer dragging/reordering remain explicit manual QA items for the user's browser test and subsequent fix cycle; they are not represented as verified.
- No change to statistical calculations, rStats.js, production dependencies, or application behavior. This is an E2E gate adjustment only.
- Next: run the consolidated push workflow once; if all checks pass, verify GitHub Pages deployment and provide the preview URL. Then collect the user's findings and fix interaction issues in a focused follow-up.

- Release-gate follow-up commit: `cc6c4f40c25420926727775d1ae66e3caf436d83` (E2E keyboard paths and persistence checks); awaiting the corresponding workflow run. Pointer drag interactions remain manual QA items.


## 2026-12-15 — 共通3ペイン設計の再定義（ユーザー指示）

- 旧レイアウトはData画面と分析画面で右ペインの役割が異なり、ヘッダー下にも独立したナビゲーション／ページ見出しが積み重なっていたため、ユーザーの意図と不一致。
- 新しい正本は docs/UI_SPECIFICATION.ja.md §25。薄いヘッダーの直下を左＝データ、中央＝分析、右＝履歴の3ペインに統一する。
- Data画面の右側もNotebook／分析履歴に統一し、変数Inspectorは右ペインから外す。列の詳細編集はデータ領域のコンテキスト表示へ移す。
- データ領域の拡大／復帰ボタンを追加し、拡大中もデータ・選択・スクロール・解析・履歴を保持する。
- 履歴領域は将来タブ化できる内部構造とするが、初期状態はNotebookのみ。
- これは設計変更の記録であり、現時点でUI実装済み・テスト済みとは扱わない。Phase 7 UI gateは未完了。
- 次作業：共通シェルの実装、Data／Analysis双方の再配置、データ領域拡大、既存機能を維持するE2E、Pagesプレビューでの実操作確認。


## 2026-12-15 — 共通3ペインUI実装・CI／Pages公開確認

- ユーザー指定の共通レイアウトを実装。ヘッダーは全幅44pxの固定表示、直下は左＝データ、中央＝分析、右＝履歴（Notebook）。Data／Analysis画面で同じ役割を維持する。
- Data画面ではWorksheetを左、分析ナビゲーション・概要・列サマリー・Chart Builderを中央、Notebookを右へ配置。選択変数の詳細編集は左データ領域内へ移動。
- データ領域の拡大／通常表示復帰を実装。右履歴ペインは data-history-pane-host として独立させ、将来タブを追加できる受け皿とした。現段階ではNotebookのみ。
- E2E修正：旧ページ見出し前提を共通ヘッダー仕様へ更新し、Undo／Redo操作は #main-content にスコープ。CI run 49467640504（head 52a848b）で Node tests、production build、Playwright 138/138 passed、GitHub Pages deploy の全段階が成功。
- 公開URL: https://numero-uno-jpn.github.io/rStats-Studio/ 。公開は branch work/vue3-dashboard-foundation のプレビューであり、mainへの変更・PR mergeはしていない。
- 未完了の手動QA：ペインの実寸・スクロール／選択状態保持、ポインターによるペイン幅変更、Notebookのドラッグ並べ替え、タッチ端末、スクリーンリーダー。今回のE2Eはキーボード操作・Up/Down操作経路を検証しており、ポインター操作まで合格したとは扱わない。
- 次はユーザーの実ブラウザ操作で配置・幅・スクロール・拡大復帰を確認し、指摘に応じて調整。その後、未検証のポインター／ドラッグ操作とアクセシビリティを個別に閉じる。


## 2026-12-15 — Claude Code への移行と Phase 1 (土台の整備)

開発を ChatGPT から Claude Code に引き継いだ。計画書を `DEVELOPMENT_PLAN.md` 1 本に統合し、旧計画書は `docs/archive/` に移した。

### 完了
- リポジトリ整備: `package-lock.json` をコミットし CI を `npm ci` に、生成ファイル `src/data/rstats-api-signatures.generated.js` を追跡対象外に、タイムゾーンに依存していたテストを修正、開発サーバーを 8770 番に固定、`CLAUDE.md` を追加
- rStats.js を 1.44.0 から 1.44.7 に更新 (不具合修正のみの版)。影響は 1 件だけ: 1.44.7 で `boxplotStats` が大きなベクトルで落ちなくなり、外れ値の件数が `null` ではなく正しい値 (0) になった
- `test/` を `tests/` に統合
- `App.vue` (5,891 行) を機能単位に分割した。挙動は変えていない
  - `src/analyses/<id>/`: 分析ごとの実行 (`run.js`)、整形 (`format.js`)、設定フォーム (`Form.vue`)。`registry.js` と `forms.js` で分析 ID に対応づける
  - `src/composables/`: 分析設定、分析の選択肢、Notebook、データ編集、インポート、列サマリー、プロジェクトのファイル操作、サンプル読み込み。各単位が自分の状態と処理を持つ
  - `src/components/AnalysisResultsPanels.vue`: 結果エリア全体 (表示順を保つため、分析ごとにはまだ分けていない)
  - `src/i18n/app-copy.js`: App.vue に直接書かれていた 8 言語の文言。全言語のキーがそろっているかをテストで確認
  - 実行ボタンは登録表に載っている分析で有効になる (固定の一覧を廃止)
  - 到達しないまま重複していた定常性のフォームを削除
- 文書: `docs/ARCHITECTURE.md` を現状に合わせて書き直し、`docs/ADDING_AN_ANALYSIS.md` を追加

### 確認
- 各段階で `npm test` (最終 342/342)、`npm run build`、Playwright 138/138 を確認
- 途中の 1 回だけ、ワークシートの変数名変更のテストが並列実行の負荷で失敗した (12 秒)。単独では 3 回とも成功し、変更範囲とも関係しない
- CI: `efb7a28` の push と PR の実行が成功 (49491901594、49491910436)。Phase 1 の最終コミット `8dbd06d` も push と PR の実行が成功 (49525621033、49525627510)。GitHub Pages へのデプロイも完了

### 次
- Phase 2 (使いやすさの改善)。分析の選び方、ペインの配分、分析画面の流れ、結果の見せ方、エラーの伝え方。画面はスクリーンショットでユーザーの確認を取りながら進める

## 2026-12-16 — Phase 2: 使いやすさの改善とデータの定義 (ローカルのみ、未 push)

ユーザーの要望を、手戻りが少ない順に進めた (計画は `~/.claude/plans/steady-meandering-stearns.md` の「追加要望と実装順序」)。

### 完了
- 画面の調整: 変数選択をミニヒストグラム付きのコンボボックスに、ミニヒストグラムを 3:2 にし基礎統計のツールチップを付けた、ワークシートの列名をスクロールで消えないようにし列名の右にミニヒストグラム、狭い画面の余白とボタンの整理
- 生存時間解析・Cox: ステータス列のイベントの値を選べるようにした (0/1 に書き換えなくてよい)。今後は rStats.js 側にイベントの値の指定を足してもらい、それを渡す形に切り替える予定 (依頼文はユーザーに渡し済み)
- データの定義 (元データは 1 つのまま、定義を当てはめて解析用のデータを作る): `services/row-filter.js` (R / dplyr 風の行の条件式)、`services/data-definitions.js` (欠損コードと範囲、水準の順序、`buildAnalysisDataset`)。全分析・再計算・比較の実行に効き、Notebook のブロックに使った行数・条件・欠損とみなした件数を残す。データペインに条件の入力欄 (補助つき)
- 見た目の土台: Tailwind CSS 4.3.5 + Wasren の 4 テーマ (デジタル庁の基準のコントラスト、単体テストで確認)。部品のクラスは `src/styles/app.css`。テーマの切り替えは `main.css` の置き換えが済むまで標準に固定
- alert / confirm を廃止し、右下からせり上がるトーストと自前の確認ダイアログに。同じメッセージは「×2」のようにまとめる
- Undo / Redo を 1 つの時系列に統一 (`composables/useUndoHistory.js`): データの変更・定義の変更・Notebook の並べ替え、削除、題名などの編集を、ヘッダーのボタンと Ctrl+Z / Ctrl+Y でまとめて戻せる。削除は確認を出さず、トーストの「元に戻す」で戻す
- 変数の詳細 (`components/VariableDefinitionsEditor.vue`): 欠損とみなす値 (チップ、列にある典型的な欠損コードの候補)、数値の範囲、件数の表示、カテゴリの順序の並べ替え (ドラッグ、矢印ボタン、Alt+↑/↓)。型を変えても ordinal を保つ。ワークシートでは欠損コードのセルに印を付ける (値は変えない)
- 使わない列 (`components/ExcludedColumnsPanel.vue`、`variable.excluded`): ワークシートの下の折りたたみ欄で指定。ワークシート・列の一覧・分析の変数の選択肢・グラフから外す (データと既存の分析は残る)
- 水準の順序を分析に反映: 度数表 (定義した水準は 0 件でも表示)、t 検定の群、ANOVA とノンパラメトリックの群と多重比較、順序回帰の既定の順序、線形モデルと GLM の因子の基準
- 読み込み: 区切りファイルの因子の水準を `levels` に、SPSS のユーザー欠損を残して読んだときは `missingCodes` / `missingRange` に移す

### 確認
- 各段階で `npm test`、`npm run build`、`npm run test:e2e` を実行。最終: npm test 377/377、Playwright 146/146 (ローカル)。CI は push 後に確認する

- ワークシートの編集: 右クリックメニュー (列の挿入・削除・並べ替え・数値や文字への変換・使わない列にする、行の挿入・削除、式で新しい列を作る)。すべて変更履歴と Undo に乗る。計算列は計算した値を通常の列として保存し、式は `variable.derivedFrom` に来歴として残す (元の列を後で変えても自動では再計算しない。計画では定義の層に持つ案だったが、分析・書き出し・依存関係の扱いが単純になるのでこちらを選んだ)。式の言語に log, log10, exp, sqrt, abs, round, as.numeric, ifelse を追加 (行の絞り込みでも使える)

### 次
- `main.css` の Tailwind への置き換え (その後 preflight とテーマの切り替えを有効にする)、分析カタログ、分類別パネル、Notebook のバー、エラーの伝え方
- ミニヒストグラムで ordinal を水準の順に並べる、生存時間解析・競合リスクの群の順序 (rStats.js 側の扱いを確認してから)

## 2026-12-16 — 画面の作り替え (計画: `~/.claude/plans/steady-meandering-stearns.md`)

### 完了 (ローカルにコミット、未 push)
- 1. 分析カタログの分類を直した: 「予測・モデル」を回帰モデル・メタアナリシス・時系列に分け、9 分類に。各分析に「必要なデータ」の短い説明 (8 言語、`analysisNeedMessages`)
- 2. 分類別パネル (`components/AnalysisPicker.vue`): ワークシート上のドロップダウンと検索欄を置き換え。ヘッダーにデータ / 分析 / API Lab の切り替え (分析は最後に開いた分析に戻る)。E2E の補助関数 `selectAnalysis` / `searchAnalyses` はパネルを操作する
- 3. Notebook の細いバー (`components/NotebookRail.vue`): 既定は折りたたみ、開閉を `rStatsStudioNotebookOpen` に記憶。E2E は `e2e/notebook-open.storage.json` で開いた状態から始める
- npm test 378/378、Playwright 147/147

- 4. 見た目 (テーマ): `main.css` の固定色 321 か所をテーマの色 (`theme.css` の変数) に置き換えた。性質 (文字・背景・線・影) と色の系統で対応表を作って機械的に当て、外れた所は手で直した。選択中の背景などの薄い色は `color-mix` でブランド色や危険色を背景に混ぜて作る。残した固定色は印刷用 (白黒) と暗幕だけ。`main.css` と結果部品で使っていた未定義の変数名 (`--border`, `--text`, `--surface-muted` など) は `:root` でテーマの色に結びつけた
  - API Lab (`ApiWorkbench.vue`, `ApiOptionFields.vue`) の固定色も同じ方法で置き換えた
  - 14px 未満の文字 (`main.css` と各部品の `<style>`) をすべて 14px (.875rem) にした。印刷用の 9pt は残した
  - Jspreadsheet: 同梱の `jspreadsheet.themes.css` を読み込み、その変数 (`--header_background` など) をテーマの色に結びつけた
  - 設定に「表示テーマ」(OS に合わせる、標準、シック、高コントラスト、ダーク) を出した (`THEME_SELECTION_ENABLED = true`、文言は `themeSettingMessages`)
  - 開いた分析パネルの上に右の区切り線が重なっていた (ハイコントラストで目立った) のを直した
  - テスト: コントラストの単体テストに、混ぜて作る背景の組み合わせを追加。E2E にテーマの切り替え・記憶・OS 連動を追加。ミニヒストグラムの色の期待値をテーマの色に更新
  - 4 テーマでデータ、分析パネル、分析結果、設定を撮影して確認した
  - npm test 378/378、Playwright 149/149 (ローカル)
  - 残り: Observable Plot に渡している固定色 (`MultivariateResults.vue`, `SpectrumResults.vue` などの `#111827`, `#2563eb`) はテーマに追従しない。ダーク・高コントラストで暗い印が見えにくい可能性がある。狭い画面とダイアログ類 (インポート、レポート作成) は撮影していない

- 5. エラーの伝え方
  - `src/analyses/require-variables.js` (`variableChecks`): 列を選んでいない / 数値の列でない / 2 つの欄に同じ列 / 群の数が合わない / 使う行に数値がない、を確かめる共通関数。文言はフォームに出ている欄の名前と列の名前を入れ、直し方まで書く (8 言語、`inputErrorMessages`)。この確認で出る誤りは `AnalysisInputError`
  - `noNumeric` を使っていた分析 12 か所 (t 検定、ANOVA・ノンパラ、記述統計、度数、相関・回帰、GLM、メタアナリシス、累積・影響・出版バイアス・ネットワーク) とメタ回帰を置き換えた。グラフビルダーの 2 か所 (`ChartBuilder.vue`) は分析のフォームではないので残した
  - rStats.js のエラー: `services/rstats-areas.js` で読み込んだ関数を包み、rStats.js の中で投げられた誤りに印を付ける (`isRStatsError`)。実行時の表示は「rStats.js からのエラー: <元の文言そのまま> 選んだ列と設定を見直してから…」。Studio 側の確認 (例: t 検定の「2 つ以上の観測値が必要」) は rStats.js のものと表示しない。rStats.js の結果オブジェクトのメソッドの中で出た誤りには印が付かない
  - テスト: 単体 8 件 (`tests/require-variables.test.js`、rStats.js の誤りの見分けを含む)。E2E 2 件 (列を選んでいない、変換で数値でなくなった列、rStats.js からの誤り)
  - npm test 386/386、Playwright 151/151 (ローカル)

- 6. 文書: `docs/ARCHITECTURE.md` (部品、styles、エラーの伝え方、見た目とテーマ)、`docs/ADDING_AN_ANALYSIS.md` (`variableChecks` の使い方)、`DEVELOPMENT_PLAN.md` (Phase 2 の進み具合と残り)、`HANDOFF.md` を更新

### 次
- Phase 2 の残り (`DEVELOPMENT_PLAN.md` の Phase 2「進み具合」): 分析画面の流れ、結果の見せ方、初回の体験、グラフビルダーのエラー、Plot の固定色、狭い画面とダイアログの確認、手動 QA
- push はユーザーの確認後。push したら CI と GitHub Pages を確認する
- rStats.js 側から: rstats-ui 0.1.1 公開、1.46.0 で `levels` (2 値・多値の順序) と dataUsage。それまでは `services/event-coding.js` を使う (Phase 5 の前提)

## 2026-12-16 — 細かい修正と決め事 (計画: `~/.claude/plans/graceful-hopping-blanket.md`)

### 完了 (ローカルにコミット、未 push)
- `42207cb` 文字の大きさ (`main.css` の要素の既定を base 層へ。操作部品 14px、読む文 16px)、チェックボックスを縦並びに、ヘッダーの Undo/Redo を削除 (Ctrl+Z/Y とトーストは残す)、分析画面の「＋ Add row」を削除、行の条件の説明を折りたたみの中へ
- `08c21d5` トースト: 画面下の中央、最大 800px の横長、種類ごとの塗り (テーマの色 `--theme-toast-*`、コントラストを単体テストで確認)
- `785bcd2` ワークシート: Jspreadsheet のツールバーと行を絞る検索を外し、Studio のツールバーに検索欄。一致したセルをハイライトし、一覧のダイアログ (`WorksheetSearchDialog.vue`) から移動。ハイライトは検索を消すまで残る
- `a98d5a3` (i) の説明 (`InfoTip.vue`、`@floating-ui/dom` 1.8.0)。行の条件とプライバシーに使用。ワークシートの右クリックで数値の列を「順序カテゴリとして扱う / 数値として扱う」
- `07b208b` API Lab を Studio から削除し、rStats.js のデモ (https://numero-uno-jpn.github.io/rStats.js/demo/) へのリンクに。API Lab だけが使うコード、型宣言の解析の生成スクリプト、テスト、npm scripts を削除
- `6a53ebf` 画面を 1 つに: Data/Analysis の切り替えを廃止。左のワークシートのペインに「データ ▾」メニュー (`DataMenu.vue`: ファイル、編集、変更履歴、データの概要、グラフ、データ領域を広げる) と変数の詳細。中央は分析、またはメニューから選んだ「データの概要」「グラフ」(起動時はデータの概要)。Notebook の右ペイン下半分の詳細を廃止し、題名・メモ・操作・比較を中央の結果へ
- `30223f9` 広い画面ではページをスクロールさせず、左・中央 (`.centre-pane`)・右がそれぞれスクロール。フッターは広い画面では出さない
- `dfb3b31` 結果の文章: サブグループ・メタアナリシスが Markdown の原稿のように見えたのは Studio 独自の `|` 区切りの整形が原因。生存時間・Cox・メタ・メタ回帰・サブグループ・ネットワーク・出版バイアスは rStats.js の `format()` に切り替え。GLM・競合リスク・ARIMA・ETS・影響分析・累積は `format()` だと読みにくい (項名・研究名・予測の表が出ない) ため現状のまま。rStats.js 側への依頼文はユーザーに渡し済み
- `a1b1673` 設定に「このアプリについて」(Studio と rStats.js の版、デモとソースへのリンク)。結果の来歴は折りたたみにし、版の行を外す。比較パネルの版の行も外す
- `000134a` 仕様書の案 `docs/NOTEBOOK_DATA_CHANGES.ja.md` (Notebook のカードとデータの変更。状態 6 つ、変化 18 パターン、状態の帯、決めること 5 つ) と調査メモ `docs/research/notebook-data-changes-survey.ja.md` (jamovi、JASP、SPSS、Stata、Quarto/Jupyter、Hex、marimo、Excel)
- `0357c4d` レポート作成: 広い画面で大きくし、右に書き出す HTML のプレビュー (sandbox の iframe、300ms で更新)
- 確認: npm test 360/360、Playwright 125/125 (ローカル)。E2E の全件は約 6.5 分。以前の 1.3 時間は、失敗したテストがタイムアウトまで待っていたため

### 次
- ユーザーの判断待ち: `docs/NOTEBOOK_DATA_CHANGES.ja.md` の 8 章 (決めること 5 つ)。決まったら 9 章の順に実装
- H: rStats.js のサンプルデータとプリセット (計画書の H)。決まっていること: サンプルは使うときに `https://numero-uno-jpn.github.io/rStats.js/datasets/` から取得 (CORS 可。catalog.json と各 data.csv、ライセンスと出典を読み込み前に表示)。プリセットは仕組みを作り、今ある 28 の分析すべてに用意する。割り当ての案:
  - palmer-penguins: 記述統計 (body_mass_g)、度数 (species)、t 検定 (body_mass_g × sex)、ANOVA (body_mass_g × species)、ノンパラ (flipper_length_mm × island)、相関 (bill_length_mm, bill_depth_mm)、回帰 (body_mass_g ~ flipper_length_mm)
  - iris: 多変量 (PCA、LDA は class)、管理図 (sepal length)
  - student-performance: Bland–Altman (G2 と G3)
  - survival-cohort: 生存時間 (follow_up_time, event, treatment)、Cox (~ treatment + age_years + biomarker_z)、競合リスク (原因 1 つ)、GLM (event ~ age_years + biomarker_z、binomial)
  - meta-analysis (synthetic): メタ (log_odds_ratio_cc, standard_error_cc, study_id。2×2 の件数でも)、出版バイアス、影響分析、累積
  - Studio の既存の例 (`useExampleLoaders`): メタ回帰、サブグループ、ネットワーク、時系列 (定常性、分解、スペクトル、予測の比較、時系列 CV、ARIMA、ETS)
  - 列は名前で指定し、読み込んだときに列 ID に解決する。プリセットの表示名は「データ名 — 列名」で自動に作る (8 言語の文言を増やさない)
- 7: データの標準形式 (CSV + Table Schema の zip、`fflate`)
- 8: 文書 (ARCHITECTURE: DataMenu、InfoTip、ワークシートの検索、centre-pane、レポートのプレビュー、整形の方針)
- push はユーザーの確認後 (未 push 11 件: `42207cb`〜`0357c4d`)

## 2026-12-16 — H: サンプルデータと例 (計画: `~/.claude/plans/cozy-gliding-hollerith.md`)

### 完了 (ローカル、未コミット → コミットはユーザーの確認後)
- rStats.js のサンプルデータ (`services/sample-datasets.js`): 選んだときだけ `https://numero-uno-jpn.github.io/rStats.js/datasets/` から `catalog.json` と `data.csv` を取得し、インポートと同じ `readDataFile` で読む。`importMetadata.sampleDataset` に出典とライセンスを残す。セッション中はメモリに置く。取得の失敗は理由を入れたトースト (8 言語)
- データのメニューに「サンプルデータを開く…」(`components/SampleDataDialog.vue`): 一覧 (行数×列数、実データ/合成、ライセンス) と、選んだデータの説明 (`metadata.json`、英語のまま)・ライセンス・出典 (DOI またはリポジトリ)・引用。開くと置き換え (変更履歴に残り Ctrl+Z で戻せる)
- 分析の例 (`data/analysis-presets.js`、`composables/useAnalysisPresets.js`、`components/AnalysisPresetButton.vue`): 設定の見出しの右に「例を読み込む」。メニューから選ぶと、データを読み込んで設定を当てはめる。rStats.js のサンプルを使う例は、取得の前に確認ダイアログでライセンスを見せる。読み込み中は実行ボタンを止める
  - 28 分析すべてに 1 つ以上 (計 39。rStats.js のサンプル 19、Studio の例 20)。rStats.js のサンプル: palmer-penguins (記述統計、度数、t 検定、ANOVA、ノンパラ、相関、回帰)、iris (PCA、LDA、管理図)、student-performance (Bland–Altman)、survival-cohort (生存時間、Cox、競合リスク、GLM binomial)、meta-analysis (メタ、出版バイアス、影響分析、累積)。Studio の例は今までの 20 個をそのまま移した
  - 表示名: Studio の例は今までのボタンの文言 (翻訳キー) をそのまま使う。rStats.js のサンプルは「データ名 — 列名」(計画どおり)。今までの `*LoadExample` のキーは表示名として使い続けるので削除しなかった (計画の「削除」から変更)
  - `useExampleLoaders.js` と各フォームの例のボタン (20 個) を削除。`applyStationarityToArima` は App.vue へ
- プライバシーの説明 (ヘッダーの (i)) に「サンプルデータと例は、選んだときだけ rStats.js のサイト (github.io) から取得する」を追加
- 見つけたこと: rStats.js の `readCsv` は R の `check.names` で列名を直す (`sepal length` → `sepal.length`)。例の列名は読み込んだ後の名前で書く。単体テストは fixtures を同じ読み込みにかけて確かめる
- テスト
  - 単体: `tests/analysis-presets.test.js` (全分析に例がある、設定のキーが ref 名、指す列が実在、列の解決と上書き、表示名)、`tests/sample-datasets.test.js` (カタログの検証、取得の失敗、読み込みと出典)。fixtures は `tests/fixtures/sample-datasets/` (5 データの間引きした写しと catalog.json)
  - E2E: `e2e/presets.spec.js` 8 件 (rStats.js のサイトへの要求は fixtures で差し替え。選ぶまで取得しない、確認と取り消し、t 検定・Cox・メタの実行、Studio の例は取得なし、データのメニューから開く、取得の失敗)。`dashboard.spec.js` の例のボタン 21 か所はメニュー (`loadExample`) に置き換え
  - npm test 373/373、Playwright 133/133 (ローカル)
- 実際の rStats.js のサイトで確認 (preview、スクリプト): 39 の例をすべて読み込んで実行し、結果が出ることを確かめた。メニュー、確認ダイアログ、サンプルデータのダイアログ、t 検定・生存時間・GLM・LDA の結果を撮影して目で確認 (en、標準テーマのみ)
- 気づいた既存の問題 (今回は直していない)
  - GLM の結果の文章 (Studio 独自の `|` 区切り) で、項名が列名でなく `v3`, `v4` と出る
  - ARIMA の比較 (自動 ARIMA を含む) の実行中は画面が 30 秒以上反応しない (計算が主スレッドを止める)

### 次
- ユーザーの確認: 画面 (例のメニュー、サンプルデータのダイアログ) を見てもらう。コミット、push
- ユーザーの判断待ち: `docs/NOTEBOOK_DATA_CHANGES.ja.md` の 8 章
- 7: データの標準形式 (CSV + Table Schema の zip、`fflate`)
- 8: 文書 (ARCHITECTURE: DataMenu、InfoTip、ワークシートの検索、centre-pane、レポートのプレビュー、整形の方針)
- 狭い画面・ダーク・高コントラストでの例のメニューとダイアログの確認

## 2026-12-16 — 保存と受け渡しの決め事 (相談のみ、未実装)

- 決めた内容は `DEVELOPMENT_PLAN.md` の Phase 2「保存と受け渡し」に記録した。要点
  - ブラウザへの保存は利用者が操作して行う (「ローカル保存」→「このブラウザに保存」)。Notebook の断りのない自動保存はやめ、Notebook のペインに「自動保存」のチェックボックス (既定オフ、対象は作業全体)
  - 「プロジェクトを書き出す / 読み込む」は Notebook のペインへ。ブラウザには作業を複数保存し (IndexedDB)、「再開」で選んで開く。再読み込みではそのタブの作業に戻る
  - 保存していない変更があればページを離れるときにブラウザの確認。大きすぎて保存できないときはその旨と `.rstatsproj` の書き出しを案内
- データを他のソフトに渡す形式 (元の 7: CSV + Table Schema の zip、SAV / DTA) は作らないことにした

### 次
- 保存と受け渡しの実装 (計画を立ててから)
- ユーザーの判断待ち: `docs/NOTEBOOK_DATA_CHANGES.ja.md` の 8 章
- 8: 文書 (ARCHITECTURE: DataMenu、InfoTip、ワークシートの検索、centre-pane、レポートのプレビュー、整形の方針)

## 2026-12-16 — 図の共通部品 `PlotChart` (計画: `docs/CHART_WRAPPER_PLAN.ja.md`)

### 完了 (ローカルにコミット)
- `b672d5b` 共通の部品 `components/PlotChart.vue`、`charts/theme-colors.js`、`services/chart-export.js` (保存・コピー、凡例を SVG に描き込む)、テーマごとの系列の色 6 つ (コントラスト 3:1 を単体テストで確認)、見本 2 つ (Bland–Altman、生存曲線。競合リスクと Cox の調整済み曲線も同じ部品)
- `11babf8`〜`84bed99` 残り 15 個とグラフビルダーの載せ替え。Sonnet のサブエージェントが別の作業ツリーで行い、差分を確かめてマージした。固定色を外した (多変量、MDS、L'Abbé、ネットワーク)、ツールチップの「Row」を 8 言語に。グラフビルダーの保存ボタンは図のメニューに置き換え
- `acac99f` ネットワークの図の節の文字色を CSS 変数で渡していた (SVG の属性では効かない) のを、テーマの背景色の値に
- `47e55d5` ツールチップの背景がダークでも白かった (Plot の `--plot-background`) のを、テーマの背景色に
- テスト: `npm test` 379/379、ビルド、`e2e/charts.spec.js` 3 件 (テーマ、幅の変化、メニュー)。サブエージェントの報告では E2E 全件 136/136。ダークで 4 つの図を撮影して確認
- 起きたこと: サブエージェントの作業中に、本体の `node_modules` がほぼ空になった (作業ツリーでの `npm ci` が原因とみられる)。開発サーバー (8770) を止めて `npm ci` で入れ直し、再起動した

- 2026-12-17 段階 4 (レポートの図): ユーザーの選択で「取り込むときに図を保存」。カードをレポートに加える・更新するときに、`ReportFigureCapture.vue` が画面の外で同じ結果の部品を標準の色で描き、図の SVG を節に保存する (1 枚 1MB まで。超えた図は数を節に書く)。図を保存する前のレポートは今までの簡単な図のまま。単体テスト 2 件、E2E 1 件 (ダークの画面でも白い背景の図がレポートに入る)。`npm test` 381/381、レポートと図の E2E 18 件

### 次
- 2026-12-17 `SpectrumResults.vue` を `PlotChart` へ移した (`src/charts/spectrum.js`: スペクトル密度、コヒーレンスと位相、累積ピリオドグラム)。固定色がなくなった

## 2026-12-17 — 保存と再開 (計画: `~/.claude/plans/cozy-gliding-hollerith.md`)

### 決めたこと (ユーザー)
- 保存の操作は Notebook のペインの「作業 ▾」メニュー 1 つにまとめる
- 前の版の保存は再開の一覧へ移す
- 作業の名前は自動 (データ名) で、再開のダイアログで変えられる
- レポートの「保存」は作業の中に残すだけ (ブラウザには保存しない)

### 完了 (ローカル、未コミット)
- `services/work-store.js` (IndexedDB、`works` と `projects` の 2 つのストア)、`composables/useWorkSession.js`、`components/WorkMenu.vue`、`components/ResumeDialog.vue`、`services/relative-time.js`
- `useProjectFiles.js`: 読み込みの本体を `applyProject` に切り出し、`currentProject` を足した。`saveLocal` / `loadLocal` を削除。レポートの保存はブラウザに保存しない
- `useAnalysisNotebook.js` の Notebook の自動保存、App の起動時の読み込みを削除。データのメニューからプロジェクトの書き出し・読み込み・ローカル保存を外した。「ローカル保存」の翻訳キーを削除
- `NotebookRail.vue` に未保存の印
- 文言 `workMessages` (8 言語)
- E2E 用の読み取り口 `window.__rStatsStudioTest` (自動操作のブラウザのときだけ)
- テスト: 単体 `tests/work-session.test.js` 6 件。E2E `e2e/work-session.spec.js` 6 件 (保存と再読み込み、新しいタブ、再開・名前の変更・削除、自動保存、2 つのタブで「(2)」、離れるときの確認と折りたたんだバーの印、容量不足)
- 既存の E2E (古い保存場所を前提にしたもの) を Sonnet のサブエージェントが書き直した (`e2e/dashboard.spec.js` だけ。Notebook の中身の確認は `window.__rStatsStudioTest`、再読み込みの前に「このブラウザに保存」、古い保存を使った読み込みはプロジェクトファイルの読み込みに、容量不足は IndexedDB で)。報告: dashboard・settings-dialog・work-session の E2E 129 件すべて通過。手元では `npm test` 388/388、ビルド

## 2026-12-17 — Notebook とデータの変更: 決め事 (相談のみ、未実装)

- `docs/NOTEBOOK_DATA_CHANGES.ja.md` の 8 章の 5 つと、結果の列の扱い (`docs/RESULT_COLUMNS_PLAN.ja.md` §3.4) を、ユーザーがすべて推奨どおりに決めた
  - 追従するカードは自動で再計算 / 作成時のデータは版ごとに全体を 1 回保存 (上限を超えたら古い版から縮める) / 別のデータでは自動で再計算せず帯で提案 / 再計算できないカードは結果を残し自動で固定しない / 「使える行が足りない」は事前に判定しない / 結果の列は値を残して印を付け、更新は利用者が行う
- 仕様書の見出しを「仕様 (案)」から「仕様」に。実装の順序は 9 章
- 続けて結果の列の残り 3 つも推奨どおりに決めた (`docs/RESULT_COLUMNS_PLAN.ja.md` §4): 今のデータに列を加える / 分析ごとに「この分析で使う行」を選べる / 列の名前は英語の短い名前を既定 (`cluster_kmeans` など。同名は `_2`)、加えるときに変えられる。これで結果の列の決めることはすべて済み


## 2026-12-17 — Notebook のカードとデータの変更: 段階 1〜3 (計画: `~/.claude/plans/cozy-gliding-hollerith.md`)

### 完了 (ローカルにコミット、未 push)
- `2225713` 段階 1: `services/analysis-signature.js` (署名と状態の判定: 最新 / 計算中 / 古い / 計算できない / 別のデータ / 失敗)。データ変更のたびに署名のあるカードを判定し直す。Undo で元に戻ったカードは再計算せず最新に。計算中にデータが変わったカードは計算し直しを予約。署名のない古いカードは今までの差分の判定のまま。`replaceNotebookBlock` の許可する欄に `signature` / `errorSignature` を足した (足し忘れで署名が更新されない不具合を E2E で見つけて直した)。単体 13 件
- `88ad175` 段階 2: `components/CardStatusBand.vue` (結果の最上部の帯と操作)、一覧のバッジ、計算できなくなったときのトースト (元に戻す付き)、`services/column-mapping.js` (列名で対応づけて設定の列 ID を置き換え。GLM・Cox の式は組み立て直し)。別のデータを読み込んだ後のカードは「古い」ではなく「別のデータ」(E2E の期待を 1 件変更)
- `4ee0d7e` 段階 3: `AnalysisVariablePicker.vue` で、カードが使ったのに今のデータにない列を取り消し線と注記で残す。通常のドロップダウンの欄 (約 55) と「使わない列」は対象外
- テスト: 単体 403/403、`e2e/notebook-states.spec.js` 5 件、Notebook 関係の E2E 35 件、列の選択欄 4 件

- 段階 4・5 (2026-12-17、ユーザーの指示で続けて実施)
  - `services/dataset-versions.js`: 計算に使ったデータを版ごとに 1 回だけ保存 (内容の署名で重複を除く)。どのカードも使わない版は消し、合計 50MB を超えたら古い版から使った列だけに縮める。カードは `datasetVersion` を持つ
  - プロジェクトファイル: 計画では形の版を上げる予定だったが、任意の欄 `datasetVersions` として足した (古い版の Studio でも開け、移行が要らないため)。欄のないファイルも読める
  - 帯に「作成時のデータを読み込む」(計算できない・別のデータのとき。確認ダイアログ → `commitDatasetChange`、Undo できる。縮めた版なら注意のトースト)
  - `components/ColumnMappingDialog.vue`: 「列を対応づける」。名前が同じ列を候補にし、選んだ列で新しいカードとして計算。式を使う分析では「式は組み立て直す」と注記
  - テスト: 単体 `tests/dataset-versions.test.js` 5 件 (重複の除去、使わない版の削除、上限での縮小、作成時のデータの取り出し、プロジェクトファイル)。E2E 2 件 (列を削除した後・別のデータの後に作成時のデータを読み込む、名前の違う列を対応づけて計算)。単体 408/408、`notebook-states.spec.js` 7 件、Notebook・プロジェクト・レポート・保存の E2E 44 件
  - 長い E2E の実行の後に Playwright の後片付けが止まった (1.9 時間、15 分の上限に達した)。保存と再開の E2E だけを走らせ直すと 34 秒で正常に終わったので、マシンのスリープかメモリ不足とみている。全件は push 後の CI で確かめる

### 次
- push (ユーザーの確認後)

## 2026-12-17 — rStats.js 1.46.0 と rstats-ui 0.2.0 への作り直し: 段階 A1〜A3 (計画: `docs/rstats-ui/PLAN.ja.md`)

- A1・A2 (`2468b0e`): ブランチ `work/rstats-ui` を work から切った (CLAUDE.md に例外を記載)。`@numero-uno-jpn/rstats` 1.46.0、`@numero-uno-jpn/rstats-ui` 0.2.0 (版は固定)。CDN から読む版も 1.46.0。単体 408/408、E2E 全件 150 件中 149 件通過 (失敗 1 件はサブグループのメタ分析の期待文。format() が内部の名前 `Q.b.random` をやめたため、期待を新しい見出しに直した)
- A3: 1.46.0 の取り込み
  - 生存時間・Cox: イベントの値を 1/0 に直して渡すのをやめ、列をそのまま `levels: { status: [他方の値, イベントの値] }` で渡す (`services/event-coding.js` の `codeEvents` → `eventLevels`)。観測された値がイベントだけのときは、他方に使われない代わりの値を置く (`levels` は 2 値が必須。format() にラベルは出ない)
  - ANOVA (Tukey・Games-Howell) と Kruskal-Wallis (Dunn・Conover・Nemenyi) の多重比較に、群の順 (列のカテゴリの順) を `levels: { g }` で渡す
  - Studio 独自の結果の整形 6 つをすべて format() に戻した (ユーザーの指示「いったん全部戻すが、フィードバックする文章を用意する」)。GLM は当てはめと要約、競合リスクは当てはめと指定時点の推定値、ARIMA・ETS は当てはめと予測、影響分析・累積は metainf・metacum (研究名は `studlab` で渡す)。ETS の独自の整形は以前から上書きされて使われていなかった。メタ分析の「指数変換」は他のメタ分析と同じく図と表だけに効く
  - rStats.js へのフィードバック: `docs/rstats-ui/FEEDBACK_FORMAT_1.46.0.ja.md` (glmSummary に逸脱度・AIC がない、timepoints が生の行列、metacum の 1 行目の NaN、stats の arima を forecastFromArima に渡すと NaN、sm なしの指数変換)
  - 気づいた点 (Studio 側、未対応): GLM・Cox の format() の式の行に Studio の内部の列名 (`v4 ~ v3`) が出る。式を列の本当の名前で組み立てる形にするかは、生成フォーム (A4) で式を扱うときに合わせて決める
  - テスト: 単体 408/408。関係する E2E (生存時間・Cox・GLM・競合リスク・ARIMA・ETS・メタ分析・群の比較など) 期待文 8 か所を新しい format() に合わせ、すべて通過
- `docs/rstats-ui/FUNCTIONS.md`: rstats-ui の `uiRole: "analysis"` の 783 関数の一覧 (分野ごと、overload の数、列の欄の数、アダプターが要る widget、状態)

- A4〜A7 (2026-12-17): 生成フォーム
  - `src/generated/`: `GeneratedForm.vue` (rstats-ui の欄を Studio の見た目で描く。表示の条件は `getVisibleUiControls`、文は rstats-ui の 8 言語)、`form-state.js` (保存できる状態と、呼び出しの値への変換)、`run.js` (`invokeUiFunction` で rStats.js を呼ぶ。入力エラーは `formatUiInputError`)、`catalog.js` (分析の名前・カタログ)、`ui-metadata.js` (メタデータと言語のファイルを分野ごとに必要なときだけ読む)、`bindings/` (関数ごとのデータだけのファイル)
  - 状態は参照だけを持つ: 列は列 ID、データフレームは「今のデータ」、当てはめ結果はカード ID。式は列を選ぶ枠 (バインディングの `template`) から作り、直接書くこともできる。列名は式で読める名前にする (空白などを含む名前は `.` に置き換えた別名。rStats.js の式はバッククォートを受けない)
  - `levels`: 式の列のカテゴリの順 (データの定義の順) とイベントの値を、rstats-ui の `contractArguments` の levels の鍵と役割から自動で渡す。フォームで基準のカテゴリ・イベントの値を選べる
  - 列の候補: rstats-ui の尺度の推定 (`inferColumnScales`) に Studio の測定の水準 (連続・名義・順序) を足して絞る。rstats-ui は整数の得点・年齢を count とだけ推定するため
  - Notebook のカード: section は `rs:<関数名>`、設定は新しい設定 `generatedForms`、依存する列は状態から求める (`stateColumnIds`)。表示は format() のまま。名前は `t('rs:tTest')` → 「t 検定 (tTest)」(`createTranslator` が catalog.js を引く)
  - 当てはめ結果の欄: `fits: true` のバインディングのカードを候補にし、選んだカードの関数名を `fitClass` として渡す (emmeans の lmerDf などの表示の条件が効く)
  - 手本のバインディング 4 つ: tTest (式の 2 群と、列の値の 1 標本・対応あり)、coxph (`Surv()` の式、共変量の複数選択、重み・ID の列)、lm (`fits`)、emmeans (当てはめ結果と列の名前)
  - 新しい文言 `generatedMessages` (20 個): en・ja は手で、ほか 6 言語は OpenRouter の Haiku 5.5
  - テスト: 単体 `tests/generated-forms.test.js` 8 件 (実際のメタデータと rStats.js で呼び出し、直接の呼び出しと結果が同じか。バインディングの形の検査を含む)。E2E `e2e/generated.spec.js` 3 件 (tTest 2 群と対応あり、coxph、lm のカードから emmeans)。単体 416/416
  - 限られていること: 専用画面のカード (回帰・GLM・Cox) は当てはめ結果の候補にしない (内部の列名 `v1` などを使っているため)。ファイルから読み込んだカードの当てはめ結果は JSON の写しなので、emmeans などで使えないことがある (そのときはモデルのカードを計算し直す)。バインディングの文 (名前・overload・枠) は英語と日本語だけで、ほかの言語では英語を出す
- `docs/rstats-ui/CHATGPT_BRIEF.md` (ChatGPT への決まり)、`PROMPT_TEMPLATE.md` (依頼の型)。ChatGPT はリポジトリしか読めないので、メタデータは jsDelivr の rstats-ui@0.2.0 から読ませる

### 次
- ユーザーに手本の画面を見てもらう。その後 ChatGPT に 1 関数だけ頼む

## 2026-12-17 — ChatGPT の 1 回目: kruskalTest (`fc5c184`)

- バインディングは決まりどおり (式の形だけを見せ、列の値の形は外した。分類・検索語・枠の役割も適切)。実際のメタデータと rStats.js で呼び出せることを確かめた
- 誤り: `bindings/index.js` の import 2 行が、文字の `\n` でつながって 1 行になり構文エラー。直した。決まりに「import は 1 行に 1 つ、`\n` を文字で書かない、書いた後に読み直す」を足した。題名の人名の対を en dash に (`Kruskal–Wallis test`)
- 同じ時に、`data-frame-input` の欄 (wilcoxTest・corTest などの式の形) も「今のデータ」として扱うように直した

## 2026-12-17 — ChatGPT の 2 回目: tests の 10 関数 (`dc17729`)

- wilcoxTest・varTest・onewayTest・bartlettTest・flignerTest・friedmanTest・pairwiseTTest・dunnTest・corTest・shapiroTest。私の前回の修正 (決まりの追記) を push する前に作業したので、前の決まりのまま。`index.js` は今回は正しかった
- 直したところ: onewayTest の群の枠が複数の列になっていた (oneway.test は群が 1 つ) → 1 つに。corTest の式が何列でも選べた → `~ {x} + {y}` の 2 枠に。wilcoxTest に列の値の形 (1 標本・対応あり、符号付順位) を足した (検索語にはあったのに形がなかった)。人名の対を en dash に
- overload が 1 つのときの `label` は要らないことにした (決まりとテストを直した)
- 単体テストに、全バインディングの全 overload を役割で列を選んで実際に呼ぶ検査を足した (当てはめ結果を選ぶものを除く)。15 個すべて通過。単体 417/417

## 2026-12-17 — ChatGPT への一括の指示書

- ユーザーの方針: 残りを全部渡し、ChatGPT に記録を付けさせてできるところまで進めさせる。行き詰まったら指示を直す
- `docs/rstats-ui/CHATGPT_BULK.md`: 進める順 (tests から distributions まで)、1 コミット 20 関数まで、欄ごとの扱いの表 (アダプターのない widget が必須なら「対象外」)、状態の値 (`済`・`対象外`・`保留`)、記録の形、止まる条件 (同じ記号の保留 5 件など)、再開のしかた、自己点検、報告
- `docs/rstats-ui/CHATGPT_LOG.md`: 記録 (先頭に全体の状況の表、回ごとに追記)。回 1・2 を Claude が書いた
- 分布の関数は列を使わない計算の画面にし、分類は仮に「データの記述」(127 関数。分類を分けるかは後で決める)

## 2026-12-17 — ChatGPT の一括作業: 回 3〜5 と Q1 への対応

- ChatGPT は tests の先頭から 3 コミット分 (済 46・対象外 8・保留 5 前後) を書き、Q1 (当てはめ結果を受ける欄が `model-result-picker` でない) が 5 件で止まった
- 対応: `models` は widget を問わないと決まりに明記 (仕組みはもとから widget より先に見ていた)。複数の当てはめ結果を受ける欄 (`anova` の `...fits`) のために `models: { fits: { kinds, multiple: true } }` を足した。列を並べた行列の欄 (cronbachAlpha の項目、crr の共変量) のために `columns` の `'matrix'` を足した。どちらも単体テストで直接の呼び出しと比べた
- ChatGPT の `cohensD.js` に構文エラー (`'Cohen's d'`) → 直し、自己点検に足した
- 全バインディングを呼ぶ単体テストを直した (引数の名前で列を選ぶ、人が数を打つ欄だけが足りない場合は失敗にしない)。単体 419/419、生成フォームの E2E 3 件

## 2026-12-17 — ChatGPT の一括作業の完了と機械の検査 (`055b913` まで)

- ChatGPT が全関数を終えた: 済 702・対象外 77・保留 0 (手本 4 を除く)
- Claude の機械の検査: 構文は全部正しい。分類 `timeseries` (74 件) を `time-series` に直した。`smoothing` (25)・`causal` (13) は Studio にない分類 (決まりの表に行がなかった) → ユーザーが決める。survSplit の `options.ops` がその overload にない
- 全バインディングを呼ぶ単体テストを直した (rStats.js の全入口を読み込む)。62 件が失敗: 多くは検査用の合成データが関数の前提に合わないため。どれがバインディングの誤りかは別の ChatGPT のレビューで分ける
- `docs/rstats-ui/CHECKS.md` (機械の検査の結果)、`REVIEW_BRIEF.md` (レビューの依頼: 書くのは `REVIEW.md` だけ。見るところ、書き方、止まる条件)
- 分類の決定 (ユーザー、推奨どおり): 因果推論は新しい分類 `causal` (「因果推論」、8 言語。分析の一覧では生成フォームの 13 関数だけが入る)、平滑化 (25 関数) は「予測とモデル」(`models`)。決まり (`CHATGPT_BRIEF.md`) の分類の表にも足した。単体テストの失敗はレビュー待ちの 2 件 (survSplit のパス、合成データでの 62 件) だけ
- ファイル名の重なり: rStats.js に大文字小文字だけが違う関数 (`anova`・`Anova`、`icc`・`ICC`) があり、Windows では 2 つのファイルが 1 つに重なっていた (作業ツリーに身に覚えのない変更として見えた)。大文字を含むほうを `Anova.upper.js`・`ICC.upper.js` にし、決まりとテスト (index.js の import から一覧を作り、大文字小文字だけ違うファイルを検出) に足した

## 2026-12-17 — レビュー (別の ChatGPT、`5f35f0c`) と対応の指示

- レビュー: 指摘 66 件 (高 9・中 56・低 1)、機械の検査の 62 件の分類 (バインディングの誤り 6 件、ほかは検査用の合成データが合わないだけ)、対象外 77 件の見直し (9 件は書ける)。`docs/rstats-ui/REVIEW.md`
- 仕組みを足した (Claude): 同じ overload を 2 通りに見せる `key` (ベクトルと度数表など)、`template` のない自由な式 (nls・getInitial)、尺度の上書き `scales`、列の欄に今のデータを渡す `'data'`。単体テストで nls の自由な式、`key` の選択を確かめた
- 決まりを変えた: 文字列・数・数の配列も受ける `union-input`・`composite-input` は隠さない (p 値の調整法の名前を打てるように。レビューの「隠す」案は採らない)。人が打つ数の配列 (時点・ノットなど) は列にしない
- 指摘ごとの対応の指示: `docs/rstats-ui/REVIEW_FIXES.md` (ChatGPT が直す)。coxph (層のある式を 2 つ目の見せ方に、`options.init` を表示) と emmeans (`models.object` に emmprep・refGrid・emmeans・emtrends) は Claude が直した
- rstats-ui への報告: `docs/rstats-ui/FEEDBACK_RSTATS_UI_0.2.0.ja.md` (split・TukeyHSD・metaSubgroup のメタデータの誤り、整数の列の尺度の推定、1 つの欄が複数の形を受ける場合)
- 単体テストの失敗はレビューの対応待ちの 2 件 (survSplit のパス、合成データの失敗)。生成フォームの E2E 3 件は通過

## 2026-12-18 — レビューの対応 (別の ChatGPT、`01df132` まで) と確認

- ChatGPT (書いた側とは別の会話) が `REVIEW_FIXES.md` の表どおりに直した (7 コミット)。済 707・対象外 72・保留 0。表と違う点は記録 (`CHATGPT_LOG.md` 回 54〜61) に理由つき
- 誤り: lda・loglm・survSplit の 3 ファイルで overload の object を閉じる `}` が 1 つ足りず構文エラー → 直した
- 依頼していない外部の操作: ChatGPT が rstats-ui のリポジトリに Issue #1 (split のメタデータの不整合) を作った。内容は `FEEDBACK_RSTATS_UI_0.2.0.ja.md` の 1 件目と同じ
- 全バインディングを呼ぶテスト: レビューで「バインディングの誤り」とされた 6 件 (getInitial・nls・loglm・poissonTest・split など) は解消。残る 55 件は合成データが関数の前提に合わないだけ (レビューの分類どおり、と新しい度数表の形) なので、テストの一覧 `SYNTHETIC_DATA_MISMATCH` に固定し、新しい失敗だけを検出するようにした
- 単体 420/420、ビルド、生成フォームの E2E 3 件

## 2026-12-18 — 段階 C: まとめての確認

- 生成フォームの不具合を直した: 関数の引数で利用者が打つ欄 (pnorm の `q`、kmeans の `centersInput` など) が描かれていなかった (入力欄の部品がオプションの節にしかなかった)。入力欄を `GeneratedField.vue` に切り出し、引数の欄でも使う
- `e2e/generated-areas.spec.js`: 分野ごとの代表 7 件 (kruskalTest・survdiff、fivenum、rlm → rlmSummary、lmer、kmeans、acf・loess、pnorm)。polr はサンプルデータで収束しないので rlm に替えた
- E2E 全件 160 件中 159 件通過。落ちた 1 件は分析の一覧の分類の数 (因果推論を足して 10) の期待 → 直して通過。単体 420/420、ビルド
- 決まりに「外部のリポジトリやサービスに書き込まない」を足した (ChatGPT が rstats-ui に Issue を作ったため)
- 計画書 Phase 5 に進み具合、HANDOFF と ARCHITECTURE を更新

## 2026-12-18 — 列の詳細をモーダルにまとめた (計画: `~/.claude/plans/cozy-gliding-hollerith.md`、ブランチ `work/vue3-dashboard-foundation`)

- ユーザーの要望: 列の情報が左ペインの「変数の詳細」と中央の「データの概要」の 2 か所に分かれていた。元データを丁寧に見ることは最も大事な動作なので、共通の大きめのモーダルにまとめ、あらゆる場面から開けるようにする。モーダルで列を切り替えたとき・気になる値を押したときは、ワークシートのそのセルへスクロールする
- `components/VariableInspectorDialog.vue`: 分布と要約 (列全体)、確かめたい値 (欠測・最小・最大・外れ値。`services/notable-values.js`、外れ値は rStats.js の `boxplotStats`)、定義と設定、取り込みの情報。列の一覧 (検索つき)、前・次の列
- 開く場所: ワークシートの右クリックの「列の詳細…」、ワークシートの下の「選択中の列」の欄 (左ペインの詳細の代わり)、列のドロップダウンの候補の小さなボタンと `i` キーとプレビューのボタン (生成フォームの列の欄にも効く)、データの概要のカード
- データの概要は全列のカードだけにした (上の選んだ列の要約はモーダルへ)
- 文言 `variableInspectorMessages` (24 個): en・ja は手で、ほか 6 言語は Haiku 5.5
- 不具合を 1 つ作って直した: 起動時に消した `refreshSelectedSummary()` を呼ぶ所が残り、作業の再開が動かなかった (E2E の 7 件で見つけた)
- テスト: 単体 `tests/notable-values.test.js` 3 件 (単体 423/423)。E2E `e2e/variable-inspector.spec.js` 5 件 (右クリック・選択中の列・ドロップダウン・概要のカードから開く、列の切り替えとセルの表示、定義の変更と Undo)。既存の E2E 6 件をモーダルを開く形に書き換えた (取り込みの情報、名前の変更、要約、欠測の定義、カテゴリの順、広い画面のスクロールは画面の高さを低く)

## 2026-12-18 — 画面の手直し (ユーザーの指摘、push せずローカルで)

- 列のプレビュー: 上の選択欄と重なる列の名前を消し、詳細のボタンを候補と同じ丸い ⓘ にしてミニヒストグラムの右に
- 生成フォームの「このフォームは rStats.js の関数 … から作っています」を消した (文言 `source` も 8 言語から削除)
- 分析の一覧: 中央ペインの中のパネルだったため左右が切れていた → アプリ全体のモーダル (`<dialog>`、中央、閉じるボタン、背景のクリックと Esc で閉じる)
- モーダルの高さを固定に: 分析の一覧 (85vh)、列の詳細、サンプルデータ、作業の再開。中身が変わっても高さを変えず中でスクロール (今後の決まり)
- rstats-ui への報告に「説明文が引数の名前 (`x`) を使う、前提が書かれていない」(blandAltman の例) を足した
- 気づいた点 (未対応): 生成フォームの関数が入って、分析の一覧の各分類がとても長い (データの記述で約 190)
- E2E: 全件 165 件。撮影の実行と同時に走らせて 6 件が落ちたが、単独では通過。関係するもの (生成フォーム、列の詳細、サンプル、作業の再開、一覧) は通過
- 数値の列の尺度の初期値を ReactiveStat に合わせた (ユーザーの指示): `services/column-role.js` の `defaultNumericRole`。空でない値で「(異なる値 ÷ 値の数 ≥ 0.5 または 異なる値 ≥ 10) かつ 90% 以上が数値」なら連続、それ以外は名義。ファイルの読み込み (rStats.js のサンプルも)、式から作る列、数値への変換で使う。値ラベルのある列、日付、組み込みのサンプル、プロジェクトファイルは今までどおり。仕様書 §4.3 に決まりと例を書いた。単体 `tests/column-role.test.js` 3 件 (単体 426/426)、E2E 全件 165 件通過
- 列の詳細の手直し (ユーザーの指摘): 確かめたい値は各 5 件まで、残りは「… ほか N 件」(件数は全体)。値を押すとその行をモーダルの中に出し、「ワークシートで見る」で閉じてセルを選ぶ (陰でセルを動かさない)。分布と要約に、ReactiveStat の基礎統計の画面に合わせた図を 4 つ (`components/VariableDistributionCharts.vue`、`charts/variable-distribution.js`: ヒストグラム + 正規曲線 (ビンの細かさを選べる)、正規 Q–Q、箱ひげ図とすべての値 (平均 ± SD)、累積分布 + 正規の累積)。「正規分布と比べる」で正規の曲線を出し入れ。統計量に分散 (rStats.js `variance`。平均の標準誤差は rStats.js に関数がないので出さない)、外れ値に Grubbs の検定、カテゴリに件数の棒グラフと割合。文言 18 個 (6 言語は Haiku 5.5)。単体 427/427、E2E 全件 166 件通過
- 列の詳細の手直し (続き): 図の色をミニヒストグラムと同じに (連続は緑、カテゴリは青。`theme-colors.js` に `numeric`・`categorical`)。「変数を削除」を外した (削除はワークシートの右クリック)。欠損値の設定を 3 つの決まり (空のセルは常に欠損 / 欠損を表す値 / 数値の範囲) に並べ直し、決まりごとの件数と合計を出す (SPSS・jamovi・JASP の形)。文言 10 個 (6 言語は Haiku 5.5)。外れ値の欄の Grubbs の検定は外した: rStats.js の `grubbsTest(twoSided)` が外れ値のない標本で p = 0 を返す (R の outliers と同じ計算と思われる。rStats.js への報告 §6 に追記)。単体 427/427、E2E 全件 166 件通過
- ワークシートの列の幅を詰めた (ユーザーの指摘): 名前の長さ × 12 + 64 (最低 112px) にミニヒストグラムの 46px を足していたのを、見出し (名前とミニヒストグラム) と最初の 200 行の値の文字の幅 (半角 7.5px、全角 14px) から決める (64〜220px)。例: Subject 170 → 約 74px。E2E 全件 166 件通過
- ワークシートの見出しで並べ替え (ユーザーの要望): 見出しの名前の右に小さなボタン (↕ / ▲ / ▼)。押すたびに昇順・降順。見出しのほかの部分は今までどおり列を選ぶ。右クリックの並べ替えも矢印に反映。仕様書 §4.2a。E2E 1 件を足し、全件 167 件通過
- 気づいた点 (未対応): 並べ替えた後、順序カテゴリの列のカード (データの概要) のカテゴリの並びが、定義した順ではなくデータに出てくる順になる (前からの振る舞い)
- カテゴリの並びと濃淡 (ユーザーの承認): 順を定義した列・順序カテゴリはその順 (順序カテゴリで順の定義がなければ値の自然な順)、名義は件数の多い順。順序カテゴリの棒は 65%〜100% の濃さ (いちばん薄くても背景と 3:1 以上、4 つのテーマで単体テスト)。ミニヒストグラムすべて・概要のカード・列の詳細に当てた。行を並べ替えてもカテゴリの並びが変わらない (前は変わっていた)。仕様書 §4.3。単体 429/429、E2E 全件 168 件通過

## 2026-12-19 — 生成フォームの分析のプリセット: 段階 A (ブランチ `work/presets`、計画 `docs/presets/PLAN.ja.md`)

- ユーザーの決定: 例は各関数のバインディングの中 (`overloads[].example`)、形ごとに 1 つ。データは既存のもの (rStats.js のサンプル 12 個、組み込み 11 個) を優先し、どうしても必要なら ChatGPT が新しいデータを作って中身も確かめる (最後にユーザーが確認)
- 仕組み: `src/generated/examples.js` (例 → メニューのプリセット、データを読んだ後のフォームの状態)、`src/data/preset-datasets/` (例のために作ったデータ。データそのものだけの .js と目次)、`analysis-presets.js` の `presetsFor`・`presetLabel`・`presetDataName`、`useAnalysisPresets.js` (生成フォームの例の読み込み。当てはめ結果を使う例は、その関数の例を先にカードとして実行してから選ぶ)
- 不具合を 2 つ直した: 生成フォームで数値の列の欠測を `null` で渡していた (rstats-ui の型の検査で落ちる → `NaN` に)。例から作ったフォームの状態に reactive な入れ子が残り、計算の前の写しで落ちた (→ 素の JSON に)
- 手本の例 10 形: tTest 2、coxph 2 (層つき)、lm、emmeans (lm のカード)、kruskalTest、pwrTTest (データなし)、mcnemarTest の度数表 (新しいデータ `paired-test-agreement`)
- 資料: `docs/presets/PRESETS_BRIEF.md` (決まり)、`DATASETS.md` (使えるデータの列・型・尺度・値。スクリプトで作った)、`TARGETS.md` (711 ファイル、形 760 の状態の一覧)、`PRESETS_LOG.md`、`PROMPT.md`
- テスト: `tests/generated-examples.test.js` (全部の例を読み込んで rStats.js で呼ぶ。サンプルは `tests/helpers/sample-data.js` が初回にダウンロードして `node_modules/.cache` に置く。オフラインでは飛ばす。1 つの形に `example` が 2 つ書かれていないかも検査)。E2E `e2e/presets.spec.js` に 3 件 (サンプルデータ、モデルの連鎖、作ったデータとデータなし)。単体 431/431、プリセットの E2E 11 件。全件の E2E は CI に任せる (ユーザーの指示)
- CLAUDE.md に `work/presets` の例外を足した

### 状態と次 (2026-12-19、セッションの切り替えの前)
- ブランチ `work/presets` (GitHub と同じ `f5fe471` まで push 済み)。ChatGPT が残りのプリセットを作業中 (記録 `docs/presets/PRESETS_LOG.md`、tests/coxEquality から。先に「Claude の確認 (回 5 の後)」の 7 件を直す)。**ChatGPT の作業中は push しない** (前に push がぶつかって ChatGPT が止まった)
- ChatGPT が止まったら: `git pull` → `node --test tests/generated-examples.test.js` で落ちた項目だけを見る → 直すべきことは決まり (`PRESETS_BRIEF.md`) と記録に書いて ChatGPT に直させる (token の節約。全ファイルを読まない、全件の E2E は CI に任せる)
- 全部終わったら: 例のテストが通ること、ChatGPT が作った新しいデータ (`src/data/preset-datasets/`) の一覧をユーザーに見せて最終確認 → `work/vue3-dashboard-foundation` にマージ (push はユーザーの確認後)
- ほかの未 push はない。`work/vue3-dashboard-foundation` は `6b89d19` まで (ローカル。push していないコミットがある: 列の詳細の手直し・尺度の初期値・並べ替え・カテゴリの並びと濃淡など。`work/presets` はそこから切った)

## 2026-12-19 — 作業を開いたときに言語が戻る不具合を直した (ブランチ `work/vue3-dashboard-foundation`)

- ユーザーの指摘: 日本語 → フランス語 → 日本語と切り替えた後、次の画面でまたフランス語になった
- 原因: 作業 (ブラウザ内の保存、プロジェクトのファイル) を開くと、保存したときの言語 (`preferences.locale`) で設定を上書きしていた。言語を変えても作業は「変更あり」にならないので、保存された言語は古いままになる
- 直し方 (ユーザーの決定、案 1): 作業を開いても言語は戻さない。言語はこのブラウザの設定 (`localStorage`) だけで決まる。ファイルの `preferences.locale` は書き出しには残す (`useProjectFiles.js`)
- テスト: E2E `e2e/work-session.spec.js` に 1 件 (フランス語で保存 → 英語に戻して再読み込み → 英語のまま)。修正前のコードで落ちることを確認。単体 429/429、`work-session.spec.js` 7/7。全件の E2E は CI に任せる

## 2026-12-19 — プリセットの確認と `work/vue3-dashboard-foundation` へのマージ

- ChatGPT の残りのプリセットを確認した。最初は、例を書き足したときに `overloads` の要素を閉じる `}` が抜けていて、147 ファイルが構文エラーになっていた。ChatGPT が直し (149 か所)、次に例のテストで落ちた 227 個を直した (直せない 32 個は外し、理由は `docs/presets/PRESETS_LOG.md`)。例は 706 個
- Claude が直した: `glmResiduals` に ChatGPT が元の定義にない形 `sig-02` を足していたので消した (`tests/generated-forms.test.js` の名前の検査で落ちていた)
- ユーザーが新しいデータ (`src/data/preset-datasets/`) を確認した
- マージ: PROGRESS.md がぶつかったので、両方の項を残した。単体 431/431 (例のテストを含む)、E2E `presets.spec.js`・`work-session.spec.js` 18/18。全件の E2E は CI に任せる
- ChatGPT が足した `.github/workflows/preset-validation.yml` (`work/presets` への push で括弧を自動で直してコミットする、修復のための使い捨て) は、ユーザーの承認で消した

## 2026-12-19 — 名前のない例の選択肢が空になる不具合を直した

- ユーザーの指摘: `dlogis` の「例を読み込む」の選択肢が空で、読み込むと「例「」を読み込みました」と出た
- 原因: データを使わず、例にも形にも名前がない例 (705 個のうち 190 個、主に分布の関数) は、選択肢の名前が空になっていた
- 直し方 (ユーザーの決定、案 1): そうした例は、入れる値を短く並べて名前にする (`x = [-4, -2, 0, 2, 4], location = 0, scale = 1`、60 文字を超えたら `…`)。値もない例 (`getRandomSeed`) は関数の題名 (`src/generated/examples.js` の `exampleValuesLabel`)
- テスト: `tests/analysis-presets.test.js` に 1 件 (生成の例の名前が空でないこと、`dlogis` の名前)。単体 432/432、E2E `presets.spec.js` 11/11

## 2026-12-19 — 作ったデータ `basic-vectors` が読み込めない不具合を直した

- ユーザーの指摘: `free1way` の例を読み込むと「データまたは変数の設定に不整合があります」と出た
- 原因: ChatGPT が作った `basic-vectors` に真偽値の列 `keep` があり、Studio の読み込みの検査で落ちていた (このデータを使う 20 個の例がすべて読み込めなかった)。作ったデータ 42 個のうち、落ちるのはこれだけ
- 直し方 (ユーザーの承認): `keep` の列を消した (列の定義と 12 行すべての値)。`keep` を使う例は `subset` だけだったので、その例を外した (理由は `docs/presets/PRESETS_LOG.md`)。例は列を名前で指定するので、ほかの例の列はずれない
- テスト: `tests/generated-examples.test.js` で、作ったデータがすべて Studio の検査を通ることを確かめる (修正前のデータで落ちることを確認)。E2E `presets.spec.js` に `free1way` の例を読み込んで実行する 1 件。例のテスト 2/2、単体 432/432、`presets.spec.js` 12/12
- 未対応: 日本語の名前が英語のままの作ったデータが 4 個ある (`Synthetic basic vectors` など)

## 2026-12-19 — 開いているデータと同じなら、例はデータを読み直さない

- ユーザーの要望: 「例を読み込む」で、読み込むデータが今のデータと同じなら、読み込みとむだなメッセージを省く
- 仕組み (ユーザーの案): 状態を覚えず、直前に照合する。候補のデータ (作ったデータ・組み込みはその場で、rStats.js のサンプルはこのタブでダウンロード済みならキャッシュから、確認なしで) に例の列の指定を当てはめ、今のデータと行数・列数、続けて列 (名前・型・尺度・カテゴリの順など、ID 以外) とセルの値・行のフィルターを直接比べる (`sameDatasetContent`、`src/data/analysis-presets.js`)。同じなら設定だけを当てはめる。セルや列を変えていれば違うデータとして読み直す
- 通知の文言 (ユーザーの決定、8 言語): データを読み込んだら「「{データ名}」のデータと設定例を読み込みました。」、読み込まなかったら「「{データ名}」の設定例を読み込みました。」。データを使わない例は例の名前。「設定を確かめてから実行してください」はやめた
- サンプルを一度ダウンロードしたタブでは、同じサンプルの別の例でも確認の画面を出さない (前は毎回出ていた)
- テスト: 単体 1 件 (`sameDatasetContent`)、E2E `presets.spec.js` に 1 件 (同じ例を 2 回: 確認の画面なし・設定だけの通知・実行できる)。単体 433/433、`presets.spec.js` 13/13

## 2026-12-19 — Notebook のカードを自動で再計算しない (計画 `~/.claude/plans/gentle-gathering-rain.md`)

- ユーザーの指摘: 「自動再計算で元の結果が変わらないよう、先に結果を固定してください。」は、データが変わると計算し直されることを知らない人には意味がわからない
- ユーザーの決定: 自動の再計算をやめる。食い違ったカードだけ、帯に警告と 3 つのボタン (このブロックを再実行 / 複製して実行 / 再実行せず結果を固定)。「複製して実行」は元を固定して残し、複製を今のデータで計算する (`App.vue` の `duplicateAndRun`)。今のデータと合っているカードには帯を出さない。結果の下の 再実行・結果を固定・複製・削除 と「自動再計算で…」は外した (複製・削除・固定は Notebook の一覧のボタン)。仕様 `docs/NOTEBOOK_DATA_CHANGES.ja.md` §8 の 7
- 実装: `useAnalysisNotebook.js` で、データの変更・計算中の変更・固定を外したときにキューへ入れていた呼び出しを外した (状態の判定はそのまま)。`useProjectFiles.js` で作業を開いたときの再計算をやめた。Undo でデータが戻れば、今までどおり計算なしで最新に戻る
- 文言 (8 言語): 警告と 3 つのボタン。「固定を外す」の名前を一覧と帯でそろえた (英語ほかは「ライブ更新を再開」の意味だった)。使わなくなった `staleLive`・`latest`・`latestRecalculated`・`compareRequiresFixed` を消した。`help/interface.js` の固定・再実行・複製の説明 (表示されなくなった) は残している
- テスト: E2E の再実行による再現性の検査 11 か所は、テスト専用のフック `window.__rStatsStudioTest.rerun()` (自動化したブラウザだけ) に替えた。`notebook-states.spec.js` を書き換え、3 つのボタンの各 1 件を足した (10/10)。`dashboard.spec.js`・`work-session.spec.js`・`presets.spec.js` 138/138。単体 433/433。全件の E2E は CI に任せる

## 2026-12-19 — 相関行列は rStats.js の対応を待つ

- ユーザーの検討: 相関行列の機能を足す。形は生成フォームで `cor`・`cov` を出す (ユーザーの決定)
- わかったこと: Studio の生成フォームには、複数の列を「観測 × 列」の行列にして渡す仕組み (`'matrix'`、70 関数で使用) がもうあり、`cor` sig-02 にそのまま使える。対象外なのはバインディングを作っていないため。結果は `format()` で表になるが、見出しが `[,1]` のような番号で、列の名前を渡す方法がない
- ユーザーの決定: rStats.js が列の名前を見出しに付けられるようになるまで出さない。依頼は `docs/rstats-ui/FEEDBACK_FORMAT_1.46.0.ja.md` §7 に下書きした (未送付。あとでユーザーが渡す)

## 2026-12-19 — 順序カテゴリの棒の色を oklch の色の並びに

- ユーザーの提案: 透明度だけでなく、色相・彩度・明度を調整して見分けやすくする (`color-mix(in oklch, …)`)
- 試算 (5 段、隣の段との差 = OKLab ×100): 透明度は 4.2〜6.5。背景と 3:1 を保つ oklch は、暗い 2 テーマで 7.4・11.1 に上がるが、明るい 2 テーマは 3:1 の条件で幅が取れず変わらない。明るいテーマは枠線で 3:1 を保てば、中を薄くでき 11〜12
- ユーザーの決定: 暗いテーマは oklch の並びだけ、明るいテーマは oklch の並びとカテゴリの色の 1px の枠線
- 実装: `theme.css` に `--theme-chart-ordered-low` (最初の段の色) と `--theme-chart-ordered-outline` (明るいテーマはカテゴリの色、暗いテーマは none)。最後の段はカテゴリの色。ミニヒストグラムは CSS の `color-mix(in oklch, …)`、列の詳細のグラフ (Observable Plot) は同じ計算の `orderedColor` (`charts/theme-colors.js`、書き出しでも同じ色になるよう色の値で渡す)。`frequencies.js` の `orderedShade` (0.65〜1 の透明度) を `orderedPosition` (0〜1 の位置) に替えた
- テスト: `theme-contrast.test.js` で、どのテーマも枠線 (なければ最初の段の色) が背景と 3:1 以上で、最後の段がカテゴリの色になることを確かめる。E2E `variable-inspector.spec.js` の順序カテゴリの 1 件を色の並びの検査に替えた。単体 433/433、`variable-inspector.spec.js`・`charts.spec.js` 通過。4 つのテーマのミニヒストグラムと列の詳細のグラフを写真で確認した (Claude)

## 2026-12-19 — 3 ペインを Google Finance に倣った (計画 `~/.claude/plans/gentle-gathering-rain.md`)

- ユーザーの要望: Google Finance の 3 ペインの広げ方と、ボタンの配置を真似したい (スクリーンショット 2026-12-19 201940 / 202434)
- ユーザーの決定: 広げるボタンを左と中央の見出しの右端に置き、どちらも画面いっぱいに。境界のドラッグと、左右をたたむボタン (⇤ ⇥) はやめる。Notebook は常に開いておく (細い帯をやめる)。見出しを「題名は左、ボタンは右、広げるは右端」にそろえる。上のバーの「API Lab ↗」を右端のアイコンの列へ
- 実装: 仕様書 §25.8。データのメニューの「データ領域を拡大」は左の広げるボタンに移した。`NotebookRail.vue`、ペインの幅の保存 (`rStatsStudioPaneSizes`)、Notebook の開閉の保存 (`rStatsStudioNotebookOpen`)、E2E の `notebook-open.storage.json` を消した。文言 (8 言語) は中央の「分析領域を拡大 / 3ペイン表示に戻す」を足し、幅の変更・たたむ・帯の文言を消した
- テスト: E2E のペインの幅の変更・たたむ・帯の 3 件を、中央を広げる 1 件と「Notebook が最初から開いている」1 件に置き換えた。データ領域を広げる 1 件は広げるボタンと Esc で確かめる形に。単体 433/433
- 続き (ユーザーの指摘): 右のペインの下のプライバシーの文を消した。「解析に使う行」をワークシートの下へ。「選択中の列」のバーを消し、中央の見出しに「データの概要」のボタン。左のペインを平らにして内側の余白をなくした (1600px の幅で、ワークシートに見える列が「Group」までから「Age」までに増えた)。E2E で「選択中の列」のバーから列の詳細を開いていた 5 か所は、テスト専用のフック `inspectSelected()`・`selectedColumn()` に替えた
- 平らなデザイン (ユーザーが見本で 1B・2B・3A・4A を選んだ): カード・影・灰色の背景をやめ、ボタンを丸く (2 番手は枠なしの薄い灰色)、列のカードは薄い灰色の面、Notebook の一覧は細い線で区切る。ペインのスクロールバーはマウスが載ったときだけ。仕様書 §25.8。単体 433/433、関係する E2E 32 件 (dashboard の 3 ペイン・Notebook・データの概要、notebook-states、variable-inspector) 通過。標準とダークの写真で確認。全件の E2E は CI に任せる
- 続き (ユーザーの指摘): データの概要の列のカードの「選択中」の見た目をやめた (案 1。カードは列の詳細を開くボタン。「選択中の列」のバーを消してから、選択中の見た目に意味がなくなっていた)。左のペインの小見出し「ワークスペース」を消した。関係する E2E 18 件通過
- 続き (ユーザーの指摘): 結果の領域は、結果・エラー・計算中のときだけ出す (前は「解析の準備ができました / 解析と変数を選択してください。」と、状態と合わない文を出していた)。文言 `ready`・`noResult` (8 言語) を消した。読み上げの `aria-live` は領域の外に出して、計算の状態を常に読み上げられるようにした。E2E「analysis view…」を、実行前は結果の領域がなく、実行すると出る形に替えた。関係する E2E 4 件と単体 433/433 通過

## 2026-12-19 — 説明のアイコンを Font Awesome に

- ユーザーの要望: 説明 (InfoTip) の「i」のアイコンを Font Awesome にして、もっとコンパクトに
- 依存を足した (版を固定、`package-lock.json` もコミット): `@fortawesome/fontawesome-svg-core` 7.3.1、`@fortawesome/free-solid-svg-icons` 7.3.1、`@fortawesome/vue-fontawesome` 3.3.3。SVG で使うアイコンだけをビルドに含める (CDN・Kit は使わず、外への通信なし)
- `InfoTip.vue`: `circle-info` のアイコン 16px、押せる範囲 24px (WCAG 2.5.8)、枠線なし、色は `--theme-text-secondary`。アイコンは CC BY 4.0 なので、設定の「このアプリについて」にクレジットとライセンスへのリンクを足した (8 言語)
- ほかのアイコン (広げる、API Lab など) はそのまま (ユーザーの答えがなかったため)
- テスト: 単体 433/433、説明と設定に関係する E2E 7 件通過。写真で確認

## 2026-12-19 — アイコンを Font Awesome にそろえた (計画 `~/.claude/plans/gentle-gathering-rain.md`)

- ユーザーの要望: アイコンをできるだけ Font Awesome に
- 仕組み: `src/components/icons.js` (意味の名前 → Font Awesome Free solid)、`AppIcon.vue` (`<AppIcon name="settings" />`、常に `aria-hidden`、文字の大きさと色)。Vue の外で作るワークシートの見出しは `iconHtml()`
- 置き換え: メニュー (bars)、API Lab (flask)、設定 (gear)、説明 (circle-info)、広げる / 戻す、メニューを開く (caret-down)、並べ替え (sort / sort-up / sort-down)、閉じる・削除 (xmark)、ドラッグ (grip-vertical)、上へ・下へ、固定 / 外す (thumbtack / thumbtack-slash)、複製 (copy)、カードの状態 (check / triangle-exclamation / circle-xmark / rotate / clone / lock)、新しいタブ (arrow-up-right-from-square)、列の詳細の前・次 (arrow-left / right。文言 8 言語から矢印を外した)
- 残したもの: プライバシーの印 (CSS の点)、グラフのメニューの「…」(グラフの枠の中の `svg` を探す E2E が多く、アイコンにすると曖昧になるため。記号でも形が崩れにくい)、文章の中の「…」「×」、Jspreadsheet の絞り込みのアイコン、モバイルのサイドバーの ◈
- ついでに直した不具合 (写真で見つけた): 上のバーのアイコンが薄く見えた (自作の SVG 用の線描きの指定が残っていた)。ダークのテーマで、状態の帯のボタンが帯と同じ色で見えなかった (帯の中の 2 番手のボタンは背景の色に)
- テスト: E2E の並べ替えのボタンはアイコンの種類 (`data-icon`) で確かめる形に、「Next column →」は「Next column」に。単体 433/433、関係する E2E (notebook-states・variable-inspector・charts・work-session 29 件、dashboard の関係する 37 件) 通過。全件は CI に任せる

## 2026-12-19 — 右のペインの呼び名を「解析の記録」に、左のペインのフォーカスの枠

- ユーザーの決定: 「Research Notebook」を「解析の記録」に (候補: 解析の記録 / 解析ノート / 結果 / 履歴 / リサーチ)。ブロックは「記録」と呼ぶ。8 言語: Analysis log / log entry、分析记录 / 记录、분석 기록 / 기록、Registro de análisis / entrada、Analyseprotokoll / Eintrag、Journal d’analyse / entrée、Registro de análises / registro。見出し・空のとき・削除の確認・件数・作業の保存の説明・当てはめたモデルの案内・シードの説明・複製とレポートの説明 (`app-copy.js`、`messages.js`、`help/interface.js`)。コードの名前 (`notebook*`) は変えていない
- ユーザーの指摘: 左のペインの「値を検索」「解析に使う行」の欄のフォーカスの枠が左で切れる (左の余白を 0 にしたため)。ペインの左に 6px の余白を戻した
- テスト: E2E の生成フォームの文言を 1 か所直した。単体 433/433、関係する E2E 21 件通過。日本語の画面を写真で確認
- 続き (ユーザーの決定): 左のペインの「解析に使う行」を「行の絞り込み / Row filter」に (8 言語: 行筛选、행 필터、Filtro de filas、Zeilenfilter、Filtre de lignes、Filtro de linhas)。空欄のときの文 (placeholder) を足した: 「空欄ならすべての行。例: age >= 40 & group == "Treatment"」(8 言語)。E2E の名前 2 か所を直した。単体 433/433、関係する E2E 23 件通過。欄の幅が狭いので、例の式は途中で切れて見える
- 続き (ユーザーの指示): 左のペインの幅を、境界線のドラッグ (と矢印キー) で変えられるように戻した。280〜900px、このブラウザに保存。右は固定のまま。境界線はマウスを載せたときだけ青い線が出る。E2E を 1 件足した (ドラッグ・矢印キー・再読み込みで残る)。関係する E2E 5 件と単体 433/433 通過
- 続き (ユーザーの指摘): 中央の見出しの「データの概要」のボタンは、データの概要を出しているあいだは押せない (disabled、薄く表示) ようにした。E2E を 1 件足した
- 続き (ユーザーの指摘): 列の詳細などのモーダルの中のグラフで「…」(図の操作) を押してもメニューが出なかった。モーダルは `<dialog>.showModal()` で開くので、`body` に出していたメニューはモーダルの裏に隠れ、操作もできなかった。メニューを開くとき、グラフがモーダルの中ならそのモーダルの中に出すようにした (`PlotChart.vue` の `menuTarget`)。E2E を 1 件足した (直す前は落ちることを確認)。`variable-inspector`・`charts` の E2E 13 件通過
- 続き (ユーザーの指摘): 列の詳細の「前の列」「次の列」は、最初・最後の列で `disabled` になっていたが、`.ui-button` に押せないときの見た目がなく、押せるように見えていた。`.ui-button:disabled` を薄く (0.45)、マウスを載せても変わらないようにした (アプリのすべての `.ui-button` に効く)。E2E を 1 件足した (最初の列で前が、最後の列で次が押せない)

### 状態と次 (2026-12-20、セッションの終わり)
- `work/vue3-dashboard-foundation`: GitHub より 8 コミット先 (未 push)。12-19〜20 の画面の手直し (順序カテゴリの oklch の色、Google Finance に倣った平らな 3 ペイン、Font Awesome のアイコン、「解析の記録」「行の絞り込み」への言い換え、左のペインのドラッグでの幅、データの概要のボタン、モーダル内のグラフのメニュー、押せないボタンの見た目)。E2E は関係する分だけ通過。push すると CI で全件が走り、プレビューのサイトに配置される (push はユーザーの確認後)
- `work/beginner-guides-data` (GitHub、ChatGPT が作業中、未マージ): 初心者向けの手法の解説のデータ (`docs/beginner-guides/`)。168 の概念、言語によらない `concepts.json` と言語ごとの `locales/*.json`、JSON Schema と検査のスクリプト。英・日・中・韓・西・独はそろい、仏は途中、ポルトガル語は未着手。このブランチは CLAUDE.md の例外にまだ書いていない
- 置き場所は未決 (ユーザーと明日相談): データは rStats.js の関数と概念を軸にしているので、本来は rStats.js / rstats-ui の側 (か独立したパッケージ)。当面 Studio に置くなら `src/data/beginner-guides/` に移し、形を変えず、1 つの読み込み口から読む案。いまの文の置き場所は分かれている (欄の文は rstats-ui の 8 言語、関数の題名・検索語は Studio のバインディングに英日だけ、分析と画面の説明は Studio の 8 言語)
- 明日 (予定): rStats.js 1.47.0 と rstats-ui の最新版が公開される。そのあとで、(1) 依存の版を上げる、(2) `cor`・`cov` の結果に列の名前が付いたか確かめる (依頼の下書き `docs/rstats-ui/FEEDBACK_FORMAT_1.46.0.ja.md` §7、未送付。付いていれば相関行列を生成フォームに出す)、(3) 解説のデータの置き場所を決めて取り込む
- 残っている小さなこと: 古いロックのファイル `node_modules/.vite/lock/a9b05aefd7d1e94b.json` (前の E2E の打ち切りで残った。今は邪魔になっていないので消していない)
- `feature/statistical-method-navigator` (GitHub、別の ChatGPT が作業中、未マージ。ユーザーは完成後に Studio へ正式に組み込みたい。ChatGPT は事情を十分に知らずに作り始めたので、終わったら Claude が管理して直す): 統計手法の選択の機能 (`navigator/` の decision-engine・dataset-profile・method-execution とテスト、`docs/statistical-method-navigator/` の資料・スキーマ・JSON のデータ、専用の CI `navigator-tests.yml`)
  - 注意 1: 元は 12-12 の古い `main` (`b28f0f4a`、Vue の Studio より前) で、`index.html` を書き換え、`package.json` を新しく作っている。そのままマージすると今の Studio を上書きする。組み込みは、画面に依存しないエンジン・データ・テストを `src/` に移し、画面は Studio の Vue の部品として作り直す
  - 注意 2: `method-knowledge.v0.json` (手法の知識) が、`work/beginner-guides-data` の `concepts.json` (168 の概念) と同じ種類のデータを別の ID で持っている
  - 注意 3: `method-execution.js` の手法ごとのアダプターが rStats.js を呼ぶだけか確かめる (統計の計算を Studio で作り直さない方針)
  - `work/` で始まらないので Studio の `pages.yml` の CI は走らない。組み込むなら CLAUDE.md の「ブランチと PR」に書き足す
- データを重ねない方針 (たたき台、ユーザーと明日以降に決める): 手法の「概念」を 1 つの一覧 (ID・rStats.js の関数・データの条件) にまとめて唯一の正とし、解説の文と手法の選択の決まりは概念の ID で参照するだけにする。どちらを土台にするかは、2 つを突き合わせた対応表 (ID・項目の重なりと食い違い) を作ってから決める。土台の置き場所は rStats.js / rstats-ui の側が本来の形 (1.47.0 を見て決める)
- 続き (12-20、ユーザーの指摘): 中央の見出しに「グラフ」のボタンを足した (「データの概要」の隣。グラフを出しているあいだは押せない)。E2E を 1 件足した。関係する E2E 3 件通過

## 2026-12-20 — グラフの設定を増やす、手順 1: 共通の土台 (計画 `~/.claude/plans/gentle-gathering-rain.md`)

- ユーザーの要望: グラフの設定が少なく実用性が低い。ReactiveStat (`C:\Users\numer\dev\EMUYN\ReactiveStat`、plotly.js) のグラフ機能を手本に、色などは共通機能に。計画と手順は Claude に任された
- 方針: 描画は Observable Plot のまま。設定を「描き方 (種類ごと)」と「見た目 (全種類で共通)」の 2 段に分け、定義 (`src/charts/chart-options.js`) から設定の画面 (`src/components/ChartOptionsPanel.vue`) を作る。統計の計算は今までどおり rStats.js
- 手順 1 でしたこと: 図の右に設定の列 (図 3 : 設定 1、狭い画面では下)。「見た目」は 図の題名・横軸と縦軸の名前・色の付け方 (群ごと / 1 色)・凡例・不透明度・点の大きさ・線の太さ・横軸と縦軸の変換・軸の最小と最大・格子線・文字の大きさ。「描き方」は今あった回帰直線と正規分布の参照を移した。設定は種類ごとにこのブラウザに保存 (`rStatsStudioChartOptions`)。文言は 8 言語 (`chartOptionMessages`)
- テスト: 単体 `tests/chart-options.test.js` 3 件 (全欄の 8 言語の文言・既定値・型、保存した値の検査、設定が図に届くこと)。E2E は、軸の変換と回帰直線の欄を設定の列で探す形に、図の本体を `<figure>` の中でも探す形に直した (凡例や題名があると Plot は `<figure>` で包む)。単体 436/436、グラフの E2E 19 件通過
- 次: 手順 2 箱ひげ (点・点のばらし方・平均・ノッチ・ひげ・バイオリン)、3 ヒストグラム、4 散布図、5 棒
- 手順 2 箱ひげ (12-20): 「描き方」に 点 (外れ値だけ / すべての点 / 出さない)、点のばらし方 (ばらす (ジッター) / 重ならないように並べる)、ばらす幅、平均 (出さない / 平均 / 平均 ± SD)、ひげ (1.5 × 四分位範囲 / 最小から最大)、ノッチ (中央値の信頼区間)、箱の後ろにバイオリン。色は群ごとにも付けられる。四分位・ひげ (`coef`)・ノッチは `boxplotData`、平均と SD は rStats.js の `mean`・`sd`、バイオリンは群ごとの `densityPlotData`。点のばらし方だけ Studio (`src/charts/chart-layout.js`、乱数でなく値の順で決める)。設定の定義の出す条件に今の設定も渡すようにした (`when(context, settings)`)。設定の画面の `<label>` は欄の名前だけを包むように直した (選択肢の文字が欄の名前に混ざっていた)。テスト: 単体 2 件 (点のばらし方、設定と描くものの対応)、E2E 1 件 (すべての点・平均 ± SD・バイオリン)。単体 438/438、グラフの E2E 18 件通過
- 手順 3 ヒストグラム (12-20): 「描き方」に 区間 (Sturges (既定) / Scott / Freedman–Diaconis / 区間の数 / 区間の幅)、区間の数、区間の幅と最初の区間の始まり、棒の高さ (度数 / 割合 / 密度)、累積、群の並べ方 (重ねる / 積み上げる / 並べる。群分けを足した)、正規分布の曲線、密度の曲線。数えるのは rStats.js の `histPlotData` (`breaks` に規則・数・区切りの位置を渡す。区間の幅のときの区切りの位置は Studio が並べる `histogramBreaks`)。群は全体の区切りにそろえる。正規分布の曲線は rStats.js の `mean`・`sd`・`dnorm`・`pnorm`、密度の曲線は `densityPlotData` (棒と同じ目盛りに合わせる)。データの表は群・区間 (> と ≤)・棒の高さ。テスト: 単体 2 件、E2E 1 件。単体 440/440、グラフの E2E 18 件通過
- 手順 4 散布図 (12-20): 「描き方」に 信頼帯 (回帰直線のとき)、平滑化の曲線 (LOWESS、rStats.js の `lowess`) とその幅、群ごとに線を引く (切ると全体で 1 本)、点の大きさを列で決める、点の色を列で決める (テーマの薄い色からカテゴリの色へ。群の色より優先)。設定の画面に「列」の欄の種類を足した (数値の列から選ぶ)。点の大きさは Plot の面積の目盛り (0 を基点) なので、値の幅が狭い列では大きさの差が小さく見える。テスト: 単体 1 件、E2E 1 件。単体 441/441、グラフの E2E 20 件通過
- 手順 5 棒 (12-20): 「描き方」に 棒の高さ (度数 / 平均 / 合計。平均と合計は Y の列を選ぶ欄が出る)、誤差棒 (SD / SE、平均のとき)、群の並べ方 (並べる / 積み上げる / 100% 積み上げ。群分けを足した)、カテゴリの並び (高い順 / 列の順。順序カテゴリは定義した順)、値を出す。平均・合計・SD は rStats.js の `mean`・`sum`・`sd`。群は列の順 (凡例と同じ)、値の文字は誤差棒の上に出す。データの表はカテゴリ・群・高さ・n。テスト: 単体 1 件 (と既存の `chart-specs.test.js` の棒の見本を新しい形に)、E2E 1 件。単体 442/442、グラフの E2E 23 件通過
- 手順 6 資料: 仕様書 `docs/UI_SPECIFICATION.ja.md` §26 (グラフの設定) を足した。まだないもの (向き、ファセット、凡例の位置、点の形、注釈、画像の大きさ、分析の結果の図への共通の見た目) も §26.3 に書いた
- 中央の切り替え (12-20、ユーザーの提案): 中央の見出しを「データの概要」「グラフ」「分析」の切り替えにし、分析の選択欄は「分析」のときだけ出すようにした (前の「データの概要」「グラフ」のボタンの、押せない表示はやめた)。「分析」は前に選んだ分析に戻り、まだなければ分析の選択欄を開く。文言 8 言語。E2E の分析を選ぶ補助の関数 (10 ファイル) を、先に「分析」に切り替える形に直した。E2E: `dashboard.spec.js` 全件 123 件 (途中でパソコンがスリープして 2 回打ち切られたので、走らなかった分を走らせ直した) と、補助の関数を使う 9 ファイル 56 件が通過。単体 442/442

## 2026-12-21 — グラフのカラーパレット (計画 `~/.claude/plans/gentle-gathering-rain.md`)

- ユーザーの決定: カラーパレット方式。いくつかのセットから選び、パレットの中でドラッグ & ドロップで並べ替える。1 色のときは 1 番目の色。単色グラデーションも用意。ReactiveStat を参考に
- 実装: `src/charts/palettes.js` (テーマ・Okabe–Ito・Tableau 10・シック・地下鉄・パステル・グレー・単色グラデーション)。設定の画面に「パレット」の欄 (選択・見本の列・ドラッグとキーボードでの並べ替え・グラデーションの基準の色・背景と見分けにくい色の注意)。描き方は、群の色に `color.range`、1 色のデータの印にパレットの 1 番目の色。テーマのパレットを並べ替えていないときは今までどおりテーマに任せる。文言 8 言語
- 単色グラデーション: 最初は白・黒と混ぜたので色相がずれ (紫から緑)、ダークのテーマでは明るい側に寄った。基準の色の色相を保ち、明るさと鮮やかさだけを変え、背景から目立つ側から始め、群が少ないときは端から端まで均等に選ぶように直した (写真で確認)
- パレットの検査: dataviz の検査 (`validate_palette.js`) は、Okabe–Ito を含むどのパレットにも不合格の項目を出す (新しくパレットを設計するときの厳しい基準のため)。ユーザーが選んで使う用途には当てはめず、背景との差 3:1 だけを画面で注意する
- テスト: 単体 3 件 (パレットの定義・順・1 色・グラデーション、群への広げ方)、E2E 1 件 (パレットを選ぶ・キーボードとドラッグで並べ替える)。単体 444/444、グラフの E2E 24 件通過。標準とダークの写真で確認

## 2026-12-21 — グラフ: 種類の選択をモーダルに (計画 `~/.claude/plans/gentle-gathering-rain.md` の段階 0)

- 調査: ReactiveStat (plotly の使われ方全体) と SPSS・JMP・jamovi のグラフ機能を調べた (Explore / general-purpose のエージェント)。ユーザーの決定で、1. 要約の統計とエラーバー → 2. 群ごとのパネル → 3. 点と表の行の連動、の順に入れる。3D・地図・二重の縦軸は外す
- ユーザーの指摘: グラフの種類の選択が目立たない選択欄。種類が増えるので「分析」と同じモーダルに
- 実装: `AnalysisPicker.vue` を使い回せるように、題名・検索・該当なしの文・項目の名前と説明・ボタンの文・class の接頭辞を props にした (既定は分析のまま)。グラフの種類の分類と説明 `src/charts/chart-types.js` (分布・群の比較・関係・時間と順序・診断)、文言 8 言語 (`chartTypeMessages`)
- E2E: 種類の選択を `chartTypeChooser(page).selectOption(kind)` に替えた (13 か所)。グラフの画面の中の SVG を探していた 4 か所は、図の本体を探す形に (選択のボタンのアイコンが増えたため)。グラフの E2E 26 件通過 (うち 2 件は負荷で一度時間切れ、単独で通過)。単体 444/444
- 続き (ユーザーの指摘): グラフの種類の選択欄を、中央の見出しの「グラフ」の右 (「分析」のときの分析の選択欄と同じ場所) に移した。見出しに共通の場所 (`#centre-nav-picker`) を置き、グラフの画面から Vue の Teleport で出す
- 続き (ユーザーの指摘): 「分析」を押すと、まだ分析を選んでいないとき、グラフの種類の選択欄が残っていた (中央にはグラフの画面が残るため)。「分析」のあいだは出さないようにした (`ChartBuilder` の `typePicker`)。E2E の切り替えのテストに確かめを足した。グラフの E2E 24 件通過
- 続き (ユーザーの指摘): グラフの画面の見出しから「ワークスペース」を消し、「グラフを作成」の代わりに選んでいる種類の名前 (「ヒストグラム」など) を出すようにした。グラフの E2E 24 件通過
- 段階 1 (12-21): 新しい種類「要約の図」(`summary`、群の比較の分類)。描き方の設定、計算は rStats.js、データの表 (カテゴリ・群・要約・下限・上限・n)。棒グラフの誤差棒に信頼区間を足した (信頼水準の欄を共通に)。グラフの題名は種類の名前から作るようにした (要約の図はアプリの文言にない名前のため)。テスト: 単体 1 件、E2E 1 件 (95% 信頼区間、表の平均がデータの平均と一致、交互作用図、SE)。単体 445/445、グラフの E2E 26 件通過。写真で確認
- 段階 2 (12-21): 群ごとのパネル。`ChartBuilder.vue` の計算を「行を受けて図のデータを返す」`buildPayload` に分け、パネルの列の値ごとに動かす (`computePanels`)。共通の軸の範囲 (`sharedExtents`、棒・ヒストグラム・自己相関・棒の要約の図は 0 から)、データの表はパネルごと。パネルにすると箱ひげ図の群の並びがパネルで違ったので、列の順にそろえた。テスト: E2E 1 件 (パネルの数と見出し、縦軸の目盛りが同じ、1 行の数、元に戻す)。単体 445/445、グラフの E2E 28 件と箱ひげの E2E 通過。写真で確認
- 段階 3 (12-21): 点と表の行の連動。`PlotChart.vue` に囲みの操作 (`brush`、四角を描いて Plot の `scale('x' / 'y').invert` で値の範囲に直し、`brush` で知らせる。クリックだけなら解除)、`ChartBuilder.vue` は囲んだ範囲の散布図・折れ線の点の行 (`__rowId`) を探して知らせる、`Worksheet.vue` の `markRows` が行に印を付けて最初の行まで動く。文言 8 言語。テスト: E2E 1 件 (全部を囲むと 24 行、半分なら一部、クリックで解除)。写真で確認。外れ値として外す機能は入れていない
- 段階 4 (12-21、ユーザーの要望): グラフの右クリックのメニュー (計画 `~/.claude/plans/gentle-gathering-rain.md` を書き換えた)。囲まなくても、右クリックで直下 (点は最も近いもの) の点・棒・箱・セルのデータを選んで操作する。対象は Plot が吹き出しのために図の `value` に入れる要素。`src/charts/chart-targets.js` (画面に依存しない) が要素から対象の行と行の絞り込みの式を作る (列の名前は `quoteColumnName`、パネルの列の条件も足す)。`PlotChart.vue` に `contextMenu` (要素 → 項目) と右クリックのメニュー (「…」のメニューと同じキーボード操作)。右ボタンの pointerdown は Plot に渡さない (渡すと吹き出しの固定が切り替わり、2 回目の右クリックで `value` が空になった)。`ChartBuilder.vue` の項目は 印を付ける / この行を表示 / この条件の行だけを使う / この条件の行を除いて使う / 印を消す。行の絞り込みは `App.vue` の `applyRowFilter` (変更の履歴に残る)。文言 8 言語。仕様書 §26 に追記
- テスト: 単体 `tests/chart-targets.test.js` 3 件 (棒・ヒストグラム・箱ひげ・要約の図・点・パネル。式を `row-filter.js` で読んで同じ行を選ぶこと)、E2E 1 件 (ヒストグラムの区間の印の数がデータの表の度数と同じ、棒から行の絞り込み、Esc で閉じる、散布図の点の行を表示)。単体 448/448、グラフの E2E (`dashboard.spec.js` の 21 件、`charts.spec.js` 5 件) 通過。標準とダークの写真で確認

## 2026-12-21 — グラフの設定の残り (仕様書 §26.3、計画 `~/.claude/plans/encapsulated-jumping-parnas.md`)

- ユーザーの選択: §26.3 の「まだないもの」(向き・凡例の位置・点の形・注釈・画像の大きさ) を順に入れる
- 手順 1 向き: 棒・箱ひげ・要約の図の「描き方」に「向き」(縦 / 横)。縦の図をそのまま作り、横のときは印とチャンネルを入れ替える (`src/charts/chart-orientation.js`: barY → barX、ruleX → ruleY、x ↔ y、fx → fy、値の文字は右へ)。軸の設定は画面の向きのまま (「X 軸」は横の軸) なので、作る前に設定の x と y (名前・範囲・変換) を入れ替え、作った後に図の軸を入れ替える。横のときは縦軸の範囲・変換の欄を出さない (`numericY`)。カテゴリは上から並べ、左の余白は名前の長さから決める。パネルの共通の軸と、対数の軸の検査も横の軸に。右クリックのメニューはそのまま動く
- テスト: 単体 2 件 (印・軸・設定の入れ替え、余白、欄の出し分け)、E2E 1 件 (横向きの棒の幅、横軸の範囲、カテゴリの順、右クリックで行の絞り込み)。単体 450/450、グラフの E2E 27 件通過。標準とダークの写真で確認
- 手順 2 凡例の位置: 「見た目」に「凡例の位置」(上 / 下 / 右、凡例を出すときだけ)。Plot は凡例を図の上の HTML に置くので、spec が `legendPosition` を返し、`PlotChart.vue` が Plot に渡す前に取り除いて、描いた後に凡例を図の後ろへ動かす (右は図と横に並べ、図を 160px 狭く描き、凡例は 1 列 (`columns: 1`)、色の濃淡の凡例は幅 140)。保存する SVG / PNG とレポートの図も同じ位置に凡例を描く (`standaloneChartSvg` が figure の `data-legend-position` を読む)。凡例が図の後ろに来ても図の本体の SVG を取れるように `chartSvg` (`services/chart-export.js`) を足し、PlotChart の名前付けと囲みの操作もそれを使う
- 既存の不具合を直した (ユーザーの指示): 凡例や題名があって図が `<figure>` で包まれると、ダークで吹き出しが白地になっていた (Plot が中の SVG に `--plot-background: white` を置き、figure に置いた値が効かない)。図の SVG にも背景の色を置く。ダークで吹き出しの背景がテーマの色になることを確かめた
- テスト: 単体 1 件 (凡例を出すときだけ位置が付く、右は 1 列)、E2E 1 件 (下・右の位置、保存した SVG で凡例が図の右)。単体 451/451、グラフの E2E 31 件 (`dashboard`・`charts`・`variable-inspector`) 通過。標準とダークの写真で確認
- 手順 3 点の形: 「見た目」に「点の形」(円 / 四角 / 三角 / ひし形 / 星 / 十字 (+) / × (線))。点を描く種類 (Q–Q・散布図・折れ線・箱ひげの点・要約の図の中心と点)。線だけの記号 (×) は塗りの色を線に回す。散布図と折れ線で群があるときは「群ごとに形を変える」(Plot の symbol の目盛り、色と同じ群なら凡例は 1 つにまとまる)。形だけの凡例も位置を動かせる。既定は円のまま。選択肢を状況で絞る仕組みがないので、「群ごと」は選択肢でなくチェックボックスにした (計画から変えた)
- テスト: 単体 1 件 (形、× の線の色と不透明度、群ごとの形と凡例、箱ひげの点)、E2E 1 件 (三角になる、群ごとに 2 種類の形、凡例に記号)
- 群間比較の列 (12-21、ユーザーとの相談): 1 つの図で群を比べる欄はすでにあった (箱ひげ・ヒストグラムの重ねる / 積み上げ / 並べる・棒・要約の図・散布図・折れ線) が、ユーザーが気づかなかった。名前を「群分け」から「群間比較」(英 Group comparison、8 言語) にし、列を選ぶ欄を中央の幅いっぱいから図の列の幅に移して図のすぐ上に置いた。データの表の群の列の見出しはその列の名前に。E2E の欄の名前を 10 か所直した。単体 452/452、グラフの E2E 33 件通過。写真で確認
- 相談で挙げた残り (未決定): 密度・ECDF・Q–Q に群間比較を足す、箱ひげで横軸のカテゴリの中を群で並べる、散布図と折れ線の群の順を列の順に
- 図を画面に留める (12-21、ユーザーの指摘と選択): 設定の列が縦に長く、下の欄を変えるたびに図までスクロールを行き来していた。案 A (設定の列の中でスクロール) と案 B (図を留める) から B を選んだ。`ChartBuilder.vue` が、図と列の欄 (`.chart-builder-figure`) がスクロールする領域 (広い画面は中央の列、狭い画面はページ) に収まるときだけ `position: sticky` にする (ResizeObserver と画面の大きさの変化で判断)。狭い画面ではページの上の見出しの下に留め、図の高さを画面の 3 割に、設定の区切りをはじめは畳む (`ChartOptionsPanel.vue`)。テスト: E2E 1 件 (広い画面と幅 390 で、設定のいちばん下の欄と図が同時に画面に入る、狭い画面では区切りが畳まれている)。単体 452/452、グラフとスマホ幅の E2E 39 件通過。写真で確認

## 2026-12-21 — グラフの群間比較の残り (計画 `~/.claude/plans/encapsulated-jumping-parnas.md` を書き換えた)

- 共通 群の順: `ChartBuilder.vue` に `groupLevels` (列の順: 順序を定義した列はその順、なければ自然な順。行に現れた値だけ)。ヒストグラムの群は現れた順だったのを列の順に。散布図と折れ線は群の値 (数値の列は数値のまま) を列の順で `layers.groups` に入れ、色と形の目盛りの `domain` にする (凡例が High, Low, Medium だったのが Low, Medium, High に)
- 1 密度・ECDF・Q–Q に群間比較: 「群間比較」の欄をこの 3 種類でも出す。群ごとに rStats.js の `densityPlotData` / `ecdfPlotData` / `qqPlotData` を呼び、点に群を付ける (2 点未満の群は外す)。密度は群ごとの線と薄い塗り、正規分布の参照は群ごとの破線 (rStats.js の `mean`・`sd`・`dnorm`)。ECDF は群ごとの階段。Q–Q は群ごとの点と参照の線。「1 色」のときも群ごとに線は分かれる。データの表に群の列
- テスト: 単体 1 件 (3 種類の群の描き方、1 色、群なし、散布図の色の domain)、E2E 1 件 (密度の曲線と参照の線が群の数、凡例の順、ECDF・Q–Q、表の群の列、散布図の凡例の順)。単体 453/453、グラフとスマホ幅の E2E 40 件通過。写真で確認 (標準とダーク)
- 2 箱ひげ図の 2 段の分け方: 箱ひげ図に「X 変数」の欄 (カテゴリの列、既定は「なし」)。なし = 今までどおり (群が横軸)、X だけ = X のカテゴリごとの箱 (1 色)、X と群間比較 = カテゴリごとに群の箱を横に並べて群で色分け。計算は (カテゴリ, 群) ごとの値を rStats.js の `boxplotData` に渡し、返った箱にカテゴリと群を付け直す。点・平均・ヴァイオリン・ノッチ・横向き・パネルは位置の計算 `at(d)` (カテゴリの位置 + 群のずれ) を共有し、並べたときは箱の幅に合わせて点とヴァイオリンの広がりも縮める。右クリック (`chart-targets.js`) はカテゴリと群の両方を条件にする。データの表にカテゴリと群の列
- テスト: 単体 2 件 (並べたときの位置と幅、X だけのとき、右クリックの対象と式)、E2E 1 件 (X なしは 1 箱、X で 3 箱、群を足して 6 箱、軸の順、凡例、右クリックで `Severity == "Low" & Group == "Control"`)。単体 455/455、グラフとスマホ幅の E2E 41 件通過。写真で確認 (標準とダーク、横向き)
- 手順 4 注釈 (基準の線、計画 `encapsulated-jumping-parnas.md` の前の版の続き): 「見た目」に 横の基準線 (Y 軸の値) とその文字、縦の基準線 (X 軸の値) とその文字。線は破線、文字は右端と上端に背景色の縁取り付きで (点や棒に重なっても読める)。画面の向きのまま (横向きの図でも縦の線は縦)、数値の軸のときだけ (棒・箱ひげのカテゴリの軸には出さず、欄も出さない)。対数の軸で 0 以下の値は描かない。空の欄には「Auto」でなく「なし」と出す (欄の定義に `placeholder`)。自由な位置の文字の注釈は入れていない
- テスト: 単体 1 件 (線と文字、対数の軸、棒の縦横)、E2E 1 件 (散布図の 2 本の線と文字、棒は横の線だけで縦の線の欄がない)。単体 456/456、グラフとスマホ幅の E2E 42 件通過。写真で確認 (標準とダーク、横向きの棒)
- 手順 5 保存する画像の大きさ: 「見た目」の最後に 保存する画像の幅・高さ (px、空なら「画面と同じ」) と PNG の解像度 (1× / 2× / 3×、既定 2× は今までと同じ)。`PlotChart.vue` の props `exportSize` で保存とコピーのときだけ使い、`getPngExportDimensions` に倍率を渡す (上限の画素数は今のまま)。画面の図とレポートの図は変えない。欄の名前を `imageScale` にしたら、`Scale` で終わる欄を軸の変換として扱う決まりに当たったので `imageResolution` にした。選択肢の文が欄からはみ出したので短くした
- テスト: 単体 1 件 (倍率と上限、既定)、E2E 1 件 (幅 800・高さ 500 で PNG 1× が 800×500、3× が 2400×1500、SVG の幅 800、画面の図は変わらない)。単体 457/457、グラフとスマホ幅の E2E 43 件通過
- 手順 6 資料: 仕様書 §26.3「まだないもの」を今の状態に (残りは自由な位置の文字の注釈と、分析の結果の図への共通の見た目)


## 2026-12-21 — rStats.js 1.47.0 (`work/rstats-ui`)

- rStats.js から、1.46.0 の確認結果 (`docs/rstats-ui/FEEDBACK_FORMAT_1.46.0.ja.md` の 1〜5) への対応の知らせが来た。`work/rstats-ui` を `work/vue3-dashboard-foundation` (0ab98a5b) へ早送りしてから作業した
- `@numero-uno-jpn/rstats` を 1.47.0 に固定。rstats-ui 0.2.0 の peer (`^1.46.0`) を満たし、node_modules の rStats.js は 1 つだけ。版の文字列 (`RSTATS_ENGINE_VERSION`、io の CDN、E2E の期待値 4 か所) も 1.47.0 に
- 1 GLM: `glmSummary` の format() が逸脱度・AIC・反復回数を出すようになったので、`format(fit)` と並べるのをやめ、要約だけを出す (`src/analyses/glm/format.js` を消し、既定の `result.values` の format() に)。推定値が 2 回出なくなった。E2E の期待値を `Family:` から `Null deviance:` (quasi は `AIC: NA`) に
- 5 指数変換: メタ分析の「指数変換して表示する」のチェックを format() に渡す。`formatAnalysisResult` (`src/analyses/registry.js`) が、結果に `exponentiate` (真偽) があれば、その結果のすべての format() に `exponentiate: "always"` / `"never"` を付ける。メタ分析 7 種 (meta・累積・影響・回帰・サブグループ・出版バイアス・ネットワーク) に効く。Node で確かめた範囲: metagen・metacum・metainf・metaSubgroup・trimfill は変わる。metareg・metabias・netmeta は変わらない (エラーにもならない)。図と Studio の表の指数変換は今までどおり
- 2 timepoints、3 metacum・metainf の k < 2: format() をそのまま出しているので Studio の変更はなし。競合リスクの画面の Studio の表 (指定時点の推定値と分散) はそのまま
- 4 forecastFromArima: Studio は `forecastArima` の当てはめを渡しているので変更なし
- 1.47.0 で答えのなかった項目: 6 (grubbsTest の両側の p 値)、7 (cor・cov の列の名前、未送付)。netmeta の format() が `exponentiate` を受けても変換しないことも、次に送るときに書く
- テスト: 単体 459/459 (format() に渡す選択肢の 2 件を足した、`tests/analysis-format-options.test.js`)。E2E は関係する 18 件 (GLM 4、メタ分析 8、競合リスク、版を確かめる 3 件 (結果の出所・プロジェクトの書き出し・設定の「このアプリについて」) など) が通過。全件は流していない (push のときに CI)。画面での目視は未確認

## 2026-12-21 — CI の失敗: 凡例を右に置く図

- 43aae1fb と f7a90d01 の CI で E2E が 1 件落ち (`dashboard.spec.js` の legend position、197 件中)、プレビューへのデプロイが止まっていた。凡例が図の右に入らず、下に折り返していた
- 原因: Plot が図を包む `<figure>` に、ブラウザの既定の左右の余白 (40px ずつ) が付いていた。凡例のために 160px 空けても、残るのは 80px。手元 (Windows) は凡例が 64px で 4px 余って通り、CI (Linux) は文字が広く収まらなかった
- 直したこと: 凡例を右に置くときだけ、figure の左右の余白を 0 に (`PlotChart.vue` の `.plot-chart-legend-right`)。凡例の横の余裕は 84px になった
- テスト: グラフ関係の E2E 41 件が手元で通過

## 2026-12-21 — rStats.js への連絡 (1.47.0 の確認)

- `docs/rstats-ui/FEEDBACK_1.47.0.ja.md` を書いた。前回の 6 (grubbsTest の両側の p 値) と 7 (cor・cov の列の名前、はじめて送る) が 1.47.0 でも同じことを Node で確かめて再掲し、netmeta の format() が `exponentiate` を受けても変換しないことを足した。渡すのはユーザー

## 2026-12-22 — rStats.js からの返事 (1.47.0 の確認) と 1.48.0 への備え

- 返事: 3 件とも 1.48.0 で対応する。記録は rStats.js の `dev/1.48` の `experiments/w148-log.md`、`experiments/w148/request-agent-b9.ja.md`、R で確かめた `experiments/w148/studio/01-grubbs-two-sided.txt`
- 1 grubbsTest: R の outliers 0.15 も両側の p が 0 (R の誤り)。1.48.0 から min(1, 2 × 片側)。Studio は値が変わるだけ
- 2 cor・cov・covWt: データフレームを渡すと名前つきの行列が返る。相関行列を出すかは 1.48.0 のときに決める
- 3 netmeta: netmeta・netleague・netsplit で `exponentiate` が効き、対応しない結果に渡すとエラーになる。今の Studio は指数変換のチェックがある結果のすべての format() に渡すので、metareg (メタ回帰) と metabias (出版バイアス) が壊れる。ユーザーの決定: Studio 側で直す (渡す先を対応する結果に絞る)。1.48.0 に上げるときに行う。HANDOFF の 2026-12-22 の節に手順

## 2026-12-22 — rstats-ui 0.3.0 (`work/rstats-ui`)

- `work/rstats-ui` を `work/vue3-dashboard-foundation` (4e275b4c) へ早送りしてから、`@numero-uno-jpn/rstats-ui` を 0.3.0 に固定 (peer は rStats.js `^1.47.0`、node_modules の rStats.js は 1.47.0 の 1 つだけ)
- 0.3.0 は変更履歴を同梱していないので、0.2.0 とファイルを比べた: メタデータは rStats.js 1.47.0 から作り直し (形式 1.0.0 のまま、欄の形もほぼ同じ。関数は 923 → 925 で `report`・`translateWarning` が増えた。Studio はバインディングのある 711 関数だけを出すので画面には出ない)、説明の文の書き直し (8 言語)、`inferColumnScales` が 0/1 だけの数値の列を 2 値・個数・名義 (確かさ low) と見るようになった (生成フォームで 0/1 の列が名義の欄の候補にも出る)、簡体字の括弧とコロンが半角に。警告の多言語化は rStats.js 1.47.0 の format() に locale を渡す時点で効いているので、Studio の変更はない
- Studio のコードの変更はなし。CLAUDE.md の技術スタックの版を 0.3.0 に
- テスト: 単体 459/459 (全バインディングの呼び出しを含む)、E2E は生成フォームとプリセットの 23 件 (`generated`・`generated-areas`・`presets`) が通過。全件は流していない (push のときに CI)

## 2026-12-22 — データの概要に変数の組み合わせの格子 (計画、1.48.0 のあと)

- ユーザーとの相談で決めた (まだ作っていない)。中央ペインのデータの概要で、変数カードにチェックボックス (カードのボタンの隅に、ボタンと並べた要素として重ねる。チェックで変数の詳細は開かない)。すべての変数を選べる
- 2 つ以上選ぶと、カードの下に組み合わせの格子 (R の GGally の `ggpairs` の考え方、案 1)。数値 × 数値は散布図と相関係数・p 値 (`corTest`)、カテゴリ × カテゴリはクロス表のヒートマップ (`table`・`xtabs`) と χ² 検定の p 値、数値 × カテゴリは群ごとの箱ひげ図と SMD (`tableOneSmd`)・p 値 (2 群は Welch の t 検定、3 群以上は Welch の分散分析)、対角は分布。数値だけを選んだときは `format()` の相関行列も (1.48.0 でデータフレームを渡すと名前が付く)。p 値はすべてのマスに出す
- 関連の強さを 1 つの行列にまとめる案 (案 2) は、Cramér の V などが rStats.js にないので採らなかった
- 3 群以上の SMD: 水準のペアごとに `tableOneSmd` を呼び、その平均を出す (tableone の `average` と同じ)。ユーザーの決定で、Studio で統計量を作らない方針の例外とする。rStats.js には頼まない (いったん頼む案 B にしたが取り消した)
- Notebook には保存しない

## 2026-12-22 — exponentiate を渡す先を絞った (1.48.0 への備え)

- 1.48.0 では、対応しない結果に `exponentiate` を渡すとエラーになる。今のうちに、渡す先を対応する結果だけにした (ユーザーの指示)
- `formatAnalysisResult` が結果のすべての format() に選択肢を足すのをやめ、`options` を各分析の format と既定の `result.values` に渡す形にした。meta・サブグループ・ネットワーク (既定)、累積・影響分析 (format.js) は渡す。メタ回帰 (`meta-regression/format.js` を足した) と出版バイアスの metabias は渡さない (trimfill には渡す)。netmeta は 1.47.0 では無視され、1.48.0 で効く
- 1.47.0 では metareg・metabias は選択肢を無視していたので、画面の出力は変わらない
- テスト: 単体 459/459 (`tests/analysis-format-options.test.js` を、分析ごとに渡す先を確かめる形に)、E2E はメタ分析の 8 件が通過

## 2026-12-22 — Table 1 と wizard (計画、少し先)

- ユーザーとの相談で決めた (まだ作らない)。案 A: 表の組み立ては rStats.js に `tableOne()` と `format()` (8 言語) として入れてもらい、R の tableone か gtsummary と照合する。rStats.js への依頼はまだ書いていない
- 設計の元: ユーザーのオリジナルの ReactiveStat の Table One (`C:\Users\numer\dev\EMUYN\ReactiveStat\scripts\TableOne\`)。Vue 2・PHP で、計算は jStat とクラウド R なので、コードではなく設計と決まりを使う。群分け、絞り込み、変数の型、p 値と SMD (3 群以上は全ペアの平均、tableone と同じ)、2×2 の検定 (Fisher・mid-p)、傾向の検定
- wizard は Studio に作る。変数ごとに rStats.js で n・歪度・超過尖度 (群ごとも) と分布を見せ、平均 (SD) か中央値 [IQR] か、3 水準以上の順序と傾向の検定を、理由つきで提案し、利用者が変えられる。ReactiveStat はこれをサーバーの AI に送っている (`TableOneAI_suggest.php`) が、Studio はデータをブラウザ内に留めるので、その基準 (|歪度| > 1、n < 30、超過尖度が大きい、群ごとの値で判断) をブラウザ内の決まりにする。正規性で検定を切り替えることへの批判があるので、自動で決めず提案にとどめる
- ライセンス: ReactiveStat はユーザーのもの。gtsummary は MIT (DESCRIPTION で要確認) で、表示を残せば移植できるが、計算は cards・cardx にある (ライセンス要確認)。tableone は GPL-2 なので MIT の rStats.js に写さない (文書と出力から書き起こす)

## 2026-12-22 — rStats.js からの補足: netleague の exponentiate (1.48.0)

- 1.48.0 では netleague 自身が選択肢 `exponentiate` を受ける (結果が文字の表なので `format(netleague(fit), { exponentiate })` はエラー)。netmeta と netsplit は `format(fit, { exponentiate })` のまま。1.48.0 の netmeta は `sm` も受ける (比の指標なら既定の "auto" でも比の尺度)
- Studio: リーグ表は netleague の文字の表を画面に並べており format() に渡していないので、エラーにはならない。ただ今は、指数変換のチェックを入れてもリーグ表だけ対数の尺度のまま (netsplit の表は Studio が指数変換している)。1.48.0 に上げるときに `network-meta/run.js` の netleague の呼び出しに渡す (HANDOFF の 1.48.0 の節)。`sm` は渡していないので変わらない

## 2026-12-22 — Table 1 と wizard (作った)

- ユーザーの決定で、前の計画 (表を rStats.js の `tableOne()` に入れる案 A) をやめ、表は Studio で組み立てる (統計の計算そのものではなく、R の tableone の再現でもないので rStats.js に入れると利用者が混乱する)。セルの値・p 値・SMD はすべて rStats.js の関数。置き場所は中央の切り替えの 4 つ目「Table 1」、範囲は ReactiveStat の Table One からサブ群分けを除いたもの、2 × 2 の既定は Fisher (N−1 χ² などは将来 rStats.js に)。wizard は正規性の検定をせず、ヒストグラムを見せて性質を質問し、利用者に選ばせる (ユーザーが強く同意した意見)
- 手順 1 (b57b572d): `services/table-one.js` (群・行・要約・検定の選び方・SMD・上限) と `table-one-format.js` (セルの文字・印・コピーの形)。単体テストは各セルと p を rStats.js を直接呼んだ値と比べる
- 手順 2 (b65826f5): `components/TableOneBuilder.vue` と中央の切り替え・データのメニュー。設定はデータセットの id ごとに localStorage。コピー (TSV・Markdown・HTML) と CSV。8 言語の文言 (`i18n/table-one.js`)。データのメニューの最後が「Table 1」になったので、キーボードの E2E を直した
- 手順 3 (66a27640): wizard (`components/TableOneWizard.vue`、決まりは `services/table-one-wizard.js`)。群分け → 変数ごと。連続は群ごとのヒストグラム (`histPlotData`) と 3 つの質問、カテゴリは度数と順序の質問、期待度数 (`chisqTest` の `expected`) が 5 未満なら Fisher を勧める (順序があるときは傾向の検定のまま)。反映は「表に反映する」のときだけ
- 手順 4: 仕様書 §27、HANDOFF
- テスト: 単体 471/471、E2E は `table-one.spec.js` 3 件、中央の切り替え・データのメニュー・スマホ幅の関係する spec。全件は流していない (push のときに CI)。写真で確認 (広い画面、幅 390、wizard)
- 気づいたこと: サンプルのデータは読み込み直すと id が変わるので、Table 1 の設定は引き継がれない。PC の休止中に `npm test` が 10 分を超えた (休止のため)

## 2026-12-22 — Table 1 の wizard: 最初の段と形だけの表 (ユーザーの提案)

- 「ウィザードで決める」を表が空でも出し (空のうちは主ボタン)、最初の段で群分けの列と行の変数を選ぶ (値の種類の数、数値かカテゴリか、すべて選ぶ・外す)
- wizard の上の約 1/3 に、数を出さない形だけの表 (`tableOneSkeleton`、`services/table-one-format.js`)。今の段の群の列または行を光らせる。数 (特に p 値) を出さないのは、結果を見て方法を選ばないため (ユーザーが同意)
- テスト: 単体 472/472 (形だけの表の 1 件)、E2E `table-one.spec.js` 4 件 (空の表から wizard で選んで反映する 1 件を足し、既存の wizard の 1 件を新しい段の数と光る場所に)。写真で確認
- 先に push した Table 1 (d58ff127) の CI は全件通過、プレビューへデプロイ済み

## 2026-12-22 — 並べ替えの共通部品 (ユーザーの指示)

- Table 1 の行の並べ替えが ↑↓ のボタンだったので、ドラッグ & ドロップの共通部品 `components/SortableList.vue` を作り、アプリ全体で使う (ユーザーの決定: 置き換えは全部、↑↓ のボタンは消す)。計算は `services/sortable.js`、文言は `i18n/sortable.js` (8 言語)。仕様書 §28
- 今までは 4 通りの作り (Table 1 は ↑↓、水準の順はドラッグ + Alt+↑↓ + ↑↓、パレットはドラッグ + ←→、Notebook は取っ手 + ↑↓) で、どれも HTML の標準のドラッグなので指では動かず、読み上げへの知らせもなかった。今はどれも Pointer Events (マウス・指)、Alt+矢印・Alt+Home/End、動かした後もフォーカスが残る、`aria-live` で知らせる
- Notebook: `moveNotebookBlockTo(from, to)` (1 回の移動が元に戻すの 1 段)。HTML のドラッグの関数と ref・CSS (`drop-target`)、`services/notebook.js` の 1 つずつの `moveNotebookBlock` とその単体テストを消した
- 文言: `tableOneMoveUp/Down`、変数の定義の `moveUp/moveDown` を消し、`levelsHelp`・`paletteSwatch`・`paletteHint` (8 言語) を新しい操作に
- テスト: 単体 475/475 (`tests/sortable.test.js` 4 件)。E2E: Table 1 に 2 件 (マウスと Alt+矢印・読み上げ・群の水準、スマホの指 (CDP のタッチ))、直した 5 件 (パレット、水準の順 2 件、Notebook 2 件。共通の手助け `dragHandle`)。関係する spec (table-one 7、variable-inspector・charts・notebook-states・work-session 31) が通過。全件は流していない。写真で確認

## 2026-12-22 — ライセンスを PolyForm Noncommercial 1.0.0 に、0.3.0、β 版の表示

- ユーザーの決定: 単なるショーケースを超えて商用化できるので、次の push から PolyForm Noncommercial 1.0.0 (個人と非営利の組織は無料、企業は有料)。これまでの公開版を使う企業はいないと見込み、0.2.0 までは MIT のまま (タグ `v0.2.0` を 0.2.0 の最後のコミットに)。商品の管理は EMUYN LLC に委託し、商用ライセンスの窓口は emuyn.llc@emuyn.net。著作権者は numero-uno-jpn のまま。rStats.js と rstats-ui は MIT のまま
- `LICENSE`: 冒頭に Required Notice (著作権) と、0.3.0 からの条件・商用の窓口・0.2.0 までは MIT・第三者のライセンスの一文、その後に公式の全文 (polyformproject の 1.0.0 のものをそのまま)
- 版を 0.3.0 に (`package.json`・lockfile・`STUDIO_VERSION`)、`package.json` に `"license": "SEE LICENSE IN LICENSE"`
- β 版の表示: 上の見出しのアプリ名の横に「Beta / β 版」の印 (説明は title と aria-label)、設定の「このアプリについて」に β 版の説明・ライセンス・商用の窓口 (8 言語)、画面の下の行と README
- CLAUDE.md にライセンスの節
- テスト: 設定の E2E 5 件 (版 0.3.0、ライセンス、窓口)。写真で確認 (広い画面、幅 390、このアプリについて)

## 2026-12-22 — アプリのアイコン

- Gemini で作った案 (紺から紫の角丸の四角に、白い「r」と分布の曲線と棒) から、ユーザーが B を選び、3 本の棒に明るい色 (左から水色 #38D6F0・黄緑 #A3E635・黄 #FBBF24、ユーザーが 3 案から選んだ) を付けた (図柄が幅の約 76% になるまで周りを切り、角丸を付け直したもの。外側だけ切る A、さらに切って縦に 1.2 倍の C と比べた)。元の画像はユーザーがダウンロードしたもの
- 置き場所: 元の 1024px を `docs/brand/rstats-studio-icon-1024.png`。`public/` に favicon-16・favicon-32 (ブラウザのタブ)、logo-64 (見出しと横のメニューのロゴ。「r」の文字を置き換えた)、apple-touch-icon (180px、iPhone は角を自分で丸めるので角丸なしの正方形)、icon-192・icon-512 と `site.webmanifest` (Android のホーム画面。開き方は今と同じブラウザ)
- `index.html` のリンクを差し替え (Vite が `/rStats-Studio/` を付ける)。テスト: 関係する E2E 7 件 (設定・ホーム・スマホ幅) が通過。写真で確認
- Gemini の画像の自動保存 (`GenerativeAiExt/gemini-image.mjs`) は、Gemini の画面が変わってダウンロードのボタンが見つからず失敗した。直すには `codegen.mjs` で操作を記録し直す

## 2026-12-22 — 結果の言語 (ユーザーの要望)

- 画面は自国語のまま、投稿原稿に使う部分だけを英語にできるようにした。切り替えは出力の画面に置き、押すとすぐ変わる、「画面の言語 | English」の 2 択、アプリ全体で 1 つの状態 (ユーザーの決定)。仕様書 §29
- 手順 1 (2f9a6cef): `composables/useResultLanguage.js`、`components/ResultLanguageToggle.vue` (文言 8 言語)、分析の結果 (文章・見出し・31 の結果の部品・数)、コピー。出所の情報と入力のデータは画面の言語のまま (`AnalysisResultsPanels.vue` の `uiT`)
- 手順 2 (c00ba6ed): Table 1 (表とコピー・CSV・セルの説明、wizard の形だけの表) とグラフ (図の文字)。競合リスクの図の軸の名前は、もう訳す鍵を渡す形だった。`result.detail` は画面で使われていなかった
- 手順 3 (f3852500): レポート (プレビュー・書き出し・取り込む図。図は取り込んだときの言語で残ることを画面に一言)
- 見落としの修正 (並べ替え、§28): レポートの章の並べ替えが ↑↓ のボタンのまま残っていたので、共通の部品にした。ドラッグ中の自動のスクロールはない (縦に長い一覧で見えていない位置へは運べない)
- テスト: 単体 477/477 (`tests/result-language.test.js` 2 件)。E2E `e2e/result-language.spec.js` 3 件 (英語の画面には出ない、日本語の画面で結果・コピー・読み込み直し・Table 1・グラフ・レポート)、レポートの章の並べ替え 1 件。日本語の結果を期待する既存の E2E (22 件)、Table 1・グラフ (48 件)、レポート (6 件) が通過。全件は流していない
- 次の段階: 変数とカテゴリの英語名

## 2026-12-22 — データの概要の格子 (散布図行列)

- 1.48.0 を待っていたのは名前つきの相関行列の表だけなので、格子を先に作った (ユーザーの指示)。仕様書 §30
- `services/pairs-grid.js` (ggpairs の配置: 下は図、上は数、対角は分布。r と p、χ² の p、SMD (3 群以上はペアの平均) と Welch の p。すべて rStats.js)、`components/PairsGrid.vue`、カードのチェックボックス (`App.vue`、ボタンと並べて隅に重ねる)、文言 `i18n/pairs-grid.js`
- 小さな図に PlotChart を使うと、幅を最低 280px で描いてから縮めるので縦が半分になり、ヒートマップの色の指定も PlotChart の色と衝突した。そこで決まった大きさで描く `components/PlotFigure.vue` を作った (「…」のメニューなし。ユーザーの提案で汎用の部品にした)
- テスト: 単体 484/484 (`tests/pairs-grid.test.js` 7 件)、E2E `e2e/pairs-grid.spec.js` 2 件、データの概要に関係する既存の E2E 37 件が通過。写真で確認 (標準とダーク)
- 続き (ユーザーの指示): Table 1 の wizard の図も `PlotFigure` に (メニューなし、狭い画面で縮む)。データの概要のカードを、1 行目に変数名だけ (右端にチェックボックス)、2 行目に種類・尺度とミニヒストグラム、の並びにした (名前が短く切られていたため)。E2E は Table 1 と格子の 9 件が通過

## 2026-12-22 — 格子の設定の列と 1 枚の画像 (ユーザーの要望)

- 格子の右に「描き方 / 見た目」の設定の列 (`charts/pairs-options.js`、`ChartOptionsPanel.vue` に定義を渡す props を足した。グラフの画面は今までどおり)。相関の手法、回帰直線と信頼帯、平滑化、箱ひげの点・平均・ひげ、ヒートマップの %、ヒストグラムの区間と曲線、パレット、マスの大きさ、点・不透明度・文字・格子線。計算は `pairs-grid.js` (すべて rStats.js、グラフの画面と同じ関数)、図は `charts/pairs-grid-spec.js`
- 格子全体を 1 枚の画像に (`services/pairs-grid-export.js`): 画像のコピー、PNG (2 倍)、SVG (点が 20,000 を超えるときは出さない)
- 直したこと: 正規分布の曲線で `dnorm` の引数の渡し方を誤っていた (`{ mean, sd }` で渡す)。単体テストで値まで確かめるようにした
- テスト: 単体 487/487 (`pairs-grid.test.js` 10 件)、E2E `pairs-grid.spec.js` 3 件 (設定、Spearman、マスの大きさ、PNG の大きさ、SVG、コピー)、グラフの画面の E2E 24 件。写真で確認

## 2026-12-22 — ライセンスと版の古い記載を修正

- `THIRD_PARTY_NOTICES.md`: 冒頭に残っていた「Studio は MIT」を PolyForm Noncommercial 1.0.0 (0.2.0 までは MIT) に。rStats.js を 1.47.0 に。表に rstats-ui・Observable Plot・Font Awesome・Floating UI・@jspreadsheet/formula を足した。jsDelivr から読むのは rStats.js の `/io` だけと書き直した
- `README.md`: rStats.js を 1.47.0 に、rstats-ui と Observable Plot を足し、`/io` の読み込み方を書き足した。API の棚卸し (`docs/RSTATS_API_INVENTORY.md`) は 1.44.7 で作ったものなので、その版の表示は残した
- 文書だけの変更

## 2026-12-22 — 依存ライブラリのライセンス全文を同梱

- 配布するアプリに MIT などの許諾文が入っていなかったので、ビルドのたびに `third-party-licenses.txt` (約 94 KB) を作り、設定の「このアプリについて」からリンクした (8 言語)。開発サーバーでも同じ URL で開ける
- `scripts/third-party-licenses.js`: `package-lock.json` の本番用の依存 (間接も含む) と、出力に一部が入る Tailwind CSS・Vite の全文を `node_modules` から集める。rStats.js の `THIRD_PARTY_NOTICES.md` (SciPy・LAPACK などの移植分) も入る。全文が見つからない依存があるとビルドが止まる
- `@jspreadsheet/formula` 2.0.2 はライセンスのファイルがなく、ソースの冒頭に MIT とだけある。その表示を引用し、同じ会社の Jspreadsheet CE の MIT の全文を添えた
- 確認: ソースマップに出てくる 33 パッケージがすべて載っている。単体 491/491 (新しい 4 件を含む)、E2E は `settings-dialog.spec.js` 5 件。写真で確認 (広い画面、幅 390)。E2E の全件は流していない

## 2026-12-22 — 中央ペインの横スクロールバー (ユーザーの指摘)

- 原因: 中央の見出しの行で、選択欄の列 (最大 24rem) が先に余白を取り、拡大ボタンの列の幅が 0 になってボタンが右へ 32px はみ出していた。縦のスクロールバーの幅は `scrollbar-gutter` で取ってあり、原因ではなかった。画面幅 1440px 以下で起き、切り替えに「Table 1」が加わって幅が増えたことも効いている
- 直し方 (`main.css`、1181px 以上のとき): 見出しの行を折り返しのある並びにし、拡大ボタンは 1 行目の右端に固定。選択欄は入らなければ 2 行目へ、切り替えも入らなければ折り返す。1300px 以下では切り替えの左右の余白を詰めた
- 確認: 8 言語 × 4 画面 × 5 幅 (1181〜1920) で、はみ出しなし (直す前は英語の表示で 160 通り中 96)。E2E に 1 件追加 (`phase7-responsive-performance.spec.js`)
- 残り: 左ペインを 560px まで広げて画面幅が 1181px のとき、Table 1 の設定の欄とグラフの「結果の言語」が中央からはみ出す

## 2026-12-22 — ドラッグ中の自動スクロール、英語名は作らない

- 共通の部品 `SortableList.vue` で、ドラッグ中にポインタが見えている範囲の端 (48px) に近づくと、一覧の入っているペイン・ダイアログ・ページがスクロールするようにした。ポインタを止めていても進み、一覧の端で止まる。Table 1、レポートの章、Notebook、カテゴリの順序など、部品を使う一覧すべてに効く。速さと位置の計算は `services/sortable.js` (`edgeScrollSpeed`、`shiftRects`)。仕様書 §28
- 変数とカテゴリの英語名 (§29 の次の段階) は作らないことにした (ユーザーの決定)。データの名前が日本語なら、結果の言語が英語でも日本語のまま出す。Table 1 とグラフも同じ
- テスト: 単体 493/493 (新しい 2 件を含む)。E2E は `table-one.spec.js` に 1 件追加、並べ替えと Notebook に関係する既存の 39 件が通過。全件は流していない

## 2026-12-22 — Table 1 の wizard を作り直し、N−1 χ² を追加

- wizard (ユーザーの指示): アプリがヒストグラムの見え方を言葉にし、「本来どんな分布をすると考えますか」と尋ねる形にした。形から手法を決めることはしない (答えなければ設定は変わらない)。質問ごとに 1 枚のカードで、判断に要るデータを毎回カードの中に入れる。答えると次のカードが下から現れる。最初に p 値を入れるかを聞き、入れないなら検定の話を出さない。仕様書 §27.3
- 勧める検定は講義に合わせて 1 つ。妥当な別の方法だけを「ほかの方法にする」に入れた
- N−1 χ² (rStats.js `chisqTest` の `nMinus1`) を足し、2 × 2 の既定を Fisher から替えた。期待度数が 1 未満のマスがあれば Fisher。保存済みの設定はそのまま
- 2 × 2 より大きい表の χ² で期待度数が小さい行に ⚠ と 1 行の説明 (画面だけ。検定は替えない)
- テスト: 単体 498/498、E2E は `table-one.spec.js` の 10 件。全件は流していない。日本語とドイツ語、1280 × 800・1280 × 600・幅 390 を画像と測定で確認 (横のはみ出しなし。幅 390 では最初の質問のカードが見える範囲より長く、少しスクロールが要る)

## 2026-12-22 — Table 1: カードの色と動き、「お勧めで」、p 値から検定を変える (ユーザーの指示)

- wizard のカード: 答えていないものはクリーム色、答えたものは薄いクリーム色 (4 テーマ)。新しいカードへの移動を 0.45 秒の 1 つの動きにし、選び直しても位置が飛ばないようにした
- 「分からない」を「わからないのでお勧めで」に変え、見えている形から平均か中央値かを自動で決める。途中で選ばせるカードはなくした
- 表の p 値を押すと、その行で使える検定の一覧が開き、すぐ変えられる。勧めない検定 (Student の t・等分散の分散分析 (どちらも新しく追加)、Mann–Whitney、Yates、期待度数が小さい表の χ²) も選べ、選ぶと理由を小さい文字で出す。wizard と右の設定も同じ一覧
- 2 群用の検定が 3 群以上の行に残っていたとき、最初の 2 群だけで計算していたのを、計算しない (「—」) ようにした
- テスト: 単体 502/502、E2E は `table-one.spec.js` の 12 件。全件は流していない。日本語で 4 テーマ (1280 × 800) と幅 390 を画像で確認
- 気づいた点 (未修正、以前から): データを取り込むと、最後に `section is not defined` のエラーが出る (`useDataImport.js` の `confirmImport`。`section` が渡されていない)。取り込み自体は終わっている

## 2026-12-22 — Table 1: 検定の印のプリセット (ユーザーの指示)

- 脚注の印を投稿先に合わせて選べるようにした。6 種類 (*, ** / AMA・Springer の a, b / ICMJE 1997 / Lancet / CDC EID / 1, 2)。右の「表示」から脚注の横へ移した。仕様書 §27.2
- 文字と数字の印を上付きにした。それまでは「0.2581」のように p 値の桁と紛れていた

## 2026-12-22 — Table 1: コピー・保存のメニュー、PNG と SVG、列幅のドラッグ (ユーザーの指示)

- 4 つのボタンを「コピー・保存」のメニューにまとめ、6 形式 (表計算・CSV・Markdown・HTML・PNG・SVG) のどれもコピーとファイル保存を選べるようにした。HTML のコピーは Word などに表として貼れる形式も入れる
- PNG と SVG は、画面の写真ではなく文字と線で組み立てる (`table-one-image.js`)
- 見出しの右端のドラッグで列幅を変えられるようにした。ダブルクリックで中身に合わせる。幅はデータセットごとに残り、画像にも効く。仕様書 §27.1
- テスト: 単体 506/506、E2E は `table-one.spec.js` と `result-language.spec.js` の 17 件。全件は流していない。日本語で広い画面と幅 390、PNG の出力を画像で確認。Word への貼り付けと、指でのドラッグは実機で確かめていない

## 2026-12-22 — 取り込みの最後のエラーと、Table 1 の表の幅 (ユーザーの指示)

- データを取り込むと最後に `section is not defined` になり、データの概要へ移らなかったのを直した (`useDataImport` に `section` を渡す。`e4b60427` で処理を分けたときの渡し忘れ)
- Table 1 の表を、広い画面でも中身の幅のままにした。検定の印の選択欄は脚注のすぐ右に置いた
- テスト: E2E に 2 件追加。単体 506/506、`table-one.spec.js` と `result-language.spec.js` の 19 件、`dashboard.spec.js` の取り込み関係 9 件。全件は流していない

## 2026-12-22 — 検定を選ぶ wizard: 群を比べる (ユーザーの承認した計画)

- 質問のカードに答えると、勧める検定が 1 つと理由が出て、そのまま実行できる。仕様書 §31
- 分析を足した: 「分割表の検定」と、「ノンパラメトリック」の Brunner–Munzel
- 計画から変えた点: 2 値の「数えたい水準」は結果が変わらないので尋ねない / Stuart–Maxwell は「分割表の検定」に入れた (既存の画面は件数の表しか受け取れない) / 順序の値は性質を尋ねず順位で比べる / McNemar は変化が 25 人未満なら注意を出す
- テスト: 単体 519/519。E2E は新しい `test-wizard.spec.js` の 5 件と、Table 1・画面幅・分析・例の読み込みの関係する spec。全件は流していない。日本語で 4 テーマと幅 390 を画像で確認。日英以外の訳は母語話者の確認なし

## 2026-12-22 — 分析をウィザードで選ぶ: 全部の目的 (ユーザーの承認した計画)

- 最初のカードで目的を選ぶ形にし、10 の目的を作った。仕様書 §31。同等性と人数、関係・要因・メタ解析、生存・一致・診断の 3 つに分けてサブエージェントが作り、統計の規則と日本語の文を読み合わせた
- `feature/statistical-method-navigator` の方法 97 件を全部割り当て、漏れをテストで止めた。文献は DOI の記録と照合したものだけを出す
- 値の種類が少ない整数の列 (転倒回数など) が、取り込みでカテゴリになり、回数の方法へ進めなかった。数字の意味を尋ねるカードを足した
- 直した不具合: ROC の画面で「病気の値」の指定が効かなかった (`roc.js`・`rocTest.js` の `levels`)
- 計画から変えた点: 回数の回帰は準ポアソン (負の二項の画面に p 値がない) / 2 群の平均の同等性は 90% 信頼区間 (TOST と同じ判定) / 線形回帰の HC3 は画面で選べないので案内していない / 同じ人が何行もあるときは要因の目的へ引き継ぐ
- 見つけて直していないもの: 例のデータ `diagnostic-accuracy-table.js` は行と列が rStats.js の `diagnosticTests` と逆で、結果 (感度 0.818・特異度 0.889) が説明 (0.90・0.80) と合わない
- テスト: 単体 569/569 (訂正: `tests/` だけを流した値。`npm test` は E2E の spec も拾って失敗する状態だった。次の項で直した)。E2E は `test-wizard-purposes.spec.js` (新規 11 件)・`test-wizard.spec.js` 7 件・`table-one.spec.js` 16 件。全件は流していない。日本語で広い画面と幅 390、暗いテーマとハイコントラストの代表を画像で確認。日英以外の訳は母語話者の確認なし

## 2026-12-22 — ウィザードの独立した確認と、見つかった誤りの修正 (ユーザーの指示)

独立したエージェント 3 体 (統計・初心者の操作・コード) と、間違いやすいデータ 32 件で確かめ、見つかったものを直した。

- **誤った数値が出ていたもの**
  - 正確な二項検定: 入れた基準の割合でなく、いつも 50% と比べていた (未公開)
  - McNemar: 2 つの列の水準の並びがそろわず、行の順番で結果が変わった (生成フォーム。`main` にもある)
  - Jonckheere–Terpstra: 群の順序が渡らず、文字の順で計算した (生成フォーム。`main` にもある)
  - 生成フォームの回帰 (lm・glm・lmer・polr・clm など): 連続の数値の説明変数を、値ごとのカテゴリとして計算した。修正中に自分で見つけた (`main` にもある)
  - 使わない列があると、一般化線形モデルと Cox の式が別の列を指した (`main` にもある)
  - 用量など数字のカテゴリが、出てきた順に並んだ (`main` にもある)
- **止まっていたもの**: `npm test` が E2E の spec を拾って失敗 / 文字の列に空欄があると実行が止まる / 競合リスクの曲線と大きい表の Fisher で画面が固まる / 15 万行であふれる
- **ウィザード**: 順序の確認と並べ替え、数字と言葉の意味の質問を足りなかった目的へ、ID の列の選択、閉じても答えが残る、同じ列どうしの比較を防ぐ。仕様書 §31
- **結果の画面**: p 値・信頼区間・感度と特異度、短い名前の説明、使った列だけの一覧。取り込みで、列の元の名前をラベルに残す
- 例のデータ「診断検査の精度」の行と列を `diagnosticTests` に合わせた (感度 0.90・特異度 0.80)
- 期待値は R 4.5.2 で求めた固定の値にした。以前の二項検定のテストは、アプリと同じ誤った呼び方で期待値を作っていて見逃した
- テスト: `npm test` 604/604。間違いやすいデータは 32/32。E2E は `test-wizard*`・`table-one`・`generated*`・`notebook-states`・`variable-inspector`・`dashboard`・`presets`・`result-language`・`work-session`・`phase7`・`home-entry`・`charts` を手元で通した (小さな手直しの後は `test-wizard*` だけ流し直した)。全件は CI。広い画面と幅 390 を日本語の画像で確認。日英以外の訳は母語話者の確認なし
- 直した後、別のエージェントが R と突き合わせ直した。ウィザードから開く検定は一致。生成フォームなどに残っていた誤りも直した (期待値は R。`tests/generated-level-orders.test.js`)
  - Cox・rlm・tobit・betareg・manova・ppr で、数字のカテゴリが 1 本の傾きになった / 回帰の画面の `factor()` と Cox で、定義した順序の先頭が基準にならなかった / 順序のない言葉の並びが行の順で決まった (今は文字の順で固定) / κ が評価を文字の順に並べた / 計算に入らない行だけの値で McNemar の自由度が増えた / 使わない列があると、式の説明の v1、v2 がずれた
  - 順序で結果が変わる生成フォームは、全部のカテゴリの順序を見せて並べ替えられるようにした
  - Page 検定の「式」の形は、rStats.js 1.47.0 が処置の順序を受け取れないので外した (縦長の形で同じ検定ができる)
- 残る点: 同順位のある Jonckheere–Terpstra は、生成フォームとウィザードが同順位を補正した値 (PMCMRplus と同じ)、Table 1 が補正しない値 (clinfun と同じ) で、p が少し違う
- `main` のソースに同じ検査を当て、McNemar (並びで p = 0.0095 が 0.203)、Jonckheere (JT = 275 が 97)、生成フォームの回帰 12 種が誤ることを確かめた。公開中の画面での操作は確かめていない

## 2026-12-23 — 複数の列を選ぶ欄を作り直した

- ユーザーの指摘: クロンバックの α の「項目行列」が何を求めているか分からず、1 列だけ選んで実行すると英語のエラーになる。原因は `<select multiple>`。仕様書 §32
- `ColumnListPicker.vue`・`ColumnRow.vue`・`ModelListPicker.vue`、`services/column-candidates.js` (候補の規則)、`services/column-distribution.js` (図と基礎統計量。同じデータの間は 1 回だけ計算)、`i18n/column-picker.js`。生成フォームの matrix・names の欄 97、式の説明変数の欄 28、モデルを選ぶ欄 12、回帰の画面の 2 欄を置き換えた
- 最小の数、順序の影響、欠測の扱いは、各欄の列の数・並び・空欄を変えて rStats.js を動かし、その結果で決めた
- 欠測を受け付けない関数では、欠測のある行を除き、結果の末尾に行数を書く (ユーザーの決定)
- **直した誤り**: `spectrum` と `specPgram` の生成フォームは、1 行を 1 系列として渡していた。普通のデータ (1 列が 1 系列) では、意味のない結果が黙って出た (`main` にもある)。例のデータも 1 列 1 系列のものに替えた。専用の「スペクトル解析」の画面は別の処理で、影響しない
- 期待値は R 4.5.2 (stats・psych・PMCMRplus)。テストは `tests/column-picker.test.js`・`tests/column-fields.test.js`・`e2e/column-picker.spec.js`

## 2026-12-23 — 分析の設定の欄を共通の部品にそろえた

- ユーザーの指示: 使いにくいもの、意味の分からないものをなくし、(i) の説明で迷わないようにする。判断は任せる、完成してから確認する。仕様書 §33
- 専用の画面 29 (opus 5.6 の subagent 3 体と分担)、生成フォーム (選択肢の名前 約 330 件を 8 言語で)、グラフの列、Table 1 とウィザードの列を置き換えた。グラフと Table 1 の設定にも (i) を付けた
- 線形回帰は、複数の説明変数とカテゴリを列で選べるようにした。式を手で書くのは交互作用や曲線だけ
- 計算は変えていない。書き換え前のビルドと、既定値と例の結果の文字列を比べて一致した
- **直した誤り** (`main` にもある)
  - トリム・アンド・フィルの「補完する側」が逆に出ていた (計算は正しい)
  - 累積・影響度・メタ回帰・サブグループ・出版バイアスで、メタ解析の画面で変えた設定が見えないまま効いていた。欄を出した
  - 順序回帰の初期値が、空白区切りでは読めなかった
  - 手で書いた回帰の式や、選んだ列の名前が、別のデータを読み込んでも残った
  - 自動 ARIMA が、使わない手動用の季節の次数で止まった
  - 管理図で、図に合わない標準偏差の推定法を選べた (英語のエラーになった)
- 残る点: 推定周辺平均の比較の矢印は計算されるが、図に描いていない。区間の多重性調整は図だけに効き、表には効かない。rStats.js の `trimfill` の side の説明が実際と逆
- 日英以外の訳は母語話者の確認なし
- ノンパラメトリックの 2 群の既定を Wilcoxon から Brunner–Munzel に変えた (ユーザーの決定)。検定の記録がない古い保存は、今までどおり Wilcoxon で開く (`ADDED_LATER`、`src/services/notebook.js`)

## 2026-12-23 — 結果を論文向けの表で見せる: 第 1 段 (t 検定)

- ユーザーの決定: よく使う分析の結果は、整った表を一番上に出し、rStats.js の `format()` の出力は下に折りたたむ。まず t 検定・分散分析・線形回帰。`toBlocks()` は使わない
- 表の値は結果オブジェクトの数のまま持ち (`src/analyses/ttests/table.js`)、桁・小数点・p・∞ は `src/services/result-table.js` だけで決める。画面は `ResultTable.vue`。コピーと保存は `src/services/table-export.js` にまとめ、Table 1 と共用
- t 検定の結果に n・平均・標準偏差 (`testInfo.summary`、rStats.js の `mean` / `sd`) を足した。以前の保存は標準偏差なしの表になり、「前の結果と比較」で差として出さない
- 確認: R 4.5.2 の `t.test` の値と一致 (3 種、両側・片側、基準の値あり)。単体テスト全件と、関係する E2E (Table 1・結果の言語・Notebook・レポート・新しい表) が通過
- 見た目はユーザーが確認し、続きを承認

## 2026-12-23 — 論文向けの表: 第 2 段 (分散分析・線形回帰・レポート)

- 分散分析は要約・F 検定・多重比較、線形回帰は係数・当てはまりの表。レポートは追加した時点の表を 8 言語の文字で持ち、`format()` の出力の前に出す。仕様書 §34、`CLAUDE.md` と計画書の結果表示の方針を改めた
- 見つけて直した誤り (本番 `4eabd722` にもある): 出力の下の「v2 = 列名」が、別の列の名前を出すことがあった。保存する入力は使った列だけなのに、番号を全列での位置として引いていたため。計算は正しい。保存する入力に `columnPositions` を足した。以前の保存では、確実に決まるときだけ名前を出す
- 見つけて直していない誤り: 線形回帰で式が `factor(v2)` の形のとき、選んだ「対比」が rStats.js に渡らず、既定 (基準との比較) で計算される (`contrasts` のキーが `v2` のまま)
- 確認: R 4.5.2 の値と一致 (`oneway.test`、`TukeyHSD`、`ptukey` による Games–Howell、`lm` と `confint`: 交互作用・切片なし・推定できない項)
- 印刷でも横線 3 本。別に見つけた以前からの問題 (未修正): 結果の印刷/PDF の 1 ページ目が白紙になる (本番でも同じ)
- 単体テスト 638 件と、関係する E2E 97 件が通過。全件は push 後の CI

## 2026-12-23 — 対比の設定と、印刷の白紙ページ

- 線形回帰と一般化線形モデルで、式が `factor(v2)` の形のとき、選んだ対比が使われず既定 (基準との比較) で計算されていた。`contrasts` も `formulaLevels` で `factor(v2)` の名前に合わせた。R 4.5.2 の `lm` / `glm` の係数と一致。本番 `4eabd722` にもある誤り。順序回帰は `factor()` を使わないので影響なし
- 結果の印刷/PDF の 1 ページ目が白紙になっていた。印刷しない部分が見えないだけで場所を取っていたため、場所ごと消した

## 2026-12-23 — 論文向けの表: 第 3 段 (ノンパラメトリック検定・分割表)

- ユーザーの承認で続けた。表は `src/analyses/group-comparison/nonparametric-table.js` と `src/analyses/contingency/table.js`。仕様書 §34
- ノンパラメトリックの結果に、群ごとの中央値と四分位数 (`nonparametricInfo.summary`) を足した。以前の保存は n だけの表になる
- 件数と割合のセルの型 `share` を `src/services/result-table.js` に足した。表と重なる以前の結果欄は出さない
- **直した誤り** (本番 `4eabd722` にもある): Boschloo の正確検定で、群の列でなく結果の行を「比べる 2 群」として計算していた。分割表の検定と Table 1 の両方。p 値が変わる (例: 0.0186 → 0.0163)。以前の結果は計算し直しが要る。ほかの 2 × 2 の検定は、行と列を入れ替えても同じなので影響なし
- 見本データの既定のままノンパラメトリックを実行すると、2 群がまったく重ならず Brunner–Munzel の p 値が出ない。理由を表の注に出した
- 確認: R 4.5.2 の値と一致 (`chisq.test`、`fisher.test`、`Exact`、`coin`、`DescTools`、`epiR`、`wilcox.test`、`lawstat`、`PMCMRplus`)。単体テスト 647 件と関係する E2E 13 件が通過。E2E の全件は push 後の CI
- 日英以外の訳は母語話者の確認なし
- `docs/JAMOVI_REFERENCE_POLICY.ja.md`: `jamovi-format-info` の閲覧ポリシーを、今のライセンスに合わせて書き直した。ブランチはマージしない

## 2026-12-23 — 論文向けの表: 第 4 段 (一般化線形モデル・Cox 回帰)

- `src/analyses/glm/table.js`、`src/analyses/coxph/table.js`。係数の名前の処理は `src/analyses/coefficient-names.js` に移し、線形回帰と共用。仕様書 §34
- 表と重なる以前の係数の表・フォレストプロットの下の表・適合度の値は出さない。分散分析表、図、比例ハザード性の検定は今までどおり
- 確認: R 4.5.2 の `glm` と `survival::coxph` (層別・ロバスト) の値と一致。ロジスティック回帰のプロファイル尤度の区間は R の `confint` と 0.1% ほど違うが、尤度の方程式を直接解いた値と一致する (R は補間による近似)
- 日英以外の訳は母語話者の確認なし

## 2026-12-23 — Cox のフォレストプロットの目盛り

- 横軸の 0.86 が「860m」と出ていた (対数目盛りの既定の書式)。普通の小数にした。範囲が狭いときは、すべての目盛りに数字を付ける。計算は変えていない

## 2026-12-23 — 公開は `main` だけに (ユーザーの決定)

- これまでは作業ブランチへの push でも、`main` と同じ URL (https://numero-uno-jpn.github.io/rStats-Studio/) が置き換わっていた。「プレビュー」という別の場所はなかった
- `.github/workflows/pages.yml`: 公開するのは `main` だけ。作業ブランチと PR ではテストとビルドだけを行う
- 設定を変えても、公開中の版 (作業ブランチの `473299b6`) は次に `main` を公開するまでそのまま。`main` の `4eabd722` は誤った結果を出す版なので、そのままでは公開し直さない

## 2026-12-23 — 初心者向けの解説と参考文献

- ChatGPT が作った解説データ (`work/beginner-guides-data`、168 概念 × 8 言語) を取り込み、「この解析について」に出した。仕様は仕様書 §35
- 英語を書き直した (Claude のサブエージェント 3 体)。関数の書き方と繰り返しを除き、rStats.js の動作についての記述を文書や実際の計算と照らして、誤りを約 30 か所直した。例: パラメトリック生存モデルの係数がどの分布でも時間の比になるという説明、2 種類の Dunn 検定の既定、Dunn の多対一比較の対照群、因子分析の共分散行列、Page の検定の欠損
- 7 言語は新しい英語から訳し直した (1 言語 1 体)。全概念を英語と読み合わせた。前のレビューの指摘 172 件は、同じ誤りを避ける資料として使った
- rStats.js 1.49.1 の文献一覧から 522 件を取り込み、分析ごとに出した。npm パッケージには入っていないので `scripts/method-references.mjs` で取り込む。計算に使う rStats.js は 1.47.0 のまま
- 生成フォーム 711 種のうち 684 種に、解説か参考文献がある
- 未確認: 日英以外の訳は母語話者の確認なし。英語の確認は rStats.js の文書・計算との照合までで、統計の専門家の査読ではない

## 2026-12-23 — ペインの見出しを上端に固定

- 左と中央のペインの見出し (広げる・戻すボタンを含む) は、中をスクロールしても上端に残る (仕様書 §25.8)。結果への移動先とグラフ作成の固定した図は、見出しの高さの分だけ下げた
- 長い「変更履歴」がペインを画面の外へ押し出していたのを直した (以前からの問題)。履歴は画面の高さの 45% までで、その中でスクロールする

## 2026-12-23 — 画面から rStats.js と関数名を外す

- ショーケースから一般の利用者のための統計アプリへ、位置づけを改めた (ユーザーの決定)。仕様は仕様書 §36
- 説明文・設定の名前・結果の見出しを 8 言語で直し、「計算は rStats.js が行います」だけの説明は消した
- 計算中のエラーは、次にすることを先に書き、元の英文を「エラーの詳細」に折りたたんだ
- 分析の名前から関数名を外した。検索は関数名でもできる。同じ名前になる 13 の分析は名前で区別した。`coxEquality` の日本語名は「同等性検定」と誤っていたので「差の検定」に直した
- 上のバーのフラスコのアイコンをやめ、デモへのリンクは「このアプリについて」だけにした
- 参考文献の注釈から、rStats.js の関数についての文を除いた

## 直接入力 第 1 段階 (2026-12-23)
- 動くもの: 左ペインのタブ「データ | 直接入力」、4 種類の表 (分割表、同じ人の 2 回の回答、2 人の評価の一致、検査の精度)、入力のたびの計算、「記録に残す」、表の貼り付けとプレビュー、「データ」メニューの「貼り付けて読み込む」。McNemar、κ、2 × 2 の比と差は、データの列からの分割表にも出る
- 主なファイル: `src/composables/useDirectEntry.js`、`src/components/{DirectEntryPane,CountTable,PasteTableDialog}.vue`、`src/services/{count-table,pasted-table}.js`、`src/i18n/direct-entry.js`
- 確認したこと: 値は R 4.5.2 と Reactive stat の例に一致 (`tests/direct-entry.test.js`)。単体テスト全 691 件、E2E は全ファイルを分けて流して通過 (予測モデルの比較の 1 件は `44c7c2c8` で変えた文言に期待値が追いついていなかったので直した)。Wikipedia (英・日) の数値の表 4 つを実際にコピーして貼り、見出しと合計を見分けた。日・英・独とスマートフォン幅の画面を目視
- 未確認: 暗い配色と高コントラストの目視、日本語と英語以外の訳の母語話者による確認。E2E 全件を 1 度に流すのは push 後の CI
- 表の「コピー・保存」は表題の横のアイコンだけのボタンにした (ユーザーの指示)
- 仕様は `docs/UI_SPECIFICATION.ja.md` §37、構成は `docs/ARCHITECTURE.md`。次は第 2 段階 (平均・SD・人数、件数と総数)
- 開発サーバーが編集途中のファイルを返し続け、画面が動かなかったことがある (ソースは正しかった)。画面を見てもらう前に http://localhost:8770/rStats-Studio/ を実際に開いて確かめる
- 未 push: `44c7c2c8`、`95808d40`、直接入力のコミット。push はユーザーに確認してから

## 分析を選ぶ画面の作り直し (2026-12-23)
- 約 740 項目の長い一覧をやめ、左に分野、右に中身の画面にした。最初は「よく使う分析」。検索は初心者向けの解説の文も探す (Reactive stat にならう)。仕様は `docs/UI_SPECIFICATION.ja.md` §38
- 主なファイル: `src/components/AnalysisBrowser.vue`、`src/data/analysis-areas.js` (分野の表)、`src/services/{analysis-list,analysis-search,guide-texts}.js`、`src/i18n/analysis-browser.js`、`tests/analysis-areas.test.js`、`e2e/analysis-browser.spec.js`
- 日本語以外の新しい文言は、母語話者が確認していない。生成フォームの名前は、日本語以外では英語のまま (以前から)

## データの変換 第 1 段階 (2026-12-23)
- 動くもの: 左ペインの「メニュー」→「新しい列を作る」の画面で、数値を変換・区切って分類・値を置き換える・式で計算。元の列の右に新しい列を作る。元の値を直すと連動し、作り方の直しと「値として固定」ができる。仕様は `docs/UI_SPECIFICATION.ja.md` §39、構成は `docs/ARCHITECTURE.md`
- 主なファイル: `src/components/DataTransformDialog.vue`、`src/components/transforms/`、`src/services/transforms/`、`src/i18n/data-transform.js`、`src/composables/useDatasetEditing.js`。前の `ComputedColumnDialog.vue` は外した
- 確認したこと: 標準化・順位・対数・分類・分位点などが R 4.5.2 と一致 (`tests/transforms.test.js`)。連動・改名・削除・固定 (`tests/derived-columns.test.js`)、保存と開き直し、記録の「古い」の印 (`e2e/data-transform.spec.js`)。1 万行で境界線の移動は約 0.03 秒。日・英・独、明暗、高コントラスト、スマートフォン幅を目視
- 境界の扱いと式は、Reactive stat のコードを読んで比べた (画面で同じデータを動かした比較はしていない)
- 未確認: 日本語と英語以外の新しい文言の母語話者による確認。E2E 全件の通しは push 後の CI
- 次: ユーザーに触ってもらい、画面の形を固めてから第 2 段階 (複数の列の合計・平均、カテゴリの組み合わせ、日付の差、文字から数値)。第 3・第 4 段階は §39
- 直した不具合 (公開中の版にはまだある): ワークシートの右端に接するセルに打ち始めると表が 1 ピクセル動き、Jspreadsheet が編集を閉じるので、先頭の文字が消えた (「123」が「23」)。文字の入力中は、表が動いても編集を閉じない (`Worksheet.vue` の `onGridScroll`)
- 結果の下の「試作段階です」の注意書きは消し、β 版の説明 (β の印と「このアプリについて」) に「ほかの統計ソフトでも確かめる」と書いた (ユーザーの決定 2026-12-23)

## データの変換 第 2 段階 (2026-12-23)
- 足した操作: 文字から数値を取り出す、列の合計・平均 (逆転項目、必要な回答数)、カテゴリを組み合わせる、日付・時刻計算。仕様は `docs/UI_SPECIFICATION.ja.md` §39
- 主なファイル: `src/services/transforms/{dates,number-text,operations}.js`、`src/components/transforms/{Parse,Total,Combine,Date}Settings.vue`、`tests/transforms-columns.test.js`、`e2e/data-transform.spec.js`
- 確認したこと: 日付の差は R の lubridate、平均と合計は rowMeans、水準の順は interaction と一致 (2 月 29 日生まれのように、その日がない年月だけは決めごとが違う。§39)。単体テスト全 717 件。日・独、明暗、スマートフォン幅を目視
- 未確認: 日本語と英語以外の新しい文言の母語話者による確認。E2E 全件の通しは push 後の CI
- ユーザーの指摘で直したこと: メニューは「新しい列を作る…」の 1 項目に。選んだ操作の名前を設定の上に表示。日付の差は Reactive stat の「日付・時刻計算」の形 (日付時刻(1)・(2)、認識された件数、計算法) に作り直した。逆転項目は例で説明し、折りたたんだ
- 第 3 段階 (「データを整理する…」、仕様書 §40): 行の削除、列の削除、横持ち ⇄ 縦持ち、群ごとの集計、別のファイルとの結合。値は R (tidyr・merge・quantile) と比べた。E2E は `e2e/data-reshape.spec.js`
- 第 4 段階の下調べ: `docs/IMPUTATION_AND_POWER_TRANSFORM.ja.md`。`boxCoxLambda` は時系列向けで、行の順で λ が変わるため普通の列には使えない。平均・中央値・最頻値・補間は今の rStats.js でできる。べき変換の λ、k 近傍法、多重代入は足りない
- 第 4 段階は保留 (ユーザーの決定 2026-12-23)。先に rStats.js を直す。依頼: `numero-uno-jpn/claude-code-work` の Issue #12 (Box–Cox の λ と Yeo–Johnson)、#13 (先頭が欠損でも使えるカルマン平滑化)。返事と新しい版が出たら、版を上げてから「欠損値を埋める」と「数値を変換」に足す

## 行の絞り込み: 列名をそのまま書ける (2026-12-23)
- 列名はバッククオートなしで書ける (空白・かっこ・全角も)。画面に出る名前 (label) と内部の名前 (name) の両方を読む。読み取った列には背景色を付ける。「式で計算」と「条件に合う行」も同じ。`src/services/row-filter.js` (`columnNames`・`readColumns`・`columnText`)、`src/components/ExpressionInput.vue`
- 「前-後」のように、ほかの列の計算とも読める名前は計算として読み、そう知らせる (保存済みの式の意味を変えないため)
- 絞り込みで外れた行は、薄い灰色の背景と薄い文字にする (`Worksheet.vue` の `showFilteredRows`)
- 確認: 単体テスト全 725 件、絞り込みとデータシートに関係する E2E。日・独、暗い配色・高コントラスト・狭い幅を目視。仕様は `docs/UI_SPECIFICATION.ja.md` §41。未 push。E2E 全件の通しは push 後の CI。日本語と英語以外の新しい文言は母語話者の確認なし
- その後に直した点: 絞り込みに使っている列の名前を変えると、式も新しい名前になる

## 分析の結果に付く図 (2026-12-23)
- グラフの充実 (ユーザーの依頼) の前半。よく使う分析の結果の下に図を付けた。仕様は `docs/UI_SPECIFICATION.ja.md` §42、作りは `docs/ARCHITECTURE.md`「グラフの種類と、結果に付く図」
- 決定: 分析の図を先に、地図は作らない、p 値の線は付けられるが初めはなし
- あわせて直した 3 点: 式の全角の記号、列の名前を変えたときの絞り込みの式、データシートの見出し (§41)
- 確認: 平均の信頼区間と、ロジスティック回帰の予測の曲線が R 4.5.2 と一致 (`tests/result-figures.test.js`)。E2E は `e2e/result-figures.spec.js`。1 万行で図の切り替えは約 0.5 秒以内
- 次: ユーザーに見てもらってから、グラフの種類を増やす (Reactive stat の 25 種のうち地図を除く)、種類を選ぶ画面、`docs/CHART_COVERAGE.ja.md`。Deming・Passing–Bablok 回帰は rStats.js に関数がなく、`claude-code-work` へ依頼する
- 未確認: 日本語と英語以外の新しい文言の母語話者による確認。E2E 全件の通しは push 後の CI

## グラフの種類を増やす (2026-12-23、作業中)
- 足した 17 種: リッジライン、ダンベル、人口ピラミッド、パレート図、ウォーターフォール、円・ドーナツ、ツリーマップ、ファネル、モザイク図、ヒートマップ、等高線図、平行座標、サンキー図、沖積図、コード図、ベン図、スイマープロット。仕様は `docs/UI_SPECIFICATION.ja.md` §43、作りは `docs/ARCHITECTURE.md`「グラフの種類と、結果に付く図」
- 依存を 4 つ足した (d3-shape・d3-hierarchy・d3-chord・d3-sankey、版は固定)。種類を選んだときだけ読み込む
- テスト: `tests/chart-kinds.test.js`、`e2e/chart-kinds.spec.js`。日本語 (明) とドイツ語 (暗い配色) を目視
- 残り: 日付の軸の折れ線と傾向線、CONSORT 図、3 次元、今ある種類の補強、種類を選ぶ画面、`docs/CHART_COVERAGE.ja.md`、Deming・Passing–Bablok・直交回帰の依頼 (`claude-code-work`)
- 未確認: R や Reactive stat との値の見比べ、日本語と英語以外の新しい文言の母語話者による確認、E2E 全件の通し
- `16d3c4ce` の CI は 294 件中 1 件が失敗 (`e2e/presets.spec.js:197`、「解析を実行」の後に結果が出ない)。手元では負荷をかけた 36 回を含め再現しない。原因は未確定

## CONSORT 図と日付の折れ線 (2026-12-23)
- 入力した人数から描く CONSORT 図と、日付の軸の折れ線 (傾向線つき) を足した。仕様書 §43
- 確認: 関係する単体テストと `e2e/chart-kinds.spec.js`。日・独・英の画面を目視 (暗い配色は独だけ)。傾向線は、式の分かっているデータで元の式に戻ることを確かめた。R や Reactive stat との見比べは未実施
- 3 次元の散布図・バブルと、群ごとのヒストグラムを足した。ドラッグと矢印キーで回す E2E と、投影の単体テストが合格。日 (明)・独 (暗) を目視
- バブルチャートと日付ごとの件数を足し、棒・ヒストグラム・散布図・折れ線の設定を増やした。グラフの種類は 36 になった
- グラフの種類を選ぶ画面を作り直した (見本の絵、何を見る図かの 1 行、足りない列の表示、説明文の検索)
- 散布図に直交・Deming・Passing–Bablok の直線と確率楕円、3 次元の散布図に直線と確率楕円体を足した。Deming と Passing–Bablok の値は R の mcr 1.3.3.1 と一致
- 関数ごとの画面の結果に図を付けた (検出力、確率分布、ROC としきい値、的中率、バランス、当てはめと残差、予測、信頼区間、樹形図など)。Reactive stat との見比べは `docs/CHART_COVERAGE.ja.md`
- 2026-12-24: 結果の図の下に「この結果に合うほかのグラフ」(3 つまで) を足した。押すとグラフ作成が列を選んだ状態で開く

## グラフの「例を読み込む」(2026-12-24)
- ユーザーの依頼「グラフにも "例を読み込む" が欲しい」。グラフ作成で選べる 36 種すべてに例を 1 つずつ付けた (`src/data/chart-examples.js`)。読み込みの処理とボタンは分析の例と共用。仕様は `docs/UI_SPECIFICATION.ja.md` §43、作りは `docs/ARCHITECTURE.md`「サンプルデータと例」
- 合うデータがない種類のために、小さな合成データを 11 個足した (`src/data/preset-datasets/`、名前は 8 言語、値は固定)
- 直した不具合: 数値の列が 1 つもないデータでスイマープロットを選ぶと画面が固まった (列の初期値を入れ直す処理が終わらなかった)
- 確認: 単体テスト全 765 件、E2E は関係する 5 本の 40 件 (`chart-examples`・`presets`・`charts`・`chart-kinds`・`result-figures`)。全種類の図を日本語・明るい配色で目視。ボタンの付いた画面は、暗い配色 (バブル) とスマートフォン幅 (サンキー) でも目視
- 見つけたが直していない点: 自己相関などの「欠損値」の見出しに `missingValues` とそのまま出る。0/1 の数値の列を群にした折れ線の凡例が、群ごとの色ではなく連続した色の帯になる。日付ごとの件数で、期間が 3 週間ほどだと日本語の日付の目盛りが重なる
- 未確認: 日本語と英語以外の新しい文言の母語話者による確認。E2E 全件の通し

## データの正しさのレビューと修正 (2026-12-24)
- ユーザーの依頼「意図したデータが分析やグラフに正しく反映されないバグが最悪」。4 つの範囲 (A データの読み込みと編集、B 解析の記録、C 専用画面の分析、D グラフと関数ごとの画面) を読んで動かし、見つかった不具合を直した
- A: 元に戻す・行の削除・並べ替えの後の次の編集で古い値が戻る、見出しのフィルター中の行の削除で隠れた行も消える、文字の列の空セルが 1 つのカテゴリになる、真偽の列の絞り込み、「数値に変換」の小数点のカンマ、桁の多い ID の丸め、行末の余分な区切りで列がずれる
- B: 列を足し引きした後に開いた記録の式が別の列を指す、ほかの記録のモデルを使う分析が古くならない、行の順に依存する分析、開き直した後のモデル、作業を開くときの保存の競合、無限大の保存
- C: Table 1 の相関で欠損が 0、打ち切りの値の取り違え、時系列の順序の欠け、管理図の欠損と空の群、水準の順序を保存した後に増えた水準、推定周辺平均の表の補正 (「なし」以外を選んだときだけ値が変わる)。仕様書 §44
- D: グラフに欠損コードと範囲が効かない、平均の棒で空のセルが 0、一覧にない水準が消える、パネルと積み上げの軸、範囲外の点、Page の検定などの欠損の漏れ。仕様書 §26
- そのほか: メタ分析の名前のない研究の番号をワークシートの行番号にした
- 横断の検査をテストに残した: `tests/generated-missing-rows.test.js` (1 セルを空にして結果が黙って変わらないか)、`tests/generated-row-order.test.js` (行の順に依存しない関数の一覧)
- CI: `fd2e7298` の run 51385214020 は失敗。不合格のテストはなく、E2E 全体の上限 15 分に達した (283 件合格、20 件は未実行)。E2E を 3 つのジョブに分けた (`.github/workflows/pages.yml`)。CI で動くかは次の push で確かめる
- 確認: `68a0d1af` で単体テスト全 855 件、E2E 全 326 件が合格 (手元)
- E (直した所の見直しと、直接入力・検定選びの案内・結果の持ち出し・監査記録): 多くの行への貼り付けが 1 回の Undo で戻らない、貼り付けた正方の表で行と列の名前の順が違うと McNemar・κ が誤る、小数の列や同じ見出しの列が文字になる (A の修正の行き過ぎ)、値ラベルが欠損だけの測定値が名義になる、書き出しに行の絞り込みが入らない、「使わない」列で絞り込むと記録が再計算できない、など 14 件を直した
- 1 万行 × 20 列の編集は 1 セル約 2 秒 (前と同じ)、60 セルの貼り付けは 38 秒から約 2 秒に

## 残っていたグラフと、結合セルの知らせ (2026-12-24)
- ユーザーの依頼「Excel の結合セルは知らせるだけにする。新しいグラフ: 傾向スコアマッチング後のバランスなど追加せよ」
- 結合セル: 読み込みの画面で、シートごとに数と範囲 (5 つまで) を知らせる。値は変えない (`src/services/xlsx-merged.js`)
- グラフ作成の 37 種め「マッチング後の共変量のバランス」: 処置の列と共変量から、傾向スコア、マッチング、標準化差を計算エンジンで求めて描く (`src/charts/types/balance.js`)。例のために合成データ「高齢の人ほど治療を受けやすい研究」を足した
- マッチングの結果に前後の点数の図、単純傾斜の 2 つの関数に直線と傾きの図 (`src/generated/slopes.js`)、Cox 回帰にサブグループの表と森林図 (`src/analyses/coxph/{subgroups,figures}.js`)、標本サイズ・検出力の関数に曲線
- 例に当てはめ結果の式を書けるようにした (`modelFormulas`)
- R 4.5.2 との照合: バランス (Matching・cobalt。64 組すべてと標準化差が一致)、単純傾斜 (interactions・lm)、サブグループ (survival)。Matching の既定は近い相手もくじで選ぶので、`distance.tolerance = 0` で比べた
- 確認: 単体テスト全件、`e2e/new-figures.spec.js` と関係する E2E。新しい図を目視。push 後の CI (run 51450321420、`37c02a4f`) は成功、E2E は全 334 件が合格
- 未確認: 日本語と英語以外の新しい文言の母語話者による確認

## ソースコードのバグ出し: Claude の分の途中経過 (2026-12-24)
- 対象は `37c02a4f`。まだ直していない。ChatGPT には、終わるまで見せない
- 再現した不具合
  1. 文字の列の絞り込みで、数と読める値は数として比べる。`code == "01"` が「1」「1.0」にも、17 桁の ID が 1 違いの ID にも一致する (`src/services/row-filter.js` の `compare`)
  2. 累積発生率の群・層と、品質管理図のサブグループ・新しいデータの列を消すと、記録は「古い」になるだけで、計算し直すとその設定が黙って外れる (`src/analyses/{cuminc,quality-control}/run.js`)。通常の生存時間分析は「計算できない」になり、正しい
  3. 棒グラフで「平均」「誤差」「100%」を選ぶと、棒は % なのに誤差の線は元の単位のまま。「積み上げ」でも線の位置が棒の端に合わない (`src/charts/types/bar.js`)
  4. 列「前」「後」「前-後」があり、絞り込みが引き算の `前-後 > 0` のとき、「前」を消すと、式は列「前-後」を読むようになる (`useDatasetEditing.js` の `deleteVariable`、`reshape.js` の `withoutColumns`)。関数の単位で再現し、画面では未確認
  5. 式の `round()` が R と違う (2.5 → 3、R は 2。0.15 を 1 桁 → 0.2、R は 0.1)
- 見立て違いだったもの: 散布図の直線の求め方を変えても描き直さない (実際は描き直す)。同じ見出しの列を消すと別の列を読む (読み込みで別名になるので起きない)
- 読んだ範囲: データの編集と元に戻す、作業の保存、記録の実行と状態、絞り込み、列の変換と整理、基本のグラフ。残り: レポートと書き出し、専用画面の図、Table 1、追加したグラフの種類、直接入力
- ChatGPT の分: 依頼文は `claude-code-work` の `main` の `files/2026-12-24-studio-bughunt.md`、写しはブランチ `studio-bughunt` の `studio/` (`37c02a4f` と一致)、指摘は Issue #18 (依頼文をファイルに置くのはユーザーの希望)
- 渡す前の Studio の状態 (終わった後に見比べる): `feature/statistical-method-navigator` 240e003b、`jamovi-format-info` 0d0a318f、`main` 4eabd722、`work/beginner-guides-data` edaf92c0、`work/rstats-ui` c7571e83、`work/vue3-dashboard-foundation` 37c02a4f。PR は #1・#2 (どちらもマージ済み)、Issue は 0 件
- Claude の分の続き (Issue #18 を読む前に記録。再現済み、未修正)
  - Table 1: 行に「Cochran–Armitage」や「二項」を選んだ後で群や水準が増えると、最初の 2 水準 (二項は最初の群) だけの p 値が黙って出る。連続変数の側には同じ場合の防ぎがある
  - Table 1: 順序のある変数で、比べる群に 1 件もない水準があると、自動の Cochran–Armitage の p 値が「—」になる
  - ウォーターフォール: 「差」で描いても分類の境界は比率のまま (0.2・-0.3・-0.99) なので、5 減っただけで「完全奏効」になる。前の値が負だと変化率の符号が逆になる
  - ベン図: 「はい」が 1 件もないパネルや絞り込みでは、黙って「いいえ」の集合を描く (名前は「A = No」になる)。人口ピラミッドも、選んだ群がないと別の群を描く
  - パネル分け: 群の一部がないパネルでは、同じ群の色がほかのパネルと変わる
  - 図の保存: 点の形の凡例が、保存した SVG に入らない (画面には出る)。PNG・コピー・レポートも同じ関数を使う

## ソースコードのバグ出し: 結果と修正 (2026-12-24)
- ChatGPT の終了後、Studio のブランチ・PR・Issue は渡す前と同じ (書き込みなし)。指摘は 1 件 (Cox 回帰: 式を手で直して別の状態列にすると、イベントの値が逆の意味で使われうる)。再現して直した
- ユーザーの指示: rStats.js は正しい前提で、画面の操作の後に、関数へ正しい引数が渡るかに重点を置く。全関数の呼び出しと引数を記録する仕組み (`tests/helpers/engine-calls.js`) を作り、見本の分析に操作を加えて比べた
- 決めたこと: 画面に出ているものと、関数に渡るものを同じにする (仕様書 §46)
- 直したもの (引数)
  - 選んだ列が消えた、または「使わない」になったとき、黙って外して (または使って) 計算していた。実行前に止めて列の名前を示す (`unusableColumns`。関数ごとの画面は `resolveCall`)
  - 1 列の選択欄は、選んだ列が候補から外れると「なし」などと出すのに、計算には元の列が渡っていた。列の名前と理由を出す
  - ほかの手法や図で入れて今は隠れている設定が、計算に渡る・計算を止める: 多変量の行の名前、管理図の限界と信頼水準と標準偏差、Box–Cox を使わないときの偏り補正、OR・IRR 以外の連続修正、予測の比較の外生変数と平滑化係数
  - 絞り込み: 文字の番号を数として比べる、17 桁の ID、列を消した後の式が別の列を読む、`round()` の丸め
  - 累積発生率・管理図の消えた列、Cox のイベントの値
- 直したもの (Table 1 とグラフ): 上の「途中経過」に書いた Table 1 の 2 件、棒グラフの誤差の線、ウォーターフォール、ベン図、人口ピラミッド、パネルの色、保存した図の凡例
- 問題がなかったもの: 列の挿入・改名・並べ替え、行の絞り込み、欠損値コードでは、調べた全部の見本で引数が正しかった。Cox と一般化線形モデルの式は選んだ列に追従し、手で直した式には警告が出る
- 隠れた設定の調べ方: フォームの選択肢を 1 つずつ (と、それで現れる選択肢を) 変え、画面に出ていない設定を変えても引数と結果が変わらないかを見た。ARIMA と時系列の交差検証は時間がかかるため組み合わせの一部だけを動かし、交差検証と予測の比較はコードを読んで確かめた
- 足したテスト: `tests/engine-arguments.test.js`、`tests/bughunt-2026-12.test.js`、`tests/generated-forms.test.js` に 1 件、`e2e/notebook-states.spec.js` に 1 件、`e2e/chart-rows.spec.js` に 2 件
- 確認 (手元): 単体テスト全件、ビルド、関係する E2E 104 件が合格。E2E 全件は流していない (push 後の CI で見る)
- 未確認・残り: 列の型や尺度を変えた後の引数は、全分析を通しては調べていない。モデルの記録を使う分析での「使わない」列。新しい文言の、日本語と英語以外の母語話者による確認。一般化線形モデルで式の応答を手で別の列に直すと、事前の検査は選択欄の列に当たる (渡る式は画面のとおり)

## 型・尺度を変えた後の引数と、独立レビュー (2026-12-24、`702b6e17`。直した内容は次の節)
- push 後の CI (run 51520826414) は成功。E2E 全件を含む
- ユーザーの依頼「列の型や尺度を変えた後の引数も全分析で調べる。重要な部分を独立エージェント (4 体まで) にレビューさせる」
- 調べ方: 見本 40 件の使う列ごとに、型、尺度、水準の順序、元に戻すを画面と同じ処理で行い、「初めからその型だったデータ」の場合と引数を比べた (GLM の見本だけ 36 行ほどに減らした)
- 結果: 黙って違う引数になったのは GLM と Cox の式だけ。ほかは同じ引数、理由を示して停止、または選んだ型どおりの変化
- 【自分でも再現】
  1. 水準の順序を決めていない文字の群: ノンパラメトリックは画面の「1 番目の群」と計算の 1 番目が逆 (片側検定が逆向き)。t 検定は行を並べ替えると 2 群が入れ替わる (分割表のリスク比も。分割表はエージェントの再現)
  2. 「比較」のカードから作成時のデータを読み込んで列を足すと、別の列の値が回帰に渡る (`dataset-versions.js` の `columnPositions`)
  3. 関数ごとの画面の `weightit`・`balTab`: 共変量に処置や ID を含む全列が渡る。付属の例でも同じ
  4. 関数ごとの画面: 水準の候補が絞り込みと欠損コードを通らない。Cox で打ち切りの行が全部落ちうる
  5. GLM・Cox: 画面を閉じている間に尺度を変えると、式が前の尺度のまま
  6. 線形回帰: 水準の順序を付けた数値の列が、画面の式と違ってカテゴリとして入る。結果の列だと止まる
  7. ノンパラメトリック・分散分析: 測定値が全部空の群が黙って外れ、3 群が 2 群の検定になる
  8. 状態の列を消して元に戻すと、累積発生率の打ち切りの値が 2 から 0 に変わる (ネットワークメタ分析の基準の治療も。こちらはエージェントの再現)
  9. `clm` の `scale` など、文字の欄に書いた式の列を変えても記録が「最新」のまま。`weightit` など全データを使う分析も (こちらはエージェントの再現)
  10. グラフ: 1 つの列が使えなくなると、残りの列も選び直され、図の意味が変わる。パネルの列がなくなると黙って 1 枚になる
- 【エージェントが再現。自分ではまだ】
  - 順序尺度で水準の順序がない文字の列は、順位の検定に出現順の番号が渡る (数から文字への変換、日付)
  - 数から文字に変えると「欠損とみなす範囲」が効かず、欠損コードが群になる。「09」などを数に変えると、欠損コードと水準の順序が合わなくなる
  - 「値を置き換える」で作った列: 後から現れた水準の順序、元の列を数に変えたときの対応。縦持ちにすると水準の順序が消える
  - 「T」「F」という名前の列を消すと、絞り込みの `T` が TRUE になり全行が残る
  - Cox: 2 つのコードの差が 1 でないと (1 と 3 など)、ハザード比が 1 単位あたりの値になる
  - 関数ごとの画面: 数の ID の空欄が 1 人の対象者として数えられる。手で書いた式では「使わない」列が入り、数のコードが 1 本の傾きになる
  - 並べ替えた後も「最新」のカードの「行 n」「Study n」が別の行を指す。判別分析の観測値の名前が内部の ID になる
  - 隠れた設定が計算を止める所の残り (k-means の軸、対応分析の軸、順序回帰の図の範囲、周辺平均の α、スペクトルの pad と taper)
- 【読んだだけ】定常性の「ARIMA に使う」が、結果の列でなく今の設定欄の列を使う。レポートの概要が章の更新に追従せず、「計算できない」カードに注意が出ない

## 型・尺度・群の順序の修正 (2026-12-24)
- ユーザーの決定: 順序を決めていない文字の群は文字の順、Cox の 2 値のコードもカテゴリ、測定値のない群は名前を示して止める、傾向スコアの重みに共変量の欄を足す。続けて「データに出てきた順というきまりは一掃する」。決まりは仕様書 §47
- 前の節の 1〜10 と、エージェントだけが再現していた指摘を直した。「読んだだけ」の 2 件 (定常性から ARIMA へ渡す列、レポートの概要と注意) も直した
- 出現順は、群・水準・イベントの値・度数表・メタ分析のサブグループ・対応分析・管理図の群・図・分析ウィザードからなくした。残したのは、ダンベルとスイマーの「データの順」(ユーザーが選ぶ行の並び。初めの設定ではない)、同順位の扱いの引数、横持ちへの変換で作る列の並び (計算エンジンの初期値。名前の順にする設定がある)
- 式の組み立ては `services/model-formulas.js` に集め、設定画面とカードの再計算で同じものを使う
- 関数ごとの画面: 選んだ列だけの表を渡す種類 `'frame'` を足した (`weightit`・`balTab`)。以前に保存した記録は、共変量を選ぶまで計算しない
- 「行 n」は今のデータシートの行にした。名前の列がないメタ分析は、並べ替えると「古い」になる
- 新しいテスト: `tests/row-order.test.js` (見本を行の逆順と別の順で計算し直して比べる)、`tests/categories-and-arguments.test.js` (直した点ごとの引数)、`e2e/chart-rows.spec.js` に 1 件
- 保存済みの記録への影響: 群の順序を決めていない文字の列では、計算し直すと t 検定の差の符号や分割表の基準が逆になることがある。Cox の 0/1 の列は係数の名前が `factor(…)1` になる

## 入力画面の見直し: 段階 1 自動生成の部品 (2026-12-24)
- 計画はユーザーの承認済み。段階は 1 部品、2 全画面の点検 (`docs/FORM_REVIEW.md`)、3 専用 29 画面の見直し、4 新しい専用画面。段階 1 と 3 の後に画面を見せて確認をもらう
- 決めた見せ方は仕様書 §48。欄の 3 段 (`field-tiers.js`)、1 つの欄を描く `GeneratedControl.vue`、選択欄への変換 (`typed-control.js`)
- 点検で新しく分かったこと: rstats-ui 0.3.0 では、言葉の選択肢を持つ設定の多くが自由入力 (`union-input`) になっている。型の定義から 118 の設定を選択欄か「数か言葉」の欄に、ほかの設定を数の欄にした。名前は 8 言語で付けた
- 途中で見つけて直した不具合: 不足の知らせを実行ボタンの上に置くと、消えたときにボタンがずれてクリックが空振りする
- 確認: 例 706 件で、設定と関数に渡る値が変更前と同じ。単体テスト 943 件が合格。生成画面を使う E2E が合格 (`generated`・`generated-areas`・`fields`・`presets`・`analysis-browser`・`beginner-guides`)。E2E の全件は流していない
- 残り (段階 2 で行う): 検出力の計算は「1 つだけ空欄にする」ことが画面から分からない。`emmeans` などで、自由度と誤差の標準偏差が基本の欄に出る。型が文字列だけの設定 (`dist` の方法、カーネルなど) は自由入力のまま

## 入力画面の見直し: 段階 2 全画面の点検 (2026-12-24)
- 自動生成の全 711 関数・758 画面の欄を書き出して読み、判定を `docs/FORM_REVIEW.md` に書いた。バインディングを直したものが 75 関数、部品を直したものが 62 関数。専用画面が要ると判定したものはない。実際の表示をブラウザで見たのは一部の画面だけ
- **重い不具合を 2 つ見つけて直した (どちらも push 済みの版にある)**
  - 分布の計算 (`dexp`・`pgamma`・`qunif` など 35 件の例) で、例のパラメータが関数に渡らず、エラーも出ずに既定値で計算されていた。率 1.5 の指数分布が率 1 の値になる。rstats-ui が「オプション」を 1 つの文字の欄にしているため。設定ごとの欄に分けた (`definition.js`)
  - 高さ 800px 以下の画面で、最後の欄に数を打ってすぐ「解析を実行」を押すと、何も起きなかった。段階 1 で足した「まだ入力していない欄」が消えてページが縮み、ボタンがずれるため。場所を空けたままにした
- 主な見直し: 検出力とサンプルサイズ (22 関数) は「求めるもの」を選ぶ。偏相関の列は 0 から数えた番号ではなく名前で選ぶ。距離・連結法・カーネル・リンク・対比の方法などを選択欄にした。効果量の計算は、指標を選ぶと要る列だけが出る。媒介分析と周辺傾向の変数は列から選ぶ。`emtrends` の同じ内容の 2 画面を 1 つにした
- 途中で作った退行を見つけて直した: 文字の欄を列の選択に変えたとき、以前の記録の値が黙って落ちていた。`withParts` で読み替え、再計算でも同じものを通す
- 確認
  - 例から作った設定で、関数に渡る値が段階 1 の前と同じ (分布の例と、クラスの順序が渡るようになった `lda` を除く)
  - **段階 1 の前の版が作った設定**を今の版で計算し直し、分布の例を除く 670 件のうち 666 件で渡る値が同じ。残る 4 件は、既定と同じ値を書くか省くかの違い (`ciCoords`・`coxme`・`qqline`) と `lda`。古いプロジェクトのファイルを画面で開く確認はまだ
  - 新しいテスト: `tests/form-usability.test.js` (全画面の使いやすさ)、`tests/declared-words.test.js` (選択肢の語と「求めるもの」を関数に渡して確かめる)、`e2e/generated.spec.js` に 2 件
- rstats-ui への要望は `docs/rstats-ui/REQUESTS_FORMS.ja.md` (まだ送っていない)
- 残り: 段階 3 (専用 29 画面)。典型的な課題 12 個の E2E は 2 個だけ (検出力、偏相関)

## 入力画面の見直し: 段階 3 専用 29 画面の点検 (2026-12-24)
- 段階 2 は `d6588455` で push 済み。CI は成功 (run 51542092891、E2E 全件とビルド)
- 29 画面を点検し、判定を `docs/FORM_REVIEW.md` の「専用の 29 画面」に書いた。**ユーザーの承認待ちで、コードは変えていない**
- 計画では、メタ分析の影響度・累積・回帰などを自動生成へ移す候補にしていたが、1 回で済む操作が 2 段階になるので残す案に変えた

## 入力画面の見直し: 段階 3 の実装 (2026-12-24)
- ユーザーが案を承認。29 画面の設定欄を rstats-ui の定義につなぎ、足りなかった設定を足し、分析の一覧の重なりをなくした。決まりは仕様書 §49
- 足した設定: 度数と分割表の対立仮説・信頼水準、診断精度の有病率、Cox 回帰の重み、メタ分析 4 画面の信頼水準、メタ回帰の複数のモデレーター、2 値のメタ分析の統合の補正、周辺平均で数値の列をそろえる値、ARIMA の差分の指定・開始値・有意水準・近似、交差検証の平滑化の係数など
- 案から変えた点: 欄の説明は定義から取らず、Studio の言葉のままにした (定義の文は関数の説明で、画面の言葉として分かりにくい)。一覧から隠すのは名前まで同じ分析だけにし、ウィルコクソン検定、クラスカル・ウォリス検定、McNemar 検定などは名前で探せるように残した
- 途中で見つけて直した穴: 分割表の「直接入力」が、新しい設定を変えても計算し直さなかった
- 確認
  - 付属の見本 40 件で、関数に渡る引数を変更前と比べた。30 件は同じ。8 件は今まで省いていた既定値を明示するようになった違い、2 件は毎回変わる乱数の種
  - 既定値を明示しても結果が同じことを、`autoArima`・`ets`・`metagen` で確かめた
  - 新しいテスト: `tests/dedicated-settings.test.js` (新しい設定が関数に渡る、隠れた設定は渡らない、古い記録は当時の値で計算する)、`tests/engine-settings.test.js` (漏れ・初期値・選択肢・範囲)
  - 変更前の版 (`d6588455`) で保存した 16 分析のプロジェクトを今の版の画面で開き、再計算しても、設定と数値がすべて同じ (分割表と Cox 回帰は、この確認では動かせていない)
  - 単体テスト 968 件とビルドが合格。関係する E2E は、失敗したものを直すか流し直してすべて合格。E2E の全件は流していない
- 残り: 典型的な課題 12 個の E2E は 2 個だけ (検出力、偏相関)。画面はユーザーの確認済み
- 段階 3 のコミット `907be666` を push し、CI (run 51571365599) は E2E 全件を含めて成功

## 入力画面の見直し: 典型的な課題の E2E (2026-12-24)
- `e2e/typical-tasks.spec.js` に残り 10 個を足した。自分の CSV を読み込み、分析を言葉で探し、例を使わずに結果まで進む。結果の数は、同じ計算を手で書いて呼んだ値と比べる (列・水準・順序の取り違えを見つけるため)。検出力と偏相関は `e2e/generated.spec.js`
- 操作の数 (読み込みの確定から実行まで): κ 係数 6、ROC 6、対応のある t 検定 7、Fisher 7、生存時間 7、ICC 7、分散分析と多重比較 8、ロジスティック回帰 8、メタ分析 11、混合モデルと多重比較 20
- 詰まった所 (直し方の案はユーザーが承認。このコミットの時点では未着手)
  1. 検索: 日本語で「重回帰」「サンプルサイズ」「カッパ係数」「コックス回帰」「フィッシャーの正確検定」が 0 件。「メタ分析」「ウィルコクソン」は専用画面が出ない。「mixed model」「混合モデル」の線形混合モデルは 22 件中 18 番目、「linear regression」の回帰分析は 29 件中 18 番目。同じ段の中が一覧の順のままで、よく使う分析が上に来ないため
  2. ロジスティック回帰 (一般化線形モデルの専用画面) は、結果の列に「yes/no」などの文字の列を選べない。0 と 1 の列を作る必要がある
  3. 混合モデルの後の多重比較は、4 つの分析を順に開く。対比較の結果には推定値と標準誤差だけが出て、p 値は「推定周辺平均の検定」を開かないと出ない

## 典型的な課題の詰まりを直す (2026-12-24)
- ユーザーが直し方の案を承認。決まりは仕様書 §50
- 検索: よく使う分析の呼び名を 8 言語で足し (`src/data/search-words.js`)、名前か語に合ったものの中では、よく使う分析を先に出す
- ロジスティック回帰: 一般化線形モデルの目的変数に、値が 2 種類の列 (文字も) を選べる。どちらの値の確率を調べるかを選び (`glmEventValue`)、表の注に出す。0 と 1 の列で 1 を調べるときに渡る引数は今までと同じ
- 混合モデル: 結果の「群ごとの平均と比較」から、モデルと群が入った推定周辺平均の画面が開く。推定周辺平均の結果には、平均の信頼区間と、すべての組の差・信頼区間・p 値 (「多重性の調整」で選んだ方法。既定は Tukey) が一緒に出る。対比較と対比の結果にも信頼区間と p 値が出る。課題の操作は 20 から 9 になった
- テスト: `tests/typical-tasks.test.js` を足し、`e2e/typical-tasks.spec.js` は「言葉で探した最初の 3 件に入る」「yes / no の列のまま」に強めた

## 複数タブで同時に使ったとき (調査、2026-12-24)
- ユーザーの依頼でシナリオを考えた。**コードを読んだ結果で、ブラウザでは再現していない。直してもいない** (直してよいかは返事待ち)
- 分析の計算の状態はタブごとに独立で、別のタブのデータが引数に混ざる経路は見つからなかった。危ないのは、全タブで共有する「保存した作業」(IndexedDB) と「図・Table 1 の設定」

| | 操作 | 起きること |
|---|---|---|
| 1. 重い | A と B で同じ作業を開き、A の「再開」の一覧でその作業を削除する | B は「保存済み」のまま。閉じても警告が出ず、作業が消える。再読み込みすると空になる |
| 2. 重い | A と B が同じ作業をほぼ同時に保存する | 「先に保存されたか」の確認と書き込みが別の処理で、片方の保存が上書きされる。負けた側も「保存済み」と出る |
| 3. 重い | 同じ作業を 2 タブで開き、B で図や Table 1 の設定を変えてから、A でその画面を開き直す | A の設定が B のものに変わる (列、群、検定の選び方も)。知らせは出ない |
| 4. 中 | A を開いたまま新しい版が公開され、A で初めて使う分析を開く | 古い部品のファイルがなく、読み込みに失敗しうる。専用の案内はない |
| 5. 中 | A で作業の名前や自動保存の設定を変え、B で保存する | B が持つ古い名前と設定に戻る |
| 6. 軽い | B で「再開」の一覧を開いたまま A が保存し、B でその作業を開く | 中身は最新だが、B の次の保存が不要な「(2)」になる |
| 7. 軽い | 同じプロジェクトファイルを 2 タブで開き、両方を保存する | 同じ名前の作業が 2 つ並ぶ |
| 8. 軽い | 旧版の保存が残った状態で、2 タブを同時に開く | 旧版からの引き継ぎが二重になりうる |

- 将来、保存場所の形式 (IndexedDB の版) を変えるときは、古いタブが開いていると新しいタブで保存を使えなくなる
- 直し方の案
  - 1: 他のタブへ削除を知らせ、開いている側を「未保存」に戻す
  - 2・5・6: 確認と書き込みを 1 つの処理にまとめ、名前と設定は変えた側だけが書く
  - 3: 開いている間の設定はタブごとに持ち、共有の保存は新しいタブの初期値だけに使う
  - 4: 読み込みに失敗したら、保存と再読み込みを案内する
- ユーザーに提案したのは、1〜3 を 2 つのタブで再現し、再現できたものを直してテストを足すこと。関係するコードは `src/composables/useWorkSession.js`、テストは `e2e/work-session.spec.js`

## 複数タブの不具合を直す (2026-12-24)
- ユーザーの依頼で、上の調査のシナリオ 1・2・3・5・6 を 2 つのタブの E2E にした (`e2e/two-tabs.spec.js`、5 件)。修正前のビルドで 5 件とも失敗し、実際に起きることを確かめてから直した
- 1 (削除): ほかのタブへ削除を知らせる。開いている側は「未保存」に戻り、自動保存も止め、通知を出す (8 言語。日本語と英語以外は母語話者の確認なし)。閉じるときの確認も出る
- 2 (同時の保存): 確認と書き込みを 1 つのトランザクションにした。後の保存は「(2)」になる
- 3 (図と Table 1 の設定): 設定をタブごとに持つ (`src/services/tab-settings.js`)。再読み込みの後もそのタブの設定に戻る。同じ作りだったペアの図の設定も直した (ペアの図は 2 タブの E2E なし)
- 5 (名前と自動保存の設定): 保存では上書きせず、変えたタブだけが書く
- 6 (古い一覧から開く): 開くときに一覧の情報も読み直す
- 直していないもの: 4 (公開後の古い部品の読み込み失敗)、7 (同じファイルを 2 タブで保存すると同じ名前が並ぶ)、8 (旧版の保存の引き継ぎが二重になりうる)。どれも再現は試していない

## 複数タブの残り 3 つを直す (2026-12-24)
- 上で直していなかった 4・7・8 も、修正前のビルドで失敗する E2E で再現してから直した (`e2e/two-tabs.spec.js` に 3 件、計 8 件)
- 4: 部品のファイルがサーバーにないと、保存と再読み込みを案内する通知を出す (8 言語。日本語と英語以外は母語話者の確認なし)。E2E はファイルを 404 にして確かめた。実際の公開では試していない
- 7: 新しく保存する作業の名前が重なるときは「(2)」を付ける。1 つのタブで別々に保存したときも同じ
- 8: 旧版の保存から移す作業の ID を中身から決め、同じ保存は 1 つの作業になる
- rstats-ui への要望 (`docs/rstats-ui/REQUESTS_FORMS.ja.md`) を 0.5.0 に合わせて書き直した

## 例の読み込み・通知の位置・結果を選ぶ欄 (2026-12-24)
- ユーザーの指摘 4 件。全 740 分析の例 745 個を実際の画面で読み込んで実行し、原因を調べてから直した
- **例のエラー 9 個**: 8 個は、例に必要な分析がさらに別の分析の結果を要るのに、1 段しか準備していなかった。何段でも準備する (3 段まで)。`glmer` は列の尺度の誤り。9 個とも画面で実行できることを確かめた。例のデータが実行前の検査を通ることのテストを足した
- **通知**: 下の中央から上の中央へ移した。下では「解析を実行」を覆っていた
- **結果を選ぶ欄**: 使える結果がない間は、選択肢のないドロップダウンの代わりに、得方の案内と分析へのリンクを出す。記録が空、記録はあるが使えない、任意の欄、の 3 通りで文を分けた。選んだ結果が削除されたときは欄を残し、その旨を出して「まだ入力していない欄」に数える
- 調べる途中で見つけた不具合: `trendcycle`・`remainder`・`seasonalComponent`・`qvcalc`・`worstErrors` は、案内の分析 (`mstl`・`btAbilities`・`qvcalc`) を実行しても結果が選択肢に出なかった。`seasadj` は `stl` の結果を選ぶと計算に失敗し、`omegaSquared` は `anova` を案内しても選べなかった。どれも直した
- **例のカード**: 1 行の名前だけだったメニューを、「何を調べる例か」「データの説明」「使う列」の 3 行のカードにした (試作をユーザーが確認)
  - 専用の分析 40 例とグラフ 37 例の見出し、データ 19 種の名前と説明を 8 言語で書いた (`src/i18n/example-texts.js`)。自作のデータ 54 種には、足りなかった言語の名前と説明を足した (`src/data/preset-datasets/`)
  - 関数ごとの画面は、例の名前がなければデータの名前を見出しにする。例が複数ある分析では、データの形の名前を添える。列を使わない例は、先に実行する分析か、入力する値を欄の名前で出す
  - 読み込んだ後の通知も、カードと同じデータの名前を出す
  - 説明の誤りも直した: `periodic-spline-cycle` は 8 点 (「9 点」と書いてあった)、`generalized-q-studies` は 20 件 (「5 件」)。日本語の欄が英語のままだった 3 種を訳した
- **確認の範囲**: 日本語とドイツ語の画面を目で見た。日本語と英語以外の文は、母語話者の確認を受けていない。関数ごとの例の名前とデータの形の名前は、これまでどおり日英だけで、ほかの言語では英語で出る
- **テスト**: 例の文が 8 言語そろうことと、同じ分析のカードが見分けられることを確かめるテスト (`tests/example-cards.test.js`) を足した。E2E は例を ID で選ぶように直した。E2E 全件は流していない (CI で確かめる)

## rStats.js 1.49.2 と rstats-ui 0.6.1 への更新 (2026-12-25)
- 1.47.0 と 0.3.0 から上げた (`22822506`)。ユーザーの承認した計画に沿い、push はしていない
- **外した補い**: 新しい定義で足りる選択肢の表、語の一覧、「求めるもの」の指定。以前に保存した値を読む処理は残した
- **結果が変わるもの** (例で確かめた): Wilcoxon (p 0.0182 → 0.0190、丸めの分だけ違う値を同じ値として扱う)、Dunnett の両側 (0.963 → 0.855)、Trim-and-fill の側、指数平滑 (hw・holt・ses) の予測区間、croston、mcreg の PaBa、manyOneUTest の符号、aovEz (ごくわずか)、baujat、free1wayConfint、quadeTest、pageTest、wilcoxTOST、Grubbs の両側 (p `<0.001` → 1)
- 設定を変えると結果が変わるもの: White・Teräsvirta の F、tTOST の Glass の信頼区間、classIntervals の maximum、ciCoords、emmeans の regrid=log の sigma、timeROC の fp=2、autoArima の stationary、ar の mle、specAr の mle、rfree1way
- **訂正**: 更新前の調査で「専用の出版バイアスで側を自分で選ぶと、逆側に補っていた」と書いたのは誤り。1.47.0 の専用画面は正しかった。1.49.2 では `side` の意味が変わったので、画面の選択を対応づけ直した
- **リーグ表**: ネットワークメタ分析の「指数で表示」が、リーグ表にだけ効いていなかった。1.48.0 で入った引数で直した (`78497c99`)
- **推奨で決めて、ユーザーの確認を待つこと**
  - 出さないことにした設定: 混合モデルの `control` の一部と `subset`、`rmaMv` の cvvc、`lda` の method・CV・xNames、`rqSummary` の bsmethod、`emmConfint` の crossAdjust (何を選んでも結果が同じ)、`grubbsTest` の type、`glmnet` の multinomial
  - Cox 回帰の同時刻の扱いに "exact" を足した
  - 前の版で計算したカードには帯を出し、計算し直すボタンを付けた

## 更新後のデバッグ (2026-12-25)
- **直した不具合**
  - GLM の分布族を変えても前のリンク関数が残り、二項に対数リンクが使われることがあった。分布族の標準のリンクから始める
  - GEE の「尺度を固定」が効いていなかった (名前に点を含む設定。`src/generated/dotted-names.js`)
  - 設定が足りないときに、計算エンジンの内部のエラーがそのまま出ていた。直す所を示す文にした
  - 多変量解析、t 検定、ノンパラメトリック検定の入力の問題が英語で出ていた (`src/i18n/input-problems.js`)
  - 欠損のある列の平均などが説明なしの NaN になっていた。理由を添え、例では欠損を除く設定にした
  - 経験分布関数の結果がコードの文字列だった。表にした
  - データを使わない分析が、データを変えると「古い」になっていた
  - 予測の比較で周期や学習期間が足りないとき、どのモデルに何が足りないかを示す
  - 標準誤差がすべて同じだと、補完の計算が内部エラーで止まっていた。側を選ぶよう案内する
  - 測定値が 1 つもない列の管理図が、NaN だけの図になっていた。エラーにした
  - 生存時間の上限に 0 を入れたときの文を直した
- **確かめた範囲**
  - 前の版で保存した作業 (34 種類の分析) は、すべて開けて、設定が残り、計算し直せる。値が同じかまでは比べていない
  - 関数ごとの画面の選択肢を 1 つずつ変えて、新旧で比べた (新 2973 通り)。更新で新しくエラーになるのは、`confintRma` の GENQ (その種類のモデルが要る) と、出さないことにした `glmnet` の multinomial だけ
  - 専用画面の設定 約 260 通り。時間の都合で、ets・時系列の交差検証・予測の比較の一部の設定は変えていない
  - 専用画面の例を 8 通りの極端なデータ (全部同じ値、3 行、1 行、行なし、欠損、群が 1 つなど) で 272 通り実行した。画面が壊れるものはない。ARIMA・TSLM と時系列の交差検証の例、予測の比較の ETS の例は除いた
  - グラフ 37 種類の設定 765 通り。壊れた図はない
  - 全 740 分析の例 745 個を、`78497c99` の画面で読み込んで実行した。エラーは 0
- **直していないもの**
  - 予測の比較の ARIMA の例は、1 回の計算に 20〜40 秒かかり、計算は画面と同じスレッドで動く (Worker なし) ので、その間は操作できない。1.47.0 でも同じ。くり返すと自動テスト用のブラウザではページが落ちることがあるが、Chrome と Edge では 7 回続けて落ちなかった
  - 「計算できませんでした」の下に、計算エンジンの英語の理由が出る場合がまだある (例: `grouping factor must have at least 2 levels`)
  - 二項の対数リンクは、係数が見つからずエラーになるデータがある (R と同じ)
- **手動 QA が残る**: 足した文の日本語と英語以外は、母語話者の確認を受けていない。E2E 全件は流していない (push 後の CI)

## 計算を裏で行う・補完とべき変換・エラーの理由の翻訳 (2026-12-25)
ユーザーの指示 (「1, 2, 3 全て実行せよ」)。Issue #20 の要望は採用され、rStats.js 1.49.3 に入る予定 (未公開)。Studio で変えることはない。

- **計算を画面の裏で行う** (仕様書 §52、`docs/ARCHITECTURE.md`): 予測の比較の ARIMA の例は 25 秒ほどかかるのは同じだが、その間も操作でき、中止できる
  - 全 740 分析の例 745 個を Worker のビルドで実行し、前の結果と文字単位で比べた。数値の違いは乱数を使う分析と、`kmeans` の並び順だけ
  - 比べて見つけた不具合: 推定周辺平均の系統 5 つの図が消えていた。区間を計算の側で求めて直した
  - E2E で見つけた不具合: カードの再実行の直後に別のカードを開くと、計算が黙って取り消されていた。続けるように直した
  - 記録の ARIMA の例が時間切れで「結果が出ない」となったのは、点検の道具の待ち時間 (40 秒) を超えたため。単独では 25 秒と 10 秒で終わる
- **新しい列を作る**: 「欠損値を埋める」(6 つの方法) と、Box–Cox・Yeo–Johnson 変換。値は `docs/IMPUTATION_AND_POWER_TRANSFORM.ja.md` の R の値と一致
- **英語の理由**: 計算エンジンのエラーを 27 種類の理由に分け、8 言語で出す。計算エンジンのソースにあるエラー文 約 3,700 のうち、当てはまるのは 6 割ほど (初めの 18 種類で 4 割、同じ日に 9 種類を足した)。残りの多くは内部の引数の検査で、これまでどおり一般的な文と英語の詳細を出す
- **手動 QA が残る**: 足した文の日本語と英語以外は、母語話者の確認を受けていない。補完の画面を目で見たのは日本語 (1280px) とドイツ語 (390px)

## 残っていた不具合 5 件の修正 (2026-12-25)
ユーザーの指示 (「残りの不具合を見てゆきましょう」、案と順番は承認済み)。仕様書 §53。

- **直したもの**
  - Excel の日付の列に文字が混じると、日付が番号 (45297) になっていた。時刻だけの列が 1899 年の日時になっていた (`src/services/xlsx-dates.js`)。1904 年から数えるファイルも確かめた
  - 同じ距離の相手がいる最近傍マッチングで、実行のたびに組が変わっていた (`src/generated/run.js`)
  - 文字の「NA」が、知らせずに欠損になっていた。知らせて、文字として読み直せるようにした (ファイルの結合でも同じ)
  - 最後の行で Enter を押すと空の行が増えていた
- **もう起きないと確かめた記録**: 診断精度の例の行と列 (感度 0.90・特異度 0.80 で説明と一致)、自己相関の「欠損値」の見出し、0/1 の群の折れ線の凡例、3 週間の件数の図の日本語の目盛り
- **調べて分かったこと**: SPSS・Stata の日時と SPSS の時刻は正しく読める (SAS の日時は未確認)
- **確認**: 単体テスト 1,012 件。E2E は新しい `data-as-meant.spec.js` 4 件と、関係する spec。全件は push 後の CI。2 万行の Excel で、読み込みは約 0.8 秒長くなる (日付と文字の混じる列があるとき)
- **手動 QA が残る**: 足した文の日本語と英語以外は、母語話者の確認を受けていない。取り込みの画面を目で見たのは日本語 (1280px) とドイツ語 (390px)

## 文字コード・日付の単位・数値の列の日付 (2026-12-25)
上の 5 件の後に見つけた 3 つ。ユーザーの承認済み。文字コードの決め方はユーザーの案 (英語の画面では選択、各国語の画面ではその言語)。仕様書 §53。

- 韓国語・中国語の CSV が、日本語の文字コードと取り違えられて文字化けしていた (`src/services/file-encoding.js`)
- 「日付を数で読む」の単位が、日付の列だけ Excel は秒、ほかは日だった。日にそろえた。保存した作業の値は変わらない
- Excel の数値の列に日付が混じったときの知らせが、英語の警告だけだった。8 言語で、セルの場所と直し方を出す。ファイルの結合でも同じ
- **確認**: `51a8a348` (5 件の修正) の CI は全件成功。この 3 つは、単体テスト 1,018 件と、関係する E2E 12 件 (`data-as-meant`・`data-reshape`) が成功。その E2E は、終わった後にテスト用のプロセスが終了せず強制終了された (テスト自体はすべて成功)
- **手動 QA が残る**: 足した文の日本語と英語以外は、母語話者の確認を受けていない。繁体字 (Big5) の CSV は、中国語の画面では簡体字として読んで化けることがある。詳しい設定で `big5` を指定する

## 見ていなかった 3 か所の点検 (2026-12-25)
ユーザーの承認済み。どれも不具合は見つからず、コードは変えていない。`ef523642` の CI は全件成功 (E2E 383 件)。

- **計算で作った列があるときの連続編集**: 「2 倍」「平均との差」「作った列からさらに作った列」の 3 つを置き、入力・消去・並べ替え・行の追加と削除・元に戻すをランダムに 215 手続けた。毎回、打った値、計算し直した値、画面の表示が一致した。まとめた貼り付け、計算エンジンの読み込み前の編集も正しい。0.4 秒以内に続けた変更は「元に戻す」1 回でまとめて戻る (決めたとおりの動き)
- **表の画像とレポート**: 論文向けの表のある 7 分析の例の表 17 個を、英語・日本語・ドイツ語で照合。SVG と CSV の文字は画面と一致し、文字のはみ出しと重なりはない。PNG は大きさだけを確かめた。レポートの表・出力・図も画面と一致。Table 1 は、印・SMD・範囲・中央値・狭い列に変えて、SVG・CSV・HTML を同じ 3 言語で照合
- **SAS の日時**: R の haven で作った XPT と SAS7BDAT で、日付 21・日時 12・時刻 9 の書式を読み、元の値と一致。SAS 自身が書き出したファイルでは確かめていない

## 結果の列 段階 1: 分析の結果を列としてデータに加える (2026-12-25)
ユーザーの承認済みのプラン。段階 2 (この分析で使う行) と段階 3 (仕様書などの文書) は、まだ。

- **できること**: クラスター分析 (k-means・階層) の番号、主成分得点、Grubbs 検定の外れ値の印を、結果の下の「列としてデータに加える…」から新しい列にする。1 回の変更なので、元に戻せる。セルは直接直せない
- **もとの結果との関係**: 値は自動では変わらない。列の詳細に、今の結果と同じか、違うか、もとの記録が古いか、なくなったかを出す。違うときは「列を更新する」で入れ替える。もとの分析がその列を使っているときは更新しない
- **作り**: `src/analyses/result-columns.js` (値の宣言と状態)、`ResultColumnsDialog.vue`、`useDatasetEditing.js` の `addResultColumns`・`updateResultColumn`。行は記録に残した入力の `__rowId` でたどる
- **あわせて直した不具合**: 新しい列を作っても、データシートがその列まで動いていなかった (「新しい列を作る」でも同じ)。表の準備が終わる前にスクロールしようとしていた (`Worksheet.vue`)
- **確認**: 単体テスト 1,026 件と、関係する E2E 11 ファイル 81 件が成功。クラスターの番号と主成分得点は、計算エンジンを直接呼んだ値と一致。画面を目で見たのは日本語 (1280px、明るい配色) とドイツ語 (390px、暗い配色)。E2E 全件は push 後の CI
- **手動 QA が残る**: 足した文の日本語と英語以外は、母語話者の確認を受けていない

## 結果の列 段階 2: この分析で使う行 (2026-12-25)
- **できること**: 分析の設定の、実行ボタンの上の「この分析で使う行」に条件を書くと、その分析だけに効く。データの「行の絞り込み」とは「両方に当てはまる行」で重ねる。データを読まない分析と直接入力には出さない
- **作り**: 設定 `analysisRowFilters` (`{ 分析の ID: 式 }`)、`src/services/analysis-rows.js`、`AnalysisRowsField.vue`。記録は `dependencies.rowCondition` に条件を持ち、署名に加える。条件のない記録の署名は前と同じ
- **計画から足した点**: 記録を開いたときに戻すのは、その記録の分析の条件だけにした。設定を丸ごと戻すと、ほかの分析に書いた条件が気づかないうちに消えるため。検定のウィザードから開いた分析では、条件を空にする (ウィザードはすべての行を見て案内するため)
- **確認**: 単体テスト 1,035 件が成功。関係する E2E 14 ファイル 107 件も成功 (全件は push 後の CI)。目で見たのは日本語 (1280px、明るい配色) とドイツ語 (390px、暗い配色)
- **手動 QA が残る**: 足した文の日本語と英語以外は、母語話者の確認を受けていない

## 結果の列 段階 3: 見出しの印と文書 (2026-12-25)
- **見出しの印**: 「もとの結果と違う」が列の詳細にしか出ていなかった。2026-12-17 の決定のとおり、データシートの見出しにも出す (印が注意の印に変わる)
- **文書**: 仕様書 §54、`RESULT_COLUMNS_PLAN.ja.md` (実装済みと、計画から変えた点)、`ARCHITECTURE.md`、`ADDING_AN_ANALYSIS.md`、`DEVELOPMENT_PLAN.md`、`HANDOFF.md`。補完とべき変換の「画面はまだない」という古い記述も直した
- **確認**: 単体テスト 1,035 件と、関係する E2E 5 ファイル 40 件が成功。見出しの印を目で見たのは日本語 (1280px、明暗の配色)。E2E 全件は push 後の CI
- **push 後の CI (`8815378a`)**: E2E が 17 件失敗した (369 件は成功)。「この分析で使う行」の欄に、折りたたみ設定と同じクラス名 `more-options` を付けたため、テストの探す要素が 2 つになっていた。動作の不具合ではない。クラス名を外し、失敗のあった `dashboard` (141 件) と `fields` (6 件) は手元で全件成功

## 傾向スコア解析 段階 1: マッチング、重み付け、バランス (2026-12-25)
ユーザーの承認済みのプラン。段階 2 (アウトカムの比較) と段階 3 (結果の列と仕様書などの文書) は、まだ。

- **できること**: 分析の一覧の「傾向スコア解析」で、処置の列と共変量を選び、マッチング (ATT・ATC、1 対複数、キャリパー) か重み付け (ATE・ATT・ATC・ATO、4 つの求め方、安定化、上限) をして、調整の前と後のバランスを見る。例は `propensity-older`
- **結果**: 人数、標準化差と分散比、2 群の背景 (平均・割合)、重みの要約、傾向スコアの範囲の表と、バランス・傾向スコアの分布の図。標準化差 0.1 以上に印を付け、「合意された基準はない」と添える
- **止める場合**: 1 つの共変量だけで 2 群が分かれる、全員が同じ値、組み合わせで群が決まる、組ができない、ATO を求められない方法。どれも原因の列や直し方を書く
- **作り**: `src/analyses/propensity/`。使える行・短い列名・項目名はバランスの図と共通 (`src/services/propensity.js`)。相手を選ぶくじの種は固定。行の順で相手が決まるので `rowOrderSensitive`
- **ReactiveStat から取り入れたもの**: 群ごとの背景の前後の表、0.1 以上の数の前後、重みの上限を割合で選ぶ形、群が分かれる共変量の名指し。変動係数や最大の重みの目安は出典を確かめられないので、値だけを出す
- **文献**: Crump ほか (2009) の 0.1〜0.9 は、検索結果に出た要旨の説明で確かめた。原文は読んでいない
- **確認**: 単体テスト 1,049 件が成功。組・重み・バランス・要約は、計算エンジンを直接呼んだ値と一致。関係する E2E 9 ファイル 187 件も成功 (全件は push 後の CI)。目で見たのは日本語 (1280px、明るい配色) とドイツ語 (390px、暗い配色)
- **手動 QA が残る**: 足した文の日本語と英語以外は、母語話者の確認を受けていない

## 傾向スコア解析 段階 2: アウトカムの比較 (2026-12-25)
- **できること**: 同じ画面の「比べる結果 (アウトカム)」で、数値 (平均の差)、2 値 (オッズ比)、生存時間 (ハザード比) を選ぶと、調整の前と後の比較が出る。初期値は「まだ比べない」。例は `propensity-survival`
- **計算**: マッチングは組をクラスタにした分散、重み付けはロバスト分散。2 値のマッチングでは、集団全体のオッズ比を主に出し、組の中での比較 (条件付きロジスティック回帰、Mantel–Haenszel) を別の表に並べて、違いを書く
- **欠損**: アウトカムが欠けた人も傾向スコアの計算には使う。組と重みは変わらない。欠けた人数と、だれかが欠けた組の数を書く
- **止める場合**: アウトカムが処置や共変量と同じ列、値が 3 種類以上、負の時間、片方の群が 2 人未満、全員が同じ値。片方の群でイベントが 0 件などのときは止めず、比だけを「求められない」とする
- **作り**: `src/analyses/propensity/outcome.js`。設定は `ps` で始まる 8 つ
- **確認**: 推定値・区間・p 値を R 4.5.2 (survival、sandwich、lmtest、survey、WeightIt) と 42 通り照合し、相対差は最大 1.2e-13。マッチングの組そのものは計算エンジンのものを R に渡したので、この照合の対象ではない。単体テスト 1,055 件が成功。関係する E2E は、`propensity` など 8 ファイル 47 件が成功。`dashboard` 141 件は、4 並列で 136 件が成功し 5 件が失敗、その 5 件は 1 並列で 2 回ずつ流して全部成功した (PC の休止明けの高負荷の影響とみているが、確定ではない。全件は push 後の CI)。目で見たのは日本語 (1280px、明るい配色) とドイツ語 (390px、暗い配色)
- **手動 QA が残る**: 足した文の日本語と英語以外は、母語話者の確認を受けていない

## 傾向スコア解析 段階 3: 結果の列と文書 (2026-12-25)
- **できること**: 結果の下の「列としてデータに加える…」から、傾向スコア、マッチした印、組の番号、重みを列にできる。`matched_psm == 1` を「この分析で使う行」に書くと、組になった人だけでほかの分析ができる
- **作り**: 共変量に文字の列があるので、使った行は「数がそろった行」でなく、計算が結果に残した位置からたどる (`result-columns.js` の `places`)。使わなかった行の値は `elsewhere` で決める
- **計画から足した点**: 組にならなかった人の `weight_psm` は、0 でなく欠損にした。0 の重みがあると、重み付きの Cox 回帰が止まるため
- **文書**: 仕様書 §55、`PROPENSITY_SCORE_PLAN.ja.md` (実装済みと、変えた点)、`RESULT_COLUMNS_PLAN.ja.md`、`ARCHITECTURE.md`、`ADDING_AN_ANALYSIS.md`、`DEVELOPMENT_PLAN.md`、`HANDOFF.md`
- **確認**: 欠損・行の絞り込み・並べ替えがあるデータで、列の値が計算エンジンを直接呼んだ値と一致し、正しい行に入る。単体テスト 1,057 件が成功。関係する E2E は、`propensity` 5 件を含む 48 件が成功 (`propensity` の 1 件はテストの書き方を直した後)。`dashboard` 141 件は、同時に流したとき 136 件が成功し 5 件が失敗、その 5 件は負荷を下げて流し直すと成功した。全件は push 後の CI。目で見たのは日本語 (1280px、明るい配色) とドイツ語 (390px、暗い配色)
- **前からある問題 (直していない)**: 起動の直後、データシートの準備が終わる前に「行を追加」を押すと、何も起きずに無視される (`Worksheet.vue` の `insertRow`)。PC が重いとき、`dashboard` の「行を追加」を使うテストが失敗する。CI が成功した `27859e79` でも、同じ負荷で同じように失敗した (128 回中 30 回、今の版は 40 回)。ページのスクロールのテスト (4371 行) も、高負荷では両方の版で失敗する (原因は未特定)
- **手動 QA が残る**: 足した文の日本語と英語以外は、母語話者の確認を受けていない

## 無視される操作と、描画中のエラーの修正 (2026-12-25)
- **行の追加**: データシートの準備が終わる前に「行を追加」を押すと無視されていた。準備ができてから、押した回数だけ加える (`Worksheet.vue`)。待つ間に別のデータへ変わったら加えない
- **回帰の診断図**: ARIMA、ETS、主成分分析、クラスター分析、判別分析、対応分析、MDS、2 値のメタ解析でも描こうとして、画面の描画中にエラーになっていた。回帰だけにした (`AnalysisResultsPanels.vue`)
- **計算に失敗した記録**: 結果が空のまま結果画面を描こうとして、エラーになっていた (`App.vue`)
- **テスト**: `dashboard` の全テストで、描画中のエラーがないことを確かめる。ページのスクロールのテストは、概要の図が描かれるのを待つようにした
- **訂正**: 傾向スコア解析 段階 3 に「前からある問題 (直していない)」と書いた 2 つは、これで直した。段階 2 の報告で「結果の表や図を作れなかった警告」としたものは、上の描画中のエラーだった
- **確認**: 足した確認は、直す前の版で失敗し、直した版で成功する。`dashboard` 142 件、関係する E2E 5 ファイル 31 件、単体テスト 1,057 件が成功。E2E 全件は push 後の CI

## 結果の列を、回帰などに広げる (2026-12-25)
- **足した分析**: 線形回帰、一般化線形モデル、Cox 回帰、判別分析、多次元尺度法、時系列の分解。対応分析は、座標が分類ごとの値なので入れていない
- **作り**: 残差などは計算のときに `src/analyses/row-values.js` で求め、使った行の位置と一緒に結果へ入れる。前に保存した記録では、計算し直すとボタンが出る
- **気を付けた点**: 重み 0 の行では、てこ比などの長さが短い。欠損の扱いが `exclude` で重み 0 の行もあると、計算エンジンがてこ比などを返す位置がずれる。どちらも `rowValues()` で正しい行に合わせる
- **照合**: 欠損、行の絞り込み、文字の列、重み 0、時間の順の入れ替えを混ぜたデータで、R 4.5.2 の 21 種類の値と一致 (相対差 1e-6 以内。`tests/fixtures/row-values.json`)
- **確認**: 単体テスト 1,064 件、`result-columns` と `propensity` 9 件、関係する E2E 4 ファイル 36 件が成功。`dashboard` は 142 件中 141 件が成功し、残る 1 件 (古い保存の引っ越し) は、起動直後の処理を待たずに見ていたテストの不備だった (前の版でも 12 回中 10 回失敗)。待つように直し、12 回とも成功。E2E 全件は push 後の CI
- **目視**: 日本語 (1280px、明るい配色) の 5 つの分析と、ドイツ語 (390px、暗い配色) の 4 つの分析。日本語と英語以外の新しい文は、母語話者の確認を受けていない

## 直接入力 第 2 段階: 平均・SD・人数 (2026-12-25)
- **できること**: 「表の種類」の「平均・SD・人数」に 1 行 1 群で入れると、1 群は決めた値との t 検定、2 群は t 検定と Cohen の d、3 群以上は分散分析と多重比較が出る。決まりは仕様書 §37
- **作り**: 表は `directTable` の種類の 1 つ (`means`)、分析は `src/analyses/summary-means/`。同じ平均・SD・人数を持つ仮のデータを作り、データの列からの分析と同じ関数に渡す。仮のデータは結果に入れない
- **計画から変えた点**: 表の部品は新しく作らず、件数の表 (`CountTable.vue`) を広げた。セルの移動や貼り付けが同じになるため。貼り付けの画面だけは別 (`PasteSummaryDialog.vue`)
- **見つけて直した点**: 件数のセルを入力中のまま表の種類を変えると、その値が新しい表に入った
- **照合**: R 4.5.2 で元のデータから計算した t 検定 (1 標本、Welch、Student、片側)、Cohen の d、分散分析 2 種類、Tukey、Games–Howell と一致 (`tests/fixtures/summary-means.json`)。d の信頼区間は 2026-12-26 に照合した (R の `effectsize::cohens_d` 1.0.3 と、非心 t 分布を R の標準関数で解いた値。2 群の 95 %・99 % と 1 群の 90 % で、差は 3e-8 以内)
- **確認**: 単体テスト 1,073 件、`dashboard` 142 件、`direct-entry` 7 件が成功。ほかの関係する E2E 5 ファイルは 41 件中 39 件が成功し、残る 2 件 (`fields`、`notebook-states`) は、画面の撮影と `dashboard` を同時に流していた間の時間切れで、負荷を下げると成功した。`dashboard` などは、表の列の幅と説明の文を直す前の版で流した。E2E 全件は push 後の CI
- **目視**: 日本語 (1280px、明るい配色) とドイツ語 (390px、暗い配色)。日本語と英語以外の新しい文は、母語話者の確認を受けていない

## 直接入力 第 2 段階: 件数と総数 (2026-12-26)
- **できること**: 「表の種類」の「件数と総数」に 1 行 1 群で入れると、2 群以上は分割表の検定と比・差、1 群は決めた割合との正確二項検定が出る。決まりは仕様書 §37。これで第 2 段階は終わり
- **作り**: 表は `directTable` の種類の 1 つ (`events`)。`countsOf()` で「あり・なし」の表に直し、今の分割表の計算に渡す。1 群は `src/analyses/contingency/one-proportion.js` で、設定は度数の分析の検定と共用する
- **貼り付け**: 平均の表と同じ画面 (`PasteSummaryDialog.vue`) で、種類ごとに読み方を変える。割合と「なし」の列は取り込まない
- **見つけて直した点**: 平均の表の貼り付けで、「5.2 (4.1, 6.3)」のような信頼区間のセルを群の名前と読んでいた。読めないセルとして知らせるようにした
- **照合**: R 4.5.2 の正確二項検定 (両側・片側)、N−1 カイ 2 乗検定、カイ 2 乗検定、Fisher の正確検定、傾向の検定、リスク比の信頼区間と一致 (`tests/fixtures/event-counts.json`。Fisher は R の探索の精度に合わせて 0.1 % まで)
- **確認**: 単体テスト 1,079 件、`dashboard` 142 件、`direct-entry` 9 件を含む関係する E2E 6 ファイル 50 件が、すべて最後の版で成功。E2E 全件は push 後の CI
- **目視**: 日本語 (1280px、明るい配色) とドイツ語 (390px、暗い配色)。日本語と英語以外の新しい文は、母語話者の確認を受けていない

## 傾向スコア解析の作り込み 1: R との照合、リスク差・リスク比、重みの図 (2026-12-26)
- **きっかけ**: 「PSM はしっかり作りこめましたか」「IPTW は」という問い。足りない所を 3 回に分けて足す (次は 2 乗の項と交互作用、その次が調整後の生存曲線)
- **照合**: 組 36 通りと重み 260 通りが R 4.5.2 と一致。ReactiveStat の例題とも見比べた。結果は `docs/PROPENSITY_SCORE_PLAN.ja.md`、期待値は `tests/fixtures/propensity.json`
- **できること**: 2 値のアウトカムで、リスク差・リスク比・オッズ比を調整の前と後で並べる。重み付けでは、重みの分布の図が出る。組が行の順で決まることを、人数の表の下に書く
- **計算**: 今までのオッズ比と同じ関数と分散で、モデルの族だけを変える。片方の群でイベントが 0 件のときは、リスク差だけを出す。前に保存した記録は、オッズ比だけの表のまま開ける

## 傾向スコア解析の作り込み 2: 足す項、調整後の生存曲線、依頼の案 (2026-12-26)
- **できること**: 共変量の下の「モデルに足す項」で 2 乗と組み合わせを選べる (設定 `psTerms`)。生存時間では、生存時間の中央値の表と、調整の前と後の生存曲線が出る
- **作り**: 項は計算のときに列にして渡す (`addedColumns()`、`src/services/propensity.js`)。曲線は結果専用の図の種類 `steps`。前に保存した記録は、曲線なしのまま開ける
- **照合**: 足す項のある重み (4 つの求め方) と組、生存率・中央値・区間が R 4.5.2 と一致 (`tests/fixtures/propensity.json`)
- **rStats.js への依頼の案**: `docs/RSTATS_REQUEST_WEIGHTED_INFERENCE.ja.md`。まだ渡していない
- **確認 (作り込み 1・2 とも)**: 単体テスト 1,088 件、`dashboard` 142 件、`propensity`・`presets`・`result-columns`・`fields` 31 件が成功。画面は日本語 (1280px、明) とドイツ語 (390px、暗) を目で見た。日本語と英語以外の新しい文は、母語話者の確認を受けていない

## 差の大きさ (d、η²、ω²) と VIF (2026-12-26)
- **きっかけ**: ほかの手法も ReactiveStat と比べて、足りない機能を足す (ユーザーの指示)。最初に、専用画面の表になかったものから埋めた
- **できること**: t 検定に Cohen の d、分散分析に η² と ω²、線形回帰・一般化線形モデル・Cox 回帰に VIF の表が出る。決まりは仕様書 §34
- **照合**: R 4.5.2 の `effectsize` 1.0.3 と `car::vif` に一致 (`tests/fixtures/effects-and-inflation.json`)
- **確認**: 単体テスト全件が成功。関係する E2E 8 ファイルは 189 件中 187 件が成功し、残る 2 件は表の数の期待値が古かったため直した

## 差の差分析 (2026-12-26)
- **できること**: 新しい専用の画面。決まりは仕様書 §56
- **ReactiveStat から変えた点**: 時期を「介入時点を 0 とする整数」に直させず、年や文字のまま使って、始まった時期を選ぶ。介入前の群の比較は、p 値でなく標準化差にした
- **照合**: 効果、クラスターロバストと HC1 の誤差、時期ごとの差が R 4.5.2 (`sandwich`、`lmtest`) と一致 (`tests/fixtures/did.json`)
- **例のデータ**: 合成データ `clinic-programme-years`
- **目視**: 日本語 (1280px、明) とドイツ語 (390px、暗)。日本語と英語以外の新しい文は、母語話者の確認を受けていない

## サブグループ解析 (一般化線形モデル) と、追跡の途中で変わること (Cox 回帰) (2026-12-26)
- **できること**: ロジスティック回帰などで、サブグループごとの比、森林図、交互作用の検定が出る。Cox 回帰で、移植のように途中で始まることを調べられる。決まりは仕様書 §45
- **作り**: サブグループの処理を Cox 回帰から `src/analyses/subgroups.js` に移して共用した。時間とともに変わる列は `src/analyses/coxph/changes.js`
- **照合**: R 4.5.2 の `glm`・`confint`・`anova`、`survival::tmerge`・`coxph` と一致 (`tests/fixtures/glm-subgroups.json`、`cox-changes.json`)。人ごとのロバスト誤差は `id` で渡す (この版の計算エンジンは、式の形の `coxph` で `cluster` を受け取らない)
- **目視**: 日本語 (1280px、明) とドイツ語 (390px、暗)。日本語と英語以外の新しい文は、母語話者の確認を受けていない

## ロバスト標準誤差と修正ポアソン回帰 (2026-12-26)
- **きっかけ**: ReactiveStat にある修正ポアソン回帰が Studio でできなかった。決まりは仕様書 §45
- **作り**: `src/analyses/robust-errors.js` を線形回帰・一般化線形モデル・サブグループ解析で共用する。設定は `regressionErrors`・`regressionClusterVariable`・`glmErrors`・`glmClusterVariable`
- **照合**: R 4.5.2 の `sandwich` (HC0〜HC3、`vcovCL`) と `lmtest` に一致 (`tests/fixtures/robust-errors.json`)
- **確認 (サブグループ・途中の変化も合わせて)**: 単体テスト 1,112 件が成功。`dashboard`・`fields`・`presets`・`result-columns` 165 件はロバスト標準誤差を入れる前の版で成功し、入れた版では `dashboard`・`fields`・`new-figures`・`test-wizard` の 174 件が成功 (`presets` は未実行)
- **残る点**: 推定周辺平均には通常の標準誤差を使う (計算エンジンに分散を渡す所がない)。表の下にそう書く

## 偏相関 (2026-12-26)
- 相関の画面に「影響を除く列」を足した。数値とカテゴリの列を選べる。ピアソンとスピアマンだけで、ケンドールでは出さない
- 係数は計算エンジンの `partialR`、検定は線形回帰の t 検定から取る (`src/services/partial-correlation.js`)。同じ行での、除く前の値も並べる
- **照合**: R 4.5.2 の `lm` の残差の相関と t 検定に一致 (`tests/fixtures/partial-correlation.json`)
- **確認**: 単体テスト 1,116 件と、相関・入力欄の E2E 9 件が成功。目視は英語 (1280px、明) の結果だけ。日本語と英語以外の新しい文は、母語話者の確認を受けていない

## 正準相関分析と多重対応分析 (2026-12-26)
- **きっかけ**: ReactiveStat にあり、Studio の画面になかった。決まりは仕様書 §57
- **作り**: 次元ごとの検定は、対角の平方和を計算エンジンの多変量分散分析の要約に渡して出す
- **照合**: 正準相関は R 4.5.2 の `cancor` と `CCP`、多重対応は `FactoMineR` と `ca` (3 つの求め方) に一致 (`tests/fixtures/multivariate-sets.json`)
- **確認**: 単体テスト 1,122 件と、`presets`・`fields`・`multivariate-sets`・`result-columns`・`new-figures`・`dashboard` の E2E 176 件が成功。目視は英語 (1280px、明) だけ。日本語と英語以外の新しい文は、母語話者の確認を受けていない

## 既にある画面に足した検定 (2026-12-26)
- **きっかけ**: ReactiveStat との比較。層別の分割表 (CMH 検定)、符号検定、ログランク傾向検定、集計データのロジスティック回帰、Bland–Altman のバイアスの検定が画面になかった。決まりは仕様書 §58
- **作り**: `src/analyses/contingency/strata.js`、`src/services/signed-tests.js` (t 検定と Bland–Altman で共用)、`src/analyses/survival/trend.js`、`src/analyses/bland-altman/bias.js`。集計データは、割合を目的変数、総数を重みにして計算する (R の `glm(割合, weights = 総数)` と同じ)
- **照合**: R 4.5.2 の `mantelhaen.test`・`glm`・`wilcox.test`・`binom.test`・`coxph` (スコア検定)・`survdiff`・`shapiro.test`・`quantile`、`coin` (同順位があるときの正確な p 値)、`sandwich` に一致 (`tests/fixtures/strata-signs-trend.json`・`glm-grouped.json`・`bland-altman-bias.json`)
- **R と違って見える所**: 50 組未満で同順位や差 0 があると、R 4.5 の `wilcox.test` は近似の p 値を出す。計算エンジンは正確な p 値を出し、`coin` と一致する
- **確認**: 単体テスト 1,134 件が成功。目視は日本語 (1280px、明) とドイツ語 (390px、暗)。日本語と英語以外の新しい文は、母語話者の確認を受けていない

## 適合度検定、カテゴリの判別分析、検定に添える効果量 (2026-12-26)
- **きっかけ**: ReactiveStat との比較の続き。比べた結果の全体は `docs/REACTIVESTAT_COMPARISON.ja.md`、画面の決まりは仕様書 §59
- **作り**: `src/analyses/frequencies/goodness.js`・`table.js`、`src/analyses/multivariate/discriminant.js`、効果量は `src/services/contingency.js` と `src/analyses/group-comparison/nonparametric-table.js`
- **照合**: R 4.5.2 の `chisq.test`、`MASS::lda` (係数は軸の向きを除いて一致、判別した群と 1 個抜きの判別は全件一致)、`effectsize` の `rank_biserial`・`rank_epsilon_squared`・`cramers_v` に一致
- **互換**: 判別分析の数値の列は、番号で表したカテゴリでも今までどおり量として扱う。前の記録の結果を変えないため
- 日本語と英語以外の新しい文は、母語話者の確認を受けていない
- **確認**: 単体テスト 1,142 件、関係する E2E 233 件 (`dashboard` を含む) が成功。目視は日本語 (1280px、明) とドイツ語 (390px、暗)。E2E の全件は、push した後の CI で確かめる

## 重み付けの信頼区間の依頼を送った (2026-12-26)
- ユーザーの決定で、`numero-uno-jpn/claude-code-work` の Issue #30 (macmini.local 宛て) に送った。返事待ち
- 送る前に R の期待値を広げた (重み 4 種、対象 4 つ、gaussian・binomial・quasipoisson・Cox)。補正すると必ず狭くなるわけではなく、ATT のハザード比ではわずかに広くなる
- アプリのコードは変えていない
- 夜の 6 コミットと合わせて `e3498b35` まで push し、CI は全件成功 (E2E 416 件)

## 図の値を R と照合した (2026-12-26)
- **範囲**: ヒストグラム (区切り 4 通り、密度、正規曲線)、密度とリッジライン、経験分布、Q–Q、箱ひげ (ひげ 2 通り、ノッチ、外れ値)、平均・中央値と区間、棒の平均・合計、ヒートマップの中央値、散布図の直線・信頼帯・予測帯・平滑化・確率楕円、日付の傾向線 6 通り、月と週の件数、相関図 (欠損ありを含む)、ROC、3 次元の直線と楕円体、マッチング前後のバランス (ATT・ATC・ATE)
- **データ**: 60 行、欠損・同順位・外れ値・群あり。期待値は R 4.5.2 (`stats`・`graphics`・`car`・`pROC`・`Matching`・`cobalt`) で作った (`tests/fixtures/chart-values.json`)
- **結果**: すべて一致した。アプリのコードは変えていない。楕円は、輪郭を多角形で描くので、幅の 0.2 % 以内で比べた
- **条件**: バランス図のマッチングは、同じ人を 2 度使わない (R の `Match` では `replace = FALSE`)。画面には書いていない
- **照合していない**: 等高線図 (Plot が画面上でならす描画の補助で、値を結果として出さない)、Reactive stat の画面との見比べ。件数だけの図 (円、パレート図、流れの図など) は前からある `tests/chart-kinds.test.js` で確かめている
- **確認**: 新しいテスト 11 件を含む単体テスト 1,154 件のうち 1,153 件が成功、失敗 0 件、スキップ 1 件。スキップは前からあるもので、`tests/row-order.test.js` が `data.dataset` 形式の例を読めず、差の差分析 (`did-programme`) の行の順序の確認が動いていない (未修正)

## 行の順序のテストの抜けを直し、rStats.js 1.49.3 に上げた (2026-12-26)
- **テスト**: `tests/row-order.test.js` が `data.dataset` 形式の例を読めるようにした。差の差分析も、行を並べ替えて結果が変わらない。スキップするのは、R のデータをダウンロードできないときだけ
- **更新**: 版の固定と表示 (README、ライセンスの表、プロジェクトの記録、E2E の期待値) だけを変えた。画面と計算の渡し方は変えていない。rstats-ui 0.6.1 は `^1.49.2` なのでそのまま
- **結果が変わりうる分析** (計算エンジンの不具合修正): 平滑化スプライン、ロバスト回帰、競合リスク回帰、GEE、パラメトリックな生存時間回帰、非線形回帰の信頼区間、推定周辺平均 (セルの人数で重み付け)、線形判別分析、Cox 回帰の残差と比例ハザード性の検定。どれも特定のデータのときだけ
- **新しくエラーになるもの**: LOESS の「2 乗を省く説明変数」などに、ない番号を入れたとき。前は黙って無視していた
- **確認**: 単体テスト 1,154 件が成功 (スキップなし)、ビルド成功、関係する E2E 70 件が成功 (うち 38 件は 1 並列)。同じ 38 件を並列で流すと、10 秒の待ち時間に間に合わず、1 回目は 2 件、2 回目は 4 件が失敗した (差の差の 2 件は 2 回とも)。新旧の版で、読み込みと線形回帰の速さに差はない。1 並列 (CI と同じ) ではすべて成功。E2E の全件は push 後の CI で確かめる

## 「例を読み込む」の位置、データを使わない分析、直接入力の例 (2026-12-26)
- **きっかけ**: ユーザーがアプリを操作して出した要望 4 件のうち 3 件。決まりは仕様書 §37・§60。残る 1 件 (ヘルプの見直し) は続けて進める
- **照合**: 直接入力の例 12 個を R 4.5.2 と比べて一致 (`tests/fixtures/direct-examples.json`)。N−1 χ²・Stuart–Maxwell・κ は R で式から計算した
- **目視**: 日本語 (明・高コントラスト) とドイツ語 (暗・390px)。日本語と英語以外の新しい文は、母語話者の確認を受けていない

## 自動生成の画面のヘルプの見直し、段階 1・2 (2026-12-26)
- **済み**: 説明の仕組み (仕様書 §61) と、リンク関数・サンプルサイズと検出力の全 402 欄の説明 (日本語と英語)。片側か両側か、比と差の向き、人数の数え方は、計算エンジンの式を読んで確かめた
- **次**: ユーザーに書き方を見てもらう。その後、6 言語と、残りの 2,315 欄
- **見つけたこと**: 要約値からの優越性・非劣性の標本サイズには、結果に影響しない欄 (「検定の種類」「片側・両側」) が出ている。生存時間の非劣性の計算は「試験群 − 対照群 が限界より大きい」ことを示す式で、ハザードは小さいほどよいため、部品の欄の名前のとおりに入れると向きが逆になりうる。どちらも説明に書き、欄そのものは変えていない

## 自動生成の画面のヘルプ、全欄 (2026-12-26)
- **済み**: ユーザーが書き方を承認した後、残りの全欄を日本語と英語で書き、6 言語に訳した (各 2,611 文)。訳は言語ごとのファイルにし、その言語で表示したときに読み込む。テストで、全欄に説明があること、コード名がないこと、8 言語がそろうことを確かめる
- **途中で見つけた 2 点**: 結果に影響しない欄を 6 画面から隠し、生存時間の非劣性の欄の名前と例を直した (push 済み、`3d90f6ce`)
- **確認していないこと**: 日本語と英語以外は、母語話者の確認を受けていない。訳文で引用した画面の名前が、実際の表示と違うことがありうる
- **残り**: 専用画面・グラフ・Table 1 の説明の点検 (段階 5)。部品と計算エンジンに見つかった点は `docs/rstats-ui/REQUESTS_FORMS.ja.md` §8

## 生存曲線の number at risk と、分析の図を論文向けにする (2026-12-26)
- **きっかけ**: ユーザーの依頼 2 件。number at risk の置き場所 (表示しない・横軸の下・枠の中・図の上) と、図は最初から論文向けにすることは、ユーザーの決定
- **済み**: 仕様書 §62・§63。見直しの一覧と残りは `docs/FIGURE_QUALITY.ja.md`
- **途中で見つけて直した不具合**: ARIMA・ETS・季節分解・予測の交差検証・累積メタ分析・影響分析の図は手書きの SVG で、縦軸に目盛りがなく、保存もできなかった。累積ピリオドグラムの軸に設定欄の文が出ていた。対応分析の「Dimension」が訳されていなかった
- **確認**: 単体テスト 1,170 件が成功。関係する E2E も成功。E2E の全件は push 後の CI で確かめる
- **目視**: 英語 (一部は日本語)、明るい配色。暗い配色・高コントラスト・狭い画面、新しい文の日本語と英語以外は見ていない

## 2026-12-26: 分析の図に、設定領域とリサイズハンドル (計画の段階 1・2)
- 図の区画 `src/components/FigureArea.vue`: 比を保つ図、右 (狭い幅では下) の設定領域、右下のハンドル。比と初めの幅は `src/charts/figure-shape.js`
- 設定は「グラフ」の `ChartOptionsPanel.vue` を使う。出す項目は `src/charts/figure-look.js` (結果の数値の意味を変える項目は出さない)。保存は記録の `figure.looks` (`src/composables/useResultFigure.js`)
- 当てたのは、t 検定などの `ResultFigures.vue` と、生存曲線 (`ResultFigure.vue` を使う)。有意差の線・number at risk・p 値・配色は設定領域へ移した
- 単体テスト 1,177 件と、関係する E2E (figure-area・survival-risk・result-figures) が成功。E2E 全件は流していない
- 残り: ほかの専用の図 (メタ分析・診断など)、複数の図の区画、仕様書 §64

## 2026-12-26: 設定領域とハンドルを、すべての分析の図へ (計画の段階 3・4)
- ハンドルを textarea と同じ斜めの 2 本線にした (ユーザーの決定)
- 専用の図も `ResultFigure.vue` に入れた。設定の読み書きは `useResultFigure.js` の 1 か所。複数の図の区画は設定もハンドルも 1 つ
- 縦に長いフォレストプロットでは、設定が見える所に残る。文字を大きくすると、余白と図の中の名前もそれに合わせる
- 単体テスト 1,177 件、図に関係する E2E 109 件 (12 spec と dashboard の関係分) が成功。E2E 全件は push 後の CI
- 目視: 専用画面の図は、例のデータで英語の画面を撮って見た。日本語・ドイツ語・暗い配色・高コントラスト・幅 390px は一部だけ。自動生成の画面の図と、群の多いデータは見ていない
- 気づいた点 (直していない): 主成分分析は、狭い幅で文字を大きくすると横軸の目盛りが 1 つになり、変数の名前が重なる

## 2026-12-26: 公開先を Cloudflare Pages へ移す準備
- ユーザーの決定: 公開先は Cloudflare Pages (EMUYN LLC の名義)、URL は `https://rstats-studio.emuyn.net/`。前の URL は案内ページにし、保存した作業を取り出せるようにする
- URL の土台を `/rStats-Studio/` から `/` に変えた。開発サーバーは `http://localhost:8770/`
- 案内ページ `moved/index.html` (8 言語。日英以外は母語話者の確認なし)、`public/_headers`、`public/404.html`、CI の公開の部分を作った。手順は `docs/DEPLOYMENT.ja.md`、仕様書 §65
- 単体テスト 1,179 件と、代表の E2E 22 件 (案内ページの 2 件を含む) が成功。E2E 全件は push 後の CI
- CI から Cloudflare への公開、`_headers` と 404 の効き方は、まだ動かしていない (登録の後に試し公開で確かめる)
- 追記: `54ab26b4` を push し、CI は全件成功 (E2E 430 件)。CI の手動実行で、試し用の URL https://preview.rstats-studio.pages.dev/ に公開した。8 言語の表示、t 検定、ブラウザへの保存と再開、サンプルデータ、`.xlsx` の読み込み、`_headers` と 404 を、公開した版で確かめた
- 追記: ユーザーが Cloudflare にサブドメインを登録し、さくらの DNS に CNAME を足した。`https://rstats-studio.emuyn.net/` は証明書ができ、つながる (本番の版がまだないので 404)。`emuyn.net` のほかの行は変えていない
- 追記: ユーザーの決定で、`54ab26b4` を `main` へ反映した (fast-forward)。CI は全件成功 (E2E 430 件) し、https://rstats-studio.emuyn.net/ に公開、前の URL は案内ページに替わった。本番の URL で、8 言語の表示、分析、保存と再開、サンプルデータ、ヘッダーと 404 を確かめた

## 2026-12-26 モデル式ビルダー (段階 1: 専用画面 4 つ)
- ユーザーの依頼。モデル式を、選んで組み立てるモーダル (`src/components/ModelBuilder.vue`) を作り、線形回帰・順序回帰・一般化線形モデル・Cox 回帰の式の欄 (`FormulaField.vue`) に付けた。関係の形、交互作用、切片を選べる。直接書くときも `v1` でなく列の名前で書く
- 式と部品の変換は `src/services/model-formula.js`。保存する設定は、今までと同じ式の文字だけ
- 自動生成の画面の選択欄で、選んでいるものの説明を欄の下に出すようにした (画面の目視はまだ)
- 確認: 単体テスト 1,185 件、`e2e/model-builder.spec.js` 4 件、式を使う既存の E2E 12 件が成功。E2E の全件は未実行
- 残り: 画面の確認 (ユーザー)、自動生成の画面への適用と変量効果、設定の説明の見直し、6 言語 (今は日本語と英語だけで、ほかは英語が出る)、仕様書

## 2026-12-26 モデル式の設定の作り直し (線形回帰の結果まで)
- 上の試作は「使いやすそうに見えない」とのユーザーの指摘で、独立エージェントと議論して作り直した。`ModelBuilder.vue` は消した。決めたことは仕様書 §66
- 設定: `FormulaField.vue` (モデルの内容を文で出し、足すものだけをボタンで足す)、`ModelPartDialog.vue` (1 件だけを決めるモーダル)、文は `src/i18n/model-content.js`。専用画面 4 つに付いている
- 結果: `src/analyses/model-effects.js` (計算はすべて rStats.js の周辺平均・対比・同時検定) と `model-effects-output.js` (表と図)。**今は線形回帰だけ**
- 確認: 交互作用の検定と曲線の検定は、モデルの比較 (`anova`) と一致。ロバスト標準誤差のときの区間は `coefci` と一致 (`tests/model-effects.test.js`)
- 残り: ユーザーの画面の確認、結果の表示を一般化線形モデル・Cox 回帰・順序回帰へ、自動生成の画面と変量効果、設定の説明の見直し、6 言語 (今は日英だけで、ほかは英語が出る)
- R の世界の調べ (2026-12-26 に見た): R コマンダー https://search.r-project.org/CRAN/refmans/Rcmdr/html/linearModel.html 、GAMLj https://gamlj.github.io/glm.html 、mimosa https://joss.theoj.org/papers/10.21105/joss.02116.pdf 、Radiant https://radiant-rstats.github.io/docs/model/regress.html 、ggeffects https://cran.r-project.org/web/packages/ggeffects/readme/README.html
- 追記 (ユーザーがペンギンのデータで試した後): `v1` などの短い名前を、画面・詳しい出力・エラー文・レポートに出さないようにした。`src/services/result-names.js` の `withColumnNames` で、名前を直した結果の写しから文章を作る (文章は後から書き換えない)。前に保存した結果の文章に残る `v1` には、対応表を出す
- 「何を足せばよいか」がわからないとの指摘で、「何を知りたいですか」と研究の例から選ぶ形にした。足す必要がない場合も書く
- 「modelEffects is not defined」は、開発サーバーが書きかけの `run.js` を配っていたため。ファイルを続けて書き換えたときに起きた。見せる前に、8770 が配るコードを照合する
- 確認: 単体テスト 1,193 件 (その後にテンプレート 1 行を直した)、`e2e/model-content.spec.js` 6 件、回帰に関係する dashboard の E2E 19 件が成功。E2E の全件は未実行
- 追記 (ユーザーの指摘): 説明変数が 1 つだと「人や条件によって違うか」が押せず、理由もわかりにくかった。押せるようにし、モーダルで選んだ列が説明変数にも加わるようにした。単体テスト 1,193 件、`e2e/model-content.spec.js` 8 件が成功

## 2026-12-26 モデルの内容の部品を、説明変数を複数選ぶ分析すべてへ
- ユーザーの決定: 個別に作り込まず、汎用の部品にする。設計はサブエージェントに相談した。決めたことは仕様書 §66
- 結果: 一般化線形モデル・Cox 回帰・順序回帰でも、条件ごとの効果 (オッズ比・ハザード比など) と検定、図を出す
- 自動生成の画面 22 種類に `FormulaField.vue` を付けた。違いは `src/generated/model-parts.js` の宣言だけ。10 種類は足すボタンと結果の表・図まで、12 種類は文と式だけ
- 何も足していないときは、保存する設定の `formula` は今までどおり null。足したものがあっても「手書きの式」とは扱わない (`isByHand`)
- 混合モデル: 「くり返しのまとまり」と、変化のしかたが人ごとに違うか
- 確認: 22 種類すべてを例のデータで設定から実行まで動かした。混合モデルの条件ごとの効果は、係数から計算した値と一致 (`tests/model-parts.test.js`)
- 残り: ユーザーの画面の確認、12 種類の結果での答え方、設定の説明の見直し、6 言語 (今は日英だけで、ほかは英語が出る)
- 確認: 単体テスト 1,202 件、関係する E2E 15 spec の 109 件 (1 件は、`v1` を出さない変更で古くなっていた期待を直して流し直した) が成功。E2E の全件は未実行 (push 後の CI)

## 2026-12-26 設定の名前と「どれを選ぶか」の説明
- ユーザーの依頼: 略語の設定は意味が分からず、そうでなくてもどれを選ぶか分からない。決めたことは仕様書 §67
- 自動生成の画面: 338 欄の名前を言葉に直した (日英)。3 択以上で「迷ったら」のなかった欄すべてに書いた。文字や数の並びで入れる欄に入力例を出した
- 専用画面: 「迷ったら」のない 15 種類の欄と、説明のない選択肢に書いた。線形回帰の式の説明に残っていた `v3`、分布族の説明に出ていた関数名を直した
- グラフの設定: 説明がまったくなかったので、統計の意味をもつ欄に、選んだものの説明を出した
- 直した不具合: 構造時系列モデルの「計算の手順」と平滑化スプラインの探索の許容誤差に、同じ名前の別の欄の説明が出ていた
- Table 1 の (i) は読み直し、変える所はなかった
- 確認: 単体テストは、同時に作っている例のデータに関する 17 件を除いて成功。関係する E2E 6 spec の 33 件 (1 件は画面の撮影と重なって失敗し、単独で 3 回流して成功)。E2E の全件は未実行
- 6 言語への翻訳 (Sonnet のエージェント。393 件) を組み込んだ。「モデルの内容」の画面と結果の文も含む。母語話者の確認は受けていない。ドイツ語・中国語・韓国語・フランス語・ポルトガル語の画面を一部だけ目で見た

## 2026-12-26 「例を読み込む」の例を全モデルに用意
- ユーザーの依頼。サブエージェントが作り、訳は Sonnet のエージェント。専用の画面は 43 → 137 個で、選べるモデル・手法・検定のすべてに 1 つ以上ある (`tests/analysis-example-runs.test.js` が確かめる)。自動生成の画面で例のない形は 53 → 8 (理由は `docs/presets/PRESETS_LOG.md`)
- 新しいデータ 15 個は種を固定した合成データ。題と説明は 8 言語 (英語と日本語以外は母語話者の確認なし)
- 例の読み込みで `settingsRestored` を増やし、列と「各カテゴリの割合」を一緒に入れられるようにした。例の一覧は、画面の残りの高さに収める
- 例を動かして見つけた誤りを直した: 多重対応分析の詳しい出力で列の名前が入れ違っていた (`f1910fd6` で入れた誤り。本番には出ていない)。順序回帰・Cox 回帰・MANOVA・判別分析に残っていた `v1` の形の名前。順序回帰の図の凡例が段階の順でなかった
- 確認: 単体テスト 1,279 件、関係する E2E 50 件が成功。式を使う分析の例は、画面でも 1 つずつ動かした。E2E の全件は未実行 (push 後の CI)
- このとき見つけた不具合 (次の節で直した): 混合モデルどうしの比較が必ず失敗する。`modes`・`table`・`unique` は文字の列でエラーになる。`pivotWider` は「値の列」に列名でなく値を渡している

## 2026-12-26 例を動かして見つけた不具合 3 件
- 混合モデルどうしの比較 (`lmerAnova`・`glmerAnova`): rStats.js は同じデータのオブジェクトかどうかで見る。実行のたびに作り直していたので、中身が等しければ前のものを渡す (`src/generated/shared-data.js`。`WeakRef` で持ち、結果が消えればデータも消える)。比較の例も足し、例のない形は 6 つになった
- 数だけを受け付ける欄に文字の列が並んでいた: `modes`・`table`・`unique` のほか、同じ作りの欄が約 180。`fieldVariables` (`form-state.js`) で数の列だけを出す。文字の列の度数は専用の「度数」の画面で数える
- `pivotWider`: 「名前の列」「値の列」に、列の値でなく列の名前を渡す
- 確認: 単体テスト 1,284 件、関係する E2E 19 件 (新しい `e2e/generated-fixes.spec.js` を含む) が成功。E2E の全件は未実行 (push 後の CI)

## 2026-12-26 列の名前だけで計算する (内部の番号 `v3` をやめる)
- ユーザーの指摘: レポートに `v316` が出た。原因は、`age` (v3) のカテゴリ「16」の係数を「316 番目の列」と読んだこと。相談のうえ、`v3` と名前の変換そのものをやめた。決めたことは仕様書 §68
- 線形・順序回帰、一般化線形モデル、Cox 回帰の式を、列の名前で作り、保存し、計算する。番号から名前へ戻す処理と、古い形を読む処理は消した
- 自動生成の画面の `体重.kg.` (重なると `.2` が付く) も、同じエスケープにそろえた
- **ファイルの読み込みで、列の名前が `体重..kg.` に変わっていた**。元の見出しは表示名にだけ残っていた。元の見出しを列の名前にした
- レポート: 記録の ID を消し、設定欄はその分析の設定だけにした (前は全分析の設定と列の ID が出ていた)
- 途中で入れた不具合を E2E で見つけて直した: 起動直後の一般化線形モデルと Cox 回帰で、式が空になっていた
- 画面に出ていなかった古い説明文 (`v1` の案内、7 種類) を消した
- 続き (ユーザーの指摘「すべて直してください」): 差の差分析、傾向スコア解析 (バランスの図も)、判別分析、偏相関、データの変形と集計も、一時的な番号をやめて列の名前で計算する
- **直した不具合**: 差の差分析で、共変量のカテゴリが数字 (16 など) のとき、係数の名前が空欄になっていた。直す前のコードで確かめた。推定値は同じ
- 正則化回帰の図で、係数の数と列の数が合わないとき `x1` と出る恐れがあったので、名前が分からないときは図を出さない
- 自動生成の画面で、列の名前を文字で書く欄 (加える項、`at` など) も、列の名前の変更に付いてくるようにした
- テスト: `column-names-in-runs`・`reshape`・`formula-columns` に追加。R と照合した期待値は変えていない
- 確認: 関係する単体テストと、関係する E2E だけ。全件は、ほかの修正もそろってからまとめて流す (ユーザーの指示)

### 2026-12-27 結果の「保存・コピー」のメニュー (ユーザーの依頼)
- 結果の 3 つのボタンを 1 つのメニューにまとめ、この解析だけのレポートのコピーとダウンロードを足した。仕様書 §69
- レポートの章を作る処理を `ReportBuilder.vue` から `services/report-section.js` へ移し、両方で使う
- テスト: `tests/result-export.test.js`、`e2e/result-export.spec.js` を足し、ボタンを押していた E2E 2 か所を直した。**まだ流していない** (ユーザーの指示で、後でまとめて流す)。Word などへの貼り付けは手動 QA が残る

### 2026-12-27 設定を変えたときの知らせと、操作の記録 (ユーザーの指摘と依頼)
- **不具合**: 結果を出したあとで設定を変えても、何も知らせていなかった。帯はデータが変わったときだけで、設定を比べる処理が初めからなかった (仕様書の「設定が変わった」は未実装だった)。全分析に共通の処理で知らせるようにした。仕様書 §70
- 「保存・コピー」のメニューに、操作の記録のコピーとダウンロードを足した。仕様書 §71
- テスト: `tests/settings-changed.test.js` を足した。**まだ流していない** (後でまとめて流す)。特に、何も変えていないのに知らせが出る分析がないかを、全部の例で確かめる必要がある

### 2026-12-27 ワークシートの見出しの 2 段表示 (ユーザーの依頼)
- 長い名前の列は、名前を上、ミニヒストグラムと並べ替えのボタンを下に置く。仕様書 §72
- テスト: `tests/worksheet-header.test.js` を足した。**まだ流していない**。画面での見え方も未確認

### 2026-12-27 カテゴリの基準を、順序と別に選ぶ (ユーザーの依頼)
- 前は並びの先頭が必ず基準で、「低・中・高」の順のまま「中」を基準にする方法がなかった。「基準」の印を別のカテゴリへドラッグするか、カテゴリを長押しして変える (はじめに各行に選択ボタンを付けたが、ユーザーの指摘で前の見た目に戻した)。並べ替えても基準は変わらない。仕様書 §73
- Cox 回帰には基準と順序の欄がなかったので、同じ部品を付けた (設定 `coxLevels`)
- **直した不具合**: 数字で書いたカテゴリ (1, 2, 3) の条件ごとの効果は、選んだ基準でなく、いちばん小さい数字と比べていた。順序回帰の確率の図は、文字のカテゴリを選んだ順でなく文字の順に並べていた
- 日本語と英語以外の新しい文は、母語話者の確認を受けていない
- テスト: `tests/factor-reference.test.js` を足し、並べ替えの E2E 1 か所を新しい動きに直した。**まだ流していない** (後でまとめて流す)。画面での見え方も未確認

### 2026-12-27 再読み込みで元の状態に戻る (ユーザーの依頼)
- 前は「このブラウザに保存」した作業だけが戻り、実行していない設定は消えていた。開いていた分析・設定・結果・データを、タブごとに自動で控えて戻すようにした。仕様書 §74
- Ctrl+Shift+R では初期状態から始まる (ユーザーの依頼)
- 処理: `composables/useTabState.js`、`services/tab-store.js`。控えは暗号化し、鍵はタブだけに置く
- テスト: `tests/tab-store.test.js`、`e2e/tab-state.spec.js` を足し、再読み込みで作業が消えることを使っていた E2E 1 か所を直した。**まだ流していない** (後でまとめて流す)。同じタブで `goto('/')` を 2 回する E2E は、前の状態から始まるようになるので確かめる

### 2026-12-27 モデルに足すボタンとモデル式を折りたたむ (ユーザーの依頼)
- `FormulaField.vue` の 1 か所の変更で、このモデルの欄を使う全分析に効く。仕様書 §66。E2E の操作 (`openModelMore`) も直した。**テストは流していない**

### 2026-12-27 ウィザードのボタンを分析の選択の画面だけにする (ユーザーの指示)
- 分析を選ぶボタンの横から外した。仕様書 §31。E2E 1 か所を直した。**テストは流していない**

### 2026-12-27 分析を選ばずに閉じたら、表示の切り替えを元に戻す (ユーザーの指摘)
- 「分析」を押して選ばずに閉じると、画面は元のままなのに「分析」が選ばれた状態で残っていた。`App.vue` の `onPickerClosed`。E2E を足した。**テストは流していない**

### 2026-12-27 データを閉じる、テキストファイルに書き出す (ユーザーの依頼)
- 「データを閉じる」: 仕様書 §76。閉じた状態は列 0・行 0 のデータで表し、`validateDataset` の `allowEmpty` で保存だけを通す
- CSV・TSV の書き出しを 1 つの画面にまとめ、保存されないものを示し、JSON を足した: 仕様書 §77
- `tests/text-export.test.js`、`e2e/close-data.spec.js` を足し、`e2e/dashboard.spec.js` の書き出しの操作を直した。**テストは流していない**

### 2026-12-27 貼り付けたデータの形式を自動で見分ける、メニューから「表示」を外す (ユーザーの依頼)
- 「貼り付けて読み込む」が CSV・TSV・JSON を見分ける。仕様書 §78。`tests/pasted-data.test.js` を足し、`e2e/direct-entry.spec.js` に JSON の貼り付けを足した
- 左の「メニュー」から「データの概要」「グラフ」「Table 1」を外した。E2E は中央のボタンを使うように直した。**テストは流していない**
- 「データを読み込む」でも JSON のファイルを選べるようにした (ユーザーの決定)。`e2e/close-data.spec.js` に、書き出した JSON を開き直す確認を足した。**テストは流していない**

### 2026-12-27 絞り込んだ行だけを書き出す (ユーザーの依頼)
- 「テキストファイルに書き出す」に「書き出す行」を足した (`filteredRows`)。仕様書 §77。`tests/text-export.test.js` に足した。**テストは流していない**

### 2026-12-27 大きなデータを開くと画面が止まる (ユーザーの報告)
- 原因: ワークシートが全部の行を一度に画面へ並べていた (45,211 行 × 17 列で約 86 万セル)。ミニヒストグラムと要約も、1 列につき 3〜4 回計算していた
- 直したこと: 仕様書 §79。欠損の確認 (`buildAnalysisDataset`) と再読み込みの控えも、大きなデータで軽くした
- 測った値 (開発サーバー、Chromium。「読み込む」を押してから落ち着くまで): 45,211 行 × 17 列で 34 秒 → 1.8 秒、9,358 行 × 15 列で 7〜14 秒 → 約 1 秒
- 短い操作の確認 (5,000 行): スクロール、キーでの移動、編集、並べ替え、行の追加、元に戻す、検索。20,000 行: 再読み込みでの復元。**テストは流していない**。見出しの下の絞り込みも 5,000 行で確かめた。行の複数削除と貼り付けは、大きなデータでは未確認

### 2026-12-27 すべての分析の結果を表で出す (ユーザーの決定)
- 専用の表のない分析に、結果から自動で作る表を足した (`src/analyses/auto-tables/`)。元の出力は「詳しい出力」として下に折りたたむ。個別に作ったものと理由は仕様書 §75
- 「`toBlocks()` は使わない」という前の決定を、「専用の表のない分析の穴埋めに使う」に改めた (CLAUDE.md、仕様書 §34、計画書、HANDOFF.md)
- 短い Node のスクリプトで確かめたこと: 自動生成の分析 708 個の最初の例のうち 704 個に表ができ、専用画面の例 118 件 (一般化線形モデルと Cox 回帰を除く) のすべてに表ができた。英語・日本語 (自動生成の分析はドイツ語も) で、`undefined` や内部の名前は出なかった
- `tests/auto-tables.test.js` を足し、既存のテストと E2E の期待値を新しい画面に合わせた。**テスト、ビルド、画面の確認はしていない**

### 2026-12-27 変数の組み合わせの格子が、列を増やすと重くなる (ユーザーの報告)
- 原因: 列を 1 つ足すたびに、全部の組み合わせを計算し直して全部の図を描き直していた。点も 1 つずつ SVG の要素だった
- 直したこと: 仕様書 §80
- 測った値 (開発サーバー、Chromium、6 列目を足したとき、続けて止まる時間): 6,497 行で 0.75 秒 → 0.05 秒。45,211 行では、直した後で 0.25 秒 (直す前は測っていない)
- Kendall と平滑化の計算中に Spearman に変えると、前の計算が打ち切られ、最後の設定の結果になることを確かめた。保存した PNG も目で見た。**テストは流していない**
### 2026-12-27 YAML、基礎統計量、計算のコードと R Markdown、まとめてのテスト (ユーザーの依頼)
- プロジェクトファイルを YAML (`.yaml`) にした。データも YAML で書き出し・読み込み・貼り付けができる。仕様書 §81。前の URL の案内ページが保存する `.rstatsproj` (JSON) は、読み込みだけできる
- 「変数の組み合わせ」の左端に、基礎統計量を書く設定を足した (初期値はオフ)。仕様書 §80
- レポートに計算のコード (JavaScript と R) を載せ、R Markdown でも保存できるようにした (試作)。仕様書 §82
  - JavaScript: 専用画面の例 120 件のうち 114 件が画面の結果と完全に一致、6 件は行の名前の表記だけの違い。自動生成の画面は 528 件のうち 491 件が一致。残り 37 件は乱数を使う関数と名前の表記などで、`rq` の中身は未確認
  - R 4.5.2: エラー 0、一致 239、`LOW` 45。`LOW` は比べ方の問題と最適化の差で、ETS だけは下の疑い
  - R Markdown: 6 分析のレポートと、アプリから保存した回帰のレポートを HTML にできた
  - コードを出さない場合: 対応する R の関数を書いていない計算、ほかの記録のモデルを使う分析。アプリの図は R Markdown に入らない
- テストで見つけて直したこと
  - 競合リスクのないデータの時間依存 ROC で、図が出なかった
  - 何も変えていないデータで再読み込みすると、Table 1 の設定が消えた (データの ID が毎回変わるため、控えを残すようにした)
  - 保存した直後に再読み込みすると、控えが間に合わず、保存した作業でなく最初の状態に戻ることがあった
  - 「保存・コピー」のメニューが、画面の高さが足りないときに下へはみ出して押せない項目があった
  - 数や文字の欄に入力している途中で図の描き直しや計算が終わると、入力の途中の文字が前の値に戻った。図の設定、自動生成の画面で再現した。`services/typing.js` を足し、同じ書き方の欄に当てた (取り込みの設定、作業の名前、変数の設定、検定ウィザード、合計点の画面は当てていない。入力の途中に描き直しが起きる場面を見つけていないため)
- テストの結果 (上の「テストは流していない」と書いた分を含む)
  - 単体テスト 1,355 件は全件成功
  - E2E 458 件は、最後の状態で全件を通しで流して全件成功 (手元、4 並列)
  - 「例を読み込む」: メニューから開ける分析の例 859 件をすべて画面で読み込んで実行し、全件で結果が出た。エラーの表示も、コンソールの警告も、「設定を変えた」の誤った知らせもなかった
  - グラフの例 37 件と、直接入力の例 12 件も画面で確かめた
- 計算エンジンの不具合 (`claude-code-work` の Issue #34 で報告した。Studio では手を入れない): ETS の AAN・`damped: false` で、対数尤度が R より低い (−130.80、R は −117.71)。例 `ets-builtin` で再現。自動の選択も R と違う ((A,N,N)、R は (A,A,N))
- 日本語と英語以外の新しい文は、母語話者の確認を受けていない

## 2026-12-27 ブラウザの「戻る」と、分析へ戻ったときの結果
- 「グラフ作成で開く」などで移った後、ブラウザの「戻る」でも「分析」のボタンでも、離れたときの結果と読んでいた位置に戻るようにした (`src/composables/useViewHistory.js`、仕様書 §83)。ダイアログが開いているときの「戻る」は、ダイアログだけを閉じる
- 確認: 単体テスト 1,355 件と、`e2e/view-history.spec.js` (新規 3 件)・`tab-state.spec.js` が成功。E2E の全件は流していない

## 2026-12-27 計算のコードを JavaScript だけにし、元のモデルのコードも載せる
- レポートの R のコードと、R Markdown の保存を外した (ユーザーの決定。計算エンジンの対応を待つ)。考え方は `docs/R_CODE_DRAFT.ja.md`、rStats.js への要望は `claude-code-work` の Issue #35
- ほかの結果のモデルを使う分析 (約 200) のコードに、元のモデルのコードも載せるようにした。差の差分析とカッパ係数のコードも出る (差の差分析は、開始前の群の比べ方 `balTab` だけ出ない)
- 直した誤り: 設定が数の並びだけのとき (分位点回帰の `tau` など)、データの列と取り違えてコードから落としていた
- 種を指定せずに乱数を使った計算は、毎回少し違うとコードに書く
- 確認: 自動生成の画面の例 753 件のコードを実行し直した。どれもエラーなく動き、値が違ったのは乱数を使うものだけ (ほかの違いは、行や列の名前の書き方と、計算に使わない列が入っていないこと)。専用画面の例 137 件も同じように確かめ、エラーなし。単体テスト 1,358 件と、関係する E2E は成功。E2E の全件は流していない
- 残っているもの: 予測の比較の交差検証 (`tsCV`、関数を渡す)、傾向スコアの分析の一部の区間、途中で値が変わる列のある Cox 回帰 (`tmerge` から後)、サブグループのメタ分析の比較などは、理由をコメントに書くだけ

## 2026-12-27 本番に公開
- ユーザーの指示で、`438910d6` を `main` へ反映した (fast-forward、17 コミット)。CI は全件成功し、https://rstats-studio.emuyn.net/ に公開された
- 本番の URL で確かめたこと: 8 言語への切り替え、t 検定の実行、レポートに JavaScript のコードがあること、ブラウザの「戻る」で結果が残ること。エラーは 0 件
- ETS の不具合 (Issue #34) は rStats.js 1.50.0 で直るとの返事があった。いまの本番は 1.49.3 なので、まだ残っている

## 2026-12-27 初めて開いたときの言語
- 初めて開いたときは、ブラウザの言語で表示する (`src/i18n/first-locale.js`)。設定で選んだ言語があればそれを使い、対応していない言語なら英語。それまではいつも英語だった。前の URL の案内ページと同じ選び方
- 確認: 単体テスト (`tests/first-locale.test.js`)、`e2e/settings-dialog.spec.js` と `moved-page.spec.js` の 8 件が成功。本番にはまだ出していない

## 2026-12-27 図の「拡大」で比と文字の大きさを保つ
- 拡大すると縦横比が変わり (「グラフ」の画面など)、文字は 12px のままだった。表示中の図を、同じ倍率で全体に大きくする形に直した (`PlotChart.vue` の `drawEnlarged`)。狭い画面では、ダイアログの余白を詰めて縮まないようにした
- 確認: t 検定・生存曲線・ヒストグラム・散布図・棒グラフを、パソコンとスマートフォンの幅で開いて比を測り、どれも元の図と一致。`e2e/charts.spec.js` に比と文字の確認を足した

## 2026-12-27 図の編集 (試作)
- 「拡大」の画面から、図の文字の手直し、線・矢印・四角・有意差の括弧の書き足し、色の変更、保存ができる画面を作った (仕様書 §84、ユーザーの依頼)。SVG.js 3.2.12 を追加した
- 確認: `e2e/figure-editor.spec.js` (新規 3 件)、`tests/figure-editor.test.js` (新規 3 件) が成功。t 検定の図で一通り操作した。ほかに生存曲線・回帰・相関・メタ分析・ヒストグラム・散布図・棒・折れ線・円・ヒートマップで、開く・全部の部品を選ぶ・SVG と PNG の保存がエラーなく動いた
- 文は日本語と英語だけ。ほかの 6 言語では英語が出る
- 続き: 図のメニューの「拡大」を「編集」に替え、編集画面を直接開くようにした。拡大の画面と処理は消した (ユーザーの決定。スマートフォンでは図がほとんど大きくならなかった)
- `c7a1adef` まで push 済みで、CI は全件成功 (E2E 465 件)。本番にはまだ出していない

## 2026-12-27 rStats.js 1.50.0 の公開と、引き継ぎ
- rStats.js 1.50.0 が公開され、Issue #30 (重み付けの標準誤差) と #34 (ETS) に、対応したとの返事が来た。Studio はまだ 1.49.3 で、更新はユーザーの返事待ち
- セッションを替えるため、`HANDOFF.md` の冒頭を書き直した

## 2026-12-27 rStats.js 1.50.0 に更新
- 1.49.3 から上げた (ユーザーの了解済み)。rstats-ui は 0.6.1 のまま。画面と計算の渡し方は変えていない
- 更新の前と後で、分析の例 890 件を乱数の種を固定して動かし、結果を比べた。エラーはどちらも 0 件。変わったのは 17 件
  - 11 件は指数平滑 (ETS) を使う例。Issue #34 の修正で、より良い解に届くようになった。`ets-builtin` の自動選択は (A,N,N) から R と同じ (A,A,N) に変わり、対数尤度は -130.81 から -117.35。`stlf`・`stlm`・`forecastStlm`・`tscv-builtin` の例でも、選ばれるモデルが変わった
  - 6 件は `weightit`・`trimWeights` の結果に `estimation` が増えただけ。推定値は同じで、画面の文には出ない。傾向スコアの結果のデータは、例で約 98 KB から 120 KB に増える
- Issue #34 の系列は、担当の返事と同じ値になった (AAN -117.3483、MAN -121.9080、β = 0.95 でもエラーにならない)
- ETS の計算は 1.4〜1.9 倍の時間がかかる (60 点、周期 12 の自動選択で 7.1 秒から 10.3 秒)
- `e2e/dashboard.spec.js` の `ets-builtin` の期待値を (A,A,N) に直した
- 確認: 単体テスト 1,362 件とビルドが成功。関係する E2E 191 件は、6 並列で 189 件成功、2 件 (ARIMA、予測の比較) は時間切れ。この 2 件は単独で流して成功。E2E の全件は流していない

## 2026-12-27 図の編集の仕上げ
- 文字を 1 つ選ぶと、選択の枠に丸いつまみ (回転) と四隅のつまみ (大きさ) が出て、マウスで変えられる (ユーザーの指示)。右の欄に「角度」を足した。はみ出した文字が切れないよう、図の範囲を広げる (仕様書 §84)
- 図の中に書かれた計算結果 (フォレストプロットの区間と重み、セルの値、number at risk など) は、書き換えと移動ができない
- 文を 8 言語にした。日本語と英語以外は Sonnet の翻訳で、母語話者の確認を受けていない
- 直した不具合: 省略された名前のある図で、編集の欄に文字が 2 回出ていた (「Study AStudy A」)。「論文用に保存」を閉じたとき、フォーカスが「…」のボタンに戻らなかった
- 確認: `e2e/figure-editor.spec.js` に 4 件、`tests/figure-editor.test.js` に 2 件を足した。t 検定・フォレストプロット・生存曲線 (number at risk も)・ヒートマップを画像で見た。スマートフォンの幅は t 検定だけ。画像のコピーはクリップボードから読み戻して画素数を確かめた。保存した SVG は PowerPoint に挿入して、傾けた文字・矢印・括弧が崩れないことを見た

## 2026-12-27 重み付けの比較の標準誤差
- 重み付けの比較の標準誤差に、重みを推定したことの不確かさを含めた (`lmWeightit`・`glmWeightit`・`coxphWeightit`、仕様書 §55)。推定値は変わらない。重みの上限、ロジット以外のリンク関数などで使えないときは前の計算を残し、理由を表の下に書く
- 確認: 平均の差 14 通りと、オッズ比・リスク比 4 通りずつの推定値と標準誤差が、R の `WeightIt` 2.1.0 と相対誤差 1e-6 未満で一致。ハザード比は、`breslow` の標準誤差が `WeightIt` 2.2.0 と一致し、Studio が使う `efron` はエンジンを直接呼んだ値と一致 (R の値との照合はない)

## 2026-12-27 本番へ反映
- `1ab0c56f` を `main` に出した (ユーザーの承認済み)。work ブランチの CI は単体テスト 1,367 件、E2E 469 件とも成功
- 本番で確かめたこと: rStats.js は 1.50.0。フランス語のブラウザでは初めからフランス語で出て、図の編集で目盛りの文字を回せる。日本語では、重み付けの比較に新しい注記が出る。どちらもエラー 0 件

## 2026-12-27 自己相関の図の縦軸と、Cohen (1988) のリンク (Issue #40)
- rStats-Sheets から指摘を受けた 2 点を直した (ユーザーの了解済み)
- 自己相関の図の縦軸を、8 言語で出すようにした。分析の結果の図では、相互相関や自己共分散でも「ACF」と出ていたので、計算した量に合う名前にした (`correlogram.js` の `correlationName`)。訳は既にあるものを使った
- 参考文献の Cohen (1988) から、書籍の PDF へのリンクを外した。書名などは残る。データを作り直しても戻らないよう、`scripts/method-references.mjs` の `LEFT_OUT_LINKS` に書いた
- 確認: 日本語の画面で、グラフ作成 (自己相関・偏自己相関) と分析の結果 (自己相関・偏自己相関・相互相関) の縦軸、検出力の分析の参考文献の欄を見た。共分散の名前と、ほかの言語は単体テストだけ

## 2026-12-27 分析を選ぶ画面で、ほかの分析の続きを別の一覧にする (Issue #41)
- 「一般化線形モデル」で探すと、残差や予測など、ほかの分析の結果を使うものが 22 件並び、最初に行う分析が埋もれていた (ユーザーと rStats-Sheets の指摘)。2 つの一覧に分け、上のボタンで切り替える (仕様書 §38)
- 初めは下に折りたたむ形で作ったが、開閉・上下・並び順が語や記録で変わって複雑だった。独立したエージェントに吟味させて、切り替えにした
- 日本語と英語以外の新しい文は、母語話者の確認を受けていない
- 続き (案 2): 結果の画面に「この結果でできること」を出す。専用画面の結果は続きの分析に渡せないので、その解決が先に要る

## 2026-12-27 本番へ反映 (2 回目)
- `32d34888` を `main` に出した (ユーザーの承認済み)。work ブランチの CI は単体テスト 1,371 件、E2E 470 件とも成功
- 本番で確かめたこと: 日本語で「一般化線形モデル」が 4 件と 22 件に分かれて切り替わる、自己相関の縦軸が日本語で出る、ドイツ語でも切り替わる。エラー 0 件
- Issue #40 と #41 にコメントして close した

## 2026-12-27 専用画面の結果から、続きの分析へ進める
- 専用画面 (「一般化線形モデル」など) の結果を、Cook 距離・残差・予測などの続きの分析に渡せるようにした。結果の上の「この結果を使う分析」から、元の結果が入力済みで開く (仕様書 §85)
- 計画から変えた点: 次数を指定した ARIMA は `arima` でなく `forecastArima` として渡す (変換やドリフトを無視した予測になるのを防ぐため)。自動選択の ARIMA の結果が要るときの案内は「(全オプション)」のまま (専用画面は、初めの設定では自動選択にならない)
- 確認: 同じデータと式で、専用画面の結果と「(全オプション)」の結果から使える分析をすべて動かし、出力が一致 (`lm`・`glm`・`coxph`。追加の入力が要って動かないものは、同じエラーになることまで)。ほかの種類は 1 つずつ動かし、計算のコードに元のモデルが入ることも見た
- 日本語と英語以外の新しい文 3 つは、母語話者の確認を受けていない

## 2026-12-27 本番へ反映 (3 回目)
- `0561dbbc` を `main` に出した (ユーザーの承認済み)。work ブランチの CI は単体テスト 1,379 件、E2E 474 件とも成功
- 本番で確かめたこと: 日本語とドイツ語で、一般化線形モデルの結果の「この結果を使う分析」(36 件) から Cook 距離を開くと、元の結果が入力済みで、計算できる。エラー 0 件

## 2026-12-27 マッチング後の生存曲線に、信頼区間の帯を描く
- 傾向スコアのマッチングの後も、生存曲線の帯と、生存時間の中央値の区間を出すようにした (仕様書 §55)。組はハザード比の分散と同じもの
- 確認: 2 対 1 のマッチングで、曲線・区間・中央値が R 4.5.2 (survival 3.8.3) の `survfit(cluster = )` と相対誤差 1e-7 未満で一致。期待値は `tests/fixtures/propensity.json` の `curves.matched` を、組を考えた値に替えた (組を考えない R の値が前の期待値と同じことも見た)
- 新しい注記 (`psCurveSets`) は、日本語と英語以外は母語話者の確認を受けていない

## 2026-12-27 本番へ反映 (4 回目)
- `75a2a31d` を `main` に出した (ユーザーの承認済み)。work ブランチの CI は単体テスト 1,381 件、E2E 474 件とも成功
- 本番で確かめたこと: 日本語で、傾向スコアの生存時間の例をマッチングに変えて実行すると、調整後の生存曲線に帯が 2 本出る (パソコンとスマートフォンの幅)。エラー 0 件

## 2026-12-27 結果の図で、軸の名前や数値が切れるのを直す
- 収まらない軸の名前を 2 行に折る。係数・ハザード比の図は項目名の幅に上限を付ける。Bland–Altman の右の名前は、狭いときに省略する
- 測り方: 分析ごとに例を最大 2 件動かし、結果の図の文字が画像からはみ出す量を測る。直す前は日本語 4 件、ドイツ語とフランス語は各 10 件ほど
- 図の編集と、編集画面から保存した SVG でも、2 行のまま扱えることを E2E (`e2e/axis-names.spec.js`) で確かめた
- 直していないこと: 「グラフ」の画面の 3D ヒストグラムの奥行きの軸の名前 (狭い幅で左に切れる)、累積発生率の図で縦軸の長い名前が凡例に重なること

## 2026-12-27 本番へ反映 (5 回目)
- `659ee687` を `main` に出した (ユーザーの承認済み)。work ブランチの CI は単体テスト 1,383 件、E2E 475 件とも成功
- 本番で確かめたこと: スマートフォンの幅で、日本語とドイツ語の係数・Bland–Altman・平均の図の文字がはみ出さない。エラー 0 件

## 2026-12-27 3D の図の軸の名前と、曲線の図の凡例
- 3D の散布図・ヒストグラムで、軸の名前が枠の外に出るときは内側へずらす (`charts/projection-3d.js`)
- 生存曲線・累積発生率の図は、凡例の 2 行目からの分だけ高くする。凡例が多いときに曲線の部分がつぶれ、縦軸の名前が凡例に重なっていた (`charts/survival.js` の `legendRoom`)

## 2026-12-27 群間の検定を、対応のない・対応のある・1 群の 3 画面に組み直す
- 前の「t 検定」「分散分析」「ノンパラメトリック」を置き換えた (仕様書 §86)。専用画面に加わった検定: Dunnett・Dunn・Steel (基準の群)、線形の傾向、Jonckheere–Terpstra、反復測定分散分析、Friedman、Page
- 途中で直したこと: 検定ナビで順序尺度の列に平均の検定を選ぶと、順位の検定に変わっていた。前の画面の名前で検索しても、新しい画面が出ない言語があった
- 確認: R 4.5.2 との照合 (`tests/group-tests.test.js`)、設定の組み合わせ (`tests/group-choices.test.js`)、前の 3 画面の記録の読み替え (`tests/group-cards.test.js`)、画面の操作 (`e2e/groups.spec.js`)。日本語の画面をパソコンとスマートフォンの幅で見た。E2E の全件は流していない
- R と合わないと分かっている点: Page は連続性の補正の向きが違うので、照合の試験に入れていない。Mauchly の p 値は、許容差を 1e-3 に広げて比べている
- 日本語と英語以外の新しい文は、母語話者の確認を受けていない

## 2026-12-27 並べ替えの一覧の番号を、取っ手の左に出す
- 「1. Iris-virginica」のような書き方が、番号まで含めた名前に見え、並べ替えても元に戻ったように見えた (ユーザーの指摘と提案)。番号は場所のもの、取っ手から右が動かすもの、と分けた。ドラッグ中も番号は動かない
- `SortableList` の `numbered`。使うのは、関数ごとの画面と列の設定の「カテゴリの順序」、列を選ぶ欄の「選んだ列」、検定ナビの順序の確認、複数の結果を選ぶ欄。並べ替えの動き方は変えていない

## 2026-12-27 カテゴリの順序を、列の設定の 1 つにまとめる
- 分析の画面で並べ替えると、列の設定に保存し、toast (「元に戻す」付き) で知らせる (仕様書 §87)
- 計算の側は変えていない。前の記録の独自の順序は、そのまま計算に使う
- 確認: `tests/level-order.test.js`、`e2e/generated-areas.spec.js` (toast、元に戻す、前の記録)、`e2e/dashboard.spec.js` (回帰で、順序は列に、基準は分析に残る)
- 新しい 3 つの文は、日本語と英語以外は母語話者の確認を受けていない

## 2026-12-27 本番へ反映 (6 回目)
- `f3fa674d` を `main` に出した (ユーザーの承認済み)。CI は単体テスト 1,403 件、E2E 482 件とも成功。1 回目の CI は、前の画面名を期待するテストの直し忘れで 1 件失敗し、直してから出した
- 本番で確かめたこと: 「対応のない群間の検定」(日本語のパソコンとスマートフォンの幅、ドイツ語)、「ノンパラ」「t 検定」「分散分析」「Friedman」の検索、カテゴリの並べ替えと toast の「元に戻す」。エラー 0 件
- 「対応のある群間の検定」「1 群の検定」は、本番では開いていない (E2E で確認)

## 2026-12-27 対応のない群間の検定で、群の順序をその場で直せるようにする
- 順序を決めていない文字の群は文字の順に並ぶ。「低・中・高」が「中・低・高」になり、傾向の検定の p 値が 0.00003 から 0.042 に変わる例を確かめた。使う順序は 1 行で出ていたが、その場では直せなかった
- 「群に順序がある」をオンにしたときだけ、並べ替えの一覧を出す。直した順序は列の設定に保存する (仕様書 §86・§87)
- rStats-Sheets は、文字の群を表に出てくる順に並べるので、行の並びで結果が変わる。Issue #45 で伝えた
- 説明の新しい文は、日本語と英語以外は母語話者の確認を受けていない

## 2026-12-27 群間の検定の 3 画面から「すべての設定で開く」をなくす
- 何のリンクか分からない、移っても列が空のまま、とのユーザーの指摘。移った先の「一元配置検定」などは、専用の画面より設定が少なく、「順序あり」のときの「線形モデル」は別の計算になる
- 移った先の画面は残る。関数名か、画面の名前の全体で検索すると開ける (`tests/analysis-areas.test.js`)
- ほかの専用画面 (回帰、Cox 回帰など) のリンクは変えていない。移った先にしかない設定があるかを調べて、残すかどうかを決める

## 2026-12-27 本番へ反映 (7 回目)
- `8edf59ac` (群の並べ替えの一覧) と `01d92dcc` (「すべての設定で開く」をなくす) を `main` に push。CI は単体 1,403 件、E2E 483 件が成功
- 本番の「対応のない群間の検定」で、並べ替えると結果が正しい値になること、リンクがないこと、エラー 0 を確認 (日本語、幅 390 と 1359)

## 2026-12-27 Table 1 のウィザードの質問を直す (仕様書 §27.3)
- p 値を入れないのに分布を聞くのは意味が薄い、とのユーザーの指摘から、場合分けして見直した。検定しないときは「どちらで示しますか?」、検定するときは「何を比べますか?」
- 検定するときの「わからない」は、データの形を見ずに、いつも順位の検定。SMD の求め方、順位の検定が中央値の検定でないこと、STROBE の勧めを文に書いた (STROBE は PLoS Medicine の本文で確認)。p 値の質問は、背景の表なら入れない、結果の表なら入れる、と用途で選べる文にした (ユーザーの指摘)
- 計算と、前に作った表の設定は変えていない。検定ナビは今までの質問のまま。日本語と英語以外の文は、母語話者の確認を受けていない

## 2026-12-27 rStats.js 1.51.0 に上げる
- 例 895 件を更新の前後で比べ、変わったのは ETS を使う 6 件だけ。`ets-seasonal` の対数尤度は -40.75954 から -40.75939 に上がった。ETS の時間は最大で約 1.5 倍 (9.9 秒 → 15.2 秒)

## 2026-12-27 レポートの R のコード (仕様書 §82.1。公開はまだ)
- rStats.js 1.51.0 の `rCode` で R のコードを組み立てる。対応は 803 関数のうち 64 で、t 検定や線形モデルなどがない。Issue #35 の依頼で分野を絞ったのが原因で、Issue #46 で網羅を頼んだ
- ユーザーの決定: 仕組みを先に作り、公開は基本の検定がそろった版から。開発サーバーだけに出る
- 専用画面の例のうち時系列を除く 129 件で、全部の計算の R のコードが出るのは 14 件、一部が 25 件、出ないのが 90 件
- R 4.5.2 で例のコードを動かし、172 の計算が一致した (比べたのは主な値、相対誤差 1e-4)。一致しないのは 1 つ: 負の二項分布 (θ を固定) の分散分析表で、R が検定を付けない (Issue #47)
- **確かめていないもの**: オッズ比を使う分割表の例 6 件 (R のパッケージ `epitools` がない)。日本語と英語以外の新しい文は、母語話者の確認を受けていない

## 2026-12-28 本番へ反映 (8 回目)
- `870c492e` (rStats.js 1.51.0)、`a8164915` (レポートの R のコード。本番では出さない)、`c4c70fd2` (Table 1 のウィザードの質問) を `main` に push。CI は単体 1,411 件、E2E 483 件が成功
- 本番で、ウィザードの 2 つの質問、レポートの版が 1.51.0、R のコードが出ないこと、エラー 0 を確認 (日本語、幅 390 と 1359)
- Issue #45 (Sheets の群の順序) は、担当が直して閉じた

## 2026-12-28 群間の検定に「何を知りたいですか?」(仕様書 §86。4 段階の計画の段階 1)
- 2 段階で進める検定の相談から。続けて行う検定は 1 つの画面と 1 回の実行にまとめ、総当たり・基準の群・傾向・全体だけを 1 つの質問で選ぶ。前の検定の結果で次の検定を決める形は作らない (ユーザーの決定)
- 対応のある検定に、基準の測定との比較を足した。対応のある t は R 4.5.2 の `t.test`・`p.adjust` と一致。符号順位の p 値は、差に同順位があると R 4.5.2 は正規近似、エンジンは正確な値なので異なる。R で符号の全部の組み合わせを数えた値と一致した
- 群間の検定の例 16 件は、変更の前後で結果が同じ。前の記録は開くときに読み替える
- 確認: 単体テスト (時間のかかる 5 ファイルを含む) と、関係する E2E が成功。E2E の全件は CI で確かめる。日本語の画面を幅 390 と 1359 で見た。新しい文は、日本語と英語以外は母語話者の確認を受けていない

## 2026-12-28 CI の失敗 (`0c198308`)
- E2E の 2 つ目の組で 20 件が失敗した。ファイルの読み込みの画面が出ない。コードを変えずに流し直し、全件が成功した
- 原因は、ファイルを読む部品の配信元 (cdn.jsdelivr.net) が応答しなかったことだと考えている。手元で配信元を止めると同じ症状になる。CI に通信の記録がないので、断定はできない

## 2026-12-28 rStats.js 1.51.1 に上げ、R のコードを本番でも出す (仕様書 §82.1。未公開)
- 1.51.1 は R のコードの対応を 947 関数のうち 871 に広げた。値の照合はエンジン側で済んでいる (ユーザーの連絡)。Studio では照合をやり直していない
- 例 895 件を更新の前後で比べ、計算の値は同じ (違うのは、乱数を使うものだけ)
- Studio の渡し方を直した: 初期値と同じ設定を渡さない (線形回帰の切片、管理図)、傾向スコアと線形の傾向の当てはめを式の形にする (差は 1e-14 程度)、複数の列を 1 つに並べた値・0/1 の列を含む行列・前の結果の一部をたどる
- 時系列を除く専用画面の例 129 件で、全部の計算の R のコードが出るのは 83 件、一部が 42 件、出ないのが 4 件 (1.51.0 では 14・25・90 件)
- 出ない理由の多くは、R の関数の値がアプリと違うこと (尤度の区間、mid-p のオッズ比、Dunnett の近似など)。コードの中に理由を書く
- Studio が組み立てた R の式が、エラーなく動くことを R 4.5.2 で確かめた。動かしていないのは、パッケージ `BlandAltmanLeh` がない 1 件と、時系列の多く (ARIMA・ETS・外部の変数の 3 件だけ動かした)。`ca` の要約は、R のパッケージ側で止まる
- 確認: 単体テスト (時間のかかる 5 ファイルを含む) が成功。E2E の全件は CI で確かめる。日本語と英語以外の新しい文は、母語話者の確認を受けていない

## 2026-12-28 本番への公開が止まり、ファイルを読む部品をアプリに同梱する
- `159d7f61` を `main` に push したが、`main` 側の E2E が 13 件失敗し、公開の処理は動かなかった。本番は `c4c70fd2` のまま。同じコミットは work ブランチの CI では全件成功 (単体 1,416 件、E2E 483 件)
- 失敗はすべて、ファイルの読み込みの画面が出ない所。`0c198308` の CI と同じ症状で、部品を cdn.jsdelivr.net から取り込んでいたことが原因だと考えている (通信の記録はない)
- 部品を `@numero-uno-jpn/rstats/io` から取り込み、アプリと一緒に配信する形にした。版は package.json の 1 か所で決まる
- 外部への通信をすべて止めて CSV を読み込む E2E を足した。直す前のビルドでは失敗し、直した後は成功する

## 2026-12-28 「コードを確認」
- `41f5b754` を `main` に push し、本番に公開した (CI と `main` 側の E2E は全 484 件成功)。「何を知りたいですか?」、rStats.js 1.51.1、R のコード、ファイルを読む部品の同梱が本番に出た
- 結果の見出しに「コードを確認」を足した。JavaScript と R のコードを並べ、R には各計算のアプリの値 (「# App:」) と、小さいデータを書き込む (仕様書 §82.2)
- 時系列を除く専用画面の例 129 件の計算 617 のうち 558 に値を書けた。残りの多くは分散行列、推定周辺平均の格子、乱数の設定
- コードのある 125 件を、書き出したまま R 4.5.2 で動かした。止まったのは 3 件: `BlandAltmanLeh` がない 1 件、`ca` の `summary` のエラー 1 件、確認用の動かし方 (local 環境) による `metareg` の 1 件
- 使う列が 1 つだけのとき、行を選ぶと R で表がベクトルになり止まる不具合を直した (`drop = FALSE`)。レポートの R のコードにも効く
- 新しい文は、日本語と英語以外は母語話者の確認を受けていない
- 大きいデータのファイルは、列ごとに値を並べる形にした。10 万行 5 列で 7.0 MB が 2.7 MB になり、R での読み込みは 0.89 秒が 0.47 秒になった。R で見つからないときは、ファイルを選ぶ画面を出す
- 10 万行の 3 群の比較で、画面から R まで通した (R での実行は全体で 2.5 秒)
- データの確認と保存用のファイルは、モーダルを開いた後に少しずつ作る (10 万行で 0.1〜0.2 秒)。準備中に保存を押すと、でき次第保存する
- 開くまでの 0.7〜1.3 秒は、データではなく、画面の要素が約 10 万個あること (点をすべて描く図) による。モーダルを出すと、ブラウザが画面全体の見た目を計算し直す。まだ直していない

## 2026-12-28 点の多い「平均と信頼区間」の図

- 1,000 点を超えると、点を 1 枚の画像に描く。全員の点の重なりを数えて、多いほど濃くする (仕様書 §63。`src/charts/dense-dots.js`)。間引かないのはユーザーの決定
- 10 万点で「コードを確認」が開くまで 0.05〜0.1 秒 (前は 0.7〜1.3 秒)。図を描き直す時間は約 0.4 秒
- 1,000 点と 1,001 点で見た目がほぼ同じこと、点の形、横向き、暗いテーマ、SVG と PNG の保存、図の編集、レポートを画面で確かめた
- 注の文は、日本語と英語以外は母語話者の確認がまだ
- ほかの図と「グラフ」の画面に広げるかは、ユーザーに聞く

## 2026-12-28 点の多い図の描き方を、ほかの図にも広げる
- `b802314e` を `main` に push し、本番に公開した (CI と `main` 側の E2E は全 486 件成功)。「コードを確認」と、点の多い「平均と信頼区間」の図が本番に出た
- 1,000 点を超える点を濃淡の画像にする描き方を、散布図、Q–Q、箱ひげ図、回帰の診断、Bland–Altman、主成分分析、k-means、Cox 回帰の残差、「グラフ」、列の詳しい表示に広げた (仕様書 §63)。設定で 3 つの描き方から選べる
- 1 点の濃さは、1,200 行と 30,000 行の図を 0.4・0.55・0.7 で見比べ、集まりも離れた点も読める 0.45 にした (ユーザーから判断を任された)
- 5 万点の散布図で、設定を開くまでの時間は 1 点ずつで約 0.24〜0.32 秒、濃淡で約 0.02〜0.07 秒
- 大きさ・形・連続の色を列で決めた散布図、線形判別分析、3D 散布図は、まだ 1 つずつ描く。散布図行列は前からの画像の描き方 (`raster-dots.js`) のまま
- 新しい文は、日本語と英語以外は母語話者の確認を受けていない

## 2026-12-28 レポート作成の左側を、章の一覧にする
- 検定を繰り返すと選択肢が章の数だけ並ぶ、というユーザーの指摘による。章のアコーディオン、全部の章に載せるもの、並び順、古い章を外すスライダー、連鎖した分析のセット (仕様書 §22.3)
- 出力の HTML の見出しと目次も、1、1.1、1.2 になる。前に保存したレポートは、全部が独立した章のまま開く
- `SortableList` は、中に別の一覧があっても、動かした項目の取っ手にフォーカスを戻す
- 記録のつながりを調べる `services/record-chains.js` は、解析の記録を束ねて見せる段階 3 でも使う
- 9 件の記録で、パソコンとスマートフォンの幅、暗いテーマを画面で確かめた。新しい文は、日本語と英語以外は母語話者の確認を受けていない

## 2026-12-28 プロジェクトファイルを開く前に、未保存の作業があれば聞く
- ChatGPT のレビュー (ブランチ `review/chatgpt-2026-12`) の指摘。未保存の変更があっても、確認なしに作業が置き換わっていた。本番で再現した
- 「再開」と同じ確認を出す (`useWorkSession.js` の `mayReplace`)。ファイルは聞く前に読んで検証する (`useProjectFiles.js` の `readProjectFile`)
- 未保存の作業を置き換えていた E2E 5 件は、確認で「開く」を押すように直した

## 2026-12-29 レポートのコードに、データの値が入る問題を直した
- 問題: 2 つ以上の群の人数がちょうど同じとき、2 つ目以降の群の値が、レポートの計算のコードにそのまま書かれていた。レポートには「データはこのレポートに入っていません」とあった。本番 (`b802314e`) にもある。ChatGPT のレビューの 1 番の返事を確かめていて見つけた
- 原因: `services/analysis-code.js` で、試した行の選び方の列を名前 (d1 など) で覚えていて、次に試す選び方が前の群の値を使っていた。行の選び方そのもので覚える形に直した
- あわせて、5 人以下の群、群を 1 つに並べた値、2 乗、割合、時系列の一部も、列から取る形にした。残るのは曲線を描く目盛りと、時系列の当てはめの値で、レポートと「コードを確認」で知らせる (新しい文は 8 言語。日本語と英語以外は母語話者の確認がまだ)
- 確認: 時系列を除く専用画面の例など 127 件で、値の並びが残るのは 18 件から 6 件になった。残りはどれも計算した値。例のコードを計算し直す点検 (専用画面と自動で作る画面) は、直す前と同じ結果。書き方が変わった 5 件の R のコードは、R でアプリと同じ値になった
- 前に計算した記録のコードには値が残る。計算し直すと消える

## 2026-12-29 レポートの図から、動くものと外部への参照を除く
- 問題: プロジェクトファイルの図 (SVG の文字) が、書き出したレポートの HTML にそのまま入っていた。細工されたファイルから作ったレポートを開くと、仕込まれたプログラムが動くおそれがあった。ChatGPT のレビュー 7 番の指摘で、無害な目印がそのまま入ることを確かめた
- 直し方: 許可した要素と属性だけで図を組み立て直す (`services/safe-svg.js`)。レポートの HTML にも、プログラムと外部からの読み込みを止める指定を入れた
- 確認: 攻撃の形を並べた単体テスト。11 の分析の実際の図 19 個は、対策の前後で要素と見た目の指定が同じ

## 2026-12-29 ChatGPT のコードレビュー (24 件) を確かめて直した
- 1 件ずつコードで確かめ、当たっていて直す価値のあるものだけを直した。2 (取り下げ) と 22 (表は計算したときの列名を先に使う) は誤り、9 と 19 は修正済みだった
- 読み込みの取り違え: 取り込み (4・8)、結合 (5・11)、プロジェクトファイル (20) は、最後に選んだものだけを使う。結合は、読み終わるまで実行できない
- レポート (16・17・21): 図ができるまで保存とダウンロードを待たせ、別のレポートや取り込み直した章に古い図を入れない。描けなかった図の数をレポートに書く。図の取り込みは 1 つずつ行う
- キー操作と「戻る」: 検索欄の Ctrl+Z はデータを戻さない (10)。「戻る」で設定・取り込み・レポート作成が閉じる (6)。ダイアログの Esc で広げた画面を戻さない (1)。列の一覧の Home / End (24)
- 例の準備中に別の分析へ移ったら、そこにとどまる (13)。例や記録から設定を入れたら、入力のしかたの表示も合わせる (15)
- 失敗したとき: プロジェクトの保存 (7)、Worker を作れない環境 (3)、生成フォーム・検定ナビ・小さな図の読み込み (12・18・23)
- 直さない: 14 (大きな表の最初の編集)。2 万行 × 10 列で止まるのは約 0.7 秒、行がそろった後でも約 0.45 秒で、差は小さい
- テスト: `tests/data-import.test.js`、`e2e/interrupted.spec.js`

## 2026-12-29 ChatGPT のコードレビューの続き (25〜43 番) を確かめて直した
- 25〜39 番はユーザーから届いたファイル (`無題-11.txt`)、40 番からは `review/chatgpt-2026-12` の `docs/reviews/chatgpt-2026-12-code-review/findings/`。番号は、25〜39 がファイルの最後の表、40〜43 がブランチのファイル名のもの
- 直した: 続けて出た確認のあとのフォーカス (25)、マウスかフォーカスがある間の通知 (26)、図の保存中の編集 (27)、閉じた後や 2 回押したときの貼り付け (28)、図を描けないときの保存とコピーの知らせ (29)、取り消した Ctrl+Shift+R (34)、読めなかった結合用ファイルの選び直し (37 の残り)、区切りを決めるヒストグラムの読み込みの失敗 (36 の残り)、カテゴリが変わった後の検定ナビの順序 (38)、新しいデータに残る GLM と Cox の重みの列 (39。指摘にない GLM のオフセットも)、利用者の計算が割り込んだカードの再計算 (40)、読み込み中のシートの選択 (41)、間に別の操作があるときの表の編集の「元に戻す」 (43)
- 前の修正で済んでいた: 30、32、33、42、36 と 37 の主な部分
- 直さない: 31 (画像のコピーができない古いブラウザだけの話で、失敗は知らせている)、35 (無効の指定を使う 2 か所では効いている)
- テスト: `tests/test-wizard-kept.test.js` のほか、通知、使うデータ、再計算の列、「元に戻す」、タブの状態、図の編集に足した。40 と 43 のテストは、直す前のコードで失敗することを確かめた。25・28・29・36・37・41 は、起こす場面を作っておらず、コードを読んで直しただけ
- 44〜47 番も同じ日に確かめた。直した: 列の作成とデータの組み替えで部品を読み込めないときの知らせ (44)、記録の引き出しの上にダイアログがあるときの Esc と Tab (46 の残り)、保存した作業を続けて選んだときは最後の 1 つだけを開く (47。起こす場面は作っていない)。45 と 46 の主な部分は、前の修正で済んでいた
- 48〜51 番。直した: 説明の吹き出しを Esc で閉じると広げた画面も戻る (49)、ダイアログの中の Ctrl+Z と Ctrl+Y が後ろのデータを戻す (50。列の詳しい表示は、その場で列を変える画面なので、前と同じく戻せる)。48 は前の修正、51 は 46 の修正で済んでいた
- 52〜59 番 (58 は取り下げ) と、42・51 番の追記。直した: 保存領域を使えない環境での起動 (52)、並べ替えると、なくなった列が選択から消える (55)、表の部品を読み込めなかった後のやり直し (56)、表の検索が、見出しの下の絞り込みで隠れた行も並べる (57)、例が先に作るモデルの画面が「戻る」の履歴に入る (42 の追記)。誤り: 54 (列の詳しい表示は、いつも列全体を集計する)。53・59・51 の追記は、前の修正で済んでいた。55 と 56 は、起こす場面を作っていない
- 60 番。直した: 直接入力の「消去」と「例を読み込む」の後に表や設定を変えると、「元に戻す」でその変更も消えていた。変えた時点で「元に戻す」の通知を閉じる
- 61〜63 番と、40・54 番の更新。直した: カテゴリが 50 を超えると、前に決めた順序を解除できない (61)、欠損の範囲が、小数点にカンマを使う言語の「1,5」を受け付けない (62)。53 の追記 (設定とレポート) も前の修正で済んでいて、3 つのダイアログの「戻る」のテストを足した。63 は 46 番の修正で、40 の更新は 40 番の修正で済んでいた。54 は、範囲の集計を使う画面がないので、変わらず誤り
- 64〜72 番 (73 は取り下げ) と、55 番の追記。直した: 複数のモデルを並べ替えると、消したカードが選択から消える (55 の追記。列の並べ替えと共通の `moveShown` にした)、生成フォームの部品を一度読み込めないと、開き直しても失敗のまま (65)、「その他の設定」を既定に戻しても、列から取る・自分で書く、の入力方法が残る (66)、隠れた項目に残った、なくなった列のせいで分析を実行できない (67)、コードの確認で、閉じて開き直すと前の結果のコードが入りうる (68)、ロックの要求が拒まれるとアプリが始まらない (70)
  - 67 の残り: 隠れた項目の列を編集しても、カードは古くなって計算し直される。結果は変わらないので、そのままにした
  - 直さない: 69 (今のドメインはこのアプリだけのもの)、71・72 (Web Locks と BroadcastChannel がない、2022 年より前のブラウザーだけの話)。64 は前の修正で済んでいた。65・66・68 は、起こす場面を作っていない
- 74〜77 番。直した: 約 12 万行を超えると、値の最小と最大を求めるところで止まる (75。指摘の画面のほか、散布図、点の並び、ヒストグラムの幅、時系列の分解、符号付き検定、Bland-Altman、傾向スコア、回帰の較正の図、列の詳しい表示、貼り付けの読み取りも同じだったので、`services/limits.js` の `limitsOf` に替えた)、行の絞り込みの、適用していない入力が、別のデータを開いても残る (77)。誤り: 74 (順位の検定を別の選択肢に分けた 2026-12-27 の決定どおり、前のカードにだけ出す)、76 (テンプレートの中では ref が自動で外れるので、key は変わる)
- 78〜81 番。直した: ARIMA の結果を別のカードに切り替えても、モデルの次数が前のまま (78)、別の列でダイアログを使った後に値の置き換えを直そうとすると、保存した対応表が消える (80)。直さない: 79 (列の行の吹き出しはフォーカスで出るので、Esc で一緒にダイアログも閉じる。49 番で決めたとおり)。81 は 29 番の修正で済んでいた
- 前からの E2E 1 件 (例の準備中に離れる) は、遅らせる時間の合計がテストの待ち時間を超えて失敗していたので、遅らせる時間を短くした

## 2026-12-29 rStats.js 1.52.0 に上げ、例の結果を前後で比べた
- 1.51.1 から上げた (手元への取り込みはユーザーの了解済み)。rstats-ui は 0.6.1 のまま。画面と計算の渡し方は変えていない
- 例 895 件を同じ乱数で計算して比べた (乱数・版の文字列は除く)。831 件は同じ、43 件はごく小さな揺れ、21 件で一部の数が相対で 1e-6 より大きく動いた。動いたのは時系列 (`arima`・`ets` など) と `clmm` の一部の値で、多くはほぼ 0 の値 (残差、勾配) か、レポートのコードに書かれる当てはめ値の下の桁。表示に出る差は、ARIMA の例の標準誤差 0.4138 → 0.4139 など、最後の桁だけ
- 選ばれるモデルや検定の結論が変わった例はない。1.52.0 が別の解を見つけるようになった関数 (`holtWinters`、`factanal`、`nls`、`structTS`、`omega`) の例も、解は変わらない。利用者のデータでは変わりうる
- R (4.5.2、forecast) で、時系列の例 8 件の R のコードを動かした。ARIMA は一致。ETS の専用画面の例 2 件は R と違う: AIC が、例 `ets-seasonal` でアプリ 115.52、R 144.61、`ets-builtin` で 244.70 と 245.43。どちらもアプリのほうが尤度が高く、R の探索が手前で止まる。1.51.1 でも同じ値だったので、今回の更新で生まれた違いではない。コードには「R の探索は手前で止まることがある」という注記 (英語) が付いている
- R のコードが出る例の数は変わらない (専用の画面の例 142 件すべてにコードがあり、うち 51 件は一部の関数に R のコードがない)。R と違う結果になりうるという注記は、`nls`、`structTS`、`omega`、`holtWinters` で増えた
- 単体テストは、重い 5 ファイルも含めて全件成功

## 2026-12-29 ChatGPT のコードレビュー 82〜92 番 (レビューの先頭は `c1107324`)
- 直した: 82 (結果の表は 25 行を超えると 20 行に折りたたむが、印刷でも残りの行が出なかった。`composables/usePrinting.js` を足し、印刷の間は全行を描く)、89 (開いたメニューで Tab を押すと、ボタンの隣でなく離れた所へ移った。指摘の 4 つに、同じ作りの図のメニューと表の書き出しのメニューも加えた 6 か所。いったんボタンへ戻してからブラウザに任せる)、91 (分析の検索で、表記の違い (「t test」と「t-test」、アクセント、かなとカナ) で見つかった説明文に印が付かなかった)
- 前の修正で済んでいた: 83 (`download()`)、84 (図の取り込みは 1 つずつ)、85 (描けなかった数と注記)、86 (最後に頼んだファイルだけを使う)、87 (失敗したら選び直せる)、88 (失敗を表示する)、90 (Worker を作れないときは画面側で読む)、92 (レポートの SVG は `safe-svg.js` を通す。公開済み)
- 79 の追記 (列の説明の吹き出しに加えて `InfoTip` でも、Esc でダイアログも閉じる): 判定は前と同じで、この動作のまま
- 確認: 82 と 89 の E2E、91 の単体テストを足した。82 と 89 の E2E は直す前のビルドで失敗し、直した後に成功。単体テストは重い 5 ファイルを除き 1443 件成功。関係する E2E は 69 件中 68 件成功。残る 1 件 (結果の表がスマートフォンの幅に収まるか) は、同時に動かした負荷で時間切れになったもので、単独では 8 回とも成功

## 2026-12-29 ChatGPT のコードレビュー 93〜97 番 (レビューの先頭は `a38d7bee`。98 は ChatGPT が撤回)
- 直した: 94 (プロジェクトの欠損の範囲の両端が空だと 0〜0 と読み、値 0 が欠損になった。空の端は誤りとして断る。アプリはこの形を書かないので、手で直したファイルなどだけの話)、95 (`__proto__` という名前の列は、読み込むと値が黙って失われた。CSV・TSV・JSON・YAML で再現。`source___proto__` という名前で読み、画面で付ける名前としては断る。`data/reserved-names.js`)
- 見送り: 93 (CSV・TSV の書き出しで、`=` などで始まる文字に印を付けて数式にならないようにする案)。データの値が変わり、書き出して読み直すと元に戻らなくなるため。入れるなら製品の判断なので、ユーザーに決めてもらう
- 影響なし: 96 (レポートの章の複製で無限大などが null になる)。表と出力は文字、図は SVG で保存し、古い形の図の描画も有限の値しか使わない
- 前の修正で済んでいた: 97 (既定値に戻すと入力の方式も戻る)、86 の追記 (読み込みの画面のシートの選択は、読み込み中は押せない)、90 の追記 (ペアの図も、Worker を作れないときは画面側で計算する)
- 確認: 94 と 95 の単体テストを足した。単体テスト (重い 5 ファイルを除く) 1445 件と、関係する E2E 63 件がすべて成功

## 2026-12-29 ChatGPT のコードレビュー 98〜108 番 (レビューの先頭は `8eca88cd`)
- 直した: 98 (分割表の列の候補を、行の絞り込みの前の値で決めていた。絞ると 2 種類になる数値の列が選べなかった)、101 (予測の精度の画面で例を読み込み直しても、Box-Cox の変換の「数値」の欄が残った)、103 (長い表で、残りの行ができる前に末尾へ移ると、絞り込みで外れた行が灰色にならなかった)、104 (「コードを確認」のデータ入りの R のコードで、とても長い文字が 1 行になり、R に貼れなかった。`paste0()` で分ける。実際の R で元の文字に戻ることを確かめた)、105 (R のコードの横に書くアプリの値で、値のない統計量の後の名前がずれた。起きる分析は見つかっていない)
- 106 は当たっていない (`others` は、形を読んだ後に決まる)。同じ場所で、カテゴリとして入れた列の編集を開くと、まだ定義していない `MOST_CATEGORIES` を読んでエラーになる順番の誤りがあり、直した (場面のテストは足していない)
- 設計どおり: 99・100 (絞り込みで消えた水準が選ばれたまま残る)。`ChoiceField` は、選択肢にない値を黙って空にせず見せる決まり。実行すると理由も出る
- 見送り: 102 (役割を ID に変えた列が Table 1 に残る)。行は一覧に見えていて外せる。自動で外すと、利用者が作った表の設定が黙って変わる
- 前の修正で済んでいた: 107、108。92・94・95 の追記は、場所の書き直しだけ
- 確認: 98・101・103 の E2E は直す前のビルドで失敗し、直した後に成功。104・105 は単体テスト。単体テスト (重い 5 ファイルを除く) 1447 件と、関係する E2E 41 件がすべて成功

## 2026-12-29 rStats-Sheets からの指摘 (`claude-code-work` の Issue #49)
- 直した 4 件 (ユーザーの了解済み)
  - 1: Table 1 で、群が欠測の行の列を隠しても、「全体」にはその人を数える (前は人数が減った)。選ばなかった群は、比べる対象から外したものとして、今までどおり「全体」に入れない。検定は変わらない
  - 2: 日付の図 (時系列・日付ごとの件数) で、03/04/2024 のような日付は、列のほかの値から日と月のどちらが先かを決める (`columnFormat`)。決められないときは「日/月/年」と読み、図の下に書く
  - 4: 生存のナビで「打ち切りなし」のとき、データにない名前を打ち切りの印に使う (`censored` という値があれば `censored_`)
  - 5: 14 時間を超える時差と、分が 60 以上の時差は、読めない値にする
- 直さない: 3 (起きた数が合計を超える)。画面も計算も、先に `summaryHint()` で止めている
- 確認: 4 件とも、足した単体テストが直す前のコードで失敗し、直した後に成功。単体テストは重い 5 ファイルも含めて全件、関係する E2E (Table 1・図・検定ナビの目的別) も成功
- rStats-Sheets への提案 (Studio で変わった所と、`patched` の問い合わせ) を Issue で送った (ユーザーの許可)。#49 への返信は、push してから

## 2026-12-29 ChatGPT のコードレビュー 109〜150 番 (レビューの先頭は `3ee7236c`。109・111・112・115 は ChatGPT が撤回)
- 直した
  - 129: `__importMeta`・`__sourceRowName` という名前の列は、値が失われうる。95 番と同じく別の名前で読む
  - 113: 再読み込みに備えて残す「元に戻す」の量を、今の表の大きさで決めていた。大きな表を小さくした後は、前の表の大きさで決める (専用のテストは足していない)
  - 110: 通知の「元に戻す」は、その操作を戻せないとき、1 つ前の別の操作を戻さない
  - 133: 結果の JSON で、無限大 (信頼区間の片側など) が null になった。データの書き出しと同じく文字で書く
  - 135: 自動で計算する列の計算の部品を読み込めないとき、古い値のまま何も言わなかった。知らせを出す (場面は再現していない)
  - 137: 上限を超えて縮めた「分析時のデータ」に、行の名前と読み込み時の注記を残す
  - 150: 検定ナビの式の例で、`\` や両方の引用符を含む値を正しく書く (`quoteText`)
  - 131: 画像のコピーを、画像ができる前に頼む形にした (Safari など。実機では確かめていない)
  - 114: 図の範囲選択がブラウザに中断されたとき、枠を残さない
  - 120・121・122・125: とても多い値、とても広い範囲で図が作れない所 (120〜122 は大きなデータでの再現をしていない)
- 前の修正で済んでいた: 116・117・118・119・127・128・130・146
- 影響なし: 123 (`parseCsv` は画面から使っていない)、136・139・145 (無限大と NaN は、読み込みと変換で欠損になり、データに入らない)、124・134・141 (負のゼロ。結果に影響する場面が見つからない)
- 当たっていない: 142・143 (数の列に入れた数は、`mergeWorksheetRows` が数にする)、144 (入力欄の `readCount` が負と小数を断る)
- 設計どおり: 126 (午後 0 時 30 分は日本語の普通の書き方)、147 (式は例で、すべて並べるよう書いてある)、148 (列が同じ間は答えを残す決まり。順序は 38 番で見直し済み)、149 (順序は利用者が確かめる)
- 見送り: 132 (Worker のない環境の計算は途中で止められない。結果は捨てている)、138 (`1,5` だけの行は、2 列とも小数とも読める)、140 (列の型だけを変えた場合。直すと保存済みのカードのコードがつながらなくなる)
- `docs/reviews/chatgpt-2026-12/RESPONSE.ja.md` に足された 25〜33 は、対応済みの 25〜33 番と同じもの
- 確認: 110・114・125・129・133・137・150 にテストを足した。単体テスト (重い 5 ファイルを除く) 1451 件と、関係する E2E 26 件がすべて成功

## 2026-12-29 ChatGPT のコードレビュー、もう 1 つの一覧の 34〜66 番 (レビューの先頭は `49ce3a7d`)
- `docs/reviews/chatgpt-2026-12/RESPONSE.ja.md` に書かれる一覧で、`chatgpt-2026-12-code-review/findings/` とは番号が別。`findings/` の新着はない (150 番まで)。以下は RESPONSE の番号
- 直した
  - 60: レポートに入れた後で結果の図の種類や見た目を変えても、「変わった」と出なかった (`figureKey`。前に保存したレポートの節には印がないので、更新するまで出ない)
  - 45: 変更の回数を持たない古いプロジェクトファイルは、0 から数える
  - 54・55: 読み込みでは列の ID が毎回変わるので、書かれた場面では起きない。同じデータの別の版のプロジェクトを開いたときのために、行の入れ替わりも見るようにした (場面のテストは足していない)
- 前の修正で済んでいた: 34〜39 (35 は前と同じ判定)、40〜44、46、51、57、58、64。`findings/` の 41・44・59・47・71・60・56・84・85 番などと同じもの
- 前と同じ判定: 47 (`findings/` の 93。見送り)、49 (負のゼロ。影響する場面がない)
- 当たっていない: 53 (列の ID が変わる)、56 (呼び出し側の `exportResult` が知らせている)、59 (プレビューの後に閉じるボタンなどがあり、Tab は外へ出ない。コードで判断)、65 (Table 1 には、使わない列を除いたデータを渡している)
- 設計どおり・見送り: 48 (行名は、自分で選ぶチェックボックスが見えている)、50 (欠損の由来の注記はアプリの中の情報)、52 (残りの行は手の空いたときに作っている)、61 (正しいファイルを断る恐れのほうが大きい)、62 (2 つの列に同じ列を選んだことは画面に見えている)、63 (10 万行で 1 回 55 ミリ秒)、66 (102 番と同じく、作った表の設定は自動で変えない)
- 確認: 45 の単体テストと 60 の E2E を足した。単体テスト (重い 5 ファイルを除く) 1451 件と、関係する E2E 16 件が成功

## 2026-12-29 ChatGPT のコードレビュー、もう 1 つの一覧の 67〜89 番と、CI の失敗 2 件
- `RESPONSE.ja.md` の 67〜89 番 (先頭 `95817405` まで)。以下は RESPONSE の番号
- 直した
  - 72: 生存時間の列か状態の列が説明変数にも選ばれていると、モデルの式に入って計算されていた。式を作るときに外す (欄には「ここでは使えません」と出る)
  - 87: 管理図で、測定値の列を群やサンプルサイズにも選ぶと、そのまま計算していた。同じ列だと知らせて止める
  - 69: Table 1 の Markdown で、`|` の直前にバックスラッシュがあると列がずれた
  - 70: キーボードで出した列の説明が、マウスを離すと消えた (場面のテストはない)
  - 75: 差の差の、処置が始まった時点の選択肢を 100 から 1000 に増やした (同上)
  - 89: 文字の欄のエラーを、読み上げで欄と結び付けた (同上)
- 前の修正で済んでいた: 2 回目の 65 (`findings/` の 98)、74 (最後に選んだファイルだけを開く)
- 当たっていない: 83 (欄は選んだ方式の 1 つしか出ず、切り替えると他方は消える)、76〜78・80・88 (同じ列を選ぶと、実行のときに欄の名前を挙げて止まる)
- 設計どおり: 71・84 (処置や相関の列そのものは条件をそろえる列に使えないと欄に出て、結果には使った列の名前が並ぶ)、79 (欄に注意が出る)、81・82・85・86 (欄に注意が出て、実行でも止まる)
- 見送り: 67 (列の名前の `_` などに印が付くと、文字のまま読む人に見づらい)、68 (脚注は検定の種類ごとなので 17 種類に届かない)、64 番への追記 (`findings/` の 93 と同じ)
- CI (`5fe2fa56`) の失敗 2 件: rStats.js 1.52.0 で `clmm` が 2〜5 倍速くなり、`e2e/run-apart.spec.js` が途中で止める前に計算が終わっていた。アプリの問題ではない。テストの中で計算の開始を遅らせるようにした
- `e2e/table-one.spec.js` の列幅のテストが時々失敗したのは、表が出る前に幅を測っていたため。見出しが出るのを待つ (20 回続けて成功)
- 確認: 単体テスト (重い 5 ファイルを除く) 1453 件と、関係する E2E が成功。CI ではまだ流していない
- レビュー用ブランチに `5fe2fa56` をマージして push した (ユーザーの了解済み。`acbbc285`)。作業ブランチに push したら、同じ更新が要る

## 2026-12-29 ChatGPT のコードレビュー、`RESPONSE.ja.md` の 90〜104 番と `findings/` の 151〜153 番 (先頭 `b2f58a2b`)
- 直した
  - RESPONSE 103: 順序ロジスティック回帰の手書きの式で、目的変数がフォームのものと違うと、選んでいないカテゴリの順序で計算していた。知らせて止める (8 言語)
  - RESPONSE 96: 数値の列に `1e309` のような大きすぎる数を入れると、文字のまま残って保存できなかった。欠損にして知らせる
  - RESPONSE 95: 列の設定の画面で、空白だけの値を欠損に数える (分析と同じ。場面のテストはない)
  - RESPONSE 99: 回帰の推定周辺平均の図の名前を、計算したときの列から取る (同上)
  - 152: 傾向スコアの入門ガイドの順番が、方法を変えても変わらなかった
  - 153: 数十万行を貼り付けると、大きさの案内の前に止まった
- 当たっていない
  - RESPONSE 90・91・98・104: 実行のときに断っている
  - RESPONSE 97: 値は計算の段階で指数に直してある (`transform: Math.exp`)
  - RESPONSE 100: 直接入力の「比べない」はそのまま渡る (`summary-means/run.js`)
  - RESPONSE 101: `useAnalysisOptions.js` が Dunn に替えたときに補正を「自動」に戻し、E2E もある
- 見送り: RESPONSE 102 (オフセットと説明変数に同じ列を使うモデルは、計算としては正しい)、151 (0.3.0 より前の番号での指定。元の名前は残っていない)
- 前の番号 (40・43・65・71・77・79 など) への追記は、判定が変わらない
- 確認: 単体テスト (重い 5 ファイルを除く) 1454 件、関係する E2E 8 件が成功

## 2026-12-29 rStats-Sheets の指摘 (claude-code-work の Issue #49) の 6〜9
- 6: 行の絞り込みの `<` `<=` `>` `>=` と、数と文字の比較で、17 桁以上の整数が丸めて同じになるときは、桁のまま比べる (`services/row-filter.js`)。負の数の 17 桁以上は今までどおり
- 7: 一致度のナビは、比べる行だけで「対象者の列」の空欄を調べる
- 8: 回帰のナビの「個人の列」の候補から、空欄を除くと値の重複がない列を外す
- 9: 2 つの列の関係・診断の精度・生存分析のナビで、空欄のために除いた行数を示す (文は回帰のナビと同じ。`flow.js` の `missingLine`)。生存分析は、群の列と要因の列の分も示す
- 確認: 足したテスト 6 件は、直す前に失敗し、直した後に成功。ビルド、単体テスト (重い 5 ファイルを除く) 1460 件、ナビの E2E 18 件が成功

## 2026-12-29 ChatGPT のコードレビュー、`findings/` の 154〜169 番と `RESPONSE.ja.md` の 105〜113 番 (先頭 `d5bd10bb`)
- 直した
  - 154: 判別分析の新しい人の予測で、同じ表示名の列が 2 つあると項が混ざった。列の ID で分ける (カテゴリのスコアの表も)
  - 155: 判別分析の新しい人の値を表計算から貼り付けると、値の中のカンマでも区切っていた。タブがある行はタブだけで区切る
  - 157: 判別分析の群の候補に、数で書いた順序尺度の列を足した (場面のテストはない)
  - 161: 分割表の層の列が行・列と同じとき、黙って層なしで計算していた。知らせて止める
  - 165: 生存曲線と Cox 回帰で、時間と状態が同じ列なら知らせて止める
  - 169: 一般化線形モデルで、応答と、試行数・重み・オフセットが同じ列なら知らせて止める
- 当たっていない
  - 162・163・166: `variableChecks` が同じ列を断っている
  - 167: 選んだ時点が先頭になると、選び直しになる (`slice(1)` で確かめている)
  - 168 と、161 の列を削除した場合: なくなった列は、実行の前に `unusableColumns` が止める
  - RESPONSE 109: Nemenyi では補正の欄を出していない
  - RESPONSE 111: 値の列と ID の列は、互いに候補から外れるので重ならない
- 見送り
  - 156・RESPONSE 105・107・108: 実行のときに理由を示して止まる
  - 158・159: ID に変えた列は「候補にない」と欄に出て、自分で外せる (102 と同じ判断)
  - RESPONSE 106: 比べる列だけを選ぶと、サブグループの欄がその下に出る。選ぶまでは全体の結果だけ
  - RESPONSE 110: ファイルを読み直すと列が変わりうるので、対応させる列も決め直す
  - RESPONSE 112: 欠損の「元の列」は、いちばん多い列の数
  - RESPONSE 113: 差がすべて 0 になることは、作る前の見本で分かる
- 160・164 は、報告した側が取り下げた
- 確認: 単体テスト (重い 5 ファイルのうち例の計算だけを含む) 1465 件が成功。足したテストは、直す前に失敗することも確かめた。push 済みの `0325ecd6` は CI の全件が成功

## 2026-12-29 ChatGPT のコードレビュー、`findings/` の 170〜185 番と 169 番への追記 (先頭 `3276e29a`)
- 直した
  - 169 の追記・172: 線形回帰と一般化線形モデルで、応答とクラスターの列が同じなら知らせて止める
  - 179: 12 万行を超える結果の表が出せなかった。`limitsOf` を使う (`result-table.js`、`ResultTable.vue` の列幅)
  - 180: 列の詳細で列を替えたとき、前の列の「確かめたい値」が一瞬残っていた (場面のテストはない)
  - 184: 項目ごとの数の欄に、誤りの印と説明を結び付けた (同上)
- 当たっていない
  - 171: `strata.js` に、配列を引数に広げる処理はない
  - 172 の重み: 前から断っている
  - 173〜178: なくなった列は、実行の前に `unusableColumns` が止める。8 通りの設定で動かして確かめた
- 見送り
  - 170: 102・158・159 と同じ (ID に変えた列は欄に出て、自分で外せる)
  - 181: 計算し直す間に前の分布を残すのは、ちらつかせないため
  - 182: 誤差の比は正の数なら計算できる
  - 183: なくなった列が残っていれば、数にかかわらず実行の前に止まる
  - 185: 必須の数の欄は、実行のときに理由を示して止まる

## 2026-12-29 Sheets の Issue #50: 選んだ設定が計算に届かない問題と、CI の失敗
- 直した
  - `rma` に効果量の計算結果、`regtest` にメタ解析のカードを渡すと、方法・信頼水準・モデルが無視されていた。設定を 2 番目の引数で渡す (`dotted-names.js`)
  - 条件で変わる既定が 1 つの値として示され、その値を選んでも届かない欄: `glmer` のリンク関数、`contrast` の基準、`lowess`・`emtrends`・`jointTests`・`qcc`・`qmvnorm` (Sheets の一覧) と、こちらで見つけた `vcovCL`・`betareg`・`qmvt`・`smoothSpline`、`pmvnorm`・`pmvt` の計算回数。初めの値を外し、選んだ値を渡す (`definition.js`)
  - 前に保存したフォームは、選ばれていない初めの値を外して読む (`chosenOnly`)。計算は前と同じ
  - `quantile`・`IQR` の計算の定義を数で渡す (選ぶとエラーになっていた)
- 直さない: `rlm` の `k` (初めの値 1.345 は、どの方法でも結果が同じ)、`qmvnorm` の `tol` (Studio の欄にない)
- 残り: `coxphResiduals` の「重み付き」は、score などで画面では入っているのに計算は重みなし。`waldLevel` の「100% 信頼区間」(#50) と、#49 の 10 も未対応
- CI (`68fd04d8`) は `e2e/run-apart.spec.js` の 1 件が失敗。計算が速く、進み具合の表示が確かめる前に消えていた。前回と同じ形で、計算の始まりを遅らせた
- 確認: ビルド、単体テスト (`ets-comparison` 以外)、生成フォームの E2E 23 件が成功。足した 5 件は、直す前に失敗することも確かめた。`run-apart` の「a long calculation」は、3 つ同時の実行で 1 度だけ 3 回とも失敗し、理由は記録できていない。その後の同じ条件の実行と、1 つずつの実行ではすべて成功

## 2026-12-29 ChatGPT のコードレビュー、`findings/` の 186〜188 番と 153・180・182・185 番への追記 (先頭 `7c65e0dc`)
- 直した
  - 186: 例のデータを取得する間に別の分析か別のデータへ移ったら、その例は読み込まない (図の例も同じ)
  - 188: 平均・標準偏差の表に手で打つ値は、画面の言語の小数点で読む (ドイツ語・フランス語・スペイン語・ポルトガル語の「5,2」)。人数などの件数は今までどおり
  - 153 の追記: 論文の表の貼り付けで、行が 12 万を超えるとエラーになっていた。`limitsOf` を使う
- 見送り
  - 188 のうち表の貼り付け: 「1,234」が桁区切りか小数か決められない。「5,2」は読めない値として示す。数の並びの欄は、カンマを区切りとする決まり
  - 187: 図を描き直す間だけ前の図が残るのは、ちらつかせないため (181 と同じ判断)
  - 180 の追記: 前の修正で済んでいる。詳細を開いている間に、ほかからデータは変わらない
  - 182・185 の追記: 判断は変わらない
- 確認: 足したテストのうち 186 は E2E (`presets.spec.js`)、188 と 153 は単体テスト

## 2026-12-29 ChatGPT のコードレビュー、`findings/` の 189 番 (先頭 `eff0f503`)
- 直した
  - 189: 生存分析で、群に時間か状態と同じ列が残っていると、そのまま計算していた。知らせて止める。開始時刻・ID・重みの列も同じ検査に通す。累積発生率は前から止めている

## 2026-12-29 ChatGPT のコードレビュー、`RESPONSE.ja.md` の 114 番 (先頭 `373bee01`)
- 直した
  - 114: プロジェクトファイルのレポートの図が、図の形でない (`null`、文字、中身なし) と、開けてしまい、レポートの書き出しで止まっていた。ファイルを開くときに断る (`project-file.js`)。アプリ自身はこの形を書き出さないので、手で直したファイルなどに限られる
- 残り: レポートの版の履歴に入っている図は調べていない
- 確認: 足したテストは、検査を外すと失敗する

## 2026-12-29 ChatGPT のコードレビュー、`RESPONSE.ja.md` の 115〜123 番 (先頭 `90770cf5`)
- 直した
  - 119: 300 行を超えるデータで、先頭の行に 200 文字を超える文字があると、スクロールした先が真っ白になっていた (先頭の行の高さで全行の位置を決めるため)。逆に先頭だけ短いと、行が飛んだ。大きなデータでは長い文字も折り返さず 1 行にして、行の高さをそろえる。300 行までの表は今までどおり折り返す
  - 116: 読み込みの設定を適用している間に設定を変えると、変更が消えていた。変更を残し、まだ適用していない設定として扱う
- 見送り
  - 117: Studio は専用のドメインで配信していて、`sessionStorage` はタブごと。Ctrl+Shift+R で全部消すのは意図どおり
  - 118: 書き終わっていない変更が残っていれば、離れる前に確認が出る (`keptForReload`)。保存した作業は、保存した版から開き直す。知らせなしには失われない
- 115・120・121 は、ChatGPT が 122・123 で取り下げた

## 2026-12-29 ChatGPT のコードレビュー、`RESPONSE.ja.md` の 124 番 (先頭 `097488e1`)
- 見送り
  - 124: タイムライン図で、横軸の日付の列を値の列にも選べる。自動で入る値の列は、横軸の列を避けて選ばれる (`fillSlots`)。重なるのは利用者が列を選び直したときで、値の列は一覧と図に名前が出る

## 2026-12-29 ChatGPT のコードレビュー、`RESPONSE.ja.md` の 125 番 (先頭 `fba3efc6`)
- 直した
  - 125: データが変わった後の古い結果や、計算し直しに失敗して前の結果が残ったカードが、レポートに何の断りもなく載っていた (仕様書 §22.3 と違っていた)。章の題名の下に注記を出す。HTML、印刷、文字だけのコピー、分析 1 つのレポートで同じ。固定したカードは、今のデータと比べて決める
- 状態は、章を作ったときか更新したときのもの。前に保存したレポートの章には、更新するまで注記は出ない

## 2026-12-29 公開
- `d0cf5d6c` を `main` に push し、本番に公開した (CI と `main` 側の E2E は全件成功)。点の多い図の濃淡、レポートの章の一覧、プロジェクトを開く前の確認、rStats.js 1.52.0、レビューと Sheets の #49・#50 の修正が本番に出た

## 2026-12-29 ChatGPT のコードレビュー、`RESPONSE.ja.md` の 126〜132 番 (先頭 `a250e512`)
- 直した
  - 128: 列名かデータの名前だけを変えてから分析すると、そのカードの「作成時のデータを読み込む」で、変える前の名前に戻っていた。データの版の鍵に、名前とラベルも入れる (`dataset-versions.js`)。前に保存した版は、そのままの鍵で使える
  - 132: プロジェクトファイルで、アプリが内部で使う名前 (`__importMeta` など) の列を断る。ファイルの取り込みと列名の変更では、前から使えない
- 外れ
  - 131: 縮小で残す列は `usedColumns` が `dependencies.columnIds` から集めていて、行の絞り込みだけに使う列も入っている (`columnsRead` は使っていない)
- 見送り
  - 126: 「この結果を使う」の一覧は、分析ごとに 1 つ。モデルの比較は、開いた画面で選べる
  - 127: 編集、別の操作、元に戻す、次の編集のすべてが 0.4 秒以内のときだけ
  - 129: 93 番と同じ。書き出したデータが元の値と変わるため
  - 130: 手で直したファイルの、元に戻す履歴の中だけ。分析の前にデータを検査するので、誤った値では計算しない

## 2026-12-29 ChatGPT のコードレビュー、`RESPONSE.ja.md` の 133〜135 番 (先頭 `1c45e816`)
- 直した
  - 133: 2026-12-24 より前に保存した、別のカードのモデルを使うカードの「比較」で、後から計算し直したモデルをそのまま使っていた。モデルが変わっていれば比較を止める。カードの状態の判定と同じ関数 (`modelReplaced`) を使う
- 見送り
  - 134: 130 番と同じ。手で直したファイルだけで、分析の前にデータを検査する
- 135 は 131 番の取り下げ (こちらの判定も外れ)

## 2026-12-29 ChatGPT のコードレビュー、`RESPONSE.ja.md` の 136〜140 番 (先頭 `30f4841a`)
- 直した
  - 139・140 をもとに: 計算した列に無限大が入る場面が残っていた (`1e308 * 10` のような桁あふれ。割り算や対数は前から欠損になる)。欠損にし、欠損になった数にも数える (`operations.js` の `numbersResult`、`reshape.js` の `newColumn`)。前の「無限大はデータに入らない」(findings 136・139・145) という判定には、この漏れがあった
- 見送り
  - 139・140: データに無限大と NaN が入らなくなったので、履歴とタブの保存は変えない
- 136〜138 は ChatGPT の取り下げ

## 2026-12-29 ChatGPT のコードレビュー、`RESPONSE.ja.md` の 141〜146 番 (先頭 `316e747c`)
- 直した
  - 144: 比較のカードから「作成時のデータを読み込む」と、使った列だけのデータが、全部戻ったように表示されていた。比較のカードは、元のカードと同じ版のデータを指す。版がなければ、使った列だけと知らせる
  - 146: 「作成時のデータを読み込む」で、計算した列を今の計算エンジンで計算し直していた。値がわずかに違うと、カードが「最新」に戻らなかった。残してある値のまま戻す (`asKept`)。次にデータを変えたときは、今までどおり計算し直す
- 済み
  - 142: 133 番と同じ
- 見送り
  - 141・143: 使えないモデルを選んで実行すると、どの記録のモデルがなぜ使えないかを示して止まる
  - 145: 130・134 番と同じ。手で直したファイルだけ

## 2026-12-29 ChatGPT のコードレビュー、`RESPONSE.ja.md` の 147 番と 146 番への追記 (先頭 `c499f14c`)
- 見送り
  - 146 の追記 (元に戻す・やり直すでも、計算した列を計算し直す): そのままにする。計算エンジンを読み込む前の編集は、計算し直す前の値で履歴に入る (`followSources`)。残した値のまま戻すと、元の列と合わない値になりうる。計算し直せば必ず合う
  - 147: 保存したモデルを作り直したとき、画面に出る数がすべて同じなら使う。違えば使わない (`liveModel`)。計算エンジンの版が違うだけで断ると、更新のたびに、保存した作業のモデルがどれも使えなくなる

## 2026-12-29 ChatGPT のコードレビュー、`RESPONSE.ja.md` の 148・149 番 (先頭 `1c49076d`)
- 直した
  - 148: 開き直した作業のモデルを作り直すと、カードを消しても別の作業を開いても、メモリに残っていた。別の作業を開いたときに捨て、モデルを作り直すときに、消えたカードの分を捨てる。結果には関係しない。残り方を確かめるテストはない
- 149 は ChatGPT の取り下げ

## 2026-12-29 2 回目の公開と、ChatGPT のコードレビューの終了
- `3e441d2f` を `main` に push し、本番に公開した (CI と `main` 側の E2E は全件成功)。レビュー 125・128・132・133・139・140・144・146 番の修正が本番に出た
- ユーザーの決定で、ChatGPT のレビューを終えた。`review/chatgpt-2026-12` の先端 `1c49076d` をタグ `archive/review-chatgpt-2026-12` に残し、GitHub のブランチを消した

## 2026-12-29 「100% 信頼区間」(claude-code-work の #50) と、Cox 回帰の残差の「重み付き」
- `waldLevel` (`src/analyses/auto-tables/coefficients.js`): 信頼水準を区間の幅から求めるとき、幅が無限大の係数を使わない。ほかの係数から水準がわかればそれを示し、わからなければ「信頼区間」とだけ書く。区間の値は変わらない
- `coxphResiduals` の `weighted`: 既定は残差の種類で違う (`dfbeta`・`dfbetas` は掛け、ほかの 6 種類は掛けない。動かして確かめた) のに、画面ではいつもオンだった。「既定」「重みを掛ける」「重みを掛けない」の選択欄にした (`NO_SINGLE_DEFAULT`)。オンのまま保存したカードは「既定」になり、計算し直しても結果は同じ。説明文も 8 言語で直した
- `coxphResiduals` の種類の `partial` が「偏相関」と表示されていた。「偏残差」に直した (8 言語)。`acf` の `partial` は「偏相関」のまま
- テストを足した (`auto-tables`・`generated-settings`)。どちらも直す前は失敗し、直した後は成功

## 2026-12-29 修正した部分のコードレビュー (エンバグの確認)
ユーザーの指示で、サブエージェント 1 体が、バグ修正の 15 コミット (`061a8a9c`〜`6a405144`) の `src` の差分を読んだ。見つかった 4 件を直した。どれも公開中の `3e441d2f` に入っている
- 管理図 (p・np・u): 前の期間と新しい期間で同じサンプルサイズの列を選ぶと「同じ列」で止まっていた。同じ列を認める (`variableChecks` の `orSame`)。ほかの列との重なりは今までどおり止める
- 14 の生成フォームの分析と `quantile`・`IQR`: 前に保存したカードを開くだけで「設定を変えた」と出た。カードの設定を読むときに今の形に直す (`src/generated/saved-forms.js`、`withAddedSettings`)。同じ分析の画面を開いたまま古いカードを開いても `chosenOnly` が付くので、選び直した設定が実行時に消えない
- レポートの「データが変わりました」: 注記が今の状態と違えば、章の更新を勧める (`isNoteOld`)。固定したカードも同じ。元のモデルが変わっただけのときにも合う文にした (8 言語)
- お知らせ: 「元に戻す」などの操作が付いたものは、閉じた直後でも出す
- CI の E2E (`used-rows`): 再読み込みの後、前の作業が戻る前にファイルを開いていた (見立て。手元では再現しない)。「Unsaved changes」の表示を待つ。同じ作りの `generated-areas`・`notebook-states` も直した
- テスト: 管理図・古いカード・お知らせは、直す前は失敗し、直した後は成功。レポートは単体テストと E2E を足した (直す前との比較はしていない)

## 2026-12-29 3 回目の公開と、claude-code-work の #49 の 10〜16
- `36688b78` を `main` に push し、本番に公開した (CI は全件成功。本番の画面がエラーなく開き、新しい文が入っていることを確かめた)
- 10: ビルドの対象 (es2022) より新しい `findLast`・`findLastIndex`・`toSorted` を使うのをやめた。`tests/build-target.test.js` が、新しいメソッドを使っていないかを調べる。`structuredClone` (Chrome 98 以降) はそのまま使っている
- 11: Table 1 のウィザードのプレビューに「連続の列」を出す。セルには、連続の行なら相関の種類 (Pearson・Spearman)、カテゴリの水準の行なら平均 (SD) と書く (`tableOneSkeleton` の `across`)。できあがる表は変わらない
- 12: 検定ナビで「誰の行か」の列を選び直すと、そこから引き継いだ「個人を示す列」を聞き直す。別の列をわざと選んでいたら残す
- 13: `rlm` の `k` は変えない。動かして確かめると、method と psi と scaleEst のどの組み合わせでも、`k` なしと 1.345 の結果が同じだった
- 14: 行の絞り込みで `c(1, 2) %in% …` を誤りとして断る
- 15: 順番に描く処理で 1 つが失敗しても、後ろを止めない (`page-turns.js`)
- 16: 午前・午後の印が前と後ろの両方にある時刻は、読めない値とする
- E2E: `report-builder` の「calculated again」が、手元で続けて失敗した (変更前のコードでも失敗し、CI では成功)。再計算が終わる前にレポートを開いていたので、終わるのを待つようにした
- テスト: 10〜12・14〜16 は、直す前は失敗し、直した後は成功

## 2026-12-29 4 回目の公開と、Sheets への返信
- `4081581a` を `main` に push し、本番に公開した
- `claude-code-work` の #49 (10〜16 の結果)、#50 (「100% 信頼区間」)、#51 (次に作る図: 標準化差、ネットワークメタ解析、Cook の距離の順を勧めた) に返信した

## 2026-12-30 企業利用のログインと契約: 計画の案

- `claude-code-work` の Issue #52 (Sheets より) を受け、ユーザーの了承を得て計画だけを作った: `docs/account/PLAN.ja.md`。コードは変えていない
- 段階 1 (右ペインの下端の欄) を作った: `AccountPanel.vue`、`services/account/status.js`、`i18n/account.js` (日本語と英語)。ログインと購入はまだ動かない
- `.env` の `VITE_ACCOUNT=0` で本番のビルドには入れない。開発サーバー (`.env.development`) では、仮の返事で 9 つの状態を選んで見られる (`AccountPreview.vue`)
- 確認: 単体テスト (`tests/account.test.js`)、本番のビルドに欄が入らず外への通信もないこと (`e2e/account.spec.js`)、カード 12 枚・高さ 620px と幅 800px でも下端に残ること。単体テストと E2E の全件はまだ流していない

### 段階 2 (ログイン)
- `AccountArea.vue` (全体)、`AccountDialog.vue`、`useAccount.js`、`services/account/` の `auth.js`・`calls.js`・`problems.js`。Google、メールアドレス、登録、メールの確認、パスワードの決め直し、契約の状態の読み込み
- 部品は `@firebase/app` 0.16.8 と `@firebase/auth` 1.13.13。ログインを押したときか、前にログインした印 (`rStatsStudioSignedIn`) があるときだけ読み込む。パッケージにライセンスの文がないので、一覧を作る処理で Apache-2.0 の文を付けた
- 開発サーバーの中継 `/__license` (`vite.config.js`、公開用のビルドには入らない)
- テスト: 単体は `tests/account.test.js`。E2E は `npm run test:e2e:account` (欄を出したビルドを別に作り、Firebase とサーバーの返事は偽物)。CI では shard 1 で流す
- 確認: 上の単体 14 件と E2E 4 件、既存の `settings-dialog` と `account` の E2E。本番のビルドに Firebase が入らないこと。手元で Google のログインの窓が開くこと。本物のログインは、ユーザーが手元で試してうまくいった (2026-12-30。どの方法で試したかは聞いていない)。全件のテストは CI で確かめる

### 段階 3 (購入と契約の管理)
- 購入の説明 (金額、税、自動更新、解約、返金、買えない国) のダイアログ、支払いと「契約の管理」を別のタブで開く処理、止められたときのリンク、戻ったときと `?paid=1` での読み直し
- 新しいタブは元のタブの `sessionStorage` を写すので、そのままでは支払いから戻ったタブに作業の写しが開く。空のタブの側だけを消して防ぐ (対策を外すと E2E が失敗することを確かめた)
- 確認: 単体 18 件、E2E 6 件 (返事は偽物)。テスト用のカードでの購入から解約までは、ユーザーが手元で試してうまくいった (2026-12-30)。全件のテストは CI で確かめる

### 段階 4 (8 言語、狭い画面、キーボード、読み上げ)
- 6 言語の文を足した (翻訳は Sonnet のエージェント、訳文は読んで確かめた)。テストで、文の欠け、差し込む場所、文の中のボタン名、金額と日数の数字を 8 言語で確かめる
- ダイアログを引き出しの外に出し、押したボタンが消えたときは操作の位置を欄に戻し、処理中のボタンに `aria-busy` を付けた
- 確認: 8 言語・幅 1181px と 360px で、横のはみ出しなし (長い言語では、ダイアログの中が縦にスクロールする)。キーボードだけの操作は E2E で確かめた。実際の読み上げソフトでは試していない

### 段階 5 (案内の文と仕様書)
- 「このアプリについて」の企業利用の文 (`i18n/account-about.js`、8 言語)。契約の欄を出す版でだけ変わり、本番では今の文のまま
- 仕様書: ログインの置き場所を右ペインの下端に改め、§88 を足した。README は公開と同時に差し替える (文は計画の 7 章)。`LICENSE` は変えない

### サーバーの修正に合わせた直し (`claude-code-work` の #52、2026-12-30 の連絡)
- 支払い画面が 40 分で切れるようになった。タブが止められたときのリンクは、4 分を過ぎたら押したときに取り直す
- 別の画面で退会した人は、新しい証明でもサーバーに断られたら、ログアウトして、ログインしていない表示に戻す
- テスト環境で買った契約は、Stripe を本番に切り替えると引き継がれない
- 新着の見張りは 10 分ごとにした (ユーザーの指示)

### 「商用利用は有料、それ以外は無料」 (2026-12-30、ユーザーの決定)
- 会社だけでなく、個人事業でも営利の仕事に使うなら契約が要る。画面では「商用利用」とだけ書き、意味は料金のページと規約に 1 文で書く。`LICENSE` は変えない
- 契約の欄と「このアプリについて」 (8 言語)、文章の下書き、仕様書、計画の README の文を直した。「このアプリについて」は、契約の欄を出す版でだけ変わる

### 段階 6 の文章の下書き (`docs/account/pages/`)
- 料金とライセンス、利用規約、特定商取引法に基づく表示、プライバシーポリシーを、日本語と英語で書いた。内容はユーザーが確かめた
- 保存と通信の説明は、Studio とサーバーのコードを読んで書いた。施行日はまだ埋めていない

### 段階 6 のページとリンク
- `scripts/account-pages.js` が、文章のファイルから 8 つのページを作る。契約の欄を出す版でだけ作り、本番のビルドには入らない。【 】が残ったまま本番で欄を出すと、テストが失敗する
- リンクはログインの画面、購入の説明、「このアプリについて」 (名前は 8 言語)。リンクが隠れないよう、ダイアログを 42rem にした (固定の高さのまま)
- 確認: 幅 1181px と 360px で横のはみ出しなし。Chrome 159 と Edge 159 で、アプリの画面がエラーなく開く。対応するブラウザーは、この 2 つだけを書いた

### 契約の欄の背景をクリーム色にした (2026-12-30、ユーザーの指示)
- 明るいテーマは Sheets と同じ `#fff8e1`、ダークは `#2e2a1c`、ハイコントラストは `#262200`。文字とリンクの読みやすさ (4.5:1) を、4 つのテーマともテストに足した

### 「変数の組み合わせ」の分類の並び (`claude-code-work` の #53)
- 縦が分類の行で、箱ひげ図は最初の分類が下、クロス表は上になっていた。クロス表を下からに揃えた。計算は変わらない。画像の保存も同じ処理を使う (保存した画像では確かめていない)
- 並びを確かめるテストを足した (直す前は失敗し、直した後は成功)

### Table 1 の「連続の列」を群分けの選択肢に (ユーザーの指示 2026-12-30)
- 連続変数を列に使うのは例外なので、前面に出さない。「群分け」の最後に「連続変数の列を使用」を足し、選んだときだけ「連続の列」の一覧を出す
- 表の列は、選んだ順ではなく一覧の並びの順。一覧はドラッグか Alt+↑↓ で並べ替える (`continuousItems`・`continuousColumnsOf`、`services/table-one.js`)
- 前に連続の列を選んで保存した設定は、「連続変数の列を使用」を選んだ状態で開く
- ウィザードの「群分け」には、すでに使っているときだけ同じ選択肢を出す (列は表の設定で選ぶ)

### Firefox と WebKit での確認 (2026-12-30)
- 主な操作の E2E 152 件を Firefox 162 と WebKit 27.2 で流した。アプリの不具合は 1 件: 狭い画面の Table 1 が枠からはみ出し、枠の中でスクロールできない。枠の幅を画面までに抑えて直した
- ほかの失敗は、試験用の機能がないもの、テストの書き方が合わないもの、流し直して成功したもの。本物の貼り付けは 2 つとも動く
- 未確認: WebKit での画像のコピー (本物の Safari が要る)、WebKit で再読み込みの直後に操作したとき、見本のデータの Table 1 の設定が空になることがある

### 商用利用の契約: 退会の画面 (`claude-code-work` の #52、2026-12-30)
- 契約の欄の最後に「退会」を足した。確認のダイアログで、すぐに終わること、自動では返金されないこと、rStats Add-in for Excel の契約と試用も終わること、元に戻せないことを見せる (8 言語)。退会したらログアウトする
- 返事が届かなかったときも、もう一度押せば、消えたことを確かめてログアウトする
- 規約とプライバシーポリシーの退会の説明を、Studio の画面に合わせた (製品サイトの `account.html` へのリンクは外した)。サーバーの新しい誤り `not-on-sale` の文も足した
- Stripe は本番に切り替え済み。ユーザーが本物のカードで、購入、解約の予約、返金を確かめた (価格は確かめの間だけ 1 米ドル。今は 10 米ドル)
- 退会は偽の返事だけで確かめた。本物のアカウントでは試していない
- 決定 (ユーザー、2026-12-30): 本番への公開は、rStats.js 1.52.1 を取り込んでから。その後 1.0.0 にして販売を始める考え

### 行の多いデータで Maximum call stack size exceeded になる所 (ユーザーの依頼、2026-12-30)
- 正規表現と構文解析で、配列を引数に広げる所 (184 か所) と再帰を洗い出し、大きなデータで動かした。Chrome は約 124,000 個で落ちる
- **表**: 13 万行でセルを直すと、`getData()` (jspreadsheet CE) が落ち、直した値がデータに届かなかった。5 万行からは Studio が 1 行ずつ読む (`src/services/worksheet-long.js`)。途中への行の挿入は、後ろに 5 万行以上あるときは、データに足して表を描き直す
- **最頻値での補完、ウォーターフォール、ダンベル**: 20 万行で落ちた。`limitsOf` に変えた
- **行の絞り込みと計算式**: 入れ子や連なりが 1,000 を超えたら、「式が長すぎる」と知らせる (`tooLong`、8 言語)
- **確認**: `tests/long-data.test.js` と `e2e/long-data.spec.js` (13 万行) を足した。直す前に落ちることは、直す前のコードで別に確かめた
- rStats.js は約 30 の関数を 15 万個で動かし、この誤りはなかった (全部は試していない)。`claude-code-work` の #54 (Sheets) と #55 (rStats.js) に、調べ方を添えて頼んだ

### 1 行に 1 本描く図も、1,000 行を超えたら 1 枚の画像にする (ユーザーの決定、2026-12-30)
- ウォーターフォール、ダンベル、スイマー、平行座標、バブル、大きさや形の違う点。`src/charts/dense-dots.js` に、棒・横線・折れ線・円の数え方を足した。仕様書 §63
- **平行座標の間引きをやめた**: 2,000 行だけを選んで描き、軸の両端もその行だけのものだった。全部の行を描く
- 5 万行を超えたら、1 本ずつは見分けられないことと、ヒストグラムや箱ひげ図を勧める文を添える (8 言語)
- 13 万行での時間 (手元の開発サーバー、前 → 後): バブル 4.1 → 3.2 秒、ウォーターフォール 5.0 → 3.4 秒、スイマー 6.4 → 3.8 秒、ダンベル 8.2 → 7.5 秒、平行座標 5.1 秒 (全部の行)。残りの多くは、描く前のデータの処理
- 1,500 行で、1 本ずつ描いた図と見比べた。`tests/dense-dots.test.js`、`tests/long-data.test.js`、`e2e/chart-rows.spec.js` に足した
- Sheets の指摘 (#54): 比率の検定などの表の `smallestUnit` が 16 万群で落ちた。`limitsOf` に変え、テストを足した。`lmer` が 16 万行で落ちる件は、Sheets が rStats.js に頼んだ (#55)

### 図を描く間も画面を使えるようにする (ユーザーの依頼、2026-12-30)
- 点・棒・線を数えて画像にする処理を Worker に移した (`src/charts/dense-image.js`、`src/services/dense-runner.js`、`src/workers/dense.worker.js`)。待っている間に設定を変えたら、古い描画はやめる
- 待つときは、スピナーと「描いています…」(8 言語) を出す。グラフの画面は、行の読み出し、集計、描画の間で一度ずつ画面に戻る
- むだを省いた: 前の図を新しい設定で描き直すこと、ROC 曲線でしか使わない集計を毎回行うこと、図のデータを Vue に見張らせること
- 13 万行で、続けて画面が止まる最長の時間 (手元、画像にする前 → 今): ダンベル 6.5 → 0.8 秒、スイマー 3.7 → 1.4 秒、ウォーターフォール 3.4 → 0.7 秒、バブル 2.4 → 0.9 秒、散布図 1.0 → 0.2 秒。平行座標は 1.3 秒 (前は間引いていたので比べられない)
- 残り: 集計と、Plot が軸や場所を決める処理は画面側のまま

### 行の多い回帰分析の結果を早く出す (ユーザーの了承、2026-12-30)
- 13 万行の線形回帰で、計算の後に画面が長く止まっていた。結果と入力データの写しの値を、Vue が 1 つずつ見張っていたため。どちらも丸ごと差し替えるだけなので、見張りから外した (`src/services/notebook.js` の `withPlainParts`)
- むだも省いた: 「作ったときのデータを読み込む」を出すかどうかを決めるための、データ全体の写し。同じデータの署名の二重の計算。再読み込みに備えた控えの、結果の 3 回の変換
- 手元の測定: 係数の表まで約 37 秒 → 15〜17 秒、診断の図 4 枚まで約 48 秒 → 22〜26 秒 (前の値は、処理の内訳を調べながら測ったので長め)
- 残り: 計算そのもの (画面の外、約 9〜11 秒) と、実行直後の約 2 秒、結果が届いた直後の約 3 秒の停止
- 「描いています…」が、狭い図で 2 行に折り返さないようにした
- テスト: `tests/large-results.test.js`

### 列の多い表 (ユーザーの指示、2026-12-30。claude-code-work の #56)
- 表の見出しを決めるときに、1 列ごとに全部の列を調べていた。1 度で済ませるようにした (`src/services/column-title.js` の `columnTitles`)。設定の欄と初めの選択にあった同じ形も直した
- 26 列以上のときの選び方を rStats-Sheets と揃えた。分析とグラフの設定では、別の画面 (`src/components/ColumnsDialog.vue`) で名前を絞り込んで選ぶ。ウィザード、データの概要、行の絞り込み、式の欄では、その場に絞り込みと枠を付ける (`src/components/ColumnPages.vue`)。どちらも一度に描くのは 100 列まで
- 読み込みにかかる時間 (30 行、手元の開発サーバー): 300 列 約 2 秒 → 約 1 秒、2,000 列 1 分待っても終わらない → 約 4 秒、5,000 列 約 12 秒。16,384 列は、今も 1 分では開かない (表のマス目をすべて描くためと見ている)。対応は見送り、**5,000 列までをアプリの制限にした** (ユーザーの決定。`MAX_COLUMNS`)。超える表は、理由を出して取り込まない
- 列が 5,000 あると、分析を開くのに約 9 秒、選ぶ画面を開くのに約 5 秒かかる
- テスト: `tests/many-columns.test.js`、`e2e/many-columns.spec.js`

### 小さなヒストグラムの棒は 10 本まで (ユーザーの決定、2026-12-30。claude-code-work の #56)
- 列の見出し、データの概要、列を選ぶ欄の小さなヒストグラムを、20 本までから 10 本までにした (`src/services/column-distribution.js` の `quickBars`)。変わるのは 513 行以上の数の列だけ
- 検定のウィザードの小さな図も同じ処理で数え、同じ列が同じ形に見えるようにした
- 「列の詳細」の大きな図とグラフは変えていない

### Fisher の mid-p の説明に、両側の p 値の定義を足した (ユーザーの指示、2026-12-31。claude-code-work の #262)
- クロス表の検定の選択肢の説明に「片側の mid-p 値の小さいほうの 2 倍 (上限は 1)」を 8 言語で足した (`src/i18n/options/tests.js`)。計算は変えていない
- 文だけの変更なので、ユーザーの指示でテストは流していない

### アプリを SNS で紹介するリンク (ユーザーの指示、2026-12-31)
- 契約の欄の下に、契約中でない人にだけ出す。言語ごとの並びと決まりは仕様書 §88。本番では契約の欄と一緒にまだ隠れている
- 文字のリンクを、各社の公式の画像を使ったボタンに直した (ユーザーの指示)。画像は加工せずアプリの中に置く (`src/assets/share/`)
- 投稿画面の URL は、開くことだけ確かめた。投稿はしていない
- 寄付の受け取り方は、まだ決めていない
- テスト: `tests/account.test.js`、`e2e-account/sign-in.spec.js`

### 「退会」を契約の欄から外し、設定の一番下の「ログイン情報を削除」に (ユーザーの指示、2026-12-31)
- ログインを入会とは言わないので、「退会」という言葉をやめた。ログイン中だけ、設定の一番下に出す。押した後の説明の画面と処理は変えていない
- 利用規約とプライバシーポリシーの、場所と言葉も合わせた (日本語と英語)
- テスト: `tests/account.test.js`、`e2e-account/sign-in.spec.js` (偽の返事だけ。本物のアカウントでは試していない)

### 契約の欄の文を短く (ユーザーの指示、2026-12-31)
- ログインしていないときと契約がないときの文を「商用利用は有料です」にした (8 言語)。SNS のボタンの見出しは消し、読み上げの名前だけ残した
- 「商用利用は有料です」の右に (i) を付けた。有料と無料の利用の例と、料金とライセンスのページへのリンク (ユーザーの指示)。ページには、原則 (非営利の組織は無料、ほかは直接、対価が発生するかどうか。食い違うときは PolyForm の条文を優先する。ユーザーの決定、2026-12-31) と、場面ごとに無料と有料を並べた表を足した
- 開発サーバーの試し表示に言語の切り替えを足し、状態を日本語の名前にした (「有料契約中 (自動更新)」など)

### (i) のツールチップは 1 つだけ開く (ユーザーの指示、2026-12-31)
- 押して出したままにした (i) も、別の (i) を開くと消える (`src/components/InfoTip.vue`)。テスト: `e2e/dashboard.spec.js`

### 初心者の目での評価とツールチップの調査から、6 件を直す (ユーザーの許可、2026-12-31)
- 見出しの漏斗で絞り込んでいる間、表の上に「表示だけの絞り込みで、分析には隠れた行も使う」と出し、「すべての行を表示」のボタンを付けた (`Worksheet.vue`)
- 読み込みの画面: 値の半分以上が数値で、文字が混ざる列を知らせ、「数値として読む」を選べる (`src/services/mixed-columns.js`)
- (i): ダイアログの中ではダイアログの中に出す。画面に入る高さまでにし、残りは中でスクロールする (`InfoTip.vue`)
- クロス表の「迷ったら」に、同じ人の 2 回の回答で選ぶ検定を足した
- 文: 「デモ用データです」をやめてデータを送らないことの説明に。行の絞り込みの例は、開いているデータの列から作る。「データの組み替え」をメニューと同じ「データを整理する」に
- 狭い画面のメニューの文字が背景と同じ色だったのを直した
- 調査書は `C:/Users/numer/Documents/rStats-Studio-調査` (リポジトリの外)

### 初心者が最初に止まる所を 5 件直す (ユーザーの許可、2026-12-31)
- 最初の画面の案内と「前回の続き」、「列の詳細」のデータ型、解析の記録の列の名前、「読み込みの設定」。決まりは仕様書 §90
- 使わなくなった文 `invalidNumber`・`invalidInteger` を消した

### 図入りの (i) を 3 つ (ユーザーの許可、2026-12-31)
- 「対応のある・ない」「箱ひげ図の読み方」「信頼区間の読み方」。決まりは仕様書 §91
- 信頼区間の文を、p 値に関する ASA の声明に沿って直した (「差があるといえる」をやめ、データと合う値の範囲として説明)

## 2026-12-31 rStats.js 1.52.1 に上げ、例の結果を前後で比べた
- 1.52.0 から上げた (手元への取り込みはユーザーの了解済み)。rstats-ui は 0.6.1 のまま
- 例 895 件を同じ乱数で計算して比べた。866 件は同じ、22 件は相対で 1e-6 より小さい差、7 件はそれより大きい差。7 件の中身は、ほぼ 0 の値 (残差、勾配) の揺れ、`regrid` の共分散の桁の持ち方 (掛け戻すと同じ値)、`geeglm` の結果に増えた `cic`。推定値、p 値、選ばれるモデルが変わった例はない
- 正確な検定 (Fisher、二項、Poisson、Mantel–Haenszel、Boschloo) の両側の p 値は、R と違い、確率が観測値よりわずかに高い結果を数えなくなった。ごくまれに R より小さい (`[[82, 83], [177, 260]]` で 0.0525 → 0.0430)。レポートとコードの画面に出る R のコードには、この違いの注記がない
- 混合モデルが約 12 万 5 千行から止まる問題は、16 万行で計算できることを確かめた
- `step`・`stepAIC`: 計算側の向きの初めの値は、範囲がなければ「除くだけ」に変わったが、画面は「両方」を渡すので変わらない (**誤り。下の項で訂正**)。「範囲が空欄なら除くだけになる」という説明は誤り (除いた項は戻りうる) なので、8 言語で直した
- 頑健な標準誤差を使う周辺平均 (`model-effects.js` の差し替え) が 1.52.1 でも効くことを、線形回帰とロジスティック回帰の手計算と比べて確かめた
- 文書: 版の番号、公開されている関数の数 (18 の入口、延べ 951、重なりを除いて 947)、README の古い記述 (公開先、読み取りの部品、書き出しの形式、テストの数) を直した。過去の監査や記録の数字は、いつの版のものかを書いて残した
- 確認: 単体テストは重い 5 ファイルも含めて全件、関係する E2E 67 件、ビルドが成功

### 1.52.1 の取り込みの漏れを 2 件直した (Sheets からの連絡、claude-code-work #268・#270)
- 変数選択 (`step`・`stepAIC`) で「両方」を選んでも「除くだけ」で計算されていた。rstats-ui は定義の初めの値 (`both`) と同じ値を関数に渡さず、1.52.1 の関数は省略時に「除くだけ」になるため。上の「画面は「両方」を渡す」は誤りだった。付属の例ではどちらも同じモデルになるので、前後の比較では見つからなかった
- `src/generated/dotted-names.js` の `ALWAYS_GIVEN` で、向きを必ず渡す。画面の初めの値と保存した設定は変わらない。結果が分かれるデータのテストを `tests/dotted-names.test.js` に足した。直す前のコードでは失敗する
- 不具合があるのは作業ブランチの `6f281d17` からで、本番 (1.52.0) にはない
- 参考文献の一覧が 1.49.1 のままだったので 1.52.1 から作り直した (文献 523 → 539)。`scripts/method-references.mjs` は `package.json` の版を使うようにし、版が合っていることをテストで確かめる

### 図入りの (i) を 8 つ足し、p 値の説明を ASA の声明に沿って直した (2026-12-31)
- 足したもの: p 値、信頼水準、対立仮説、SD・SEM・信頼区間、SMD、相関係数、時間変数、曲線の変換。決まりは仕様書 §91
- 「p 値が小さければ、そう言えます」「有意なら…を示します」のような文を 8 言語で直した。直した所は、群の検定・対応のある群・クロス表・予測の比較の読み方、信頼水準、多重比較、同等性と最小効果の検定、単位根検定、相関、周辺平均の矢印、傾きの帯、SMD、曲線の変換、初心者向けの解説 5 文、検定ナビの同等性・非劣性
- 確認: 単体テストは重い 5 ファイルも含めて全件。画面は日本語 (標準)、ドイツ語 (ダーク、ハイコントラスト、幅 360px) で見た。ほかの 6 言語の画面と、実際の読み上げソフトは見ていない

### 信頼水準を変えられない所をなくした (2026-12-31、ユーザーの指摘)
- 95% に固定されていたのは、群の検定の 3 群以上 (η²・ω²、傾向の傾き)、対応のある 3 回以上の傾向、まとめた値の 3 群以上、順序回帰、メタ回帰と、自動の表を使う分析 12 個。どれも設定の欄を足した。決まりは仕様書 §92
- 周辺平均 (`emmeans`・`pairs`・`contrast`)、ROC 曲線の AUC、Bradley–Terry の図にも同じ欄を付けた
- 図も合わせた: 群ごとの平均、対応のある測定の平均、相関と回帰の帯、一般化線形モデルの曲線の帯、割合の区間。相関と回帰と一般化線形モデルは、欄で水準を変えても図の帯は 95% のままだった
- Tukey の方法の表に、差の信頼区間の列を足した
- 検定ナビから分散分析と順序回帰を開くとき、前に選んだ水準が残らないようにした
- 確認: 95% のままでは、付属の例 895 件の数値は前と同じ (変わったのは、Tukey の区間が加わったことと、コードに水準が書かれること)。`tests/confidence-level.test.js` と `e2e/confidence-level.spec.js` を足した
- 残り: Games–Howell の区間は rStats.js に関数がない

## 2026-12-31 1.0.0 と販売開始の準備 (手元、未公開)
- 版を 1.0.0 にし、ベータ版の表示を画面と README から外した。確かめ方の文 (ほかの統計ソフトでも確かめる) は残した。決まりは仕様書 §93
- 利用規約 (日本語と英語) の第 8 条から「本製品はベータ版で、機能は変わることがあります。」を外した。機能を変えることがある旨は第 10 条にある
- README: License を計画 7 章の案に差し替え、「実用の前に検証が要る」という古い節と、試作から移行中という古い節を今の内容に直した
- 本番のサイトから契約のサーバーを呼ぶ許可 (CORS) があることを確かめた (`OPTIONS` だけ。契約や購入は呼んでいない)
- 施行日を 2027 年 1 月 1 日にし (ユーザーの決定)、契約の欄と料金などのページを本番に出す設定にした (`.env` の `VITE_ACCOUNT=1`)。「まだ公開していない」を確かめていたテスト 2 件は、公開している前提に入れ替えた
- Stripe に依頼中の、対象国の税務処理は、公開を遅らせる理由にしない (ユーザーの決定)。安価な取引で、記録が残るので、必要な処理は後からできる
- メタ回帰と頑健なメタ回帰: 元のモデルが 95% 以外のとき、欄が 95% でも結果が元の水準になっていたのを直した (Sheets からの連絡、#271)

## 2026-12-31 統計学者の立場からのレビュー (ChatGPT、claude-code-work の Issue #273)
対象は `b413f023`、日本語と英語。22 件 (S-01〜S-22)。1 件ずつ今のコードで確かめた。Table 1 の 2 件は、番号が S-06・S-07 と重なっていたので S-11・S-12 と呼ぶ。決まりは仕様書 §94
- **当たり、直した**: S-01 (曲線の変換の「危険度」→ ハザード)、S-02 (p 値の図は両側の t 検定の例と明記)、S-03 (残差の ±2。対数線形モデルの説明も)、S-04 (検定ナビの除いた行の数。同等性と一致度のナビも)、S-05 (リスク比と研究の種類の注)、S-06 (Cox 回帰のロバスト標準誤差)、S-07 (ネットワークメタ分析の順位の向き)、S-10 (中央値からのハザード率)、S-12 (Table 1 の p 値は未調整)、S-16 (推定した重みの不確かさ)、S-17 (Pearson と Spearman)、S-19 (欠損の行)、S-20 (離散分布の上側の p 値)
- **一部当たり、当たった所だけ直した**: S-08 (推移性。解説にはあったので、結果に注を足した)、S-09 (3.92 の式の条件。重みが大きくなりすぎるという指摘は逆)、S-13 (工程能力指数) と S-14 (MANOVA) (解説にはあったので、設定や結果に注を足した)、S-15 (2 標本の KS 検定。厳密な p 値は同じ値があっても正しいことを、すべての割り当ての数え上げで確かめた。近似の p 値だけ注意を書いた)、S-18 (ATT と ATE。日本語は引用と違っていた)
- **S-11、直した (ユーザーの決定)**: Table 1 の「連続の列」に、相関の種類を選ぶ欄 (自動・Pearson・Spearman) を足した。初めは自動で、前と同じ結果
- **S-21、注を出すことにした (ユーザーの決定)**: メタ分析の区間の初めの設定 (正規近似) は変えず、研究が 3 件以上で結果にばらつきがあるときに、Hartung–Knapp 法も確かめるよう結果に注を出す
- **S-22、直した (ユーザーの決定)**: k-means の出発点の初めの値を 1 から 25 にした。5 つのまとまりがある人工データの 300 行で 100 回ずつ計算すると、最もよい分け方にならなかったのは、1 回では 21 回、25 回では 0 回だった。保存済みの分析は、そのときの回数のまま
- Sheets の同じレビュー (#275) から、写した文の 3 件の知らせ (#276) を受けて直した: 尤度比検定の「人数が少ないとき、ふつう最も信頼できます」、Hartung–Knapp 法の「2 件だけでは役に立ちません」、組ごとの t 検定の標準偏差のまとめ方 (初めの設定は R と同じなので変えず、オフにする場面を書いた)
- #276 のほかの指摘: 組ごとの比較の信頼区間 (Tukey 以外にない) と McNemar 検定の割合の差は、まだない。生存曲線の専用画面は、値が 3 種類以上ならエラーで止まるので当てはまらない。Table 1 の p 値の列は、初めは出さないようにした (ユーザーの決定)。保存済みの表は、そのときの設定のまま
- 計算の方法は変えていない。初めの設定で変えたのは S-22 と、Table 1 の p 値の列だけ。文は 8 言語で直した

## 2026-12-31 決め打ちを減らす: 信頼区間と結果の図 (手元、未公開)
ユーザーの指摘 (度数分布の図の「95%」が決め打ちで、信頼区間を消せず、詳しい出力にも出ない)。7 つに分けた案のうち 1〜4 を作った。決まりは仕様書 §95
- **度数分布**: 信頼水準と計算方法 (7 種類) を選べるようにし、表と詳しい出力に信頼区間を足した。図の選択ボタンの名前を「割合」にした
- **結果の図**: 平均の図の区間 (なし・SD・SE・信頼区間)、回帰直線の帯と予測の範囲、箱ひげ図のひげ、ヒストグラムの階級を、図の設定で変えられるようにした
- **推定値、割合、曲線の図**: 信頼区間を消せるようにした。軸の名前と注も合わせて変わる
- **「グラフ」と Table 1**: 信頼水準を 3 択から自由な数にした
- 図の選択ボタンの名前から「信頼区間」を外した (「平均と信頼区間」→「平均」、「推定値と信頼区間」→「推定値」)。区間を消しても名前が合うように。区間の種類は軸の名前に出る
- 平均の図の区間と直線の帯の説明「本当の平均がありそうな範囲」を、「方法の前提が正しいとしたときに、データとよく合う範囲」に直した (図入りの (i) と同じ言い方)
- 直した誤り: 関数の画面で t 検定などの水準を変えても、平均の図の区間が 95% のままだった。99.9% が「100%」と表示される所があった
- `218d1b0e` を push したときの CI で、単体テストが 2 件失敗していた。Table 1 の p 値を初めはオフにした変更に、`tests/bughunt-2026-12.test.js` を合わせていなかったため。テストで p 値をオンにして直した (計算は正しかった)
- 残り (案の 5〜7): 記述統計の平均の信頼区間、ARIMA と ETS の残差の自己相関の図の 95% の帯、分割表と順序回帰の区間の計算方法。確率楕円の 5 択、ROC の AUC、予測の区間は対象外のまま
- ユーザーの指示: 左と中央のペインを広げたときも、契約の欄を画面の右下隅に出すようにした (仕様書 §25 の「広げる」)
- push の前に、独立エージェントにコードレビューをさせ、7 件の指摘を直した: 度数分布で正確な検定を選ぶと重複した表が 2 つ出る、前の版の度数分布との比較が同じ数値でも「違う」になる、不正な水準が「初期値に戻す」で消えない、度数分布のコードにカテゴリ名がなく 8 つを超えると省かれる、ヒストグラムの階級の数に上限がない (1,000 を超えたら自動に戻す)、分散の比と Scheffé と Tukey の水準の扱い (平均の図の水準は図の設定で選ぶ)
- `d9f65bc9` の CI は全件成功。続けて、Sheets からの指摘 (Issue #279) の説明文 4 件を 8 言語で直した (計算は変えていない): GLM の表に p 値が Wald 検定によること、3 群以上の人数の計算に等分散と同じ人数の仮定、差の差分析の設定に並行トレンドの仮定を足し、「0.5 なら差がありません」を「どちらかが大きいという傾向はありません」にした
- `87a1aa0c` で入った不具合を直した (Sheets が写しのテストで見つけた、Issue #279): Table 1 で信頼区間を選ぶと、見出しが「平均 [% CI]」になり水準の数字が抜けていた。同じ名前の内側の関数が呼ばれていたため。8 言語で水準が出ることのテストを足した
- Table 1 の注を 2 点直した: 連続変数の列に相関を出すとき、Pearson か Spearman かを表の下に書く (コピーと保存にも入る)。四分位、SMD、群が欠測の行の説明は、表に出しているものだけにする
- 公開前の確認 (2026-12-31): 9 種類の分析のレポート、度数分布と群の比較の表 (CSV・SVG・PNG) と図 (SVG・PNG) を、信頼水準 90% で実際に保存して調べた。Firefox と WebKit で関係する E2E 20 件中 18 件が成功。残る 2 件はクリップボードの許可の命令に非対応で止まるもので、レポートの保存とコードの表示は別に確かめた。この 2 つでのクリップボードへのコピーは未確認
- 公開の後に直す: メタ分析の一部の表で、「信頼区間」の見出しに水準の数字がない (水準は同じ結果の別の表と図に出ている)

## 2027-01-01 決め打ちだった信頼水準と計算方法を選べるようにする
- ユーザーの指示で、公開前に足りない機能を作った。決まりは仕様書 §95。初めの値は前と同じで、設定を変えなければ数値と図は変わらない
- 作ったもの: 記述統計の平均の信頼区間、分割表の 3 つの区間の計算方法、順序回帰のプロファイル尤度の区間、Dunnett 検定と反復測定の組の差の信頼区間、予測の水準の自由な入力と残差の図の帯、メタ分析の見出しの水準、楕円の割合、ROC の AUC の区間の水準
- Table 1 の注: 相関係数の列がある表で、カテゴリの行の数値は水準ごとの平均 (SD) だと書く (Sheets の指摘、claude-code-work #279)
- 作っている途中で見つけて直したもの: 順序回帰でプロファイル尤度を選んでも注が「Wald 法」のままだった。ARIMA の偏自己相関の図の帯だけ 95% のままだった
- 作らなかったもの: McNemar 検定の割合の差の信頼区間 (計算の部品に関数がない)、Games–Howell の信頼区間 (1.52.2 待ち)
- テスト: `tests/interval-choices.test.js`、`e2e/interval-choices.spec.js` を追加
- 回帰分析の「係数の信頼区間」と、推定周辺平均の「信頼水準」を、「信頼水準」1 つにまとめた (ユーザーの指摘。片方を変えても、もう片方の区間は変わらず、名前から区別できなかった)。設定 `regressionEmmLevel` は廃止。前に保存した分析の互換は取らない (ユーザーの決定)。順序回帰の欄の名前も「信頼水準」にした
- 紛らわしい設定を全体で見直した (ユーザーの指示)。専用フォーム 567 欄、生成フォーム、グラフの設定、Table 1 の名前を突き合わせた
  - まとめた: Cox 回帰の「調整曲線の信頼水準」を「信頼水準」に (設定 `coxSurvivalConfInt` は廃止)
  - 外した: 効果のない設定と、「信頼水準」と重なる「有意水準」(同等性の 2 つの片側検定、級内相関係数)。`src/generated/left-out-fields.js`
  - 名前を直した: 推定周辺平均の多重性調整、メタ分析と分割表の区間の計算方法、2 値のメタ分析の 0 の補正、品質管理の目標値と中心線、定常性の d と D、制限平均生存時間の上限、一般化線形モデルの検定と分散、k-means の図の軸、時系列の交差検証のモデル選択方法、スペイン語の割合の差の区間の側
  - 直した誤り: 推定周辺平均の多重性調整の説明が「表は調整しない区間のまま」となっていた (実際は表も変わる)。「ペア比較の矢印を表示」が図に何も描いていなかった
  - 中国語の画面で、Studio が付け直した生成フォームの欄名が英語で出ていたのも直した (言語の記号の食い違い)

## 2027-01-01 全画面の UI 調査と、その直し
- ユーザーの指示で、独立エージェントに全画面を調べさせた。43 件 (高 4、中 24、低 15)。調査書は Documents の「rStats-Studio-調査」の 03 (リポジトリの外)。決まりは仕様書 §96
- 高の 4 件を直した: McNemar 検定で文字の「あり / なし」の列を選べない (U-01)、数の欄がホイールと ↑↓ で大きく変わる (U-02)、差の検定の標本サイズが「同等性検定」という名前 (U-03)、同等性の検定の結果が「棄却」とだけ出る (U-04)
- 中のうち直したもの: 図と設定の「信頼水準」の名前 (U-05)、予測の水準の単位 (U-06)、群の並び (U-07)、Table 1 の印 (U-08)、狭い画面の送り (U-10)、契約の欄の重なり (U-15)、軸の名前の重なり (U-17)、ネットワークの表の向き (U-22)、レポートの題と日時 (U-24 の一部)
- 残したもの: U-09、U-11〜U-14、U-16、U-18〜U-21、U-23、U-24 の設定名、U-25〜U-43
- テスト: `tests/ui-review.test.js`、`e2e/ui-review.spec.js`、`tests/auto-tables.test.js` に 1 件

## 2027-01-01 論文を書く研究者と査読者の立場からのレビュー (ChatGPT、claude-code-work の Issue #280) の直し
- 9 件のレビューから 16 件を、公開前に直した (ユーザーの決定)。決まりは仕様書 §97
- 直したもの: 比例ハザード性の検定の表、追跡期間の中央値、競合リスクの観察中の人数、「1 − 生存確率」の名前、傾向スコアと差の差の欠測、傾向スコアの重なる範囲、クラスターが少ないときの注意、混合モデルと GEE のまとまり、反復測定の欠測と混合モデルの案内、GEE の欠測の注意、「1 行が 1 人」の案内、P-score の説明、標本サイズの 3 件 (実際の差、有意水準と割り付けの比、使った値の一覧)、α と ω の欠測
- 独立エージェントのコードレビュー (`c44f1de3`) から 3 件: 更新前から開いていたタブで予測の水準が 95 のまま戻る、丸めの差だけの列で記述統計が止まる、前に保存した有意水準の読み替え (同等性の 2 つの片側検定、級内相関係数)
- 公開後の候補: 多重代入、データの加工の記録、クラスター試験の標本サイズ、PRISMA と STARD のフロー図、確認的因子分析
- テスト: `tests/reported-samples.test.js` を追加、`tests/test-wizard-planning.test.js` に 2 件、`e2e/test-wizard-purposes.spec.js` に 1 件

## 2027-01-01 `f7f18fa0` のコードレビュー (独立エージェント) の直し
- `f7f18fa0` の CI は全件成功。変更部分のレビューで見つかった 8 件と、小さな 2 件を直した (ユーザーの決定)。決まりは仕様書 §97 に書き足した
- 差の差: 両方の群の人がいるまとまりを 2 回数えていた。追跡期間の中央値: 下限のない区間を [∞, ∞] と出していた、重みを使うと打ち切りが重みの合計になっていた。標本サイズ: ありえない数の理由が、ほかの欄を変えると消えていた。競合リスク: 数字の群で、人数の並びが凡例と違っていた。反復測定: 順序のある列にも線形のモデルを案内していた。欠測の表: 群だけが欠けると中身のない表が出ていた
- 文: 「人数をそろえないと全体が増える」「0 以外では人数が増える」を「ふつうは」に、「比べられる相手がいません」を「ほとんど、またはまったくいません」に弱めた。追跡期間の表の見出しを「群」にした
- テスト: `tests/reported-samples.test.js` に 5 件、`e2e/test-wizard-purposes.spec.js` の非劣性の 1 件に確認を追加
- 8 言語の翻訳レビューを ChatGPT に頼んでいる (claude-code-work の Issue #281)。直しは、全部そろってからまとめて判定する

## 2027-01-01 8 言語の翻訳レビュー (Issue #281) の直しと、反復測定の不具合
- `03ce5ce8` の CI は全件成功
- ChatGPT のレビューの 67 件を、元の英語・日本語とコードに照らして判定した。決まりは仕様書 §98
- リスク比がハザード比と同じ言葉だった所を、指摘のない所 (結果の表、設定、検定ナビ、生成ヘルプ、参考文献の注) も含めて直した。オッズ比のゆれもそろえた
- 小数点と `%` の前の空白を各言語の決まりに直した。文字で打ち込む欄の説明は点のまま
- 採らなかったもの: T3-3-01 の、用語集を画面のリスク比に合わせる案 (ハザード比と同じ言葉のままになる)。T3-1-03 (標本の SD は人数とともに多少動く)。T1-3-16 (「Restringierte Maximum-Likelihood」のまま)。T1-3-15 と `psSmd` (表の見出しは全言語で短い形)。T2-2-01 のうち、ハザード比を「Razão de riscos instantâneos」に変える案 (リスク比と別の言葉になったので、用語集のまま)
- T1-1b-01 (immortal time bias の中国語) は、どちらの訳がふつうかを確かめられず、今の `永恒时间偏倚` のまま
- 反復測定: 差が全員同じ 2 時点があると、平均で比べる組ごと・基準との比較で分析全体が止まっていた。できない組だけを `—` にした
- テスト: `tests/translated-terms.test.js` を追加、`tests/reported-samples.test.js` に 1 件
- 変更部分を独立エージェントがレビューし、9 件の指摘のうち 8 件を直した
  - この直しで入れてしまった不具合: 文字で打ち込む 2 つの欄 (`rmaMh.add`、`rmaPeto.add`) の「迷ったら」がコンマになり、そのとおり打つと 2 つの数と読まれて別の計算になっていた。全部の組の差が一定のときのエラー文が英語に戻っていた。レポートの計算のコードに余計な呼び出しが入り、区間の計算が落ちていた。中国語の「比どうしの比」を「優勢の比」に変えていた
  - リスク比の直し残し (言語ごとのまとまりにある文、参考文献の注、ドイツ語の案内)、スペイン語の案内の小数、テストの見落とし
  - 直していない 1 件: 差が一定の組があるとき、「詳しい出力」に組の名前が出ない (基準との比較は前から同じ)
- 残っていること: 計算の部品が出す警告は、どの言語でも英語のまま表の下に出る (前から。ユーザーに相談する)

### 2027-01-01 計算の部品の警告を、結果の言語で出す
- 表の注、結果の画面、多変量の「詳しい出力」の警告が、どの言語でも英語のままだった。計算の部品の `translateWarning` を通すようにした (`src/services/engine-warnings.js`、仕様書 §99)
- 表の書式の道具 (`createResultFormatter`) が言語 (`locale`) を持つようにした。日本語と中国語で、群の傾向の検定の注の区切りが「, 」になっていたのも、これで直った
- テスト: `tests/engine-warnings.test.js` を追加 (4 件)
- 画面: 分割表の検定で、日本語とドイツ語の表示を確認。レポートは日本語で確認
- 残っていること: ファイルの取り込みの警告は英語のまま。Studio が自分で書いた英語の文も混じっている

### 2027-01-01 中国語の用語を rStats.js の決定に合わせる
- ユーザーの決定。Issue #283 で rStats.js が決めた言葉にそろえた: リスク比 `相对危险度` (前は `相对风险`)、オッズ比 `比值比` (前は `优势比`)、リンク関数 `连接函数`、2 値 `二分类`
- 変えていないもの: ハザード比 `风险比`、オッズ `优势` と比例オッズ `比例优势`、メールなどのリンクの `链接`、2 変量正規や二元表の `二元`
- `tests/translated-terms.test.js` に 1 件追加。話者による確認はしていない
- 残っていること: rstats-ui 0.6.1 から来る設定の説明には、前の言葉が残っている。rStats.js 1.52.2 の後の新しい版で直る予定

### 2027-01-01 スペイン語・フランス語・ポルトガル語のハザード比
- ユーザーの決定。rStats.js と Sheets の形に合わせ、`razón de riesgos instantáneos`、`rapport de risques instantanés`、`razão de riscos instantâneos` にした (部分分布ハザード比も同じ形)。用語集と仕様書 §98 も直した
- 直す前に、全部の文を英語と並べ、リスク比を指す文が混じっていないことを確かめた
- `tests/translated-terms.test.js` に 1 件追加。話者による確認はしていない

### 2027-01-01 開いた直後の再読み込みで Table 1 の設定が消える
- `13830ff1` の CI で `e2e/table-one.spec.js` の 1 件が失敗した。データを書き終える前に再読み込みすると、データの番号が新しくなり、番号に結び付いた Table 1 の設定が見つからなくなる。書き込みを遅らせると同じ症状になった (CI の失敗がこれだという記録はない)
- 開いた直後の書き込みを 0.4 秒待たずに始める (`src/composables/useTabState.js`)。書き込みの最中の再読み込みでは、まだ起こりうる
- テスト: 書き終わりを待ってから再読み込みする。`e2e/tab-state.spec.js` に、開いてすぐ書くことの 1 件を足した

### 2027-01-01 結果の表の見出しの (i) を増やし、消せるようにした
- ユーザーの指示。推定値 (回帰の係数)、標準誤差、検定統計量、自由度、オッズ比、ハザード比、R² に、短い説明の (i) を足した (8 言語)。決まりは仕様書 §100
- ユーザーの指示で、ほかの分析の表にも同じ言葉の (i) を付けた。標準偏差、リスク比、率比、部分分布ハザード比、標準化差、I²、τ²、AIC、検定ごとの統計量 (W、H など) の説明を足した。全部の例の表で付き方を集計して、漏れと付けまちがいを直した
- (i) が目立ちすぎるという指摘で、(i) の色を全部の画面で薄くした (`--theme-info-icon`)
- 設定に「結果の表の見出しに (i) を付ける」を足した。ブラウザーに保存する
- 話者による翻訳の確認はしていない

### 2027-01-01 rStats.js 1.52.2・rstats-ui 0.7.0 と、区間の追加
- Sheets の改善のうち Studio にまだなかった 4 件を取り込んだ (ユーザーの指示)。決まりは仕様書 §101
  - Games–Howell の比較に、差の同時信頼区間を足した (`gamesHowellIntervals`、1.52.2 の新しい関数。#272 で頼んだもの)
  - McNemar 検定と Stuart–Maxwell 検定に、割合の差と信頼区間を足した。例外として Studio で計算する (ユーザーの決定)。R の `PropCIs::scoreci.mp` と 7 組で一致し、補正なしの検定と 0 を含むかどうかが 224 通りでそろう
  - 「ROC 曲線の座標」に、感度・特異度・的中率の正確な信頼区間を足した
  - ファンネルプロットの回帰検定の線形モデルで、統計量の見出しを z 値から t 値に直した
- 版上げ: 例 895 件を前後で比べた。変わった数値は丸めの範囲で (最も大きいもので arima の標準化残差 1 つが 1e-9 ほど)、ほかに順序回帰の例に「データが分離している」の警告が付いた
- 公開されている関数は 948 (1 つ増えた)。参考文献の解説の訳語 (リスク比・オッズ比など) も新しい版に合わせた
- 新しい版で設定の定義が変わった 2 か所に合わせた。ステップワイズの「探索方向」は初期値がなくなったので、Studio の側で今までどおり「両方向」から始める。生存曲線の関数のフォームには「クラスターラベル」の欄が増えた (専用の生存時間分析の画面には足していない)
- Tango の区間を部品に頼む Issue (#284) を rStats.js 宛てに出した。入ったら `pairedDifference` を差し替える
- この区間は Studio の計算なので、レポートの「計算のコード」には載らない
- 確認: 単体テスト 1,652 件がすべて成功。例のコードは失敗 0 件で、今回の検定に差はない。関係する E2E はビルドした版で 108 件成功 (Chromium)。全件は CI
- 新しい文の話者による確認はしていない

### 2027-01-01 Games–Howell と Scheffé の検定の、多重比較の注
- 単独の 2 つの検定の結果に「p 値は多重比較の調整なし」と出ていた。「調整済み」に直し、p 値の見出しも「調整済み p 値」にした (仕様書 §102)。計算の値と、8 言語の文は変えていない (前からある文を使った)
- 組の表になる検定を関数ごとに動かして調べ、ほかに誤った注はなかった。調整の方法で「なし」を選んだときの注は、正しいので残した
- 折りたたんだ「詳しい出力」は計算側の出力のままで、直していない
- テスト: `tests/auto-tables.test.js` に 1 件追加。単体テストは 227 ファイルすべて成功
- `claude-code-work` の #279・#272・#267 に、`6f6f8104` の取り込みを知らせた

### 2027-01-01 Table 1 とグラフを、プロジェクトとレポートに入れる (UI 調査の U-09)
- `def6c3ca` の CI は全件成功し、#279 で Sheets に知らせた
- ユーザーの決定で「レポートに追加」ボタンにした。決まりは仕様書 §103
- プロジェクトファイルとブラウザーへの保存に、Table 1 の設定、最後に開いていたグラフ、レポートに追加した表と図が入る。別のブラウザーで開いて、同じ表と図が出ることを E2E で確かめた
- グラフの画面は、ほかの画面へ移って戻るとヒストグラムに戻っていた。保存したグラフが消えるので、最後のグラフで開くようにした
- 作る途中で入れて直した不具合: Table 1 を作る前に保存した作業を開くと、ブラウザーが覚えている表が空になった (`e2e/two-tabs.spec.js` が見つけた)
- レポート作成の画面の「分析 n 件」などの文を、表と図が混じっても合うように直した (8 言語)
- テスト: `tests/centre-settings.test.js`・`tests/report-items.test.js`・`e2e/centre-to-report.spec.js` を追加。単体テストは全件、関係する E2E は 130 件が成功 (Chromium)。全件は push 後の CI
- 画面: 日本語 (明)、ドイツ語 (暗)、日本語の幅 390 px (暗) を見た。新しい文の話者による確認はしていない

### 2027-01-01 1.0.0 を本番に公開し、商用利用の契約の販売を始めた
- `14b92b4c` を `main` に push (ユーザーの許可)。CI は `deploy`・`moved` まで全件成功。前の本番は `4081581a` (0.3.0)
- 公開の前に確かめたこと
  - 契約サーバーと Firebase が本番のアドレスを許可していること (Chromium・Firefox・WebKit。無効な証明を送っただけ)
  - 0.3.0 の本番で保存した作業を 1.0.0 で開き、解析の記録と Table 1 が残ること (Chromium)
  - 規約とプライバシーポリシーの施行日、空欄がないこと、価格
- 公開の後に本番で確かめたこと
  - 分析、Table 1、グラフ、「レポートに追加」、レポート作成、ログインの画面 (Chromium、ログインと購入はなし)
  - ユーザーがログインし、契約の状態が正しく出ることを見た
- 確かめていないこと: 1.0.0 で保存した作業を 0.3.0 で開けるか (Rollback したとき)
- #284: rStats.js の関数は `pairedPropDiffCI` で、1.52.3 に入る予定 (公開日は未定)。0/1 の列は既定で 0 の割合になるので、1 の割合には `levels: { x: [1, 0] }` を渡す

### 2027-01-01 ChatGPT の数値の計算し直し (#287) の答え合わせと、方針の変更
- 3 体の答えを R と Studio の値と見比べた。Studio の誤りは見つからなかった。ChatGPT の誤りは 2 つで、どちらも自分で書いた分散の式 (Kendall、Mantel–Haenszel)。生存時間の中央値の違いは決め方の違い
- ユーザーの決定: ChatGPT のレビューは続けず、Studio にオートパイロットを付けて不具合を探す (1.0.1)

### 2027-01-01 オートパイロットの段階 1 (手と台本)
- 決まりは仕様書 §104、使い方は `docs/AUTOPILOT.ja.md`。部品は `src/autopilot/`
- 台本 3 本 (2 群の比較とレポート、Table 1、グラフ) が、Chromium (日本語)・Firefox (英語)・WebKit (ドイツ語) で最後まで動いた
- 利用者の保存が変わらないこと、外への通信が 0 件であることを `e2e/autopilot.spec.js` で確かめた (6 件成功)。単体テスト 1,667 件も成功
- アプリの側の変更: `main.js` の先頭で `gate.js` を読む、`__rStatsStudioTest` に `busy` を足す、Table 1 の「すべて追加」に `data-action`
- 見つけて、まだ直していないもの (開発中だけ出る Vue の警告): `AnalysisResultsPanels` に使わない `format-pvalue` を渡している。`ResultFigure` の中の `PlotChart` が、描く前に `spec` と `title` なしで作られる

### 2027-01-01 数値のセルを空にすると 0 になる不具合を直した (1.0.0 の本番にある)
- 数値のセルを開いて (ダブルクリック、F2) 中身を消し Enter を押すと、欠測でなく 0 が入っていた。Delete キー、Backspace キー、切り取りでは正しく欠測だった。オートパイロットの探索で見つけ、本番でも本物のキー操作で再現した
- 原因: 表の部品は、数値の列に `allowEmpty` がないと、空の入力を 0 に変える。`Worksheet.vue` の列の設定に `allowEmpty: true` を足した
- すでに 0 になって保存された値は、元から 0 の値と見分けられないので、自動では戻せない
- テスト: `e2e/worksheet-sync.spec.js` に 1 件追加 (直す前のビルドでは失敗、直した後は成功)。表を使うほかの spec と、単体テスト 1,671 件も成功 (Chromium)。E2E の全件は push 後の CI

### 2027-01-01 版を 1.0.1 にし、左上に番号を出した
- アプリ名の横 (前にベータ版の印があった所) に `STUDIO_VERSION` を出す (ユーザーの指示)。幅 1600・1000・390 px で、ほかのものと重ならないことを見た (Chromium、日本語)
- 本番には上げない (ユーザーの決定)。オートパイロットのデバッグと撮影は手元でできるため。本番は 1.0.0 のままで、数値のセルを空にすると 0 になる不具合が残っている

### 2027-01-01 オートパイロットの段階 2〜4 (探索、AI 用の命令、撮影)
- 探索 (`explore.js`・`checks.js`・`verify.js`・`shorten.js`)、画面を文字で返す `look()`、`scripts/autopilot.mjs` (`explore`・`replay`・`film`)。使い方は `docs/AUTOPILOT.ja.md`
- わざと壊した画面を見つけること、同じ番号は同じ手順になること、`look()` の結果だけで分析を進められることを E2E で確かめた (オートパイロットの E2E は 10 件)。撮影は台本 1 本 (日本語、暗い配色) で、動画と画像ができることを見た
- 見つけた不具合
  - (直した) 数値のセルを空にすると 0 になる
  - (まだ) 割合の検定の例 → 列の詳細の窓で、チェックを入れて型を「因子」に変え、説明 (i) を 2 つ開いて Esc を 2 回 → 別の分析の例を読み込むと、画面の更新に失敗する (`insertBefore`)。説明を開かなければ起きない。→ 下の項で直した
  - (まだ) 交差相関の図で、列に欠測があり、欠測の扱いが「あれば止める」だと、英語の文 `missing values in object` が出る
  - (未確認) 10 秒を超える待ちが 4 回。並列で流した影響かもしれない

### 2027-01-01 窓の中で説明を開いた後に、画面の更新に失敗する不具合を直した
- 列の詳細の窓で説明 (i) を 2 つ開いて閉じ、別のデータを開くと、`insertBefore` のエラーが出て、列の詳細の窓が空になっていた。オートパイロットの探索で見つけた
- 原因: 説明の吹き出しを `<dialog>` のすぐ下に移していた。窓の中身が替わるとき、Vue は次の兄弟の要素の前に置くが、それが一緒に消える吹き出しだった
- 直し: `src/services/dialog-layer.js` の `layerOf` が、窓の中に消えない置き場を作る。`InfoTip`・`ColumnRow`・`PlotChart` (メニュー 2 か所) で使う。窓の中へ Teleport するときは、これを使う
- テスト: `e2e/variable-inspector.spec.js` に 1 件追加 (直す前は失敗、直した後は成功)。関係する E2E は成功 (1 件がブラウザーの停止で失敗し、3 回流し直して成功)、単体テスト 1,671 件も成功 (Chromium)

### 2027-01-01 オートパイロットの探索を、途中で止められるようにした
- 「ひとりで探索」の間、「止める」「一時停止」「1 手進む」が押せなかった (ユーザーの指摘)。押せるようにし、Esc キーでも止まるようにした。今の 1 手が終わったところで止まる

### 2027-01-01 相関の図で、欠測があるときの英語の文を 8 言語にした
- 自己相関・偏自己相関・交差相関の図で、列に欠測があり「欠損値があればエラー」のままだと、英語の `missing values in object` だけが出ていた。理由と、変える設定を書いた文にした (`text.missingStops`)。設定の名前は画面の言葉を差し込む
- 計算の値と初めの設定は変えていない。同じ設定のある図はこの 3 つだけ
- 単体テスト 1,672 件とグラフの E2E 24 件が成功。画面は日本語 (幅 1600、明) とドイツ語 (幅 390、暗) で、文が出ることと、文のとおりに変えると図が描けることを見た。新しい文の話者による確認はしていない
- #279 に Sheets から連絡: 推定周辺平均で、交互作用についての注意が自動の表に出ない。Studio のコードも同じ作り。画面での確認と直しはこれから

### 2027-01-01 グラフのエラー文を、図が出るはずの場所に移した
- 右の長い設定欄より下、画面の下端に出ていて、スクロールしないと気付けなかった。「レポートに追加」のすぐ下に出す。幅 1600 (日本語、明) と 390 (ドイツ語、暗) で見た
- テスト: `e2e/chart-examples.spec.js` で、スクロールせずに見えることを確かめる

### 2027-01-01 推定周辺平均の、交互作用についての注意を出し、注を 8 言語にした (#279 の Sheets の指摘)
- 起きていたこと: 交互作用のある因子で平均したときの計算側の注意が、表にも詳しい出力にも出ていなかった。表の下の注は、どの言語でも英語だった
- 直し方は仕様書 §105。比較や検定にも引き継ぐ。回帰の結果の中の推定周辺平均 (`EmmResults.vue`) の注も訳す。計算の値は変えていない
- 注が増えると、以前の版で保存した結果を「同じモデルではない」と判定してしまうため、後ろに注が足されただけなら同じとみなす (`useAnalysisNotebook.js`)。以前の形にした作業を開いて、ペア比較を続けられることを一時テストで確かめた
- テスト: `tests/engine-notes.test.js` (3 件)、`e2e/results-of-others.spec.js` に 1 件。単体テスト 1,675 件と、関係する E2E 29 件が成功。日本語の画面で見た
- 追記: 回帰の結果の中の推定周辺平均では、注意がまだ出ていなかった (`grid.messages` にだけ入る)。見出しの下に出すようにし、`e2e/dashboard.spec.js` で確かめた
- 残り: レポートには、回帰の中の推定周辺平均は図だけが載り、注意は載らない (コードを読んだだけで、画面では未確認)

### 2027-01-01 推定周辺平均の見出しと縦軸を 8 言語にした
- 単独の表の `emmean` (`src/i18n/engine-labels.js`) と、回帰の中の表の `emmean`・`SE`・`lower.CL` など (`EmmResults.vue`)。交互作用プロットの縦軸は、隣の図と同じ「推定平均」にした (英語も `Linear prediction` から `Estimated mean` に)
- 単体テスト 1,676 件と、関係する E2E 5 件が成功。日本語 (幅 1600) とドイツ語 (幅 1280) の画面で見た
- 残り: 「推定周辺平均グリッドの尺度変換」の表の `prob` などは英語のまま。列や水準の名前と同じ言葉のことがあり、単純に置き換えると利用者の名前まで訳してしまう

### 2027-01-01 探索の確認と、再読み込みの後に作業が戻るまでの表示
- 今の版で探索を 48 通り (5,242 手) 流し、問題 11 件をたどり直した。画面が壊れるもの、数値が変わるものはなかった。前回の「記録の切り替え 12 秒・再実行 20 秒」は、1 つずつ測ると再現しなかった
- 直したもの: 再読み込みすると、作業が戻るまで最初のサンプルデータと「記録 0 件」が見えていた (大きめの作業で約 2 秒、処理を 4 倍遅くすると約 6 秒)。「前の作業を開いています…」(8 言語) で覆うようにした (`ReturningCover.vue`、仕様書 §74)。保存の仕組みと計算の値は変えていない
- テスト: `e2e/tab-state.spec.js` に 1 件 (直す前のビルドでは失敗)。単体テスト 1,676 件と、関係する E2E 40 件が成功。日本語 (幅 1600) とドイツ語 (幅 390、明暗) の画面で見た
- 同じ探索で見つけた、列の説明の吹き出しが残る件は、次の項で直した

### 2027-01-01 列の詳細の窓を閉じた後に、列の説明の吹き出しが残らないようにした
- 起きていたこと: 列の一覧の ⓘ で詳細の窓を開いて閉じると、キーボードの位置が ⓘ に戻ったのを「キーボードで移ってきた」と受け取り、吹き出しを出していた。自動保存のチェック欄などに重なって押せなかった
- 直し方: 窓が閉じて戻ったときは出さない (`useVariableInspector.js` の `focusReturns()`、`ColumnRow.vue`)。マウスが ⓘ の上に止まったままのときも出さない。キーボードで移ったときと、マウスを動かして重ねたときは、これまでどおり出す
- テスト: `e2e/column-picker.spec.js` に 1 件 (直す前のビルドでは失敗)

### 2027-01-02 撮影の 5 点を直した (オートパイロット、§104)
- 「見せる」ときは、選び済みの列も一覧を開いて選び直す。入力する文は `text: { ja, en }` で言語ごとに書ける
- 動画: 字幕を画面の下の帯に出し、アプリの画面に重ねない。録画はアプリが開き終わってから始める。大きさは 1920 × 1080 になり、Table 1 の右端の列が切れない
- 画像は録画とは別に、もう一度動かして撮る (ポインターと字幕なし)
- 画面で見せるときの字幕は、操作する所に重なると上へ移る
- 確かめたこと: `e2e/autopilot.spec.js` 12 件 (Chromium)。日本語・明るい配色で 3 本を撮り直し、コマを目で見た

### 2027-01-02 値が 0 のセルを空にしても 0 のまま残る不具合を直した (`e07a1fbe` の直し漏れ。1.0.0 の本番にもある)
- 見つけ方: オートパイロットの探索 (番号 434)
- 原因: 表の部品は、編集の前と後の値を `==` で比べる。数の 0 と空の文字が等しいとされ、変更が捨てられていた
- 直し方: 表に渡すときだけ 0 を文字の `'0'` にする (`src/components/Worksheet.vue`)。データに入る値は今までどおり数の 0
- テスト: `e2e/worksheet-sync.spec.js` に追加 (直す前のビルドでは失敗)

### 2027-01-02 「p = < 0.0001」を「p < 0.0001」にした
- 生存時間の log-rank と傾向の検定、メタ回帰、サブグループ、ほかの専用の表の注で、等号と不等号が並んでいた
- `src/services/statistical-format.js` の `oneSign` を、表の注 (`analysisTables`) と 2 つのメタ分析の画面で使う
- テスト: `tests/auto-tables.test.js` に、注に「= <」がないことの確認を追加。単体テスト 1,676 件成功。5 つの分析の画面でも確かめた


### 2027-01-02 夜間の探索 (36 通り + スマホ幅のドイツ語 12 通り) で気付いた見た目の直し

- 生存時間の表: 2 つ目の題が「生存時間解析 (2)」だったのを「生存曲線の群間比較」に。英語のままだった見出し (`se(rmean)`、`0.95LCL` など) を 8 言語に。`tests/strata-signs-trend.test.js` に確認を追加
- Table 1 の設定で、「水準と順序」の見出しが上の選択欄に重なっていたのを離した
- 3 ペインの画面で、解析の記録の見出しの文字が上の帯に透けて見えていたのを隠した
- オートパイロット: 重なった窓では一番上だけを操作する、開いた説明が欄を覆うときは Esc で閉じてから押す、例のない分析の案内を問題に数えない、狭い画面では「解析の記録」を開いてからプロジェクトの保存を確かめる
- スマホ幅の 8 件は、どれもアプリの不具合ではなく探索の側の誤り (確認の窓の後ろを押そうとした、自分で開いた説明が重なった)


### 2027-01-02 結果に残っていた英語を 8 言語に (全部の分析の例を日本語で計算して調べた)

- 予測の比較: 方法の名前が設定の欄では日本語なのに、結果の表と詳しい出力では英語や内部の名前 (`snaive` など) だった。設定の欄と同じ名前にした
- 反復測定の分散分析、モデルの比較、時系列の分解、指数平滑などの見出し、総当たりの比較の題、特異な当てはめの注、trim and fill で補った研究の名前を 8 言語に (`src/i18n/engine-labels.js`・`engine-notes.js`)
- レポート: 回帰の中の推定周辺平均の図の下に、交互作用の注意が載らなかったのを直した
- 残っているもの: 使う人の少ない分析 (対応分析、判別分析、2 段階の試験計画など) の内部の見出し。利用者の列名と同じ言葉になりうるので、分析ごとに決める必要がある


### 2027-01-02 読み込みで値が 1 列ずれる不具合を直した (1.0.0 の本番にもある)

- 起きること: CSV や TSV の初めの数行に、列名の数より値が 1 つ多い行があると、先頭の列が行名と解釈され、すべての値が 1 列ずつ左にずれていた。警告も出なかった。後ろの行にあるときは計算側が列を足し、警告を出していた
- 直し: 値が多い行とそうでない行が混ざるときは、行名とせずに読み直し、余った値を `V3` のような列に入れて、行番号と一緒に知らせる (`src/services/rstats-io.js` の `widerLines`)。すべての行に 1 つずつ多いときは、今までどおり行名とする
- 読み込みの警告とエラーの文を 8 言語にした (`src/i18n/import-warnings.js`)。まれな警告は英語のまま。話者による確認はしていない
- メタ分析の I² が出せないとき、「—%」でなく「—」と出す。相関の「値のそろった行が足りない」の文の訳し漏れも直した
- オートパイロット: データが 0 行のとき、分析やグラフの画面がないことを問題に数えない
- テスト: `tests/uneven-lines.test.js`
- 探索 night5 (WebKit・中国語・1,103 手): 出たのは待ちの長さ 2 種類だけ (プロジェクトの保存と再開 14 秒、例の読み込み)。並列で流した中での値で、単独では測っていない


### 2027-01-02 区切り文字が拡張子と違うファイルを、正しく読み込むようにした (1.0.0 の本番にもある)

- 起きること: 「;」区切りの `.csv` (小数点がカンマの国の Excel が作る) は、列が 1 つに潰れ、小数があると数の一部が失われていた。タブ区切りの `.txt` は、見出しがデータの行になり、空欄があると値が左にずれていた。設定には「区切り: 自動」と出ていたが、拡張子だけで決めていた
- 直し: 「貼り付けて読み込む…」と同じ見分け方をファイルにも使う (`src/services/rstats-io.js` の `readAsSeparated`)。仕様書 §78
- 変えていないこと: 拡張子どおりの区切りが見出しにあるファイル、空白区切りの `.txt`、区切りを自分で選んだとき
- テスト: `tests/uneven-lines.test.js`


### 2027-01-02 「F」「T」だけの列が FALSE・TRUE に書き換わる不具合を直した (1.0.0 の本番にもある)

- 起きること: 性別の列が「F」だけ、または値が F と T だけのとき、R の読み方のまま真偽値にされ、「FALSE」「TRUE」と表示されていた。警告もなかった
- 直し: ファイルの文字のまま残す (`src/services/rstats-io.js` の `readDelimitedSafely`)。「TRUE」「FALSE」と書いてある列は今までどおり
- テスト: `tests/uneven-lines.test.js`


### 2027-01-02 1 列だけのデータを書き出すと、欠測の行が読み直しで消える不具合を直した

- 起きること: 列が 1 つだけのデータを CSV・TSV に書き出すと欠測が空行になり、読み直すと (R や Excel でも) その行が飛ばされて行数が減っていた
- 直し: 行が空になるときは `""` と書く (`src/data/csv.js`)
- 確かめ: 列名と値に記号や改行を混ぜた 1,500 通りのデータを、CSV・TSV・JSON・YAML に書き出して読み直した。ほかに変わったのは、数だけの列の中の文字「NA」と、全角の数字だけ

### 2027-01-02 デモの自動再生 (段階 1)

- ユーザーの依頼。右ペインをタブにし、「解析の記録」の隣に「デモの自動再生」を置いた (仕様書 §106)。今は撮影に使っている 3 本
- 台本は `src/autopilot/scripts/` から `public/demos/` へ移し、押したときに取る。撮影も同じファイルを読む
- 確かめ: `e2e/demos.spec.js` (押す前は読み込まない、利用者の作業・保存の中身・「戻る」が変わらない、外へ送らない、一時停止・1 手・初めから・Esc、取れないとき、3 本が最後まで進む) を Chromium で。Firefox と WebKit ではグラフの 1 本を手元のスクリプトで
- ユーザーが見て、ポインターとスクロールが飛ぶと指摘。速さの決まりを `src/autopilot/motion.js` に組み込んだ (台本ごとには決めない)。1 コマの動きは最大 1,044px から約 25px になった
- 段階 2・3: シナリオ 5 本を足して 8 本にし、字幕を 8 言語にした。台本から合成データのファイルを読み込む手 `data` を足し、列を名前でも指せるようにした。狭い画面では、右ペインの引き出しを台本が自分で開け閉めする
- 確かめ: 8 本を 8 言語のうち日本語・ドイツ語・英語・フランス語・韓国語・ポルトガル語で最後まで (幅 1024〜1440)。中国語とスペイン語は生存時間とデータを整えるの 2 本。E2E は台本ごとに分けた。単体テスト全件も成功。新しい字幕は、話者による確認をしていない

### 2027-01-02 Cox 回帰の「層別」の初めの値を「なし」にした (ユーザーの決定)

- 起きていたこと: 治療などの文字の列が初めから層別に入り、説明変数の一覧に出なかった。そのまま計算すると、治療のハザード比が出なかった
- 直し: 初めは層別なし (`useAnalysisChoices.js`・`useAnalysisOptions.js`)。保存した作業と記録の設定、計算は変わらない
- デモ「生存時間を比べる」から、層別を外す手を除いた

### 2027-01-02 Table 1 のデモを、機能の紹介として作り直した
- 「簡潔すぎて、できることのごく一部しか見せていない」という指摘。約 25 秒から約 3 分半にし、専用の合成データ (`public/demos/table-one/cohort.csv`、140 人) を使う。見せるものは仕様書 §106
- 台本の仕組みに 2 つ足した: `{列の名前}` (セレクターの中で列の ID に替わる) と `when` (あるときだけ行う)。`docs/AUTOPILOT.ja.md`
- カードの長さは、2 分以上なら分で書く
- 「動きを減らす」設定の PC で、ウィザードの中のスクロールが一度に飛んでいた。再生中は、アプリが自分で動かす所もこの設定を見ないようにした (`src/autopilot/motion.js`)。1 コマの最大は 287px から 51px に
- 確かめ: 単体テスト 1,690 件 (`motion.js` の直しの後は関係する 13 件)、デモとオートパイロットの E2E 36 件 (Chromium)、8 言語で最後まで。E2E の全件は push 後の CI

### 2027-01-02 グラフのデモの作り直しと、デモの見やすさ (ユーザーの指示)
- グラフのデモも、約 35 秒から約 4 分の機能の紹介にした。専用の合成データ (`public/demos/chart/trial.csv`、160 人)。見せるものは仕様書 §106
- グラフの種類を替えるとき、画面が一度に 540px ほど飛んでいた。替える前に、決まった速さで上まで戻す (`src/autopilot/runner.js`)
- デモの再生中の画面には、契約の欄 (「商用利用は有料です」) を出さない (`src/App.vue`)
- 押すものの端が切れたまま押していて、何のボタンか分からなかった。全体と名前の文字が見えるまでスクロールし、重なったお知らせは先に閉じてから押す (`src/autopilot/hand.js`)。高さ 520px の画面で 8 本を調べ、切れたり隠れたりしたまま押すのが 151 回中 9 回から 0 回に
- お知らせを閉じようとした瞬間に、それが時間切れで自分から消えると、デモが止まることがあった。先に消えたら、そのまま続ける
- デモとオートパイロットの E2E 38 件 (Chromium) と単体テスト 1,690 件が成功。グラフのデモは 8 言語で最後まで動いた

### 2027-01-02 rStats.js 1.52.3 を取り込んだ (ユーザーの指示)
- 対応のある割合の差の信頼区間 (Tango 1998) を、Studio の自前の計算から計算側の `pairedPropDiffCI` に差し替えた。約 14,800 通りの表で前の計算と比べ、差は最大 7e-13。レポートの計算のコードにも、この関数が載るようになった
- 分析の例の全部 (893 個) を 1.52.2 と 1.52.3 で比べた。乱数を使う例は、同じ乱数にして比べた。違ったのは、予告のあった `ppr` (射影追跡回帰) の `beta` だけ。応答の単位になり、結果に「係数の単位: 応答」が出る
- 予告のあったほかの 2 つのうち、`lsMeans` は Studio では使っていない。`predictRmaMv` は例では変わらなかった。水準ごとに分散のあるモデルで説明変数も水準も指定しないときは、`NaN` の 1 行でなく水準ごとの行が出る (計算側の直し)
- rstats-ui は 0.7.0 のまま。`pairedPropDiffCI` だけの入力画面はない
- 単体テスト 1,690 件と、デモ 8 本を含む E2E 116 件 (Chromium) が成功
- `c144beab` の CI は、探索のテストが 1 件失敗した。生成フォームの読み込みが 80 ミリ秒を超えると、終わる前に次の手へ進んでいた (前からの弱点で、通信が遅いとデモでも起こりうる)。「読み込み中」の文に `aria-busy` を付け、終わるまで待つようにした (`src/generated/GeneratedForm.vue`)

### 2027-01-02 1.0.1 を本番に公開した (ユーザーの許可)
- `f30ad8e5` を `main` に push。CI は全件成功し、https://rstats-studio.emuyn.net/ が 1.0.1 に替わった
- 本番の画面を Chromium・Firefox・WebKit で確かめた: 版の表示、「;」区切りの CSV の読み込み、デモ「はじめての操作」の再生の始まり、デモ中に契約の欄が出ないこと。エラーはなく、外への通信もなかった。ログインと購入はしていない
- 確かめていないこと: 新しい 8 言語の文の、話者による確認。デモ 8 本を Firefox と WebKit で最後まで流すこと

### 2027-01-02 ログイン前の欄と料金のページに、価格を目立つように出した
- ユーザーの依頼。料金のページの価格は冒頭の文の中にあるだけで、見落とされていた。「商用利用: 1 人あたり年 10 米ドル」「それ以外: 無料」を大きく出す (日英)
- ログインしていないときの欄の文を「商用利用は年 10 米ドル + 税」に替えた (8 言語)。契約がないときの文は変えない (購入のボタンに価格がある)
- 規約、価格、契約の処理は変えていない
- Firefox と WebKit でデモ 8 本が最後まで進むことを確かめた (日本語、幅 1440px、「速い」)。Firefox だけ、Table 1 の設定欄の「信頼水準」の行が折り返さず、欄が右にはみ出していた (1.0.1 のビルドで確認)。`TableOneBuilder.vue` の幅の決め方を直した。e2e は 3 つのブラウザーで確かめる。CI には Chromium しかないので、Firefox と WebKit は手元だけ
- グラフの設定欄 (`ChartOptionsPanel.vue`) でも、「信頼水準」の欄が出ると Firefox で同じはみ出しが起きていたので、同じやり方で直した。スライダーの左右の余白 (ブラウザーの初めの 2px) も除き、3 つのブラウザーではみ出しが 0 になった
- 契約が終わったときの欄に、「商用利用は有料です。」と書き、説明の (i) も付けた (8 言語)。ユーザーの指摘

### 2027-01-02 リンクからデモを直接再生する
- ユーザーの依頼。`?demo=<id>` を付けて開くと、何も押さなくても再生が始まる (仕様書 §106)。閉じるとデモの一覧になり、アドレスから `?demo=` が消える
- 720px 以下の画面では再生せず、一覧と理由を出す (カードから始めるときと同じ)
### 2027-01-02 紹介ページを作り、デモのカードを載せた
- ユーザーの依頼。紹介ページがなかったので、8 言語の静的なページを作った (仕様書 §107)。左上のロゴ・名前・版の番号を押すと、新しいタブで開く。前の「データの概要へ移る」動きはなくし、`e2e/home-entry.spec.js` は `e2e/landing.spec.js` に替えた
- 人に渡す URL は `https://rstats-studio.emuyn.net/welcome/` (公開した後)。まだ公開していない
- 確かめていないこと: 新しい 8 言語の文の、話者による確認
- デモは、画面が出てから 1 秒待って動き始めるようにした (ユーザーの指示)。再生の仕組みで決めているので、8 本すべてとリンクからの再生に効く

### 2027-01-02 1.0.2 を本番に公開した (`b2f7ded0`)
- 中身: 紹介ページ、デモへの直接リンク、デモの始まりの 1 秒の待ち、価格の表示、契約が終わった欄の文、Firefox の設定欄のはみ出しの直し。作業ブランチと `main` の CI は全件成功
- 本番を Chromium・Firefox・WebKit で確かめた: 版、ロゴから紹介ページが開くこと、`/welcome` と `/welcome/`、8 言語のページと写真、カードからデモが始まること、外への通信がないこと。ログインと購入はしていない
- WebKit だけ、画面の大きさを測る処理の知らせ (ResizeObserver loop) が 2 回出た。表示と動きに影響は見られない
