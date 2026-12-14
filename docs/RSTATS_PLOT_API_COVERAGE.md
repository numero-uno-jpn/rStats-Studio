# rStats.js 1.44.0 plot-data API coverage

Updated: 2026-12-14  
Studio branch: `work/vue3-dashboard-foundation`  
Pinned engine: `@numero-uno-jpn/rstats@1.44.0`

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
| `labbePlotData` | No dedicated binary meta-analysis L’Abbé chart; `RmaMhResult` compatibility is verified | No dedicated workflow; direct fixture test |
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
| `emmipData` | No estimated-marginal-means interaction plot yet; fitted-model compatibility is verified | No dedicated workflow; direct fixture test |
| `emmPlotData` | No estimated-marginal-means interval/comparison plot yet; `EmmGrid` compatibility is verified | No dedicated workflow; direct fixture test |
| `ordinalProbData` | Ordinal-regression predicted-probability plot (`App.vue`) | Integrated |
| `blandAltmanPlotData` | Bland–Altman agreement plot (`App.vue`) | Integrated |
| `qccPlotData` | Shewhart/control chart (`App.vue`) | Integrated |
| `cusumPlotData` | CUSUM control chart (`App.vue`) | Integrated |
| `ewmaPlotData` | EWMA control chart (`App.vue`) | Integrated |

## Coverage result

- Plot-data exports: **29 / 29** inventoried and present in the API Workbench.
- Dedicated chart integrations confirmed by direct call sites: **26 / 29**.
- API Workbench only, pending workflow integration: **3 / 29** — `labbePlotData`, `emmipData`, `emmPlotData`.

The three outstanding items are not interchangeable. Direct rStats.js fixture tests exercise each API and confirm representative accepted input/result classes. Dedicated UI integration remains outstanding. In particular:

1. `labbePlotData`: accepts `RmaMhResult` (including the Mantel–Haenszel result); keep it paired with binary 2×2 table workflows and do not pass a generic `metagen` fit.
2. `emmipData` accepts a fitted model or grid plus a trace/x formula; `emmPlotData` accepts an `EmmGrid`. Build a dedicated estimated-marginal-means workflow with uncertainty options wired through Notebook replay.

`baujatPlotData` is integrated into meta-influence: the `metagen` result is passed to rStats.js and the returned study layer drives both the chart and table.

`survTableData` is already integrated: the survival workflow passes times from `survPlotData` to rStats.js and `SurvivalPlot.vue` renders the returned detailed rows. Do not duplicate its risk-set calculations.

`baujatPlotData` is integrated with a supported FE `RmaResult` generated by rStats.js from the same yi/vi inputs as the `metagen` common-effect analysis. A parity fixture verifies the returned layers against `tests.baujat(metagen(...))`; `MetaResult` must not be passed directly to `baujatPlotData`.

Runtime fixture coverage for the five outstanding APIs is in `test/rstats-plot-api.test.js`. No statistical calculation should be added to Studio to close these gaps. If a required statistic or plot layer is absent, use the corresponding rStats.js API or leave the feature explicitly unsupported.


## Verification update — 2026-12-14

- `baujatPlotData` integration and its parity fixture are validated on branch HEAD `6d644c63c4600967d2d3f478b4ab73c1ae4e329c` by push run `49296211225` and PR run `49296221664` (Node tests, build, Playwright; push Pages deploy passed).
- Dedicated integration remains 26/29. The three remaining workflow gaps are `labbePlotData`, `emmipData`, and `emmPlotData`; direct fixtures exist for all three.
