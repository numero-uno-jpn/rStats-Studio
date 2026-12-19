# rStats.js capability and integration matrix

Verified against the exact dependency used by current Studio `main`: `@numero-uno-jpn/rstats@1.43.0`. The navigator must distinguish statistical suitability from whether the current Studio page can execute a method.

## 1. Package entry points

The v1.43.0 `package.json` exports these entry points:
- `.` → `dist/index.js` (also bundled as `dist/rstats.js`)
- `./tests` → `dist/entries/tests.js`
- `./descriptive`, `./distributions`, `./linalg`, `./numerics`, `./special`
- `./regression`, `./mixed`, `./multivariate`, `./timeseries`, `./smoothing`, `./causal`, `./plot`, `./emmeans`, `./io`, `./format`, `./locales`

The root source `src/index.ts` re-exports only:
- special
- distributions
- tests
- linalg
- descriptive
- numerics

The CDN bundle `dist/rstats.js` is built from that root entry only. The other areas are separate bundles (for example, `dist/regression.js` and `dist/mixed.js`).

## 2. Methods verified in the root entry

The first 28 knowledge entries use root-exported functions in v1.43.0:
- tests: `tTest`, `onewayTest`, `wilcoxTest`, `brunnerMunzelTest`, `corTest`, `chisqTest`, `fisherTest`, `boschlooTest`, `propTest`, `mcnemarTest`, `binomTest`, `stuartMaxwellTest`, `kappa2`, `kappamFleiss`, `icc`, `cronbachAlpha`, `blandAltman`, `blandAltmanRegression`, `blandAltmanRepeated`, `diagnosticTests`, `roc`, `rocTest`, `timeROC`, and their documented helpers.
- descriptive: `mean`, `sd`, `median`, `quantile`, `hist`, `density`, `qqnorm`, `boxplotStats`, `cor`, `table`, `xtabs`, etc.

These are package-level API capabilities, not proof that the navigator has been wired to them. They remain `needs-integration`.

## 3. Regression and mixed-model entry points

The public API is split across the root/tests entry and specialized subpaths:
- Ordinary linear model `lm`, generalized linear model `glm`, and several model diagnostics are exported by `src/entries/tests.ts`, which is re-exported from the root `src/index.ts`. The current Studio root import can therefore access `rs.lm` and `rs.glm` in v1.43.0.
- Specialized regression APIs in `src/entries/regression.ts` (robust regression, ordinal/multinomial models, quantile regression, GEE, penalized regression, Tobit, beta regression, negative-binomial models, etc.) are available through the `/regression` subpath bundle.
- Mixed models in `src/entries/mixed.ts` are available through the `/mixed` subpath bundle.
- Survival models, meta-analysis functions, ROC/diagnostic accuracy, and sample-size tools are also exported from the root tests entry in v1.43.0.

The existing Studio Regression worksheet calls `rs.lm(formula, d)`. This is supported by the pinned root API: `src/entries/tests.ts` re-exports `lm` from `../models/lm.js`, and `src/index.ts` re-exports the tests entry. The earlier concern that `rs.lm` was unavailable was an incorrect inference from checking only `src/entries/regression.ts`; the actual export is in `src/entries/tests.ts`. Browser-level execution still needs testing, but there is no source-level missing-export defect.

## 4. Navigator integration policy

Each method record carries:
- exact package entry and export;
- exact verified package version;
- whether the current Studio bundle can access it;
- integration status.

Statuses:
- `available`: implemented and tested in the current Studio runtime;
- `needs-integration`: verified package API exists, but Studio does not yet expose the method in the navigator;
- `not-available`: no supported public API in the pinned version;
- `not-verified`: exact export/version/API contract not confirmed.

Do not mark a method runnable merely because a source implementation file exists. It must be exported through a documented package entry and be reachable from the browser bundle. For regression/mixed models, add the appropriate subpath bundle deliberately and test browser loading, or wait for an upstream public export. Never depend on internal file paths.

## 5. Existing UI implications

- Existing two-group worksheet offers Student equal-variance and Welch options. The navigator must choose Welch by default for the independent two-group mean-difference estimand and must never use a normality/variance pretest to switch methods.
- Existing correlation worksheet calculates only Pearson's coefficient; the navigator's Spearman/Kendall and inferential correlation options need separate integration.
- The current app's regression worksheet is subject to the source-level `rs.lm` mismatch above.
