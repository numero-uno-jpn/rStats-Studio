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

Regression and mixed-model APIs are separate subpaths. The regression entry `src/entries/regression.ts` exports robust regression, ordinal/multinomial models, quantile regression, GEE, penalized regression, Tobit, beta regression, negative-binomial models, and other specialized functions. Mixed models are in `src/entries/mixed.ts`.

**Important source-level discrepancy found in the existing Studio page:**
- Current Studio `main/index.html` imports only `dist/rstats.js` from the package root.
- Its Regression worksheet calls `rs.lm(formula, d)`.
- In the v1.43.0 root entry, `lm` is not exported. The separate `src/models/lm.ts` implementation exists, but it is also not re-exported from `src/entries/regression.ts` (the regression entry starts with `rlm`, not `lm`).
- Therefore the current Regression worksheet's `rs.lm` call is a source-level API mismatch and is likely to fail at runtime. This has not yet been browser-tested; it is not being silently assumed to work.
- This must be resolved before the navigator promises ordinary linear-regression execution. Possible resolution requires an upstream rStats.js export/API decision or a different verified implementation; do not work around it by importing an internal source path.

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
