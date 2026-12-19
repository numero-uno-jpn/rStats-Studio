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
- Define question IDs, answer values, branching conditions and method eligibility rules.
- Add plain-language explanations, “not sure” branches, and transparent exclusion reasons.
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
