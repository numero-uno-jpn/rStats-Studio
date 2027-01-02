# rStats.js 1.44.7 plot-data API coverage

Updated: 2026-12-14  
Studio branch: `work/vue3-dashboard-foundation`  
Audited engine: rStats.js 1.44.7 (the app now pins 1.52.3; the audit was not repeated). `/plot` has 29 exports in both

## Audit method

The `/plot` declaration/runtime entry point contains 29 callable exports. The declaration/runtime parity test imports all 17 package subpaths, compares every callable export against the catalogue, and requires an extracted signature for each. All 29 plot functions are also selectable in the API Workbench. A dedicated Studio chart is counted as integrated only when application code calls that plot-data function and passes its returned layers into a user-facing result or chart.

The division of responsibility is strict: rStats.js creates statistical plot data; Observable Plot renders it. Studio may perform input filtering, row/label alignment, axis presentation, and display layout, but must not recreate statistical estimates, confidence intervals, fitted values, scores, or coordinates.

## Per-function coverage

| rStats.js plot API | Current Studio use | Status |
|---|---|---|
| `survPlotData` | Kaplan–Meier and adjusted survival result views (`App.vue`) | Integrated |
| `cumincPlotData` | Competing-risk cumulative-incidence result view (`App.vue`) | Integrated |
| `rocPlotData` | ROC chart in Chart Builder | Integrated |
| `survTableData` | Detailed at-risk/event/censor/survival table in the Kaplan–Meier workflow (`App.vue`, `SurvivalPlot.vue`) | Integrated |
| `coxphForestData` | Cox model coefficient/HR forest view (`App.vue`) | Integrated |
| `forestPlotData` | Pairwise/general meta-analysis forest view (`App.vue`) | Integrated |
| `funnelPlotData` | Meta-analysis funnel view (`App.vue`) | Integrated |
| `netgraphData` | Network meta-analysis treatment graph (`App.vue`) | Integrated |
| `labbePlotData` | Binary meta-analysis workflow uses the supported `rmaMh`/`rmaPeto` fit; chart and study table rendered by `LabbePlotResults.vue` | Integrated; binary 2×2 E2E |
| `baujatPlotData` | Meta-influence view uses `plot.baujatPlotData` on an FE `RmaResult` derived from the same yi/vi inputs; study layers drive the chart and table | Integrated; parity fixture compares against `tests.baujat(metagen(...))` |
| `qqPlotData` | Distribution Q–Q chart in Chart Builder | Integrated |
| `densityPlotData` | Kernel-density chart in Chart Builder | Integrated |
| `boxplotData` | Grouped boxplot in Chart Builder | Integrated |
| `ecdfPlotData` | Empirical CDF chart in Chart Builder | Integrated |
| `histPlotData` | Histogram in Chart Builder | Integrated |
| `lmDiagnosticsData` | Linear-model diagnostic panels (`App.vue`) | Integrated |
| `coefPlotData` | Linear-model coefficient/CI forest plot (`App.vue`) | Integrated |
| `predictionBandData` | Fitted/prediction band in the Chart Builder regression view | Integrated |
| `acfPlotData` | ACF/PACF/CCF chart using engine-fitted correlation objects | Integrated |
| `forecastPlotData` | ETS and ARIMA forecast chart (`App.vue`) | Integrated |
| `dendrogramData` | Hierarchical-clustering dendrogram (`multivariate-analysis.js`) | Integrated |
| `biplotData` | PCA biplot (`multivariate-analysis.js`) | Integrated |
| `emmipData` | Linear-regression EMM workflow builds an interaction formula from selected factors and renders the returned lines in `EmmResults.vue` | Integrated; model + Notebook replay E2E |
| `emmPlotData` | Linear-regression EMM workflow renders marginal-mean estimates, intervals and optional pairwise comparison arrows in `EmmResults.vue` | Integrated; direct numerical fixture + E2E |
| `ordinalProbData` | Ordinal-regression predicted-probability plot (`App.vue`) | Integrated |
| `blandAltmanPlotData` | Bland–Altman agreement plot (`App.vue`) | Integrated |
| `qccPlotData` | Shewhart/control chart (`App.vue`) | Integrated |
| `cusumPlotData` | CUSUM control chart (`App.vue`) | Integrated |
| `ewmaPlotData` | EWMA control chart (`App.vue`) | Integrated |

## Coverage result

- Plot-data exports: **29 / 29** inventoried and present in the API Workbench.
- Dedicated chart integrations confirmed by direct call sites: **29 / 29**.
- API Workbench only, pending workflow integration: **0 / 29**.

All 29 plot-data APIs now have dedicated Studio integrations. The last three workflow gaps were closed by the binary meta-analysis L’Abbé view and the regression estimated-marginal-means view. Direct fixture tests remain in place for numerical and input-contract verification.

`baujatPlotData` is integrated into meta-influence: Studio builds a supported FE `RmaResult` with rStats.js from the same `yi`/`vi` inputs, then passes that fit to `plot.baujatPlotData`; the returned study layer drives both the chart and table. A generic `MetaResult` from `metagen` is not passed directly.

`survTableData` is already integrated: the survival workflow passes times from `survPlotData` to rStats.js and `SurvivalPlot.vue` renders the returned detailed rows. Do not duplicate its risk-set calculations.

`baujatPlotData` is integrated with a supported FE `RmaResult` generated by rStats.js from the same yi/vi inputs as the `metagen` common-effect analysis. A parity fixture verifies the returned layers against `tests.baujat(metagen(...))`; `MetaResult` must not be passed directly to `baujatPlotData`.

Runtime fixture coverage, including L’Abbé input compatibility and EMM interval/interaction output, is in `tests/rstats-plot-api.test.js`. All 29 plot-data APIs have dedicated integrations; future plot work must continue to use engine-produced layers and must not introduce Studio-side statistical calculations.



## Verification update — Phase 4 complete (2026-12-14)

- Final code head: `c70b866258a23b796be73968cf17c9320a35616a`.
- Push run `49304016826`: Node tests (292), production build, dist check, Playwright E2E (113), Pages artifact upload and deployment all passed.
- PR run `49304028168`: Node tests, production build, dist check and Playwright E2E (113) passed; deployment was skipped as expected.
- `labbePlotData` is integrated in binary meta-analysis with `rmaMh`/`rmaPeto` inputs. `emmipData` and `emmPlotData` are integrated in regression EMM with GUI and advanced JSON options, Notebook persistence, dependency tracking and rerun E2E.
- Dedicated plot-data integration: **29/29**. Phase 4 gate closed; next canonical phase is Phase 5 import / worksheet / data fidelity.
