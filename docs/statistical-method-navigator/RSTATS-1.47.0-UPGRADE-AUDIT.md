# rStats.js 1.47.0 upgrade audit

**Target branch:** `feature/statistical-method-navigator`  
**Package:** `@numero-uno-jpn/rstats@1.47.0`  
**Previous Navigator baseline:** 1.43.0  
**Release evidence:** rStats.js tag `v1.47.0`, `CHANGELOG.md`, and published `dist/entries/tests.d.ts` / htest declarations.

## Executive result

The package has moved from 1.43.0 to 1.47.0 on this branch. The upgrade adds planning methods introduced in 1.44.0 that are not yet represented as distinct Navigator method-knowledge entries. They are not yet recommendation candidates or executable through the Navigator. The 1.46.0 and 1.47.0 changes also require compatibility updates to existing method/result contracts.

## 1. New public planning procedures in 1.44.0

Verified as exports from the v1.47.0 `@numero-uno-jpn/rstats/tests` entry:

| Design family | Public exports | Scope / key limitation |
|---|---|---|
| Two independent proportions | `twoSampleProportionEquality`, `twoSampleProportionEquivalence`, `twoSampleProportionNis` | Normal-approximation planning; explicit allocation ratio; equivalence and non-inferiority margins must not be confused |
| Two independent means | `twoSampleMeanEquality`, `twoSampleMeanEquivalence`, `twoSampleMeanNis` | Pooled-SD normal-approximation planning; not a Welch-specific power calculation |
| Exponential survival | `twoSampleSurvivalEquality`, `twoSampleSurvivalEquivalence`, `twoSampleSurvivalNis` | Exponential hazards with accrual; requires total trial duration, accrual duration, entry-distribution parameter and hazard assumptions |
| Cox proportional hazards | `coxEquality`, `coxEquivalence`, `coxNis` | Requires log hazard ratio, allocation proportion and event probability; total sample size |
| Paired binary | `mcnemarSampleSize` | Connor (1987) approximation based on discordant-pair ratio and total discordance; not exact power |
| Repeated-measures ANOVA | `wpRmanova` | Between, within or interaction effect; groups, measurements, effect size and nonsphericity correction |
| Pearson/partial correlation | `wpCorrelation` | Fisher-z approximation with finite-sample terms; supports partialled variables and nonzero null correlation |
| Randomized phase-II selection | `selectionDesign` | Probability of selecting the best arm among k arms; ties randomized; not a conventional hypothesis-test power calculation |

The TrialSize group contributes 13 exports (3 proportion + 3 mean + 3 exponential-survival + 3 Cox + 1 McNemar), WebPower contributes 2, and selection design contributes 1: 16 total.

## 2. Existing planning knowledge that must remain distinct

The Navigator already has entries for:
- paired mean t-test power/sample size (`powerTTest`);
- two-proportion equality power/sample size (`powerPropTest`);
- Pearson correlation power/sample size (`pwrRTest`);
- exact paired 2×2 McNemar power/sample size (`powerPaired2x2` / `ssizePaired2x2`).

Do not replace these indiscriminately:
- TrialSize's two-mean equality uses a pooled SD and a normal approximation, unlike the existing t-based planning procedure.
- TrialSize's proportion equality uses its own allocation-ratio formula; the existing `powerPropTest` is a separate API/model.
- `wpCorrelation` extends beyond the existing Pearson correlation planning entry to partial correlation and nonzero null values.
- `mcnemarSampleSize` is an approximation; it must not be labelled exact or merged with the existing exact method without a visible distinction.

## 3. Release changes that affect existing method records

### v1.45.0 — public API contracts
rStats-CS contracts add machine-readable descriptions of arguments, defaults, result types, options, applicability and error conditions. Use them as a source for API auditing, but preserve the distinction between declaration-derived facts and behavior verified by tests.

### v1.46.0 — explicit levels and data usage
- `levels` can explicitly define event/success coding, reference groups, factor ordering, and order-sensitive pair directions across many procedures.
- `dataUsage` records the analysis unit, input/used counts, exclusions and reasons (missingness, invalid values, incomplete pairs/blocks, etc.).
- Method intake must not infer event coding from lexical order. Results and reports should surface the analysis denominator and excluded observations where available.

### v1.47.0 — reporting and formatting
- `report(result, options)` creates APA-style result sentences for supported tests, ANOVA, model coefficients, meta-analysis, log-rank and Cox results.
- `translateWarning()` and display-boundary warning translation support eight locales.
- `format()`, `toBlocks()`, and `print()` support explicit meta-analysis exponentiation policies.
- These are reporting/formatting changes, not new inferential procedures. Structured results remain the source of truth.

## 4. Implementation status and gates

| Work | Status |
|---|---|
| Confirm v1.47.0 release and package entry points | Verified |
| Pin feature branch dependency to 1.47.0 | Committed |
| Inventory 16 new planning exports | Verified from declarations/changelog |
| Add distinct method-knowledge records for all new planning families | Complete: 8 grouped records / 16 exports |
| Add intake questions and scenario-backed rules for planning methods | Complete: 3 questions, 8 guarded rules, 8 scenarios |
| Check continued public-export presence for the existing 89 methods | Complete at declaration level; the 59 integrated methods also passed browser smoke tests on 1.47.0 |
| Update `levels` / `dataUsage` semantics in existing profiles | Pending |
| Verify the 8 new planning adapters against actual 1.47.0 exports | Complete: 446 Node tests pass, including all 16 new exports |
| Verify the 59 existing integrated methods on 1.47.0 | Complete: Chromium browser smoke passed |
| Integrate `report()` / warning translation into result presentation | Pending; app-agent UI integration |
| Finish `levels` / `dataUsage` metadata exposure in existing profiles | Pending; tracked as app integration follow-up |
| Full Node and Chromium CI on the 1.47.0 browser/runtime pin | Passed: 446/446 Node tests and Chromium smoke on commit `65503660` |

## 5. Safety policy

No new planning procedure is a candidate merely because its API exists. Before routing, require a prespecified estimand, effect/margin direction, alpha, target power, allocation ratio, nuisance assumptions and source provenance appropriate to the procedure. Reject post-hoc observed-power claims. Keep equivalence, non-inferiority and superiority as separate hypotheses. Surface unrounded sample-size outputs and explain the rounding/allocation policy rather than silently rounding each group independently.


## 6. Navigator adapter implementation update (2026-12-22)

The eight grouped planning families now have a single guarded dispatch adapter, `executeStudyPlanningMethod`, in `navigator/method-execution.js`. It calls the actual public functions from `@numero-uno-jpn/rstats/tests` and does not reimplement their statistical calculations.

- The adapter requires explicit confirmation of design, target, prespecified assumptions, input availability, and an allowed source of assumptions.
- Directional non-inferiority/superiority calculations require explicit signed-margin direction confirmation. The exponential-survival API's margin is passed on its documented `lambda2 - lambda1` scale without imposing a generic sign rule.
- The adapter preserves distinct API argument orders for equality, equivalence and non-inferiority/superiority procedures.
- Node tests call the actual v1.47.0 package and compare the eight families, including equality/equivalence/directional variants, with published TSDoc reference values.
- These adapters do not make the methods app-runnable: the method records remain `needs-integration` until the app agent wires the planning UI and its per-method inputs.

The previous 89 method exports were checked for continued presence across the v1.47.0 public declarations. This confirms export existence only; the original per-method v1.43.0 evidence labels remain historical until argument signatures, option semantics, and relevant behavior are audited individually.


## 7. Final compatibility gate result (2026-12-22)

The browser harness itself now imports all five rStats.js CDN entry points from v1.47.0; the prior 1.43.0 CDN pin in `index.html` was corrected. This was necessary because changing the npm test dependency alone did not upgrade the browser runtime.

- GitHub Actions run 1851 on commit `65503660c7f632342d9c256051e1954a472d05ff`: 446/446 Node tests passed; Chromium browser smoke passed.
- The Node suite calls the actual v1.47.0 exports for all 16 new planning functions, including equality, equivalence, directional-margin variants, repeated-measures ANOVA, correlation, McNemar approximation and phase-II selection.
- The browser suite exercised the existing 59 integrated methods with actual v1.47.0 CDN imports.
- The eight new planning families are ready for app integration as recommendation-only, non-runnable candidates with tested calculation adapters. The app agent must implement and validate their forms and UI state before enabling Run.
- The remaining 30 catalogued methods remain intentionally unrouted and non-runnable; they are not blockers for integrating the current 67-method candidate catalog.
