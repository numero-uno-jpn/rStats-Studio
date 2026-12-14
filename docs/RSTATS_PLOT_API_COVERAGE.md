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
| `survTableData` | No extended event/censor/survival table yet; survival chart currently uses the basic risk-table layer from `survPlotData` | No dedicated workflow; direct fixture test |
| `coxphForestData` | Cox model coefficient/HR forest view (`App.vue`) | Integrated |
| `forestPlotData` | Pairwise/general meta-analysis forest view (`App.vue`) | Integrated |
| `funnelPlotData` | Meta-analysis funnel view (`App.vue`) | Integrated |
| `netgraphData` | Network meta-analysis treatment graph (`App.vue`) | Integrated |
| `labbePlotData` | No dedicated binary meta-analysis L’Abbé chart; `RmaMhResult` compatibility is verified | No dedicated workflow; direct fixture test |
| `baujatPlotData` | Not connected. Existing Baujat-style view uses `tests.baujat`; `RmaMhResult` compatibility is verified | No dedicated workflow; direct fixture test |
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
- Dedicated chart integrations confirmed by direct call sites: **24 / 29**.
- API Workbench only, pending workflow integration: **5 / 29** — `survTableData`, `labbePlotData`, `baujatPlotData`, `emmipData`, `emmPlotData`.

The five outstanding items are not interchangeable. Direct rStats.js fixture tests now exercise each API and confirm representative accepted input/result classes. Dedicated UI integration remains outstanding. In particular:

1. `survTableData`: evaluate a compact, accessible number-at-risk table for survival and competing-risk views without duplicating the engine's risk-set calculation.
2. `labbePlotData`: accepts `RmaMhResult` (including the Mantel–Haenszel result); keep it paired with binary 2×2 table workflows and do not pass a generic `metagen` fit.
3. `baujatPlotData`: accepts `RmaMhResult` or `RmaResult`; compare its layer schema with the existing `tests.baujat`-based influence view before replacing any display data.
4. `emmipData` accepts a fitted model or grid plus a trace/x formula; `emmPlotData` accepts an `EmmGrid`. Build a dedicated estimated-marginal-means workflow with uncertainty options wired through Notebook replay.

Runtime fixture coverage for the five outstanding APIs is in `test/rstats-plot-api.test.js`. No statistical calculation should be added to Studio to close these gaps. If a required statistic or plot layer is absent, use the corresponding rStats.js API or leave the feature explicitly unsupported.
