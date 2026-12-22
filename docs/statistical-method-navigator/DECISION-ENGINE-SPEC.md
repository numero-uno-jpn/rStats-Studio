# Decision engine specification (draft v0)

## 1. Product shape

This is not a fixed flowchart and not an automatic test picker. It is a **dataset-first, evidence-backed decision-support engine**.

It starts from an already imported dataset, computes a transparent profile, and then asks only the unresolved scientific/design questions that can change which methods are appropriate. The method knowledge base is the source of eligibility, estimand, assumptions, diagnostics, alternatives, and implementation facts.

The engine must be deterministic for a fixed tuple of:
- dataset profile version;
- user-confirmed study context;
- method knowledge version;
- rule-engine version.

A generative language model may help phrase explanations, but it must not invent eligibility rules, statistical assumptions, or API support. Candidate selection must be rule-driven and traceable.

## 2. Pipeline

### Stage A — Profile the dataset

Compute local, non-destructive summaries before asking questions.

For each column:
- storage type: number/string/boolean/date/mixed/unknown;
- inferred measurement level: continuous, binary, nominal, ordinal, count, date-time, duration, identifier, free-text, unknown;
- inference confidence and reason;
- valid/missing counts and proportion missing;
- unique values and observed category counts;
- ordered levels only when supplied by metadata or explicitly confirmed by the user;
- for numeric columns: mean, SD, median, IQR, range, quantiles, skewness, kurtosis, histogram/ECDF summaries, zero/negative counts, and outlier *flags* (never automatic deletion);
- possible identifier/time/event signals, clearly marked as hypotheses.

Dataset-level signals:
- row/column count;
- exact duplicate rows;
- missingness map;
- possible ID columns and repeated-unit candidates;
- date/time columns and candidate time ordering;
- potential wide/long layout and possible repeated measurements.

Do not calculate a normality-test p-value as a default profile feature. Histograms, Q-Q plots, quantiles, skewness, and groupwise distribution summaries are descriptive diagnostics, not automatic test-selection gates.

### Stage B — Confirm semantic column roles

The profile can infer storage and suggest measurement type, but it cannot know the scientific meaning of a column. The user confirms roles for the current question:
- primary outcome (one or more columns);
- exposure/intervention/group;
- predictors/covariates;
- unit ID / pairing ID / cluster ID;
- time and event/censoring columns;
- reference standard and index test;
- rater columns or measurement-method columns;
- study ID, effect estimate, and standard error for meta-analysis;
- exposure denominator/offset for rates.

A single column may have different roles in different analyses. Role bindings therefore belong to study context, not permanently to the dataset profile.

### Stage C — Elicit the scientific target

Ask what the user wants to estimate or learn. Do not ask them to name a statistical test.

Possible target classes:
- mean difference / adjusted mean difference;
- quantile or distributional shift;
- proportion difference, risk ratio, odds ratio, rate ratio;
- association/correlation;
- regression effect or prediction;
- survival probability, hazard ratio, restricted mean survival time;
- diagnostic discrimination or threshold-specific accuracy;
- agreement/reliability;
- pooled study effect;
- prospective power or precision.

Ask for the primary outcome and primary contrast before inferential results are shown. If the question was formed after inspecting the outcome, label the resulting analysis exploratory rather than pretending it was prespecified.

### Stage D — Confirm design facts that the profile cannot infer

Ask only the relevant items:
- independent, paired, repeated within unit, clustered, nested, or time-series;
- unit of observation and unit of assignment;
- randomization versus observational exposure;
- matching mechanism and pairing key;
- repeated-measure timing and whether the same units recur;
- censoring and competing-event definitions;
- reference-standard status and test direction;
- number of raters/methods and whether the goal is agreement, marginal change, or symmetry;
- number of independent studies and whether multiple effects share participants;
- causal, descriptive, explanatory, or predictive intent.

Do not infer pairing from equal group sizes, matching from row order, or clustering from repeated values alone.

### Stage E — Candidate filtering

Apply method records in this order.

1. **Hard eligibility constraints.** Exclude candidates that conflict with outcome scale, design, estimand, censoring, pairing, unit of analysis, or minimum data requirements.
2. **Resolve high-impact unknowns.** If a missing fact can change the eligible family (e.g., paired versus independent, ordinal versus nominal, event versus censoring), ask one targeted question.
3. **Assess soft compatibility.** Use sample size, category sparsity, distribution shape, missingness, outliers, and variance patterns to generate warnings and diagnostics. These signals may change confidence or suggest sensitivity analyses, but they must not select a method by p-value or a mechanical cutoff.
4. **Check API reachability.** A method is runnable only if the exact public API/version is reachable from the current browser runtime and has integration tests.
5. **Create a shortlist.** Return one primary candidate and up to two meaningful alternatives. Alternatives must state how their estimand or assumptions differ.

### Stage F — Explain the shortlist

Every candidate explanation must answer:
- What quantity does it estimate/test?
- Why does the user's stated question and design fit?
- Which confirmed columns will be used and in what roles?
- Which assumptions matter?
- What profile signals should be inspected?
- What effect measure and uncertainty interval should be reported?
- What would make this method unsuitable?
- What are the closest alternatives, and how do their estimands differ?
- Is the method runnable in the current Studio build?

Do not call one candidate “best” based on a p-value, AIC, observed effect size, or post-hoc diagnostic result.

### Stage G — Lock the analysis decision

Before running confirmatory inference, summarize the planned:
- outcome and its definition;
- exposure/group and primary contrast;
- estimand/effect measure;
- unit of analysis and dependence structure;
- method and key options;
- inclusion/exclusion and missing-data rules;
- transformations and outlier handling;
- multiplicity family and adjustment;
- stopping rule / sample-size plan where relevant;
- confirmatory versus exploratory classification.

Require user confirmation. If a decision changes after seeing results, append a new log entry with the change and rationale; never overwrite the original decision.

### Stage H — Execute and report

Only after confirmation:
- run the selected method;
- report effect estimate, interval, test statistic and p-value as appropriate;
- show diagnostics and caveats;
- preserve the dataset and decision log;
- allow additional exploratory analyses, clearly labelled and logged.

## 3. Adaptive question policy

For each potentially relevant method, collect facts required by its eligibility record. Generate a candidate question only when:
- the answer is not already available in the dataset profile or prior user response;
- at least two plausible answers lead to materially different method eligibility or interpretation;
- the question is understandable to a beginner;
- the user can reasonably answer it.

Prioritize questions by:
1. hard-constraint impact;
2. uncertainty of the inferred fact;
3. ability of the answer to distinguish estimands/designs;
4. user burden.

Ask one question at a time. Provide “not sure” and explain the meaning. If the answer remains unknown, keep the recommendation conditional or abstain.

Question prompts, bilingual help, answer types, dynamic option sources, and study-context write paths are registered in `question-catalog.v0.json` and validated by `question-catalog.schema.json`. A question ID referenced by an `ask` rule must resolve to exactly one catalog entry. Dynamic choices (such as observed event levels or control groups) must come from the current dataset profile; they must not be guessed from labels or sort order. A “not sure” response follows the catalog's explicit behavior and must never be silently converted to yes/no or a default scientific value.

Examples:
- Profile detects two numeric columns with similar row counts: ask whether they are measurements on the same people/specimens, not assume pairing.
- Profile detects repeated patient IDs: ask whether rows are repeated measurements, separate visits, or duplicated records.
- Profile detects a numeric column with 3 unique values: ask whether these are ordered categories or numeric doses; do not infer from the storage type.
- Profile detects time and binary status columns: ask which status means event and which means censoring, and whether competing events exist.
- Profile detects two continuous measurements: ask whether the target is association, prediction, reliability, or interchangeability. These lead to correlation, regression, ICC, or Bland–Altman, respectively.

## 4. Anti-HARKing / anti-p-hacking guardrails

### Before inferential analysis
- Ask whether the hypothesis, primary outcome, contrast, subgroup, exclusion, transformation, and stopping rule were specified before outcome inspection.
- If not, mark the analysis exploratory. Do not claim confirmatory status based only on a plan written after seeing the data.
- Save the user's original answers and the dataset-profile version.

### During candidate selection
- Never calculate many candidate p-values and select the method with the smallest p-value.
- Never select variables, subgroups, time horizons, cut-points, transformations, or model specifications by observed significance.
- Do not automatically remove outliers, merge categories, recode event levels, or transform outcomes.
- Do not use Shapiro-Wilk or Levene/Bartlett p-values as a mechanical gate between Student/Welch or parametric/nonparametric tests.
- Use Welch as the default independent two-group mean comparison when that estimand/design is appropriate; use Welch one-way for independent k-group mean comparisons when supported.
- Do not present post-hoc observed power as evidence; show estimates and confidence intervals instead.
- Do not treat a non-significant test as proof of no effect, and do not treat a significant result as proof of causality or clinical importance.

### After results
- Preserve every analysis attempt and its confirmatory/exploratory status.
- A changed method, contrast, outcome, subgroup, threshold, or exclusion creates a new log entry linked to the previous decision.
- For multiple outcomes/contrasts, show the comparison family and the planned multiplicity strategy.
- Thresholds optimized on the same data require independent validation or must be labelled exploratory.

## 5. Candidate status and confidence

Do not express a pseudo-probability such as “92% correct”. Use explicit status labels:
- **Well specified:** the research target, outcome roles, and design facts needed for eligibility are confirmed.
- **Conditional:** a plausible candidate exists, but one or more assumptions/design facts require confirmation.
- **Insufficient information:** a key eligibility fact is unknown or contradictory.
- **Not supported:** statistically plausible, but no public API or current Studio integration exists.
- **Expert review needed:** causal inference, complex dependence, competing risks, non-inferiority/equivalence, adaptive designs, or other high-risk contexts.

Method availability is a separate badge/field from statistical suitability.

## 6. Deterministic rule representation

Rules should be stored as versioned data, not hard-coded in UI components. Each rule should have:
- stable rule ID and version;
- method ID(s) affected;
- predicate over dataset-profile and study-context fields;
- action from the decision-rules schema: `prefer`, `include`, `exclude`, `ask`, `warn`, `label-exploratory`, `abstain`, or `mark-not-runnable`;
- for `ask`, a `questionId` that resolves to one entry in `question-catalog.v0.json`;
- human-readable reason in Japanese and English;
- source/evidence reference;
- severity and whether it is a hard constraint;
- tests for positive, negative, boundary, and unknown values.

The engine should produce an explanation trace: each candidate included, excluded, or held conditional must have at least one rule trace and source.

Action semantics:
- `prefer`: mark an eligible candidate as preferred within its justified family; this is not a ranking by observed significance.
- `include`: retain an eligible alternative without making it the default.
- `exclude`: remove a candidate because a hard eligibility condition is contradicted.
- `ask`: pause the decision and present the referenced adaptive question.
- `warn`: retain a candidate with an explicit caveat or diagnostic requirement.
- `label-exploratory`: preserve the candidate but mark the analysis exploratory.
- `abstain`: do not return a method recommendation for the unsupported request/design.
- `mark-not-runnable`: preserve statistical suitability while explicitly stating that the current Studio build cannot execute it.

## 7. Test strategy

Build synthetic, prespecified fixtures for:
- continuous, binary, count, nominal, ordinal, survival, and multi-column outcomes;
- independent, paired, repeated, clustered, matched, and nested structures;
- sparse categories, unequal group sizes, missingness, outliers, and influential observations;
- multiple correlated outcomes/time points per study;
- censored survival with/without competing events;
- data-derived thresholds and post-hoc subgroup requests;
- ambiguous column semantics and user overrides.

Tests must assert not only the recommended method but also:
- methods that must be excluded;
- questions that must be asked;
- warnings that must be shown;
- confirmatory/exploratory classification;
- exact reason trace;
- API availability status.

A scenario fixture must never be considered a statistical validation merely because the expected method ID matches. Statistical correctness requires separate reference calculations, simulation, or expert review.

## 8. Implemented v0.1 engine behavior (2026-12-20)

The first deterministic engine is implemented in navigator/decision-engine.js.

- Questions are tagged intake or adaptive and may carry a when predicate. The engine evaluates intake questions against the current study context and profile, then evaluates ask rules. An answered question is not repeated, including when the answer is Not sure.
- Dynamic option sources are resolved from the current profile and selected context: analysis-purpose candidates, outcome candidates, grouping candidates, unit-ID candidates, comparison structures, estimands, selected group levels, binary outcome levels, and outcome measurement-scale alternatives.
- Selecting an outcome or grouping column updates the corresponding roleBindings; selecting a unit-ID column updates both the design and role bindings. Sample size is not copied from total rows when selected variables contain missingness; repeated-unit designs use unique units only when the relevant columns are complete.
- A user-confirmed outcome measurement type is preserved. If the measurement type is not confirmed, a hard global abstention prevents method recommendations.
- A hard global abstention with no methodIds suppresses all recommendations. Method-specific abstain rules suppress only their listed methods. warn, exclude, label-exploratory, and mark-not-runnable remain separate actions.
- The decision engine remains DOM-independent. The browser harness delegates method execution to individual adapters in `navigator/method-execution.js`. The current catalog marks 59 methods `implemented-and-verified` and 27 `needs-integration`; `buildRecommendations()` exposes a strict `runnable` flag and `integrationStatus`. Execution status is not a measure of statistical suitability.

The current `npm test` suite passes 434/434 Node tests, and the complete Chromium browser-smoke suite passes in GitHub Actions. Statistical validation remains method-specific and is not an exhaustive proof of numerical correctness for every method and edge case.

## 9. Current rule coverage boundary

The current catalog contains 86 method records; 59 are connected to candidate-producing rules and marked `implemented-and-verified`, while 27 remain unroutable and `needs-integration`. The catalog contains 379 rules (72 candidate-producing rules), 185 hard-abstention rules, 279 questions, and 481 scenarios (292 with study-context expectations). All 185 hard abstentions have test coverage: 169 scenario-backed and 16 direct engine tests. The Navigator must continue to display suitability, API availability, and Studio execution status as separate dimensions.
