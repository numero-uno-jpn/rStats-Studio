# Cox proportional-hazards regression — API audit

Audit date: 2026-12-21  
Studio branch: `feature/statistical-method-navigator`  
Pinned implementation: `@numero-uno-jpn/rstats@1.43.0`

## Scope and source evidence

The candidate is `cox-proportional-hazards-regression`. The formula API is `coxph("Surv(time, status) ~ x1 + x2", data, options)`, exported from `@numero-uno-jpn/rstats/tests` and implemented in [`src/models/coxph.ts`](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/models/coxph.ts). Survival response parsing is in [`src/models/survivalFormula.ts`](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/models/survivalFormula.ts); proportional-hazards diagnostics are in [`src/models/coxZph.ts`](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/models/coxZph.ts). The workflow is described in [Analysis guide 4](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/docs/guide/04-survival.md).

## Statistical target

The Cox model estimates covariate effects on the hazard through log hazard ratios, without specifying the baseline hazard. `exp(coef)` is a hazard ratio conditional on the included covariates and strata. It is not a risk ratio or an absolute survival-probability difference.

The proportional-hazards assumption states that a covariate's hazard ratio is constant over follow-up time. Competing events are not ordinary independent censoring and require a competing-risks method if they are part of the estimand.

## Verified API contract

- Formula: `coxph("Surv(time, status) ~ age + factor(group)", data, options)`. The response may be right-censored `Surv(time, status)` or counting-process `Surv(start, stop, status)`.
- Status accepts 0/1 (1 event), 1/2 (2 event when all values are 1 or 2), logical, or an explicit expression such as `status == 2`. The Navigator must require the user to confirm the event code and must not infer it from labels or frequency.
- Ties: `ties: "efron"` by default, or `"breslow"`. The selected tie method must be displayed.
- `strata(g)` gives separate baseline hazards by stratum and no coefficient for the stratum. `cluster(id)` or `cluster` option requests Lin–Wei robust variance. For counting-process data, `start`, `stop`, `id` and repeated rows are supported; repeated subject rows trigger robust variance by default. Non-integer case weights also switch the robust variance on by default.
- Formula options include `weights`, `contrasts`, `tt` time-transform functions, `ties`, `control`, `confLevel`, and `robust`. The matrix interface also accepts `start`, `id`, `strata`, `cluster`, and `nocenter`.
- Default control: Newton tolerance `eps = 1e-9`, `iterMax = 20`, Cholesky pivot tolerance `2^-39`, infinite-coefficient tolerance `sqrt(eps)`, and `timefix = true` to merge near-equal event times as survival does.
- Result includes `coefficients`, model/robust `var`, `loglik`, score/Wald statistics, `iter`, `means`, `n`, `nevent`, linear predictors, model-based `se`, z and p, exponentiated-coefficient interval limits `lower`/`upper`, LR/score/Wald global tests, R², `usedRobust`, optional `robustSe` and warnings.
- `coxZph(fit)` tests proportional hazards using scaled Schoenfeld residuals. Default transform is `"km"`, includes a global row, and collapses multi-column terms. It requires at least one event, estimable coefficients, and events at two or more distinct times. Supported transforms include KM, rank, identity, log, and a user function.
- The fit also supports `coxphResiduals`, `survfitCoxph`, and `coxphForestData` through companion APIs. Frailty terms and time-transform terms exist but require separate, explicit modelling choices.
- Rows with missing values are dropped through the NA-action path; formula results include the used row indices. Event/censor counts and excluded rows must be reported.

## Design and intake requirements

1. Confirm a genuine time-to-event outcome, a scientifically meaningful time origin, time unit, and end of follow-up.
2. Require the event of interest and its exact coding; distinguish event from right censoring. Competing events must be explicitly identified and routed away from ordinary Cox regression when they are part of the estimand.
3. Confirm that censoring is plausibly non-informative conditional on the model covariates and that follow-up is measured consistently.
4. Confirm independent subjects. Repeated rows per subject, centre/family clustering, or non-independent observations require a subject ID/cluster or a mixed/frailty approach; do not assume row independence.
5. Ask whether covariates are baseline or time-varying. Standard baseline Cox route must not silently treat post-baseline covariates as fixed. Time-dependent covariates require start-stop data or a prespecified `tt()) transformation.
6. Prespecify covariates, factor references, strata, tie handling, and missing-data policy. Do not use stepwise selection or event-count heuristics as a substitute for design reasoning.
7. Display number of subjects, number of events/censors, follow-up distribution, factor counts, and events per parameter as a cautionary profile summary, not a hard universal threshold.
8. Evaluate proportional hazards with `coxZph` and graphical residual checks. A significant test is not an automatic command to change models; inspect the term/time pattern and discuss a prespecified time-varying or stratified alternative.
9. Report hazard ratios with confidence intervals and state the reference category, follow-up horizon, and conditional nature of the estimate. Avoid interpreting HR as risk ratio.

## Validation completed (2026-12-22)

- `fixtures/coxph-rstats-1.43.0.json` now contains three pinned reference cases: the 60-row matrix-interface oracle, the 227-observation lung formula oracle (164 events), and the 137-observation veteran proportional-hazards oracle. The latter preserves the R 4.6.2 `cox.zph` term/global chi-square, degrees of freedom, and p-values.
- The adapter delegates model fitting and PH testing to the pinned public rStats.js v1.43.0 `tests.coxph` and `tests.coxZph` APIs. Studio code only prepares validated columns/formulas, maps source rows and labels, and renders the returned statistics; it does not implement Cox likelihood, coefficient, interval, or Schoenfeld-test calculations locally.
- The 402-test Node suite covers 0/1, 1/2, and logical event coding; all-censored/no-event and complete-case-no-event data; zero, negative, and non-finite follow-up; near-ties and `timefix`; robust-variance rejection; missingness; invalid/aliased/non-finite fit output; and explicit competing-risk, dependence, and stratification gates.
- Production Chromium verified the full right-censored lung workflow with explicit time origin/unit, event/censor levels, Efron ties, selected baseline predictors, reference-first factor levels, and missingness policy. Hazard ratios, 95% intervals, event counts, and the PH diagnostic panel rendered against the R 4.6.2 fixture.
- Production Chromium independently matched the veteran `cox.zph` oracle for each term and the global test (chi-square, df, and p-value). A separate clustered-clinic flow confirmed that ordinary Cox recommendation and execution are withheld when subjects are not independent.
- The Navigator asks whether separate baseline hazards are required; the initial route only proceeds for a common baseline hazard and abstains for prespecified strata. It also abstains for competing risks, clustered/repeated subjects, unsupported causal targets, and post-baseline/time-varying covariates.
- GitHub Actions run [50843890845](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50843890845) passed **402/402 Node tests** and the full Chromium browser-smoke suite. The browser log explicitly reports `Cox Navigator end-to-end execution passed`, `Cox clustered-subject browser guard passed`, and `Cox proportional-hazards diagnostics matched the R 4.6.2 veteran oracle`.
- `cox-proportional-hazards-regression` is now `implemented` / `implemented-and-verified` for the explicitly bounded Studio route.

**Current Studio-route limitations:** counting-process/start-stop input, time-varying covariates, recurrent events, cluster-robust/frailty models, stratified baseline hazards, and causal effect estimation are not exposed by this initial route. These designs are not silently approximated by ordinary right-censored Cox regression. Numerical `coxZph` tests are displayed; graphical Schoenfeld-residual inspection remains a separate diagnostic task.

## Source links

- [rStats.js v1.43.0 Cox PH implementation](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/models/coxph.ts)
- [rStats.js v1.43.0 survival formula parser](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/models/survivalFormula.ts)
- [rStats.js v1.43.0 proportional-hazards test](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/models/coxZph.ts)
- [rStats.js Analysis guide 4: survival analysis](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/docs/guide/04-survival.md)
- [Cox (1972), Regression Models and Life-Tables](https://doi.org/10.1111/j.2517-6161.1972.tb00899.x)
- [Lin & Wei (1989), The Robust Inference for the Cox Proportional Hazards Model](https://doi.org/10.1080/01621459.1989.10478874)
