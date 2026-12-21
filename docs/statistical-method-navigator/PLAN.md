# Statistical Method Navigator — implementation plan

## Goal

Add a beginner-oriented, question-led guide to rStats Studio. A user should be able to describe the research question and data in ordinary language, answer a small number of adaptive questions, and receive a short, explained shortlist of statistically appropriate methods with a direct path into the existing analysis workspace.

The navigator is decision support, not an automatic substitute for study design or statistical review. It must explain uncertainty, assumptions, and cases where the available information is insufficient.

## Repository baseline checked

- Target repository: `numero-uno-jpn/rStats-Studio`; default branch: `main`.
- Existing work is isolated on `feature/statistical-method-navigator`, created from `main`.
- The current app is a static HTML/native JavaScript application with no build step or backend. It currently exposes data, descriptives, t-tests, ANOVA, nonparametric tests, correlation, linear regression, and frequencies.
- The current page loads the single-file rStats.js browser bundle from jsDelivr at version `1.43.0`.
- The rStats.js README inspected during planning describes version `1.46.0`; its public API is broader than the current Studio menu. Do not assume every API in the current README is available from the Studio's pinned CDN bundle. Verify version compatibility and exact exports before wiring a recommendation.
- The rStats.js analysis guide has 16 chapters. They cover group comparisons; models and estimated marginal means; ordinal responses; survival; meta-analysis; post-hoc tests, agreement and diagnostic accuracy; influence, contingency tables and principal components; smoothing; optimisation and likelihood; spectra and state-space models; splines, ANOVA tables and resistant methods; result presentation; count models and overdispersion; missing data; sample size and power; and event/group level coding. Each chapter contains worked R/rStats.js examples and should be treated as a source for method definitions and decision rules.

## Product principles

1. **Start with the research question, not a method name.** Ask what the user wants to learn (difference, association, prediction, time-to-event, diagnostic performance, pooling studies, planning a study, etc.).
2. **Use plain language first.** Explain terms such as outcome, group, paired, repeated measurements, censoring and confounding inline, with examples.
3. **Ask adaptively.** Only ask questions that can change the recommendation. Offer “not sure” and explain how to find the answer.
4. **Separate design from distributional assumptions.** First identify outcome type, independent/paired/repeated/clustered structure and number/timing of groups; then ask about assumptions only when they matter.
5. **Return a shortlist, not false certainty.** Show the leading method, alternatives, why each fits, what would change the choice, and important limitations.
6. **Never recommend an unavailable implementation as runnable.** Distinguish “available in this Studio version”, “available in a newer rStats.js bundle but not yet integrated”, and “not currently implemented”.
7. **Do not make decisions from p-values alone.** Include effect sizes and confidence intervals where supported; explain that non-significance does not establish equivalence.
8. **Keep data local.** Preserve the browser-only data workflow; do not upload user data to power the navigator.
9. **Accessible and multilingual.** Keyboard-operable controls, clear progress/back navigation, responsive layout, and complete English/Japanese strings for every new user-facing item (other existing locales should not silently fall back to untranslated keys).

## Proposed user journey

1. Entry: “What are you trying to find out?” with accessible intents:
   - Compare groups or conditions
   - Examine a relationship / association
   - Predict or explain an outcome
   - Analyse time until an event
   - Evaluate a diagnostic test or measurement agreement
   - Combine results from previous studies
   - Plan sample size / statistical power
   - Explore or describe data
   - I am not sure
2. Identify the outcome:
   - Numeric measurement
   - Yes/no or event
   - Counts
   - Ordered categories / rating scale
   - Unordered categories
   - Time until event (including whether some participants have not had the event)
   - Several outcomes / not sure
3. Identify the study structure:
   - How many groups/conditions?
   - Different people/items in each group, same people measured more than once, or matched pairs?
   - One measurement or multiple time points?
   - Any clustering (e.g. patients within hospitals, repeated observations within person)?
4. Ask only relevant follow-ups:
   - Predictor/exposure and possible confounders for adjusted analyses
   - Event indicator and censoring for survival
   - Number of studies and effect measure for meta-analysis
   - Reference standard / paired markers for diagnostic accuracy
   - Number of raters or instruments for agreement
   - Planned effect, margin, alpha, power and allocation for sample-size/power tasks
   - Distribution/outliers and variance information only where it affects a plausible choice
5. Results: rank up to three candidates; for each show purpose, why it matches, required data layout, assumptions/diagnostics, alternatives, and a “Use this analysis” action when the implementation is actually wired.
6. Handoff: preselect the relevant existing analysis and variables where safe; preserve the user's answers so they can go back to the navigator. Never silently transform or discard data.

## Initial decision-tree coverage

| Research intent / data structure | Candidate family to evaluate |
|---|---|
| Numeric outcome, two independent groups | Welch t-test; Student t-test only when equal-variance choice is justified; Wilcoxon rank-sum / Brunner–Munzel alternatives as appropriate |
| Numeric outcome, paired observations | Paired t-test; Wilcoxon signed-rank |
| Numeric outcome, 3+ independent groups | One-way ANOVA; Welch/robust alternatives where implemented; Kruskal–Wallis; post-hoc procedures |
| Numeric outcome, repeated measures / factorial design | Repeated-measures or factorial ANOVA; mixed models; appropriate nonparametric alternatives |
| Numeric outcome with covariates | Linear regression / ANCOVA; estimated marginal means and contrasts |
| Binary outcome | Two-proportion / contingency-table methods; logistic regression; paired binary methods for matched data |
| Counts / rates | Poisson regression; overdispersion check; quasi-Poisson or negative-binomial model when supported |
| Ordinal outcome | Ordinal cumulative-link model; proportional-odds diagnostics; mixed ordinal model for clustered/repeated data when supported |
| Time-to-event | Kaplan–Meier; log-rank comparison; Cox regression; proportional-hazards checks; clustered/frailty models where supported |
| Association | Pearson or rank correlation; regression when adjustment/prediction is intended |
| Diagnostic accuracy | ROC/AUC and comparison of correlated or independent ROC curves; sensitivity/specificity intervals as supported |
| Agreement / reliability | Bland–Altman for continuous measurements; kappa / intraclass methods only where the API supports the exact design |
| Multiple comparisons / post-hoc | Select only after identifying the omnibus/rank test, design, and comparison family |
| Meta-analysis | Fixed/random effects and specialised sparse, multilevel or multivariate methods according to effect type and study structure |
| Sample size / power | Match the planned primary analysis and design; distinguish superiority, non-inferiority and equivalence |
| Descriptive / exploratory | Variable summaries, distributions, frequencies, contingency tables, plots and diagnostics |

This is an initial taxonomy, not a claim that every candidate is already exposed in the current Studio. The implementation inventory must map each candidate to a verified export, package subpath, version, input contract and current UI capability.

## Implementation phases

### Phase 0 — source and capability inventory
- Complete the method inventory from the rStats.js README's public API table and all 16 analysis-guide chapters.
- For every candidate record: user-facing label, intent, outcome types, design compatibility, assumptions, minimum data requirements, relevant diagnostics/post-hoc steps, exact rStats.js export/subpath, first supported version, and whether current Studio can execute it.
- Resolve conflicts between the README, guide examples, API declarations and the Studio's pinned 1.43.0 CDN import. Treat source evidence as mandatory; do not infer method availability from memory.
- Identify which methods need a richer bundle or UI before they can be offered as executable choices.

### Phase 1 — decision model and content
- Implement the decision rules as data/configuration separate from rendering.
- Maintain question IDs, answer values, branching conditions and method eligibility rules in versioned data. The initial bilingual catalog is `question-catalog.v0.json`, validated by `question-catalog.schema.json`; every `ask` rule must resolve to exactly one catalog entry.
- Add plain-language explanations, “not sure” branches, and transparent exclusion reasons. Dynamic answer choices must be sourced from the loaded dataset profile, and unknown scientific facts must remain unset rather than receiving defaults.
- Create test cases for common study designs and ambiguous/underspecified answers.

### Phase 2 — navigator UI
- Add a dedicated “Find an analysis” entry point without removing or renaming existing worksheets.
- Build one-question-at-a-time interaction with progress, back, restart and answer review.
- Ensure keyboard accessibility, mobile layout, and English/Japanese localisation.
- Keep existing data editing/import behaviour intact.

### Phase 3 — recommendation and handoff
- Explain the top recommendation and alternatives with assumptions and caveats.
- Link executable recommendations to the relevant worksheet, preselecting variables only when their roles are unambiguous.
- Clearly label methods that require a later integration rather than presenting dead-end run buttons.
- Preserve answers when navigating back and forth.

### Phase 4 — validation and release readiness
- Unit-test decision rules, including boundary cases and “not sure” answers.
- Test representative scenarios: independent/paired groups, 3+ groups, repeated measures, binary/count/ordinal outcomes, survival with censoring, confounding, ROC, agreement, meta-analysis and power planning.
- Test all locales, keyboard-only navigation, narrow screens, empty/malformed data, and browser-only operation.
- Review every recommendation against the source guide and verify every executable method against the actual imported bundle.
- Document scope and limitations; do not merge to `main` or deploy as part of this work unless separately requested.

## Acceptance criteria

- A beginner can reach a justified shortlist without knowing statistical method names.
- Every recommendation has a traceable reason based on recorded answers and verified method metadata.
- Incompatible methods are excluded with an understandable explanation.
- Unsupported methods are never presented as runnable.
- The user can inspect, revise and restart answers at any time.
- Existing worksheets and local-only data handling continue to work.
- Automated tests cover decision logic and the major design branches.
- All work remains on `feature/statistical-method-navigator`.

## Immediate next tasks

1. Finish extracting and cross-checking the complete public method inventory from the source README and guide chapters.
2. Inspect the Studio's actual file structure and current app implementation to decide the smallest maintainable integration point.
3. Draft the first version of the method metadata and question/branch schema before writing the UI.


## Revised architecture — data-aware, evidence-backed navigator

The navigator starts only after a dataset has been loaded and profiled. The profile is an input to question construction, not a substitute for scientific context. See [RESEARCH-LANDSCAPE.md](RESEARCH-LANDSCAPE.md) for the initial comparator/literature survey and anti-HARKing safeguards.

### Non-negotiable design constraints

1. **Profile first, ask purpose second.** At entry, compute a data dictionary and descriptive profile for every column: inferred measurement role (with confidence and user override), valid/missing n, unique levels, orderedness where known, distribution summaries, and potential identifier/time/event structure. The profile must be visible and correctable.
2. **Separate observation from interpretation.** Numeric storage does not imply a continuous measurement; integer codes do not imply ordinal scores; repeated IDs do not prove a repeated-measures design. Ask the user to confirm ambiguous semantic roles.
3. **Ask only questions that profile + design cannot answer.** Examples include primary outcome, target estimand, intervention/exposure role, randomization, unit of assignment, pairing, repeated-measure semantics, censoring, confounders, and analysis-plan timing.
4. **No significance-seeking.** Never rank methods, variables, subgroups, cut-points, transformations, or models by observed p-value, effect direction, or effect magnitude. Do not offer “find significant results” workflows.
5. **Protect confirmatory status.** Record whether hypotheses/outcomes/contrasts/exclusions/transformations were specified before outcome inspection. Clearly label post hoc analyses as exploratory unless independent prior specification is documented. Preserve a decision log.
6. **Do not use pretest gatekeeping.** No Shapiro-Wilk → Student/Welch decision tree and no Levene/Bartlett → Student/Welch gate. For a two-independent-group mean difference, Welch is the default candidate when the estimand/design support it. Distribution diagnostics inform robustness and interpretation, not a binary p-value switch.
7. **Explain estimands.** Do not describe rank tests as interchangeable median tests. Explain what quantity / hypothesis each candidate addresses, and when alternatives answer a different question.
8. **Permit abstention.** The engine may return insufficient design information, unsupported implementation, or need for expert review. It must not force a recommendation.
9. **Reproducibility.** Every recommendation must be reconstructible from versioned method knowledge, dataset profile, user-confirmed answers, and rule-engine version.

### Knowledge model before UI

Build three separate structured datasets:
- `dataset-profile`: computed facts, inference confidence, provenance, and user overrides.
- `study-context`: user-confirmed scientific purpose, estimand, design, preregistration/analysis-plan status, and causal/predictive intent.
- `method-knowledge`: evidence-backed method entries with eligibility constraints, estimand, assumptions, diagnostics, effect measures, alternatives, implementation API/version, and citations.

The engine is a constraint-and-evidence system rather than a fixed flowchart:
- hard constraints remove incompatible candidates;
- targeted questions resolve missing facts that materially affect eligibility;
- soft evidence orders defensible candidates without using observed significance;
- every inclusion/exclusion has a human-readable reason and source;
- the same answer/profile/version tuple must reproduce the same result.

### Revised immediate sequence

1. Finish source survey and inspect the Statistical Decision Tree project, Smart Data Analysis V2, stat4med, Statsplorer/VisTa, and ChooseMyStat directly.
2. Complete a claim-to-source matrix and method knowledge schema before authoring recommendations.
3. Audit rStats.js exports and version compatibility, and only then populate a first verified method subset.
4. Create representative synthetic dataset profiles and test the decision engine against prespecified scenarios before building the UI.
5. Implement data profiling and user correction controls; then the adaptive navigator; then the result/handoff.


## Additional integration constraint discovered

The rStats.js root entry re-exports `src/entries/tests.ts`, which includes ordinary `lm`, `glm`, `coxph`, survival, meta-analysis, ROC, and diagnostic functions. Therefore current Studio's `rs.lm` call is supported by the pinned v1.43.0 root API. An earlier concern that it was missing was incorrect because it was based on inspecting only `src/entries/regression.ts`; the export is in `src/entries/tests.ts`.

Specialized regression methods in `src/entries/regression.ts` and mixed-model methods in `src/entries/mixed.ts` remain separate public subpath bundles. See [RSTATS-CAPABILITY-MATRIX.md](RSTATS-CAPABILITY-MATRIX.md).

Consequences:
- A method can be statistically appropriate but not executable in the current Studio page if it lives only in a subpath that has not been loaded.
- The navigator must not advertise unsupported execution.
- Root-exported methods such as `lm`, `glm`, and `coxph` are reachable from the current root bundle, subject to browser verification.
- For specialized regression/mixed methods, integration must deliberately load the public subpath bundle and be browser-tested. Never depend on internal source paths.


## Dataset-first planning and power safeguards

Because the navigator starts after data import, it may use the dataset profile to describe sample size, outcome distribution, missingness, and nuisance parameters. It must not use the observed effect or p-value to create a post-hoc power claim or select a more favourable method.

When the user asks about a future study, the navigator must distinguish prospective power from precision-based sample size, ask for a smallest meaningful effect independently of the observed effect, and confirm whether current data are a relevant pilot. It should show sensitivity across plausible SDs, event rates, or discordant-pair probabilities.

The pinned rStats.js v1.43.0 API does not provide exact power calculations for the navigator's Welch two-sample or Welch one-way defaults: its powerTTest and powerAnovaTest functions describe classical equal-variance procedures. Do not silently substitute those calculations. State the limitation or use a separately verified Welch-specific calculation/simulation.
See [SAMPLE-SIZE-GOVERNANCE.md](SAMPLE-SIZE-GOVERNANCE.md).


## Existing tools and research precedents

A separate competitor/research review is maintained in [COMPETITIVE-LANDSCAPE.md](COMPETITIVE-LANDSCAPE.md). It covers dataset-aware analysis tools, short question-led selectors, conventional flowcharts, GUI workbenches, and research precedents for automated statistical selection. It also records why automated normality/variance gates, p-value-driven selection, and automatic threshold/variable searches are excluded.

## Current implementation status and next validation sequence (2026-12-20)

The first profile-first navigator slice is now implemented on the dedicated feature branch:

- Historical catalog checkpoint: 86 method records, 52 deterministic rules, 130 prespecified scenarios, and 51 study-context fixtures.
- Browser-local dataset profiling is implemented in navigator/dataset-profile.js.
- Adaptive question sequencing, dynamic options, role-binding synchronization, recommendation aggregation, and abstention are implemented in navigator/decision-engine.js.
- The dedicated Navigator worksheet now renders the profile, questions, and method candidates from static catalog files.
- The outcome measurement scale and equivalence margin are explicit user-confirmed inputs; neither is silently inferred from storage format, observed effects, p-values, or API defaults.

The next work is validation and safe execution, not adding more untested recommendation breadth:

1. Run node --test navigator/dataset-profile.test.mjs navigator/decision-engine.test.mjs under Node 22+ and add a CI/local verification record.
2. Exercise the feature branch in a real browser: initial sample, CSV import, cell edits, language switch, question sequence, dynamic options, Not sure, Back, Restart, and failed static-catalog fetch.
3. Validate the deployed GitHub Pages base path for ./docs/statistical-method-navigator/*.json and the module import path.
4. Add browser tests for no-data, all-missing, binary/ordinal/positive-continuous outcomes, independent/paired/repeated designs, and unsupported designs.
5. Integrate only the highest-priority methods after checking the exact pinned rStats.js public export, argument contract, missing-data behavior, and numerical results against independent references. Keep suitability, API availability, and Studio execution as separate statuses.
6. Expand method coverage only where source evidence and positive/negative/boundary scenarios can be registered. Do not trade source verification for catalog size.

### Recommendation-rule coverage gap

At an earlier recommendation-coverage checkpoint, the engine routed to 32 of 86 method records; 54 were documented but not connected to prefer/include rules. The current coverage is recorded in the implementation snapshot below and in `ROUTING-COVERAGE.md`. Expansion remains measured by both method evidence coverage and rule linkage, not by method-record count alone. Keep unruled methods explicitly knowledge-only until their positive, negative, and boundary rules are verified.

## Status reconciliation — 2026-12-20 (latest catalog audit)

This checkpoint supersedes the earlier catalog counts in this plan. The four versioned catalogs were re-fetched and parsed from `feature/statistical-method-navigator`:

- 86 method records.
- 178 decision rules (53 `prefer`, 5 `include`, 99 `abstain`, 18 `ask`, 2 `warn`, and 1 `label-exploratory`).
- 141 question entries.
- 203 prespecified scenarios.
- 58 candidate-producing rules connect 49 distinct methods (57.0%); 37 methods remain knowledge-only with no candidate-producing rule.
- 22 methods are marked `implemented-and-verified`; 27 routed methods remain recommendation-only; 64 methods are not yet executable in total.
- Integrity audit: zero duplicate method IDs, zero duplicate question IDs, zero unresolved rule-to-method references, and zero unresolved `ask` question references.

The latest full Chromium verification checkpoint remains workflow run [50599074640](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50599074640), which passed 171 Node.js tests and the complete browser smoke suite for the paired/unpaired DeLong routes and explicit comparison-estimand gating. A later Node.js-only workflow run [50600521063](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50600521063) passed on commit `c151fbf26452ba657a1159a0aa4125093b5a2525`; it is not represented as a fresh Chromium run.

The 22 methods marked runnable are listed exactly in [ROUTING-COVERAGE.md](ROUTING-COVERAGE.md). They include Welch two-independent-means, correlation, categorical association and paired categorical methods, kappa/reliability/agreement methods, binary diagnostic accuracy, single-marker ROC/AUC, and paired/unpaired DeLong ROC comparison. The ROC comparison route intentionally does not offer bootstrap/permutation or fixed-operating-point/partial-AUC alternatives until the pinned public API exposes reproducible RNG seeding. Do not expand the runnable set until each additional method's exact API contract, missing-data behavior, and numerical results are independently checked.

The complete reconciled inventory, including the 27 recommendation-only methods and 37 unrouted method IDs, is maintained in [ROUTING-COVERAGE.md](ROUTING-COVERAGE.md).

## Implementation update — categorical association path (2026-12-20)

The Navigator now has a dedicated, profile-driven association path for two categorical variables. It is intentionally separate from the single-outcome / group-comparison path:

1. Offer the association purpose only when the loaded profile contains at least two usable nominal/binary columns.
2. Ask for two distinct columns in sequence; the second list excludes the first selection.
3. Confirm the observational dependence structure from the study design rather than inferring independence from row-level profile statistics.
4. For an independent 2×2 table, ask which sampling/inferential framework applies:
   - Conditional inference on both margins → Fisher's exact test.
   - Two independent binomial samples with group sizes fixed by design → Boschloo's unconditional exact test.
5. For independent tables beyond 2×2, Pearson's chi-square test is a candidate; inspect expected counts and do not apply a universal cutoff.
6. For confirmed paired binary measurements, McNemar's test is the candidate.
7. For unknown, clustered, nested, repeated, or time-dependent structures without a supported method, abstain.

The method records and exact rStats.js API evidence already exist for the four methods. Pearson, Fisher, Boschloo, asymptotic McNemar, exact conditional McNemar, and Cohen's kappa execution are integrated through the pinned v1.43.0 `tests.chisqTest`, `tests.fisherTest`, `tests.boschlooTest`, `tests.mcnemarTest`, `tests.binomTest`, and `tests.kappa2` exports. Chromium browser smoke coverage for the four routing paths and the unknown-framework abstention passed in GitHub Actions run [50568784939](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50568784939).

For paired binary columns, a further gate is mandatory: the user must confirm that each row contains both measurements from the same observational unit. Row order is not accepted as a pairing key. McNemar is withheld, with a hard abstention, when row-level matching is absent or uncertain.

### Catalog counts after categorical-association work (2026-12-20)

Historical catalog checkpoint before the later correlation, proportions, paired multi-category, multi-rater, and measurement-agreement expansions: 86 methods, 83 decision rules, 47 questions, and 138 scenarios. The six questions and eight rules at that checkpoint were dedicated to categorical association and its dependence/sampling guards.

For a 2×2 independent table, an unknown sampling framework also triggers hard abstention. The Navigator must not silently default to Fisher or Boschloo when the user cannot establish whether both margins or only group sizes were fixed.

For Boschloo's two-independent-binomial route, identify which selected variable defines the two groups and which binary variable is the event outcome. The method is not recommended from an unordered pair of column IDs alone; if the roles are not confirmed, abstain.

For Pearson association reporting, Cramér's V must not be shown as a computed output until rStats.js provides a verified public implementation. The v1.43.0 package export map and root/tests/descriptive declaration surfaces contain no Cramér's V export. Do not introduce a duplicate handwritten Studio calculation; track this as an upstream rStats.js capability gap.

### First verified execution — Pearson chi-square (2026-12-20)

- Only `pearson-chi-square-independence` is currently runnable.
- The browser adapter imports `chisqTest` from the pinned rStats.js `tests` entry and delegates the calculation; it only converts category labels to strings and missing values to `null`.
- The browser integration displays the statistic, degrees of freedom, p-value, observed counts, and expected counts. A known 2×3 fixture is checked against X-squared = 18, df = 2, p ≈ 0.0001234098, with expected counts 12.5 and 5.
- Pairwise missing-value handling, the 2×2 Yates-correction default, and the public result fields are delegated to rStats.js. No handwritten test statistic or p-value calculation exists in Studio.
- The other 85 methods remain non-runnable.

### Second verified execution — Fisher's exact test (2026-12-20)

- Only the explicit independent 2×2 / conditional-on-both-margins path exposes Fisher execution.
- The Studio adapter prepares a 2×2 observed-count table from complete pairs and delegates the exact conditional p-value, conditional MLE odds ratio, and confidence interval to rStats.js v1.43.0 `tests.fisherTest`.
- A known fixture is checked in Chromium: table [[9, 1], [3, 11]], two-sided p ≈ 0.0027594562; the UI also displays the conditional odds-ratio estimate, 95% interval, and observed counts.
- The other 84 methods remain non-runnable.

The Boschloo route also requires the user to identify the event/success category of the binary outcome. The first outcome column passed to the rStats.js API is the event count; sorted column order must never silently define that role.

Boschloo's route requires explicit confirmation of all interpretation-defining roles: group variable, binary outcome variable, event/success category, reference group, and prespecified alternative (two-sided/lower/higher relative to the reference group). The table row/column order is constructed from those answers, never from incidental sort order.

### Third verified execution — Boschloo unconditional exact test (2026-12-20)

- Only the independent-binomial 2×2 path with explicit group, outcome, event, reference-group, and prespecified-alternative answers exposes Boschloo execution.
- The adapter reorders the observed 2×2 count table using those confirmed roles and delegates the unconditional p-value and nuisance-parameter optimization to rStats.js v1.43.0 `tests.boschlooTest` with `tsmethod: "square"`.
- The public API's documented reference table [[3, 7], [8, 2]] with alternative `less` is checked in Chromium against p = 0.020694732666015625 (documented as matching `Exact::exact.test` in R). The UI also displays the test statistic, difference in proportions, nuisance parameter, and observed counts.
- The other 80 methods remain non-runnable.

### Fourth verified execution — McNemar paired-binary test (2026-12-20)

- The paired path is runnable only after row-level matching, identical two-category labels and meanings, explicit baseline/follow-up column roles, and positive-category confirmation.
- The adapter validates category-set alignment and delegates the continuity-corrected test to rStats.js v1.43.0 `tests.mcnemarTest`; observed counts and discordant-pair total are display-only data preparation.
- Browser reference table [[794, 86], [150, 570]] verifies corrected X-squared = 16.81779661016949, df = 1, p ≈ 0.0000411456. The UI shows baseline/follow-up orientation, positive category, observed counts, and discordant pairs.
- The other 82 methods remain non-runnable.

### Fifth verified execution — exact conditional McNemar (2026-12-20)

- The exact alternative uses the same confirmed paired category, baseline/follow-up, and positive-level roles as asymptotic McNemar.
- The adapter extracts only the two discordant counts: negative→positive (`b`) and positive→negative (`c`). It delegates the exact two-sided conditional binomial test and Clopper–Pearson interval to rStats.js v1.43.0 `tests.binomTest`.
- The 1,600-pair reference fixture has `b=86`, `c=150`, `n=236`; exact p ≈ 0.0000371594 and conditional 95% interval ≈ [0.3029404, 0.4293268]. The UI explicitly warns that this interval is not a marginal risk-difference interval.
- The other 81 methods remain non-runnable.

### Sixth verified execution — Cohen's kappa for two raters (2026-12-20)

- The agreement path is offered when at least two categorical columns exist. Execution requires same-unit ratings, identical observed category labels, and user confirmation that those labels have the same meaning.
- Nominal ratings use unweighted Cohen's kappa. Ordinal ratings require an explicitly validated lowest-to-highest category order and a prespecified linear/equal or quadratic/squared weight.
- The adapter maps labels to numeric codes and delegates kappa, z statistic, and p-value to rStats.js v1.43.0 `tests.kappa2`. It displays the rater confusion matrix and descriptive observed agreement.
- Weighted ordinal mappings are currently limited to nine categories because the pinned API sorts numeric codes by their string representation; larger ordinal scales are rejected rather than silently misordered.
- The documented six-pair reference [[1,1], [2,2], [3,2], [1,1], [2,3], [3,3]] verifies κ = 0.5, z = 1.73205, p ≈ 0.0832645, observed agreement = 4/6.
- The other 80 methods remain non-runnable.


### Seventh–ninth verified executions — Pearson, Spearman, and Kendall correlation (2026-12-20)

- The correlation route now requires two distinct variables and explicit confirmation of each variable's measurement scale. Numeric storage alone does not determine that a variable is quantitative; unordered nominal categories are not eligible for ordinary correlation.
- The user confirms whether each row is one independent pair, whether an adjusted association is required, and which estimand is scientifically intended: linear association (Pearson), monotonic rank association (Spearman), pairwise concordance (Kendall), or a non-monotonic pattern that must not be reduced to one correlation coefficient.
- Ordinal variables require an exact, user-confirmed lowest-to-highest order of all observed categories. The execution adapter validates that the supplied order exactly matches the observed category set before mapping labels to ranks.
- Repeated, clustered, time-dependent, or unknown pair dependence; adjusted-association requests; nominal/uncertain scales; unconfirmed ordinal order; Pearson with ordinal variables; and non-monotonic patterns all trigger hard abstention.
- Execution delegates all coefficients, test statistics, p-values, and supported confidence intervals to the pinned rStats.js v1.43.0 `tests.corTest` export. The adapter performs only input validation, confirmed ordinal rank coding, and complete-pair counting.
- Chromium reference checks: Pearson r = 0.90146, p = 0.0140868; Spearman ρ = 0.885714, p = 0.0333333; Kendall τ = 0.733333, p = 0.0555556; each with six complete pairs. A separate ordinal Spearman browser check confirms category order before rank coding.
- GitHub Actions run [50578333084](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50578333084) passed all 66 Node.js tests and the complete Chromium browser smoke suite.

### Current implementation snapshot (2026-12-20; superseded by the latest reconciliation below)

- Historical checkpoint at this point in the work log: 86 methods, 147 decision rules, 105 questions, and 203 scenarios.
- The later audited snapshot is 86 methods, 178 rules, 141 questions, and 203 scenarios; 49 methods are candidate-routed, 22 are implemented-and-verified, 27 are routed but recommendation-only, and 37 remain knowledge-only.
- The current routing inventory and next priorities are maintained in `ROUTING-COVERAGE.md`; the detailed source and implementation audit is maintained in `METHOD-COVERAGE-REGISTER.md`.


### Tenth verified execution — independent proportions (2026-12-20)

- Added a profile-first route for independent groups with a binary outcome. The user confirms group and outcome columns, event level, independent Bernoulli units, and the asymptotic chi-square framework.
- For two groups, the first group is explicitly selected and the target must be the risk difference p1 − p2. For three or more groups, the route requires an omnibus equality-of-proportions target. Exact inference, risk-ratio/odds-ratio targets, dependent units, and pairwise multi-group requests abstain.
- Execution aggregates group-specific successes/failures and missingness, then delegates all inference to rStats.js v1.43.0 `tests.propTest`. The API approximation warning is shown; expected counts are not calculated locally.
- Browser verification: three groups produced proportions 0.5, 0.25, 0.75, X-squared = 2, df = 2, p = 0.367879, with the approximation warning. The two-group flow verified that selecting treated first reverses the risk-difference orientation and displays the corresponding interval.
- GitHub Actions run [50579442715](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50579442715) passed all 71 Node.js tests and the full Chromium browser smoke suite.


### Eleventh and twelfth verified executions — Stuart–Maxwell and Bowker (2026-12-20)

- Added a paired multi-category route that distinguishes marginal homogeneity (Stuart–Maxwell) from full transition-table symmetry (Bowker). The Navigator confirms the same paired units, identical observed category sets, semantic category alignment, baseline/follow-up orientation, and the intended null hypothesis.
- Two-category paired outcomes continue to use McNemar. Multi-category methods abstain when row-level pairing, category-set equality, semantic alignment, baseline orientation, or the scientific target is unresolved.
- Execution builds a square transition table after exact category-set validation and delegates to rStats.js v1.43.0 `tests.stuartMaxwellTest` or `tests.mcnemarTest` (Bowker for k>2). Incomplete pairs are counted and excluded; no local inferential calculations or expected counts are added.
- Browser reference table `[[20,3,2],[4,15,6],[1,5,30]]`, 86 complete pairs: Stuart–Maxwell X-squared = 0.305344, df = 2, p = 0.858411; Bowker X-squared = 0.5671, df = 3, p = 0.903921.
- GitHub Actions run [50580550149](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50580550149) passed all 75 Node.js tests and the full Chromium browser smoke suite.


### Thirteenth verified execution — Fleiss kappa for multiple raters (2026-12-20)

- Added a dedicated multi-rater agreement purpose with a multi-select rater-column question (minimum three distinct columns). The route confirms independent subjects, nominal scale, and common category definitions across raters.
- Numeric-coded low-cardinality columns are allowed as candidates only because the user explicitly confirms that the codes represent nominal categories. Ordinal targets abstain.
- The adapter maps the shared category labels to integer codes, keeps rows as subjects and columns as raters, rejects any missing rating, and delegates the coefficient and z test to rStats.js v1.43.0 `tests.kappamFleiss` with `exact:false`.
- Browser reference example (5 subjects, 3 raters): κ = 0.391892, z = 2.13174, p = 0.0330284. The browser test also verified that selecting fewer than three rater columns is rejected.
- GitHub Actions run [50581493540](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50581493540) passed all 79 Node.js tests and the full Chromium browser smoke suite.


### Fourteenth verified execution — basic Bland–Altman agreement (2026-12-20)

- Added the basic method-comparison route with explicit first/second measurement columns, same-quantity/same-unit confirmation, one-pair-per-independent-unit confirmation, difference direction, prespecified acceptable absolute difference, and constant-error-structure confirmation.
- The execution adapter performs input validation and pair/missingness accounting only. It delegates mean bias, limits of agreement, and all supported confidence intervals to the pinned rStats.js v1.43.0 root export `blandAltman`, using the exact noncentral-t confidence-interval method.
- The result panel reports bias, both limits, confidence intervals for the mean and each limit, complete/missing pair counts, and the prespecified margin. It explicitly avoids automatically declaring interchangeability.
- Chromium checks verified both x−y and y−x directions against the published rStats.js example. GitHub Actions run [50584737791](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50584737791) passed all Node.js tests and the full browser smoke suite.
- Basic Bland–Altman is now `implemented` / `implemented-and-verified`. Regression-based and repeated-measures Bland–Altman remain documented candidates and are not executable.


### Fifteenth verified execution — Cronbach's alpha and item diagnostics (2026-12-20)

- Added a profile-first internal-consistency purpose. The Navigator exposes numeric scale-item candidates (including constant items for explicit review) and asks the user to select all prespecified items.
- Added guards for one independent respondent per row, prespecified scale membership, numeric score interpretation, and completed reverse coding. Profile-derived completeness prevents silent row deletion or imputation; unknown item sets, incomplete items, repeated respondents, unjustified numeric spacing, and unresolved reverse coding abstain.
- The adapter preserves user item order and constructs only the complete respondent-by-item matrix. It performs no scoring transformation, reverse coding, imputation, item deletion, or statistical calculation.
- All statistics are delegated to the pinned rStats.js v1.43.0 root export `cronbachAlpha`. The result panel displays raw alpha, standardized alpha, Guttman's lambda 6, average inter-item correlation, and alpha-if-item-dropped diagnostics, alongside API warnings.
- The result explicitly warns that alpha does not establish unidimensionality or construct validity, does not justify deleting items solely to increase alpha, and that this API returns no confidence interval.
- Chromium verified the published five-respondent, three-item example: raw alpha = 0.935483870967742, with the remaining diagnostics and all three alpha-drop values displayed. GitHub Actions run [50585943305](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50585943305) passed all 99 Node.js tests and the full Chromium browser smoke suite using the production method metadata.
- Cronbach's alpha is now `implemented` / `implemented-and-verified`. At this checkpoint, ICC and the regression-based and repeated-measures Bland–Altman variants remained priorities; ICC is completed in the subsequent sixteenth section below.


### Sixteenth verified execution — Intraclass correlation coefficient (ICC) (2026-12-20)

- Added a quantitative-reliability purpose available when the loaded profile contains at least two usable numeric rating columns. The user selects the rating columns and confirms independent subject rows, aligned measurements, and quantitative score interpretation.
- Added explicit model-form selection for the six supported Shrout–Fleiss variants: ICC(1,1)/(1,k) one-way random absolute agreement; ICC(2,1)/(2,k) two-way random absolute agreement; ICC(3,1)/(3,k) two-way mixed consistency. Unsupported fixed-rater absolute-agreement and random-rater consistency combinations abstain rather than being substituted.
- Added single-versus-average measurement and 90%, 95%, or 99% confidence-level questions. The API null reference is fixed at r0=0; the selected model, unit, and confidence level are displayed with the result.
- The adapter preserves the selected subject-by-rater matrix and delegates all inference to the lowercase rStats.js v1.43.0 root export `icc`. It rejects incomplete, nonnumeric, unbalanced, or insufficient matrices; it does not impute or calculate statistics locally.
- Chromium verified the six-subject, four-rater R reference fixture for ICC(2,1): estimate 0.289764, 95% CI approximately [0.018787, 0.761084], F=11.0272, df1=5, df2=15, p=0.000134567. The result panel reports the exact ICC form and warns against universal cutoffs; it directs measurement-interchangeability questions toward Bland–Altman.
- GitHub Actions run [50587035448](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50587035448) passed all 114 Node.js tests and the full Chromium browser smoke suite using production method metadata. ICC is now `implemented` / `implemented-and-verified`.
- At this checkpoint, remaining reliability/agreement priorities were regression-based and repeated-measures Bland–Altman; regression-based Bland–Altman is completed in the subsequent seventeenth section below.


### Seventeenth verified execution — Regression-based Bland–Altman (2026-12-20)

- Integrated the public rStats.js `blandAltmanRegression` export for paired quantitative measurements when constant bias/spread across magnitude is not scientifically plausible. The route requires same-quantity columns, one pair per independent unit, explicit x−y or y−x direction, and a positive prespecified acceptable difference.
- The adapter passes the explicit direction (`mode`) and the documented 1.96 multiplier (`two`) to the API. It preserves paired row alignment; incomplete pairs are dropped by the API and the result explicitly reports complete and excluded pair counts.
- The result panel reports bias, absolute-residual and SD regression coefficients, lower/upper limit lines, pair-level fitted values, the acceptable difference, and the 1.96 multiplier. It explicitly states that this API returns no confidence intervals for the regression limits and that interpretation must not be extrapolated beyond the observed pair-mean range.
- Corrected a pre-existing hard abstention that globally suppressed every method when constant-error assumptions were not plausible. It now excludes only the fixed-limit Bland–Altman method, allowing the regression-based alternative when all its own design requirements are met.
- Chromium verified the ten-pair R 4.6.2 `loaMore` fixture. The bias regression intercept/slope and first lower/upper fitted limits matched the reference values; the browser also verified the pair table, excluded-pair reporting, and no-CI/extrapolation cautions.
- GitHub Actions run [50588255646](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50588255646) passed all 118 Node.js tests and the full Chromium smoke suite using production method metadata. Regression-based Bland–Altman is now `implemented` / `implemented-and-verified`.
- Repeated-measures Bland–Altman, binary 2×2 diagnostic accuracy, and single continuous-marker ROC/AUC are implemented and verified. The binary diagnostic adapter delegates all inferential calculations to `tests.diagnosticTests`; the Studio only validates categories and aggregates the 2×2 counts. The three prevalence-display cases and subsequent diagnostic-question hardening passed in GitHub Actions run [50594351902](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50594351902). Continuous-marker ROC uses explicit binary reference/case level and direction, independent-subject confirmation, missingness policy, and DeLong AUC intervals. The next diagnostic-accuracy route is comparison of two ROC curves.

### Eighteenth verified execution — repeated-measures Bland–Altman (2026-12-20)

- Added the `blandAltmanRepeated` execution path to the Navigator UI and result renderer for both true-value structures: paired occasions when the true value varies, and independently grouped x/y replicate sets when the true value is constant.
- The result panel displays bias, single-measurement SD, limits of agreement, subject and measurement counts, variance components, available Zou MOVER confidence intervals, and API warnings. The prespecified acceptable difference is shown as interpretation context and is never selected from the observed estimates.
- The integration uses the already-audited rStats.js v1.43.0 root export. Reference values come from the package's R 4.6.2 `loaMore` fixture: varying/Zou (10 paired occasions, 4 subjects) and constant/unpaired (42 x measurements, 22 y measurements, 12 shared subjects).
- Added browser smoke coverage for both branches and updated the recommendation/runnable metadata assertion. JavaScript module and browser-smoke syntax checks pass; catalog integrity is clean.
- GitHub Actions run [50591095489](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50591095489) passed all 125 Node.js tests and the complete Chromium smoke suite, including both repeated-measures branches. The initial case-sensitive smoke assertion was corrected in commit `28c371d2d465d9fc2854faf42ed0938dd32b2b37`; the final run passed.


### Nineteenth verified execution — continuous-marker ROC/AUC (2026-12-20)

- Added a source-backed audit of rStats.js v1.43.0 `roc`, `auc`, and `ciAuc`, and a guarded single-marker adapter. All curve, AUC, and confidence-interval calculations are delegated to the pinned root exports.
- Added the `roc-analysis` purpose and bilingual profile-driven intake. The route requires explicit binary reference and continuous marker columns, a described reference standard, explicit case level and expected direction, one independent subject per row, a complete-case policy when missingness exists, and a prespecified confidence level.
- Added hard abstentions for unknown case/direction, repeated or clustered subjects, unprespecified missingness, and an undefined reference standard. The route does not use median-based automatic direction or choose an optimal threshold.
- Added an execution adapter and result renderer showing AUC, DeLong interval, class counts, missing-row exclusions, and threshold-specific ROC operating points. The result explicitly warns that AUC is not calibration or clinical utility.
- Chromium verified the fixture with AUC 0.944444, the DeLong interval, class counts, and ROC operating-point table. GitHub Actions run [50597425926](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50597425926) passed all 155 Node.js tests and the complete Chromium smoke suite. Single-marker ROC/AUC is now `implemented` / `implemented-and-verified`.
- Paired and unpaired DeLong comparisons of two ROC curves via `rocTest` are now implemented and verified. Further ROC comparison estimands (bootstrap, whole-curve permutation, fixed-specificity/fixed-sensitivity, and partial AUC) remain separate extensions.


### Twentieth verified execution — paired and unpaired ROC comparison (2026-12-20)

- Added a paired adapter that constructs both ROC curves from the same reference and shared complete subjects, then delegates the paired DeLong AUC comparison to `rocTest`.
- Added an unpaired adapter that requires a two-level cohort column, explicitly assigned cohort levels, disjoint rows, marker-specific structural missingness, and independent subjects confirmed by the user. It builds the two ROC curves separately and delegates the unpaired DeLong comparison to `rocTest`.
- Both routes require the same prespecified marker direction, a common binary reference standard, an explicit case level, and at least two controls and two cases per curve. Mixed/uncertain overlap, cohort overlap, wrong marker-to-cohort assignment, invalid missingness policy, and differing directions abstain.
- Paired results report AUC 1, AUC 2, AUC difference, p-value, Z statistic, and DeLong confidence interval. Unpaired results report both AUCs, AUC difference, p-value, D statistic/df, and per-cohort class counts; no confidence interval is claimed for the unpaired test.
- GitHub Actions run [50598622779](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50598622779) passed all 170 Node.js tests and Chromium smoke checks for both paired and unpaired execution.
- Remaining ROC extensions are bootstrap comparison, whole-curve permutation, sensitivity/specificity at fixed operating points, and partial AUC. These require separate estimand questions and should not be mixed into the default AUC comparison route.


### Twenty-first verification — ROC stochastic-method reproducibility gate (2026-12-20)

- Rechecked the exact v1.43.0 `rocTest` implementation, root barrel, test entry barrel, RNG source, and package export map before expanding beyond DeLong.
- Confirmed that bootstrap and Venkatraman consume the shared random stream. Although `setSeed` exists internally, it is not exported from the public root or a public `./random` subpath in the pinned package.
- Consequently bootstrap, permutation, fixed-specificity/fixed-sensitivity, and partial-AUC comparison routes are deferred. They must not be exposed as reproducible Navigator analyses until a supported public seed/state API is available.
- The paired and unpaired DeLong routes remain the verified deterministic comparison scope. Audit details are in `roc-analysis-audit.md`.


### Twenty-second verification — explicit ROC comparison estimand selection (2026-12-20)

- Added an explicit question distinguishing full-AUC difference, whole-curve difference, sensitivity at fixed specificity, specificity at fixed sensitivity, and partial AUC.
- Only full-AUC difference proceeds to the verified paired/unpaired DeLong routes. Other estimands trigger method-specific abstentions and stop the comparison question flow; the Navigator does not silently substitute an AUC test for a different scientific target.
- The unsupported stochastic estimands remain gated by the public RNG-seed limitation documented in `roc-analysis-audit.md`.
- GitHub Actions run [50599074640](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50599074640) passed all 171 Node.js tests and Chromium execution for paired and unpaired DeLong comparisons.


### Twenty-third verified execution — paired mean-difference t-test (2026-12-20)

- Audited the pinned rStats.js v1.43.0 public export chain and exact `tTest(x, y, { paired: true, mu, alternative, confLevel })` contract. The tested orientation is first column minus second column; all inferential calculations remain in rStats.js.
- Added an adaptive, profile-aware route for wide-format paired measurements. The user confirms that both columns are actual measured values (not identifiers/codes), that each row contains one same-unit pair, that the measurements share a meaningful quantitative construct and compatible units, and that pairs are independent across units.
- The remaining intake confirms the mean within-pair difference estimand, non-causal interpretation, complete-pair missingness policy, null mean difference, prespecified alternative, and confidence level. Unverified pairing, ID/code columns, incompatible scales, clustered/repeated pairs, causal claims, non-mean estimands, and unprespecified missingness hard-abstain.
- Added a guarded adapter that preserves row alignment, counts and excludes only incomplete pairs under a prespecified complete-pair policy, requires at least two complete pairs, and rejects invalid numeric data. Long-format reshaping and multiple/clustered pairs per unit remain explicitly unsupported.
- The result panel reports first-minus-second mean difference, confidence interval, t statistic, df, p-value, complete pairs, and excluded pairs, with explicit non-causal and difference-distribution cautions.
- Chromium verified the pinned R 4.6.2 reference fixture: mean difference -2.275, t=-2.7732883774, df=3, p=0.0693778274, 95% CI [-5.1725266281, 0.6225266281]. GitHub Actions run [50605030631](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50605030631) passed **191/191 Node.js tests** and the complete Chromium smoke suite.
- `paired-t-mean-difference` is now `implemented` / `implemented-and-verified`; see `paired-mean-audit.md` and the refreshed `ROUTING-COVERAGE.md`.


### Twenty-fourth verified execution — Welch one-way test of means (2026-12-20)

- Audited the pinned rStats.js v1.43.0 `onewayTest` public export, overloads, `varEqual` and `naAction` defaults, minimum per-group sample sizes, formula/vector missingness behavior, and F/df/p result contract. The Navigator uses the vector/group form and explicitly sets `varEqual: false`.
- Added a profile-aware route for one continuous outcome and one grouping column with at least three independent groups. The intake confirms the mean omnibus estimand, independent units, unequal-variance procedure, and prespecified missingness policy; unresolved design facts abstain.
- Added an adapter and result panel that delegate all inferential calculations to `onewayTest`, report complete/excluded observations and group counts, and state that an omnibus result does not identify differing pairs. No post-hoc procedure is inferred or run.
- Chromium matched the pinned R 4.6.2 five-group fixture: F=9.6623138302, numerator df=4, denominator df=25.3930564405, p=0.0000686716203. The browser smoke verifies group counts and the omnibus-only interpretation.
- GitHub Actions run [50608468034](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50608468034) passed **198/198 Node.js tests** and the complete Chromium browser smoke suite.
- The method is now `implemented` / `implemented-and-verified`; source audit: `welch-oneway-audit.md`.


### Twenty-fifth verified execution — One-sample Student t-test (2026-12-20)

- Audited the pinned rStats.js v1.43.0 public `tTest` vector overload, missing-value behavior, minimum sample size, constant-data error, result fields, and one-sided interval semantics. The method record and API schema now distinguish the population-mean confidence interval from the mean-minus-reference null contrast.
- Added profile-first intake for an explicit reference value, independent observations, prespecified alternative, confidence level, and missingness policy when the loaded outcome contains missing values. Hard abstentions prevent use with dependent observations, unprespecified missingness, or an unresolved alternative.
- Added a guarded adapter that delegates all inferential calculations to the public `tTest` export. The bilingual result panel shows sample mean, population-mean CI, μ0, t, df, p-value, SE, and complete/excluded counts.
- Chromium passed against production method metadata and the extracted R 4.6.2 fixture: mean=2.975, t=3.5457939353, df=3, p=0.0382052242, 95% CI [0.3048567455, 5.6451432545]. The smoke test no longer overrides method status.
- GitHub Actions run [50610005748](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50610005748) passed **206/206 Node.js tests** and the complete Chromium suite.
- Method status is now `implemented` / `implemented-and-verified`. Source audit: `one-sample-t-audit.md`; reference: `fixtures/one-sample-t-rstats-1.43.0.json`.


### Twenty-sixth verified execution — Classical one-way ANOVA with common variance (2026-12-20)

- Audited the pinned rStats.js v1.43.0 public `onewayTest` overload. The API defaults to Welch; the Studio adapter explicitly passes `{ varEqual: true }` only after the user confirms the common within-group variance model.
- Reused shared one-way profile preparation and the bilingual omnibus result renderer. The adapter validates the classical method label, F statistic, df1=k−1, df2=N−k, and p-value; it reports group counts and does not create post-hoc results.
- Added a production Chromium check against the R 4.6.2 one-factor `aov` fixture: F=3.2439617537, df=(3,142), p=0.0239154499, group n=40/35/38/33. The test verifies the explicit common-variance answer and omnibus-only interpretation.
- GitHub Actions run [50610959600](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50610959600) passed **209/209 Node.js tests** and the complete Chromium suite against production method metadata, with no test-server status override.
- Method status is now `implemented` / `implemented-and-verified`; source audit: `classical-oneway-anova-audit.md`; reference: `fixtures/classical-oneway-anova-rstats-1.43.0.json`.


### Twenty-seventh verified execution — Kruskal–Wallis independent-groups rank-sum test (2026-12-20)

- Audited the pinned rStats.js v1.43.0 grouped-sample `kruskalTest(groups)` contract: pooled average ranks, tie correction, asymptotic chi-square reference with k−1 df, and no exact/permutation option.
- Added a profile-first route that requires independent groups, an omnibus rank/distributional estimand, confirmed continuous or explicitly ordered ordinal measurement, and no missing values or a prespecified complete-case policy. Ordinal labels are mapped to increasing codes only after the user confirms the complete observed category order.
- The guarded adapter validates finite values, group membership, empty groups, ordinal-order coverage, and missingness before delegating all inferential calculations to rStats.js. The result panel reports group-specific n and the asymptotic/distributional limitations; it does not claim a median test or identify pairwise differences.
- Removed the temporary test-server metadata override and verified the run button against the production catalog in Chromium. The tied-data R 4.6.2 fixture matched: H=11.3674426742, df=4, p=0.0227305279, group n=27/11/7/12/14.
- GitHub Actions run [50623919954](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50623919954) passed **216/216 Node.js tests** and the complete Chromium browser smoke suite.
- Method status is now `implemented` / `implemented-and-verified`; source audit: `kruskal-wallis-audit.md`; reference: `fixtures/kruskal-wallis-rstats-1.43.0.json`.


### Twenty-eighth verified execution — One-sample exact binomial test (2026-12-20)

- Audited the pinned rStats.js v1.43.0 public `tests.binomTest` export and R 4.6.2 reference fixture. The adapter explicitly passes the null success probability, prespecified alternative, and confidence level; it delegates the exact p-value and Clopper–Pearson interval to the library.
- Added a separate `oneSampleProportion` context with profile-derived missingness and adaptive questions for the independent/common-probability Bernoulli model, complete-case policy, alternative, and interval confidence level. The route also requires explicit binary measurement confirmation and event-level selection.
- Added hard abstentions for dependent/heterogeneous trials, unprespecified missingness, unresolved alternative, and reference probabilities outside [0,1]. Changing the outcome, scale, design, estimand, reference value, or trial-model answer invalidates downstream confirmations.
- The guarded adapter validates the two observed outcome levels, selected success category, complete-case handling, p₀, alternative, and confidence level before calling `tests.binomTest`. The bilingual result reports successes/failures, complete/excluded trials, observed proportion, p₀, exact p-value, and Clopper–Pearson interval.
- Production-catalog Chromium matched the R 4.6.2 fixture: 35/54 successes, p₀=0.5, greater alternative, 99% CI; p=0.020111782047858445, estimate=0.64814814814814814, interval=[0.48128285624065131, 1]. Missingness and dependent-trial abstention tests passed.
- GitHub Actions run [50625494148](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50625494148) passed **229/229 Node.js tests** and the complete Chromium suite.
- Method status is `implemented` / `implemented-and-verified`; source audit: `one-sample-binomial-audit.md`; reference: `fixtures/one-sample-binomial-rstats-1.43.0.json`.


### Twenty-ninth verified execution — One-sample continuity-corrected proportion test (2026-12-20)

- Audited the pinned rStats.js v1.43.0 public `tests.propTest` one-sample count overload and R 4.6.2 reference fixture case 11. The adapter explicitly passes p₀, alternative, confidence level, and Yates continuity correction; it delegates X², df, p-value, and Wilson interval calculations to rStats.js.
- Added profile-derived null expected counts and an adaptive prespecification question. The asymptotic method is only recommended when both expected counts are at least 5, p₀ is strictly between 0 and 1, and the procedure was prespecified; otherwise the exact binomial method remains available.
- The guarded adapter reuses the validated binary/event/trial/missingness preparation, enforces expected-count eligibility, and rejects API approximation warnings. The bilingual result distinguishes the continuity-corrected Wilson interval from the exact Clopper–Pearson interval.
- Production-catalog Chromium matched the R 4.6.2 fixture: 25/170 successes, p₀=0.183, greater alternative, 99% CI; X²=1.2382366514838381, df=1, p=0.86709441755184646, estimate=0.14705882352941177, interval=[0.09243856304741678, 1].
- GitHub Actions run [50626315438](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50626315438) passed **233/233 Node.js tests** and the complete Chromium suite.
- Method status is `implemented` / `implemented-and-verified`; source audit: `one-sample-proportion-chi-square-audit.md`; reference: `fixtures/one-sample-proportion-chi-square-rstats-1.43.0.json`.


### Thirtieth verified execution — One-sample z-test with known population SD (2026-12-20)

- Audited the pinned rStats.js v1.43.0 public `tests.zTest` export from `src/htest/aov.ts` and the R 4.6.2 case-0 fixture. The one-sample API takes `x` and explicit `mu`, `sigmaX`, `alternative`, and `confLevel` options.
- Added an adaptive provenance question that distinguishes a genuinely known external population SD from a sample SD. A confirmed No makes the one-sample t-test eligible; a Yes requires positive finite σ and a source/applicability rationale before z-test recommendation. Outcome/scale/design/estimand changes clear the confirmation.
- Added the guarded adapter and bilingual result panel. It requires at least three complete independent observations, validates one-sided infinite CI endpoints, and never estimates σ from the current sample.
- Production-catalog Chromium matched the R 4.6.2 fixture: n=10, μ₀=0, σ=1, two-sided 95% CI; z=−0.5685916260598888, p=0.569633308985211, mean=−0.17980445968479991, interval=[−0.7995994919893612, 0.43999057261976143]. The browser verified both No→t fallback and Yes→z execution.
- GitHub Actions run [50628819954](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50628819954) passed **239/239 Node.js tests** and the complete Chromium suite.
- Method status is `implemented` / `implemented-and-verified`; source audit: `one-sample-z-test-audit.md`; fixture: `fixtures/one-sample-z-test-rstats-1.43.0.json`.


### Thirty-first verified execution — One-sample Wilcoxon signed-rank test (2026-12-20)

- Audited the pinned rStats.js v1.43.0 public `tests.wilcoxTest` export and R 4.6.2 fixture case 215. The API uses `mu`, `alternative`, automatic exact selection (`exact: null`), continuity correction for the approximation, and optional confidence intervals.
- Corrected the estimand selector so signed-rank location shift is offered for continuous/positive-continuous outcomes, not arbitrary ordinal codes. Added a dedicated `oneSampleRank` context and adaptive questions for symmetry, missingness, alternative, and confidence. Outcome, design, scale, estimand, and reference changes invalidate stale symmetry confirmation.
- Added a guarded adapter requiring at least two complete independent observations and explicit symmetry/location-shift intent. The UI reports both the API's outcome-scale pseudomedian/interval and the μ₀-shifted estimate/interval, plus signs, zeros, and absolute-deviation ties.
- Production-catalog Chromium matched case 215: n=10, μ₀=0, V=25, exact p=0.845703125, estimate=−0.13392499853775763, interval=[−0.7888015397148749, 0.8778977588831114], achieved confidence=0.951171875.
- GitHub Actions run [50630417023](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50630417023) passed **243/243 Node.js tests** and the complete Chromium suite.
- Method status is `implemented` / `implemented-and-verified`; source audit: `one-sample-wilcoxon-audit.md`; fixture: `fixtures/one-sample-wilcoxon-rstats-1.43.0.json`.


### Thirty-second verified execution — Guarded Cox proportional-hazards regression (2026-12-22)

- Audited the pinned rStats.js v1.43.0 `tests.coxph` and `tests.coxZph` public APIs and preserved R 4.6.2 references for the 60-row matrix case, the 227-observation lung model, and the 137-observation veteran Schoenfeld-residual diagnostics.
- Added a guarded right-censored, single-event, baseline-covariate route. Time origin/unit, event/censor levels, tie method, factor references, missingness, independence, competing risks, and common-vs-stratified baseline hazard are explicit intake requirements.
- The adapter delegates all model and PH-test calculations to rStats.js. It reports HRs, confidence intervals, event/censor counts, and term/global PH diagnostics; it does not reproduce statistical calculations locally.
- Clustered/repeated subjects, competing-risk estimands, time-varying covariates, causal targets, and prespecified strata are explicitly withheld from this initial route.
- Production Chromium matched the lung model and veteran `cox.zph` R 4.6.2 references, and verified the clustered-subject guard. GitHub Actions run [50843890845](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50843890845) passed **402/402 Node.js tests** and the complete browser suite.
- Method status is `implemented` / `implemented-and-verified`; detailed source audit: `cox-proportional-hazards-regression-api-audit.md`; fixture: `fixtures/coxph-rstats-1.43.0.json`.

