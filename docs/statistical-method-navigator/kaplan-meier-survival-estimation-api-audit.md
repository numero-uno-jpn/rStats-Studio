# Kaplan–Meier survival estimation and log-rank comparison — API audit

**Audit date:** 2026-12-22  
**Pinned statistical library:** rStats.js v1.43.0  
**R reference:** R 4.6.2 (2026-10-29), `survival` package reference fixture  
**Status:** API audited; bounded adapter implemented and production-browser-verified against the R 4.6.2 reference fixture.

## Scope

This audit covers the public Kaplan–Meier estimator and the ordinary two-or-more-group log-rank comparison. The intended first Studio route is deliberately narrower than the full survival API:

- right-censored, single-event follow-up;
- one record per independent subject;
- one descriptive survival curve or one prespecified categorical grouping variable;
- unadjusted group comparison only;
- no covariate adjustment, start-stop/counting-process data, time-varying covariates, recurrent events, competing-risk estimands, cluster-robust/frailty model, additional stratification, or case weights.

If adjustment is required, route to the Cox model. If competing events, dependent observations, or other unsupported design features are present, abstain rather than silently fit an ordinary Kaplan–Meier/log-rank analysis.

## Verified public API

### Estimation

The root package entry exports `survfit`:

- Matrix/array interface: `survfit(time, status, options?)`.
- Formula interface: `survfit("Surv(time, status) ~ group", data, options?)`.

The implemented Studio adapter uses the array interface after explicit event/censor recoding and one complete-case selection. This keeps the estimator and log-rank test on exactly the same rows and avoids relying on implicit status coding.

Relevant `SurvfitOptions` include:

- `group`: optional group labels for separate curves;
- `confInt`: confidence level (default 0.95);
- `confType`: pointwise confidence-interval transform (default `"log"`);
- `stype` and `ctype`: estimator and censoring-type controls;
- `timefix`: near-tie handling (default enabled);
- `rmean`: restricted-mean summary horizon control (default `"common"`).

The implemented first route explicitly sets `confInt: 0.95`, `confType: "log"`, and `rmean: "none"`. The public array API does not expose a `timefix` option; near-tied times are handled by the package implementation. Do not display a restricted mean unless a scientifically justified common truncation time is explicitly selected; the default common horizon must not be mistaken for a prespecified RMST estimand.

### Group comparison

The root package entry exports `survdiff(time, status, group, options?)`.

- `rho: 0` is the ordinary log-rank test and is the only comparison exposed by the initial route.
- The result reports `chisq`, `df`, `pValue`, group labels, observed and expected event counts, variance information, and warnings.
- With (G) observed groups, the ordinary test uses (G-1) degrees of freedom.
- Do not calculate the chi-square tail probability in Studio; render the package result.

A log-rank test is not applicable to a single-curve descriptive analysis. If fewer than two groups remain after complete-case selection, omit the comparison rather than displaying an undefined p-value.

### Plot and risk-table helpers

The plot entry (`@numero-uno-jpn/rstats/plot`) exports:

- `survPlotData(fit, options?)`: step-curve coordinates, pointwise confidence-band data, and censor marks;
- `survTableData(fit, options?)`: number-at-risk/event/censor table data.

Use these public helpers for the graph and risk table. Do not reconstruct Kaplan–Meier steps, confidence limits, or censor positions in Studio.

## Event and censor coding — critical interface distinction

The two API interfaces do not have identical status contracts:

- The formula `Surv(time, status)` parser accepts common 0/1, 1/2, and logical event coding.
- The matrix/array `survfit` and `survdiff` interfaces used by the initial adapter require status recoded to 0 = censored and 1 = event.

The guide's lung example demonstrates this distinction: `survfit("Surv(time, status) ~ sex", lung)` uses the original 1/2 status, while the `survdiff` call uses a 0/1 status vector derived from it.

The Navigator asks the user to identify the observed event value and the observed censor value, validates that both are distinct and present, then maps the selected event to 1 and censor to 0. Logical values must be handled explicitly. A third observed status level indicates competing events/ambiguous event coding and must not be silently collapsed into censoring.

## Missingness and row provenance

The formula estimator supports its documented NA action. The array `survfit` and `survdiff` preparation paths omit incomplete rows, but the log-rank result does not provide the same detailed row-provenance object as the formula result.

For the implemented Studio route:

1. identify complete rows across time, event status, and the optional grouping variable once;
2. retain the original source-row indices;
3. apply the selected missing-data policy before either API call;
4. pass the same filtered time/event/group vectors to both `survfit` and `survdiff`;
5. report included and excluded observation counts.

Do not allow the estimator and log-rank test to silently analyze different subsets.

## Result contract and display requirements

`SurvfitResult` includes distinct follow-up times, survival estimates, standard errors, lower/upper pointwise confidence limits, number at risk, event and censor counts, strata labels, median summaries, restricted-mean summaries, warnings, and NA-action metadata.

- The median summary is reported as estimate/lower/upper. If the survival curve never reaches 0.5, the median and/or its limits may be non-finite; render **Not reached**, not zero or a blank numeric value.
- The survival curve must be a right-continuous step function.
- Show censor marks at their observed times.
- Show pointwise confidence bands and clearly identify the confidence level and interval transform.
- Show numbers at risk at plotted table times, with event and censor counts where returned.
- Preserve group labels and their order; do not infer a clinical ordering from lexicographic sorting.

`SurvdiffResult` supplies the log-rank chi-square statistic, degrees of freedom, p-value, observed and expected events, and group information. Report the test as an unadjusted group comparison. It is not a hazard-ratio estimate and does not adjust for covariates.

## R 4.6.2 reference fixture

The pinned source data and expected results are available in:

- `rStats.js v1.43.0/test/fixtures/survival126.json` — the 228-observation `lung` data, including `time`, `status`, and `sex`;
- `rStats.js v1.43.0/test/fixtures/guide04.json` — R 4.6.2 Kaplan–Meier and log-rank reference output;
- `rStats.js v1.43.0/docs/guide/04-survival.md` and `test/guide04.test.ts` — the documented calls and executable assertions.

The R reference groups by sex (1 and 2) and evaluates the risk table at 0, 180, 365, and 730 days:

- Group 1: (n=138), median 270 days; survival at the reference times (1, 0.6444650015, 0.3360878346, 0.0781240913).
- Group 2: (n=90), median 426 days; survival at the reference times (1, 0.8424017056, 0.5264630302, 0.1872324979).
- Log-rank: (chi^2=10.3267419549), (df=1), (p=0.00131116452).

The expected lower/upper confidence limits, numbers at risk, event counts, censor counts, and stratum labels are preserved in the dedicated fixture. The 228-row KM reference is intentionally distinct from the 227-complete-row lung Cox fixture.

## Design questions and hard gates

Before implementation, the Navigator route must confirm:

1. time origin and unit;
2. exact event and censor values;
3. independent right-censoring assumption;
4. one independent record per subject;
5. no competing-risk estimand or recurrent-event outcome;
6. whether the goal is one descriptive survival curve or an unadjusted comparison of prespecified groups;
7. for comparison, a categorical group variable with at least two observed groups;
8. whether covariate adjustment is required (if yes, route to Cox, not KM/log-rank);
9. missing-data policy and common analysis rows;
10. no additional stratification, weights, or start-stop/time-varying data in this initial route.

All-censored input has no observed event information and should be withheld from the initial route. Groups with no events may still be displayed if the overall comparison is otherwise defined; show their curve/risk table faithfully and surface any package warning. If the median is not reached, show that explicitly.

## Validation completed for the bounded executable route

The following checks passed on the feature branch:

- The production Chromium smoke test executed the pinned rStats.js v1.43.0 root and plot bundles through the actual adapter against the R 4.6.2 228-observation lung fixture.
- At days 0, 180, 365, and 730, it compared both groups' number at risk, events, censor counts, survival estimates, and lower/upper pointwise log-scale confidence limits. It also compared group sizes, median survival (270 and 426 days), and log-rank chi-square=10.3267419549, df=1, p=0.00131116452.
- Public-API edge tests verified that descriptive mode does not call `survdiff`; three groups preserve the explicitly confirmed order and return df=2; and a group with no events is retained with a not-reached median.
- Adapter tests verified 0/1, 1/2, and logical event/censor coding; event/censor recoding; common complete-case row identity; explicit missingness policy; zero follow-up; and rejection of no-event/all-censored data, negative/non-finite time, extra status levels, duplicate/overlapping column roles, duplicate group levels, and group-level drift after complete-case filtering.
- Design abstentions cover dependent subjects, recurrent events, competing risks, start-stop/time-varying data, case weights, additional strata, covariate adjustment, and causal targets.
- GitHub Actions runs [50906325156](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50906325156), [50906684634](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50906684634), and [50906886683](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50906886683) passed **413/413 Node.js tests** and the complete Chromium smoke suite.

The method remains intentionally bounded. The browser test verifies actual package and plot-helper data, not the final chart's visual rendering or a complete end-user UI walkthrough; those application integration and presentation checks belong to the app-building agent. The route must not be extended to unsupported survival designs without a separate estimand/API audit and reference validation.
## Source links

- [rStats.js v1.43.0 survival model source](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/models/survival.ts)
- [rStats.js v1.43.0 survival formula source](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/models/survivalFormula.ts)
- [rStats.js v1.43.0 survival plot helpers](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/plot/survival.ts)
- [rStats.js v1.43.0 plot entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/plot.ts)
- [rStats.js v1.43.0 root entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/index.ts)
- [rStats.js v1.43.0 survival guide](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/docs/guide/04-survival.md)
- [rStats.js v1.43.0 executable guide test](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/guide04.test.ts)
- [rStats.js v1.43.0 R reference fixture](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/guide04.json)
- [rStats.js v1.43.0 survival data fixture](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/survival126.json)
