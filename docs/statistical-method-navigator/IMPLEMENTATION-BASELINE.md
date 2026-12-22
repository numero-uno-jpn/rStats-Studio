# Statistical Method Navigator — implementation baseline

Inspection date: 2026-12-20  
Repository: `numero-uno-jpn/rStats-Studio`  
Branch: `feature/statistical-method-navigator`

## Confirmed current application structure

- The application is currently a single-page static application implemented in the root `index.html`.
- The page contains its CSS and a single inline JavaScript ES module; the inspected branch has no root `app.js`, `src/main.js`, or `src/data.js` at those paths.
- The module imports the browser bundle `@numero-uno-jpn/rstats@1.43.0/dist/rstats.js` from jsDelivr.
- There is no build step or backend in the inspected app. CSV import uses the browser File API and the imported values are held in the page's in-memory `data` object. The locale preference is stored in localStorage.
- Existing worksheets are Data, Descriptives, T-Tests, ANOVA, Nonparametric, Correlation, Regression, and Frequencies. The navigation is generated from the `data-sheet` controls and the `sheets` array.
- The current footer identifies the Studio as version 0.1.0. The pinned rStats.js browser bundle is v1.43.0.

## Current profiling behavior and limitations

The existing data helpers are deliberately minimal:
- `cols()` returns object keys.
- `isNum(k)` considers a column numeric when every value is an empty string or can be converted to a finite number.
- `nums()` and `cats()` split columns using that binary test.
- `unique(k)` returns unique values.
- `vec(k)` converts a column to numbers and removes non-finite values.
- `frame()` converts numeric-looking columns to numeric arrays.

This is not yet a sufficient statistical data profile:
- It does not distinguish continuous measurements, counts, binary variables, nominal categories, ordinal scales, dates/times, identifiers, durations, event indicators, or free text.
- Numeric codes and Likert scores are treated as numeric without semantic confirmation; numeric-looking category labels can therefore be misclassified.
- Text columns are all treated as categories, with no distinction between IDs, dates, free text, or nominal factors.
- There is no explicit missingness summary, valid n per column, category order metadata, distribution profile, outlier/zero-variance flag, group-size summary, or repeated-unit/time candidate profile.
- The current helpers can silently remove invalid numeric values in `vec()`; a navigator must instead preserve missingness and explain which rows/values are used for each method.
- The existing app has no navigator entry point, no study-context model, no method-knowledge data store, and no recommendation/audit log.

## Integration implications

1. Build the first data-profile layer as a separate module or clearly isolated section before modifying existing worksheet behavior. Do not replace the existing `isNum()` helper globally as that could change current worksheet behavior unexpectedly.
2. Treat inferred roles as suggestions with confidence and explicit user correction. The profile must distinguish storage type from measurement role.
3. Keep the existing local-only data path. The navigator should receive profile summaries and user-confirmed study context; it should not upload raw rows to a service.
4. Add the navigator as a new worksheet/route without removing or renaming the eight existing worksheets.
5. Separate method eligibility and explanations from rendering. The rules must be testable without a browser DOM.
6. Keep three statuses distinct: statistical suitability, verified rStats.js API availability/version, and actual Studio runtime execution.
7. Do not add an executable handoff until the exact function contract, bundle entry point, and browser behavior have been verified.

## Inspection boundary

This is a source inspection of the current branch's `index.html` and the previously recorded rStats.js v1.43.0 capability matrix. No browser execution or automated tests were performed in this inspection step. Runtime behavior, accessibility, CSV edge cases, and browser bundle loading remain to be tested in a later validation phase.

## Current implementation update (2026-12-20)

The earlier inspection statements above describe the pre-navigator baseline. Since that inspection, the feature branch now contains:

- A dedicated Navigator worksheet in index.html, with local dataset profile and adaptive question/recommendation UI.
- navigator/dataset-profile.js and navigator/decision-engine.js as separate, DOM-independent modules.
- Versioned method, rule, scenario, study-context, and question catalogs under docs/statistical-method-navigator/.
- Static knowledge files are fetched same-origin; raw dataset rows remain in the browser.
- The feature branch now contains a DOM-independent decision foundation, method adapters, and a local validation harness. Of 89 method records, 59 are marked `implemented-and-verified`; 30 remain `needs-integration` and have no candidate-producing rule. The three newly source-checked records cover robust M-estimation, quantile regression, and elastic-net regularization; all remain unrouted and non-runnable. The engine exposes a `runnable` gate that requires verified public API availability and verified Studio execution status. The target application's production UI integration and post-integration refinements are the app-building agent's handoff scope.

`npm test` passes 436/436 Node tests on the feature branch, and the full Chromium browser-smoke suite passes in GitHub Actions. Numerical correctness is validated method-by-method where recorded; exhaustive independent numerical validation across every method and all edge cases remains open. See `VALIDATION-CHECKLIST.md` and `STATISTICAL-VALIDATION.md`.
