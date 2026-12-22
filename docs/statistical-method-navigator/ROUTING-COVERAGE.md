# Statistical Method Navigator — Routing Coverage Inventory

Updated: 2026-12-22  
Branch: `feature/statistical-method-navigator`

## Verified catalog snapshot

The following counts were recomputed from the four versioned catalog files on this branch, rather than copied from the historical progress notes.

| Item | Current count |
|---|---:|
| Method knowledge records | **89** |
| Decision rules | **379** |
| Question catalog entries | **279** |
| Prespecified scenarios | **481** |
| Candidate-producing rules (`prefer` + `include`) | **72** |
| Methods connected to a candidate-producing rule | **59 (66.3%)** |
| Documented methods not connected to a candidate-producing rule | **30** |
| Methods marked `implemented-and-verified` | **59** |
| Routed but not yet executable | **0** |
| Not yet executable in total | **30** |

Decision-rule actions: 67 `prefer`, 5 `include`, 201 `abstain`, 103 `ask`, 2 `warn`, and 1 `label-exploratory`.

The coverage metric counts unique method IDs referenced by candidate-producing rules. It does **not** measure methodological correctness, completeness of a question path, API argument verification, or numerical validation. A method not connected to a candidate rule remains documented but cannot be recommended. A routed method is not thereby executable.

Four additional study-context scenarios now exercise paired-binary McNemar abstentions for mismatched category labels, unconfirmed category meaning, unknown baseline/follow-up order, and an unconfirmed positive category. Each scenario is linked from its corresponding hard-abstention rule and included in the catalog-wide scenario gate. The ROC decision paths now have 18 explicit abstention scenarios covering unknown direction/case level, dependent or mixed subjects, missingness policy, reference definition, incompatible marker directions, cohort overlap, and unsupported comparison targets. Eleven additional study-context scenario expectations cover the hard stops for two-independent-mean comparison, paired-mean scale confirmation, primary-outcome measurement confirmation, and mean-equivalence procedure/bootstrap settings.

## Methods currently marked executable

These 59 records have `implementation.studioExecutionStatus = implemented-and-verified` in the catalog:
- `binary-diagnostic-accuracy`
- `binom-difference-equivalence`
- `bland-altman-method-agreement`
- `bland-altman-regression-agreement`
- `bland-altman-repeated-measurements`
- `boot-t-tost-mean-equivalence`
- `boschloo-unconditional-two-proportions`
- `bowker-symmetry-test`
- `brunner-munzel-relative-effect`
- `classical-one-way-anova-equal-variance`
- `cochran-q-complete-block-binary-omnibus`
- `cohen-kappa-two-raters`
- `compare-two-roc-curves`
- `conover-all-pairs-after-kruskal`
- `conover-many-to-one-after-kruskal`
- `cox-proportional-hazards-regression`
- `cronbach-alpha-internal-consistency`
- `dscf-all-pairs-after-kruskal`
- `dunn-all-pairs-after-kruskal`
- `dunn-many-to-one-after-kruskal`
- `dunnett-many-to-one-means`
- `exact-mcnemar-binomial`
- `fisher-exact-conditional-2x2`
- `fleiss-kappa-multiple-raters`
- `friedman-complete-block-omnibus`
- `games-howell-all-pairs`
- `independent-proportions-test`
- `intraclass-correlation-reliability`
- `kaplan-meier-survival-estimation`
- `kendall-tau-correlation`
- `kruskal-wallis-independent-groups`
- `log-tost-ratio-equivalence`
- `mcnemar-paired-binary`
- `multinomial-logistic-regression`
- `nemenyi-all-pairs-after-kruskal`
- `nemenyi-many-to-one-after-friedman`
- `one-sample-exact-binomial`
- `one-sample-proportion-chi-square`
- `one-sample-t-test`
- `one-sample-wilcoxon-signed-rank`
- `one-sample-z-test-known-sigma`
- `ordinal-cumulative-link-regression`
- `paired-t-mean-difference`
- `paired-wilcoxon-signed-rank`
- `pearson-chi-square-independence`
- `pearson-correlation`
- `poisson-count-regression`
- `quade-complete-block-weighted-rank-omnibus`
- `roc-auc-continuous-marker`
- `spearman-rank-correlation`
- `steel-many-to-one-rank-sum`
- `stuart-maxwell-marginal-homogeneity`
- `t-tost-mean-equivalence`
- `tamhane-t2-all-pairs-unequal-variance-means`
- `tukey-hsd-all-pairs`
- `welch-one-way-means`
- `welch-two-independent-means`
- `wilcox-tost-location-equivalence`
- `wilcoxon-rank-sum-two-independent-groups`
### Tukey and Games–Howell all-pairs mean comparisons — implemented and browser-verified

- The pinned rStats.js v1.43.0 public exports `tukeyTest(x, g)` and `gamesHowellTest(x, g)` are wrapped by strict Navigator adapters documented in `mean-all-pairs-api-audit.md`.
- Tukey is routed only for confirmed common-variance independent-group mean comparisons; Games–Howell is routed only when that common-variance model is not defensible. Both require at least three groups and a prespecified all-pairs family. Variance mismatch, unprespecified families, and omnibus/many-to-one/selected-contrast targets abstain.
- Eight R 4.6.2 / PMCMRplus oracle cases cover balanced and unbalanced three-, four-, and five-group layouts. Statistics, simultaneous p-values, result metadata, lower-triangle structure, and original group labels match the reference fixture.
- The Node suite passed **429/429 tests**; Chromium passed all eight cases against the pinned public exports. GitHub Actions run [50914335761](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50914335761) passed the complete Navigator suite.
- Games–Howell's `pAdjustMethod: "none"` metadata is preserved without misrepresenting its studentized-range probabilities as unadjusted marginal p-values.
- Both methods are `implemented` / `implemented-and-verified` and included in the runnable catalog.

## Routed but not yet executable

None at this snapshot: every method connected to a candidate-producing rule is marked `implemented-and-verified`. The 30 documented methods without candidate-producing rules remain unroutable and non-executable. The three new source-checked regression records are robust M-estimation, quantile regression, and elastic-net regularization; see `MODERN-REGRESSION-CAUSAL-MISSINGNESS-AUDIT.md`.

### Nemenyi all-pairs rank comparison after Kruskal–Wallis — implemented and browser-verified

- The pinned rStats.js v1.43.0 `kwAllPairsNemenyiTest` API is audited in `nemenyi-all-pairs-api-audit.md`. Its Tukey studentized-range approximation is explicitly uncorrected for ties and retains the warning; its Chisquare approximation applies Sachs's tie factor and retains the corresponding tie-correction warning.
- A prespecified rank-all-pairs procedure selector ensures Dunn and Nemenyi are not simultaneously offered as independent confirmatory choices. The Nemenyi route separately confirms pooled mean-rank target, all-pairs family, Kruskal–Wallis gate, approximation, alpha, independent units, and missingness policy.
- The adapter validates the lower-triangular matrices, result method, distribution label, single-step familywise p-values, group mapping, warnings, and omnibus gate. The app computes the Kruskal–Wallis gate separately because the public Nemenyi API does not perform it.
- Chromium executed the six-group InsectSprays fixture through both Tukey and Chisquare paths: 15 contrasts, exact group mapping, tie warnings, and reference values. Tukey p-values matched the R 4.6.2 / PMCMRplus guide oracle; Chisquare statistics and p-values matched the independently calculated Sachs-factor / chi-square fixture.
- GitHub Actions run [50726496859](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50726496859) passed **347/347 Node.js tests** and the complete Chromium smoke suite, including both Nemenyi approximations.
- The method is `implemented` / `implemented-and-verified` and is included in the runnable catalog.

### Conover all-pairs rank comparison after Kruskal–Wallis — implemented and browser-verified

- The pinned rStats.js v1.43.0 `kwAllPairsConoverTest` API is audited in `conover-all-pairs-api-audit.md`. The implementation preserves the signed lower-triangular statistic and distinguishes single-step q inference ([k, N−k] parameters) from Holm-adjusted t inference ([N−k] parameters).
- The mutually exclusive rank-all-pairs procedure selector now includes Conover. The route confirms the Conover within-rank residual estimand, all-pairs family, Kruskal–Wallis gate, single-step/Holm choice, alpha, independent units, and missingness policy.
- The adapter validates the omnibus gate, method, adjustment, distribution, degrees-of-freedom parameters, signed lower-triangle matrices, group mapping, and tie warnings. It delegates inference to rStats.js.
- Chromium executed the six-group InsectSprays fixture through both single-step and Holm paths: 15 contrasts each, signed q/t statistics, correct group mapping, tie warnings, and R 4.6.2 / PMCMRplus p-value oracle matching.
- GitHub Actions run [50727832657](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50727832657) passed **351/351 Node.js tests** and the complete Chromium smoke suite, including both Conover adjustments.
- The method is `implemented` / `implemented-and-verified` and included in the runnable catalog.

### DSCF all-pairs rank comparison — implemented and browser-verified

- The pinned rStats.js v1.43.0 `dscfAllPairsTest(x, g)` API is audited in `dscf-all-pairs-api-audit.md`. It performs pair-specific Mann–Whitney ranking, pair-specific tie correction in the variance, and single-step studentized-range familywise inference. The statistic is non-positive and the API has no adjustment option.
- The mutually exclusive rank-all-pairs selector requires DSCF to be the prespecified procedure, confirms the pairwise Mann–Whitney distribution target and the complete all-pairs family, and enforces independent units, outcome scale/order, and explicit missingness handling.
- Unlike Dunn, Nemenyi, and Conover, this route does **not** impose a Kruskal–Wallis gate or alpha question: neither is part of the pinned DSCF API contract or the method record's required context. The API itself performs the simultaneous family inference.
- Chromium executed the five-group, ten-contrast fixture (source case 28) through the production intake and renderer. All statistic/p-value rows and group mappings matched the R 4.6.2 / PMCMRplus fixture; pairwise tie correction is retained without inventing a warning absent from the API.
- GitHub Actions run [50729707185](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50729707185) passed **355/355 Node.js tests** and the complete Chromium smoke suite, including DSCF's no-omnibus path.
- The method is `implemented` / `implemented-and-verified` and included in the runnable catalog.

### Newly verified paired mean comparison

- `paired-t-mean-difference` is now integrated and browser-verified for wide-format paired measurements.
- The intake confirms both selected columns are measured values (not IDs/codes), one same-unit pair per row, compatible quantitative scales, independent pairs, mean-difference estimand, non-causal interpretation, missingness policy, null difference, alternative, and confidence level.
- Long-format reshaping, clustered pairs, and repeated/multiple pairs per unit are explicitly out of scope and abstain.
- Numerical execution was checked against the pinned rStats.js v1.43.0 R 4.6.2 fixture; the Chromium smoke verifies estimate, t, df, p-value, confidence interval, and pair counts.


### Newly verified Welch one-way mean comparison

- `welch-one-way-means` is integrated for one quantitative outcome and one grouping column with at least three independent groups.
- The route requires an explicit mean-difference omnibus estimand, independent-unit confirmation, an explicit decision that a common within-group variance is not defensible, and a prespecified missingness policy. It does not use Shapiro, Levene, or Bartlett pretests to switch methods.
- The adapter delegates the F statistic, numerator/denominator degrees of freedom, and p-value to the pinned rStats.js v1.43.0 `onewayTest` public export. It reports complete/excluded observations and per-group counts; it does not invent pairwise follow-up results.
- Chromium matched the five-group R 4.6.2 fixture (F=9.6623138302, df1=4, df2=25.3930564405, p=0.0000686716203) and verified the omnibus-only interpretation.
- GitHub Actions run [50608468034](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50608468034) passed 198/198 Node.js tests and the complete Chromium smoke suite.




### Newly verified Kruskal–Wallis execution

- The independent-groups route requires explicit measurement-scale confirmation, a confirmed scientific category order for ordinal outcomes, and either no missing values or a prespecified complete-case policy. Unconfirmed ordinal order and unprespecified missingness continue to abstain.
- The guarded adapter accepts finite continuous values or explicitly ordered ordinal labels, validates all selected groups, and delegates H, tie correction, df, and the asymptotic chi-square p-value to the pinned rStats.js v1.43.0 `tests.kruskalTest(groups)` export.
- The bilingual result panel reports H, df, asymptotic p-value, group count, complete/excluded rows, and per-group n. It warns about sparse groups and explicitly avoids interpreting the result as a generic median test or as a pairwise conclusion.
- Chromium matched the tied-data R 4.6.2 reference: H=11.3674426742, df=4, p=0.0227305279; group counts 27/11/7/12/14.
- GitHub Actions run [50623919954](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50623919954) passed 216/216 Node.js tests and the complete Chromium suite against the production method catalog, without a test-server metadata override.
- Integrity check: 86 methods, 273 rules, 194 questions, 300 scenarios; zero duplicate IDs and zero unresolved method, ask-question, or scenario-abstention references.

### Newly verified classical one-way ANOVA

- `classical-one-way-anova-equal-variance` is integrated only after explicit confirmation that a common within-group variance model is scientifically defensible. The alternative Welch route remains available when this assumption is not accepted.
- The adapter calls the public rStats.js v1.43.0 `onewayTest(groups, { varEqual: true })` overload, validates the classical method label and df=(k−1,N−k), and reports per-group complete counts. It does not use variance-test p-values to select the model or fabricate post-hoc contrasts.
- Chromium matched the R 4.6.2 one-factor `aov` reference (F=3.2439617537, df=(3,142), p=0.0239154499; group n=40/35/38/33) against production method metadata.
- GitHub Actions run [50610959600](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50610959600) passed 209/209 Node.js tests and the complete Chromium suite.

### Newly verified mean-equivalence tTOST

- `t-tost-mean-equivalence` is now executable for one-sample, independent Welch two-group, and same-unit paired designs; the paired option is available from two quantitative columns in wide format without a categorical grouping column. The adapter calls the pinned public `tests.tTOST` export from rStats.js v1.43.0; the result panel reports the effect minus μ₀, its SE and dual 90% interval, both one-sided statistics/p-values, maximum TOST p-value, df, bounds and their source, μ₀ and its source, sample sizes, exclusions, and the API's exact standardized-effect label.
- The intake requires a confirmed continuous outcome, design-specific unit/pairing evidence, a prespecified μ₀, and justified prespecified raw-difference bounds that straddle zero. Independent and one-sample missingness uses complete-case exclusion only when prespecified; paired missingness uses a separate complete-pair policy only when prespecified.
- A null second-column ID is no longer treated as an answered selection. The paired complete-pair policy is retained across context synchronization and is not interchangeable with independent complete-case exclusion.
- Chromium matched independent SciPy 1.17.0 raw t statistics, one-sided p-values, and dual intervals for all three designs, including an incomplete paired row. The R 4.6.2 TOSTER oracle cross-check for μ₀=0 independent and paired cases also passed; the nonzero-μ one-sample case is checked against SciPy because rStats.js intentionally subtracts μ while TOSTER's one-sample bounds are applied to the unshifted sample mean.
- GitHub Actions run [50703338266](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50703338266) passed **298/298 Node.js tests** and the complete Chromium smoke suite.

### Newly verified one-sample mean execution

- The existing `one-sample-t-mean-reference` candidate rule now requires an explicit reference value, independent-unit confirmation, a prespecified alternative, a confidence level, and a valid missingness state. The selected outcome's missing count is synchronized from the loaded profile.
- Adaptive questions collect missingness handling only when the profile shows missing values, then the alternative and confidence level. Changing the outcome, comparison structure, or estimand clears downstream answers.
- Hard abstentions withhold the one-sample t candidate for dependent observations, unprespecified missingness, or an unresolved alternative. The new positive and boundary scenarios exercise these gates.
- The adapter delegates the one-sample t statistic, degrees of freedom, p-value, standard error, and confidence interval to the pinned public rStats.js v1.43.0 `tTest` export. The UI reports the sample mean, reference value, complete/excluded counts, and returned population-mean interval.
- The interval is explicitly labeled as a confidence interval for the population mean, not the mean-minus-reference contrast. The alternative and confidence level are passed explicitly; missing values are used only under the declared complete-case policy.
- Chromium matched the R 4.6.2 fixture (mean=2.975, t=3.5457939353, df=3, p=0.0382052242, 95% population-mean CI [0.3048567455, 5.6451432545]).
- GitHub Actions run [50610005748](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50610005748) passed 206/206 Node.js tests and the complete Chromium suite against the production method metadata.

## Documented methods not yet routable

The following 27 method records have no candidate-producing rule. Counts and IDs are grouped by the catalog's `family` field.

| Method family | Count | Method IDs |
|---|---:|---|
| count-regression | 1 | `negative-binomial-regression` |
| equivalence-testing | 1 | `tost-two-sample-raw-mean-equivalence` |
| equivalence-testing-summary-data | 1 | `tsum-tost-summary-statistics-equivalence` |
| generalized-linear-model | 1 | `binary-logistic-regression` |
| marginal-models | 1 | `generalized-estimating-equations` |
| meta-analysis | 6 | `generic-effect-size-meta-analysis`, `continuous-outcome-meta-analysis`, `binary-outcome-meta-analysis`, `single-proportion-meta-analysis`, `correlation-meta-analysis`, `incidence-rate-meta-analysis` |
| meta-analysis-diagnostic | 2 | `funnel-asymmetry-diagnostic`, `trim-and-fill-sensitivity-analysis` |
| meta-analysis-extension | 1 | `meta-regression-study-level-moderators` |
| mixed-models | 2 | `linear-mixed-effects-model`, `generalized-linear-mixed-model` |
| precision-planning | 2 | `precision-sample-size-mean`, `precision-sample-size-proportion` |
| rank-based-blocked-posthoc-comparison | 2 | `conover-all-pairs-after-friedman`, `nemenyi-all-pairs-after-friedman` |
| regression | 1 | `multiple-linear-regression` |
| study-design-planning | 4 | `prospective-power-paired-mean`, `prospective-power-two-proportions`, `prospective-power-correlation`, `exact-mcnemar-power-sample-size` |
| survival-diagnostic-accuracy | 1 | `time-dependent-roc` |
| survival-estimation | 1 | `restricted-mean-survival-time` |

## Next work priorities

The order below is a risk-aware work queue, not a promise that each method can be implemented with the pinned bundle.

1. **Expand recommendation coverage for the 27 documented but unroutable methods.** Add a candidate-producing rule only after source evidence, required design context, positive/negative/boundary scenarios, and abstention behavior are registered. Do not optimize for rule count.
2. **Complete remaining regression and survival routes:** multiple linear regression, binary logistic regression, negative-binomial regression, and restricted mean survival time. Keep each estimand, predictor/offset role, censoring definition, and dependence structure explicit.
3. **Complete rank-based comparisons and post-hoc procedures:** prioritize documented methods not yet connected to a candidate rule, including the after-Friedman all-pairs procedures. Preserve each method's estimand, tie/exact handling, design compatibility, and prespecified comparison family. Never offer a generic rank-test substitution.
4. **Add meta-analysis only with study-level contracts:** require one independent row per study (or a justified dependent-effects structure), effect-size/variance provenance, and explicit fixed/random/multilevel assumptions.
5. **Keep power and precision planning separate:** require a prespecified primary design, externally justified smallest meaningful effect, nuisance-parameter provenance, and a distinction between prospective power and precision-based sample size.
6. **Address mixed/marginal models and time-dependent ROC only after their clustered/repeated and time-dependent data contracts are fully specified.
## Integrity and safety rules

- Reconciliation against the current catalogs found 0 duplicate method IDs, 0 duplicate question IDs, 0 unresolved method references in rules, and 0 unresolved question references in `ask` rules. The initial reconciliation removed 90 obsolete references across 80 IDs. Current linkage is **484 valid scenario references across 326 of 379 rules**; **53 rules** have no `testCaseIds` scenario link. This is a catalog-linkage gap, not proof that no direct rule-level unit test exists. The catalog test checks rule-to-scenario references and scenario-to-method/rule/question references.
- Hard-abstention audit (2026-12-22): **185/185** hard-abstention rules have test coverage—169 through explicit scenario expectations and 16 through direct engine tests; zero hard-abstention rules remain untested.
- Do not add a generic candidate rule solely to increase the coverage percentage.
- Each new route must collect the method's required outcome/predictor roles, measurement scale, estimand, dependence structure, and design-specific confirmations.
- A hard constraint or unresolved essential fact must result in abstention or a pending clarification, not a forced recommendation.
- Public API availability, scientific suitability, and Studio execution status are separate claims.
- Do not compute Cramér's V locally while the pinned rStats.js version lacks a verified public export; track it as an upstream capability gap.
- Before enabling execution, independently audit exact argument/default semantics and validate numerical outputs against reference values and edge cases.


### Newly verified one-sample exact binomial test

- `one-sample-exact-binomial` is integrated using the pinned rStats.js v1.43.0 public `tests.binomTest` export.
- The profile-first route requires an explicitly confirmed binary outcome and event/success level, independent Bernoulli trials with a common success probability, a prespecified reference probability p₀ in [0,1], alternative hypothesis, and confidence level. Missing outcomes are not failures; complete-case exclusion is accepted only when prespecified.
- The guarded adapter validates exactly two observed outcome levels and all trial assumptions before delegating the exact p-value, observed proportion, and Clopper–Pearson interval to rStats.js. The bilingual result reports successes, failures, complete trials, excluded missing trials, p₀, alternative, and interval.
- Chromium matched the R 4.6.2 reference fixture (35/54 successes, p₀=0.5, greater alternative, 99% CI): p=0.020111782047858445, observed proportion=0.64814814814814814, interval=[0.48128285624065131, 1].
- Browser abstention checks confirmed no recommendation for dependent/heterogeneous trials or unprespecified missingness; a separate rule rejects p₀ outside [0,1].
- GitHub Actions run [50625494148](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50625494148) passed 229/229 Node.js tests and the complete Chromium suite against production metadata, without a test-server override.


### Newly verified one-sample continuity-corrected proportion test

- `one-sample-proportion-chi-square` is integrated through the pinned rStats.js v1.43.0 public `tests.propTest` export.
- The profile derives null expected counts n p₀ and n(1−p₀) from complete trial count and the prespecified p₀. The route requires both counts at least 5, p₀ in (0,1), independent/common-probability Bernoulli trials, prespecified missingness handling, and explicit confirmation that the asymptotic procedure was specified before inspecting outcomes.
- The adapter explicitly passes `p`, `alternative`, `confLevel`, and `correct: true`; it validates the API result and rejects approximation warnings. The bilingual result reports Pearson X²/df/p, observed proportion, expected/observed counts, excluded missing trials, and continuity-corrected Wilson interval.
- Chromium matched R 4.6.2 fixture case 11: 25/170 successes, p₀=0.183, greater alternative, 99% interval; X²=1.2382366514838381, df=1, p=0.86709441755184646, estimate=0.14705882352941177, interval=[0.09243856304741678, 1].
- The exact binomial method remains the preferred option when the asymptotic method is not prespecified or expected counts are sparse.
- GitHub Actions run [50626315438](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50626315438) passed 233/233 Node.js tests and the complete Chromium suite against production metadata, without a test-server override.


Legacy scenario-reference audit: 36 unresolved rule `testCaseIds` references across 31 unique IDs remain in paired-mean, McNemar, ROC, and Welch rule families. Method and question references are complete; reconcile these scenario links as a separate coverage task.


### Newly verified one-sample z-test with known population SD

- `one-sample-z-test-known-sigma` is integrated through the pinned rStats.js v1.43.0 public `tests.zTest` export.
- The profile-first flow asks whether the population SD is genuinely known from an external source applicable to the target population/process. A numeric SD alone is insufficient; declining the claim falls back to the one-sample t-test. Changing the outcome, scale, design, or estimand clears the known-SD provenance confirmation.
- The adapter requires a confirmed continuous outcome, at least three complete independent observations, a finite reference mean, positive externally known σ, explicit source/applicability rationale, alternative, confidence level, and prespecified missingness policy. One-sided confidence intervals are validated for the correct infinite endpoint.
- Chromium matched R 4.6.2 fixture case 0: n=10, μ₀=0, σ=1, two-sided 95% CI; z=−0.5685916260598888, p=0.569633308985211, sample mean=−0.17980445968479991, interval=[−0.7995994919893612, 0.43999057261976143].
- The browser also verified the No→t-test fallback and the Yes→z-test execution with external-source disclosure. The sample SD is never substituted for the known population SD.
- GitHub Actions run [50628819954](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50628819954) passed 239/239 Node.js tests and the complete Chromium suite against production metadata.


### Newly verified Cochran Q execution

- `cochran-q-complete-block-binary-omnibus` is integrated through the pinned rStats.js v1.43.0 public `tests.cochranQTest` export.
- Profile-first intake confirms the binary scale and success level, condition and block-ID columns, within-block pairing, complete-block structure, independence between blocks, and an omnibus primary target. The method is not recommended if any confirmation is missing or negative.
- The adapter builds the matrix from explicit block and condition IDs, rejects duplicate cells and unsupported coding, and never infers pairing from row order. It does not silently discard incomplete blocks; an explicit prespecified exclusion policy is required, and the default UI path rejects incomplete data.
- Chromium matched the pinned rStats.js TSDoc example: Q=3.5, df=2, asymptotic p=0.17377394345044514; six complete blocks and four informative blocks. The result panel shows condition-specific success proportions and warns that the p-value is asymptotic.
- GitHub Actions run [50636545075](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50636545075) passed 249/249 Node.js tests and the complete Chromium suite.


### Newly verified Friedman complete-block execution

- `friedman-complete-block-omnibus` is integrated through the pinned rStats.js v1.43.0 public `tests.friedmanTest` export.
- The adapter requires explicit outcome, block-ID, and condition columns; confirmed continuous or ordinal measurement; at least three conditions and two complete blocks; and explicit ordinal category order when applicable. It rejects duplicate cells, unconfirmed order, unsupported values, incomplete blocks without a prespecified policy, and matrices with no within-block variation.
- The UI reports the tie-corrected chi-square statistic, df, asymptotic p-value, complete/incomplete block counts, informative blocks, and within-block tie diagnostics. It explicitly states that the omnibus result does not identify pairwise differences and is not automatically a test of medians under arbitrary distribution shapes.
- Chromium matched the rStats.js v1.43.0 TSDoc example: chi-square=0.4, df=2, p=0.8187307530779818, five complete blocks.
- GitHub Actions run [50638577522](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50638577522) passed 252/252 Node.js tests and the complete Chromium suite.

### Newly verified Quade complete-block execution

- `quade-complete-block-weighted-rank-omnibus` is integrated through the pinned rStats.js v1.43.0 public `tests.quadeTest` export.
- The adapter reuses the explicit complete-block matrix preparation but requires an interval-scale continuous outcome, confirmed independent blocks, and an explicit scientific confirmation of additive block effects. Purely ordinal outcomes are rejected; incomplete blocks require a prespecified exclusion policy.
- The result panel reports Quade F, numerator/denominator df, approximate F-reference p-value, complete/incomplete blocks, informative blocks, and within-block ties. It explains that Quade and Friedman differ in assumptions and weighting, and that the omnibus result does not identify pairs.
- Chromium matched the rStats.js v1.43.0 TSDoc example: F=0.20634920634920637, df=(2,8), p=0.8177464498805584, five complete blocks.
- GitHub Actions run [50638945624](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50638945624) passed 254/254 Node.js tests and the complete Chromium suite.


### Newly verified one-sample Wilcoxon signed-rank execution

- `one-sample-wilcoxon-signed-rank` is integrated through the pinned rStats.js v1.43.0 public `tests.wilcoxTest` export.
- The estimand selector now exposes signed-rank location shift for continuous and positive-continuous outcomes, not arbitrary ordinal codes. The profile-first route requires independent observations, a quantitative scale, a defensible symmetry assumption for X−μ₀, a prespecified reference value, missingness policy, alternative, and confidence level.
- The adapter explicitly passes `mu`, `alternative`, `exact: null`, `correct: true`, `confInt: true`, and `confLevel`. Exact p-values are automatically selected below n=50; exact interval coverage can exceed the requested nominal level. The API's estimate/CI are on the outcome location scale, so the result also reports the shift estimate/interval after subtracting μ₀.
- The result panel reports V, p, Hodges–Lehmann pseudomedian, location and shift intervals, achieved confidence, complete/missing counts, positive/negative/zero differences, and tied absolute-deviation groups/pairs. It explicitly warns that this is not a generic median test under arbitrary asymmetry.
- Chromium matched R 4.6.2 fixture case 215: n=10, μ₀=0, V=25, exact p=0.845703125, estimate=−0.13392499853775763, interval=[−0.7888015397148749, 0.8778977588831114], achieved confidence=0.951171875.
- GitHub Actions run [50630417023](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50630417023) passed 243/243 Node.js tests and the complete Chromium suite against production metadata.

### Newly verified Dunnett many-to-one execution

- `dunnett-many-to-one-means` is integrated through the pinned rStats.js v1.43.0 public `tests.dunnettTest` export. The adapter encodes the explicitly selected control under a synthetic label that sorts first, preserving response/group alignment and mapping contrast labels back to the user's group names.
- The adaptive route now asks for family-level prespecification before control selection, then confirms the control, common-variance model, and family-wide alternative. If the comparison family was not prespecified or the alternative is unresolved, Dunnett is withheld. The shared many-to-one family question dependency cycle affecting the Friedman/Nemenyi path was also removed.
- The result reports each treatment-minus-control t statistic and simultaneous p-value, selected control, control-first group counts, number of contrasts, and the API's `single-step` marker. It states that treatment-treatment contrasts and confidence intervals are not returned.
- The production-catalog Chromium run matched the pinned TSDoc values (t=3.38537203298 / 6.53455531946; p=0.02610339946 / 0.00111113163) and passed a tolerance-based independent SciPy 1.17.0 cross-check (p-value absolute tolerance 1e-4). This independent fixture is not an R oracle.
- GitHub Actions run [50644184585](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50644184585) passed the Node.js suite and the complete Chromium smoke suite against production metadata, without a test-server metadata override.
### Dunn many-to-one rank follow-up — implemented and production-browser-verified

- Source/API audit completed for `kwManyOneDunnTest` in rStats.js v1.43.0. The selected control is re-encoded to sort first; the adapter delegates pooled ranks, tie correction, z statistics, and simultaneous single-step normal probabilities to the library.
- The route now requires a prespecified treatment-control family, explicit control, Dunn procedure, rejected Kruskal–Wallis omnibus result, and prespecified rank-direction alternative. It withholds the route for unprespecified families, a non-rejected/not-run omnibus test, or unresolved direction.
- Adapter tests cover control-first encoding, confirmed ordinal order, single-step option forwarding, warning preservation, missingness, malformed outputs, and omnibus gating. Production-catalog Chromium passed with no metadata override in [GitHub Actions run 50646085695](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50646085695).
- Pinned TSDoc and independent SciPy 1.17.0 fixtures are in `docs/statistical-method-navigator/fixtures/dunn-rstats-1.43.0.json` and `fixtures/dunn-scipy-1.17.0.json`. The independent SciPy p-values agree within 1e-10; this is not an R oracle.
### Conover many-to-one rank follow-up — implemented and production-browser-verified

- Source/API audit completed for `kwManyOneConoverTest` in rStats.js v1.43.0. The adapter delegates pooled ranks, rank-residual variance, t statistics, degrees of freedom, and simultaneous single-step multivariate-t probabilities to the library.
- The route requires a prespecified family, explicit control, Conover as the rank post-hoc procedure, a rejected Kruskal–Wallis omnibus result, and a prespecified rank direction. It re-encodes the selected control first and preserves ordinal category order.
- Adapter tests cover control-first alignment, single-step option forwarding, multivariate-t result shape, df, tie warnings, and omnibus gating. Production-catalog Chromium passed with no metadata override in [GitHub Actions run 50647489425](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50647489425).
- Pinned TSDoc and independent SciPy 1.17.0 conditional-t fixtures are in `docs/statistical-method-navigator/fixtures/conover-rstats-1.43.0.json` and `fixtures/conover-scipy-1.17.0.json`. The independent p-values agree within 1e-10; this is not an R oracle.


### Steel many-to-one rank-sum — implemented and production-browser-verified

- The pinned rStats.js v1.43.0 `manyOneUTest` adapter encodes the selected control first, preserves the requested treatment-control family, and validates signed z statistics plus single-step simultaneous normal probabilities.
- Recommendation requires a prespecified comparison family, control, Steel procedure, rank direction, and an explicit distribution-shape interpretation. Comparable shapes permit a cautious location-shift interpretation; otherwise the result is described as stochastic rank superiority.
- Chromium verified the production catalog run button, actual execution, control ordering, single-step adjustment, shape interpretation, and independent SciPy 1.17.0 bivariate-normal p-values in [GitHub Actions run 50684598524](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50684598524). The independent fixture is not an R oracle; the implementation is explicitly a normal approximation, not the original exact Steel critical-value-table procedure.


### Two-proportion risk-difference equivalence — implemented and production-browser-verified

- Audited the pinned rStats.js v1.43.0 public `tests.binomDiffEquivalenceTest` export. Studio fixes the procedure to the Miettinen–Nurminen score method, uses the selected event category and reference-first group order, and reports both one-sided score tests, the maximum TOST p-value, and the dual 90% interval.
- The route requires exactly two independent Bernoulli groups, explicit event and first-group selections, an independently sampled unit confirmation, and a justified/prespecified symmetric absolute risk-difference margin in (0,1). Missing rows are excluded only under an explicit prespecified complete-case policy. Paired/repeated designs, risk-ratio and odds-ratio equivalence, and non-inferiority are withheld.
- The result displays group event counts and proportions, p₁−p₂ orientation, margin and its rationale/source, both z statistics and p-values, the TOST maximum p-value, interval, and excluded-row count.
- The independent reference fixture uses a separate constrained-MLE score calculation and SciPy 1.17.0 normal tails. There is no direct R counterpart for this binomial score-equivalence API; R `equivalence::tost` is a Welch t-test on 0/1 data and is not treated as an oracle.
- Audit: `binomial-risk-difference-equivalence-audit.md`; fixture: `fixtures/binom-diff-equivalence-scipy-1.17.0.json`. Latest complete Node.js + Chromium CI: run `50687926690` (success).

### Tamhane T2 all-pairs unequal-variance means — implemented and production-browser-verified

- The pinned rStats.js v1.43.0 `tests.tamhaneT2Test` adapter runs `welch: true`, validates the lower-triangular all-pairs result, maps synthetic API labels back to observed group labels, and leaves pairwise inference and Sidak adjustment in rStats.js.
- The route now asks whether the all-pairs family and Tamhane T2 itself were prespecified. It abstains if either was selected after outcome inspection; it also requires a confirmed continuous outcome, independent groups, at least three groups, unequal-variance setting, and at least two complete observations per group.
- The result panel displays every pair's t statistic and Sidak-adjusted p-value, group sample sizes, and the API limitations (no pair-specific df or simultaneous confidence intervals). It does not invent estimates or intervals.
- Chromium verified the production-catalog execution and all three pairwise contrasts against an independent SciPy 1.17.0 fixture in [GitHub Actions run 50684598524](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50684598524). The pinned rStats.js repository additionally carries an R 4.6.2 / PMCMRplus 1.9.12 oracle fixture and behavior audit; details are in `tamhane-t2-all-pairs-audit.md`.

### Wilcoxon rank-sum two independent groups — implemented and production-browser-verified

- The route uses the pinned rStats.js v1.43.0 public `tests.wilcoxTest(x, y, options)` array overload. The first sample is the explicitly selected first group; `paired: false`, `exact: null`, and continuity correction are forwarded. Studio does not calculate W, p-values, Hodges–Lehmann estimates, or intervals.
- Shared study-dependence intake is reused. The adaptive route separately confirms the target perspective, first-group orientation, alternative, and (only when needed) missing-data policy and confidence level. No one-sided alternative is inferred from observed sample ordering.
- Continuous outcomes can use either the distributional interpretation or a confirmed common-shape location-shift interpretation. Ordinal outcomes require confirmed category order and are restricted to distributional inference; arbitrary ordinal rank codes never produce a location-shift estimate or interval.
- The R 4.6.2 fixture from rStats.js v1.43.0 `test/fixtures/wilcoxTest.json` case 1350 matched exactly: W=35, p=0.2544122544122544, Hodges–Lehmann estimate=0.305, interval approximately [-0.15, 0.76], achieved confidence level approximately 0.96004.
- Adapter, question-flow, abstention, catalog, and production-browser tests passed. GitHub Actions run [50710110872](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50710110872) passed **318/318 Node.js tests** and the complete Chromium smoke suite.
- Brunner–Munzel is implemented as a separate relative-effect route; it is not a substitute for Wilcoxon rank-sum under a different estimand.

### Brunner–Munzel relative-effect test — implemented and production-browser-verified

- Added a guarded adapter around the pinned rStats.js v1.43.0 public `tests.brunnerMunzelTest(x, y, { alternative, confLevel })` export. All inferential calculations remain in rStats.js; Studio validates the design, maps a confirmed ordinal order, and aligns complete cases only under a prespecified missing-data policy.
- The route asks which group is X in θ=P(X<Y)+0.5P(X=Y), then asks the prespecified alternative and confidence level. The question text explains the API direction: `greater` means X tends to be larger (θ<0.5), while `less` means X tends to be smaller (θ>0.5). Both one-sided tails were verified in Chromium against R fixture cases 157 and 161.
- Recommendation is limited to a confirmed relative-effect target in two independent groups. The route abstains for paired/repeated/matched/clustered/unclear units and does not compete with WMW as an interchangeable median test.
- The result reports θ, the untruncated two-sided interval, statistic, Satterthwaite df, p-value, group counts, missingness, and ties. If placement variance is zero and the API returns non-finite inference, the result is explicitly marked unavailable rather than treated as significance. The complete-separation/zero-variance browser case was also exercised end-to-end.
- R 4.6.2 oracle cases 153, 157, 161, 166, 163, and 168 are versioned in `fixtures/brunner-munzel-rstats-1.43.0.json`; the full audit is `brunner-munzel-api-audit.md`. GitHub Actions run [50716822282](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50716822282) passed **326/326 Node.js tests** and the complete Chromium suite, including both one-sided alternatives, ties, and zero-variance handling.

### Paired Wilcoxon signed-rank for wide-format paired measurements — implemented and production-browser-verified

- Added the separate `compare-paired-location-shifts` analysis purpose for wide-format data, one genuine same-unit pair per row. The adaptive intake selects first and second columns, confirms pairing, compatible quantitative scales, same construct/units, independent pairs, the pseudomedian/location-shift target, a defensible symmetry assumption, non-causal interpretation, the null reference difference, alternative, and confidence level. Missing pairs require prespecified complete-pair exclusion.
- The adapter calls the pinned paired array overload `tests.wilcoxTest(x, y, { paired: true, mu, alternative, exact: null, correct: true, confInt: true, confLevel })`. All inferential statistics remain in rStats.js. Studio reports raw pseudomedian/interval and the shift relative to μ₀, while preserving infinite one-sided bounds and achieved confidence coverage.
- The route does not test mean differences, does not infer pairing from row order, and abstains when pairs are dependent, symmetry is not defensible, or the target is not a signed-rank pseudomedian.
- R 4.6.2 fixtures cover exact two-sided and both one-sided alternatives, nonzero nulls, ties/zero differences, all-zero raw differences, and the n=50 normal-approximation branch.
- GitHub Actions run [50719272515](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50719272515) passed **336/336 Node.js tests** and the complete Chromium suite, including exact, one-sided, nonzero-null/tie, and normal-approximation executions.
- The full API audit is `paired-wilcoxon-api-audit.md`.


### Dunn all-pairs rank comparison after Kruskal–Wallis — implemented and browser-verified

- The pinned rStats.js v1.43.0 `kwAllPairsDunnTest` public export and its lower-triangular result contract are audited in `dunn-all-pairs-api-audit.md`; R 4.6.2 oracle cases and Holm/Bonferroni behavior are stored in `fixtures/dunn-all-pairs-rstats-1.43.0.json`.
- The decision route requires an explicitly selected all-pairs scope, pooled mean-rank target, prespecified family, prespecified Kruskal–Wallis gate, Holm/Bonferroni adjustment, alpha, independent units, and a valid missingness policy. Changing the shared comparison scope resets Dunn-specific answers.
- `prepareDunnAllPairsInputs` and `executeDunnAllPairs` are connected to the production dispatch and bilingual result renderer. All inferential calculations are delegated to rStats.js; the adapter validates the omnibus and lower-triangular pairwise result contracts and withholds all contrasts unless the computed omnibus p-value is below the prespecified alpha.
- Production Chromium traversed the full intake and executed the five-group R 4.6.2 fixture: H=16.3218028142, df=4, p=0.0026163977, ten Holm-adjusted contrasts, correct group-label mapping, and the tie-correction warning. Every rendered statistic and adjusted p-value matched the R fixture within browser display tolerance.
- GitHub Actions run [50723946354](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50723946354) passed Node.js tests and the complete Chromium smoke suite, including the new Dunn all-pairs production execution.
- The method is `implemented` / `implemented-and-verified` and included in the runnable catalog. A second production Chromium case used the three-group R 4.6.2 fixture with H=4.995 and p=0.0822905 at α=0.05; the method remained runnable as prespecified, but all post-hoc contrasts were correctly withheld.

Twelve additional study-context scenarios cover two-rater agreement and bivariate-correlation hard stops: unit matching, category identity/scale/order/weight, independent pairs, adjustment, ordinal order, linearity, and quantitative measurement.

Nine additional study-context scenarios cover independent-proportions design/framework/estimand limits and paired multicategory category-set, meaning, baseline, target, and record-matching safeguards.

Eighteen additional study-context scenarios cover diagnostic-accuracy verification/sampling/positive-level safeguards and one-sample binomial, known-SD z, and signed-rank assumptions, missingness, alternatives, and minimum sample sizes.

Seventeen additional study-context scenarios cover Bland–Altman method-comparison assumptions, Cronbach alpha item/scale/respondent safeguards, and ICC rating-matrix/model/unit requirements.

Ten additional study-context scenarios cover completed-study observed-power misuse, Dunnett/DSCF scope assumptions, Quade block assumptions, and Friedman/Kruskal post-hoc gating and multiplicity requirements.

Hard-abstention coverage audit (2026-12-22): all 185 hard-abstention rules are covered by an explicit scenario expectation (169 rules) or a direct engine test (16 rules); no hard-abstention rule remains without test coverage.
