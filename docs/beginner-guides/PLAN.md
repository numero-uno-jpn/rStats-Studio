# Beginner-facing statistical explanations: work plan

## Goal and boundary

Prepare an application-independent explanation dataset for the statistical procedures implemented by
[rStats.js](https://github.com/numero-uno-jpn/rStats.js). The dataset is not tied to rStats-Studio screens,
selectors, component names, or the current application workflow. UI integration and selector mapping are
explicitly deferred.

The English source is authored and reviewed first. Only after its coverage and statistical content are stable
will it be translated into the seven companion locales already used by rstats-ui:

- `en` — English (source)
- `ja` — Japanese
- `zh-CN` — Simplified Chinese
- `ko` — Korean
- `es` — Spanish
- `de` — German
- `fr` — French
- `pt-BR` — Brazilian Portuguese

## Evidence and coverage

The inventory is based on the public-function overview in rStats.js README, its Analysis guide (chapters 1–16)
and the linked chapter documents, plus the relevant API reference and function documentation where a detail
cannot safely be inferred from the guide.

The guide chapters provide worked examples and conceptual groupings, not a complete list of all procedures.
The README's function inventory will therefore be cross-checked against them. The inventory will distinguish:

1. user-facing statistical procedures that deserve an explanation;
2. supporting operations (data reshaping, formatting, random-number generation, matrix utilities, distribution
   primitives, plotting-data builders) that normally do not need a standalone analysis explanation;
3. methods whose explanation is shared but whose data requirements or interpretation differ materially.

Coverage areas include descriptive statistics and visualization summaries; group comparisons and rank tests;
contingency tables and proportions; correlation and association; ANOVA, ANCOVA and repeated-measures designs;
multiple comparisons; regression and generalized/ordinal/mixed models; survival and competing-risk analysis;
meta-analysis; diagnostic accuracy and agreement; multivariate methods; time series; smoothing and splines;
robust/resistant methods; influence and diagnostics; equivalence/non-inferiority; effect sizes; and sample-size
and power planning. The final inventory will follow the actual implemented public API, not the current Studio menu.

## Data design

Use stable, semantic concept IDs (for example `test.t_test.independent` or `model.cox_ph`), never UI selector
IDs or function names as the sole identity. A concept may map to more than one rStats.js function or overload.
Keep the canonical concept records separate from locale text so translations do not duplicate statistical
metadata.

Each concept should use structured fields where possible:

- identity: stable ID, topic, related concepts, relevant rStats.js exports;
- plain-language purpose: the question the method answers and when it is useful;
- data contract: observational unit, outcome, predictors/grouping variables, required columns, variable
  measurement types, number of groups, independent/paired/repeated structure, and any exposure/time/event fields;
- design guidance: when to choose the method, alternatives, and situations in which it is unsuitable;
- assumptions: only assumptions relevant to that method, with plain explanations and practical checks where
  defensible;
- interpretation: what the estimate/statistic, confidence interval, p-value, effect size, and direction mean;
- cautions: common misinterpretations, multiplicity, missing data, small samples, dependence, and limits;
- provenance: rStats.js exports and source documents used for verification, plus review status.

Avoid forcing every method into identical prose. Use reusable, typed fragments for common ideas (for example
independent groups, paired observations, binary outcomes, censoring, multiplicity, confidence intervals) and
method-specific fields for the distinctions that matter. The display layer can later assemble concise or expanded
explanations from these parts.

### Data types

The data contract must use explicit, composable types rather than vague labels such as "numeric data":

- quantitative: continuous or discrete;
- categorical: nominal or ordinal;
- binary: event/status, success/failure, case/control, with explicit coding/level order where relevant;
- count: non-negative event counts, with optional exposure/offset;
- time-to-event: follow-up time, event indicator, censoring and competing-event coding;
- date/time or ordered series: temporal index, frequency, regularity and missing periods;
- matrix/table: rows/columns, contingency counts, repeated measurements or multivariate variables;
- study-level estimates: effect estimate and sampling variance/standard error for meta-analysis.

Also record the observational unit and dependence structure. For example, paired measurements are not equivalent
to two independent samples, and repeated measurements are not just a larger independent sample.

## Authoring principles

1. Statistical correctness takes priority over simplification. Never describe a non-significant result as proof of
   no effect, or a p-value as the probability that the null hypothesis is true.
2. Explain the question, the shape of the data, and the interpretation before naming software functions.
3. State assumptions with appropriate nuance; distinguish mathematical assumptions from practical diagnostics.
4. Explain effect estimates and uncertainty, not just significance tests.
5. Make direction, reference group, event coding, factor order, and units explicit when they affect interpretation.
6. Distinguish association, prediction, and causal effects. Do not imply causality from observational comparisons.
7. Explain when a method is an approximation and when exact/asymptotic or alternative variants answer different
   questions.
8. Write original prose. Use documentation to verify facts, not as text to copy or lightly paraphrase. Do not
   reproduce copyrighted explanatory passages, examples, or distinctive wording.
9. Keep examples small and original; do not copy proprietary or separately licensed example datasets.
10. Keep locale-specific wording out of the English statistical definitions; translation must preserve the same
    statistical meaning.

## Work stages

### Stage 1 — inventory and scope
- Extract candidate procedures from the README function lists.
- Cross-reference all 16 Analysis guide chapters and their linked documents.
- Group aliases and variants under stable concepts without hiding meaningful differences.
- Mark support utilities out of scope unless they need a brief concept entry.
- Produce a coverage matrix: concept ID, method family, data types/design, related exports, source references,
  and status.

### Stage 2 — schema and pilot
- Define and document the machine-readable schema and validation rules.
- Draft a small but representative English pilot spanning different data structures: independent groups,
  paired/repeated data, categorical counts, regression, survival, meta-analysis, and power.
- Review the pilot for statistical precision, beginner comprehension, completeness of data requirements, and
  whether the fields can be assembled into useful short/long explanations.

### Stage 3 — English authoring
- Complete the inventory in coherent batches by method family.
- For each concept, verify the data contract, assumptions, interpretation, and caveats against rStats.js docs
  and the relevant statistical definitions.
- Track source evidence and review status. Flag uncertain or implementation-specific details rather than guessing.

### Stage 4 — English quality review (complete)
- Check every inventory row has an explanation or a documented exclusion rationale.
- Check that each method specifies its required data types and observational/dependence structure.
- Audit high-risk distinctions: Welch vs Student t-test; paired vs independent tests; one-/two-sided tests;
  ANOVA types and repeated measures; rank tests and post-hoc families; odds vs risks vs rates; censoring and
  competing risks; proportional hazards/odds assumptions; random vs fixed effects; heterogeneity in meta-analysis;
  equivalence vs failure to reject; and sample size vs power.
- Check all claims for unsupported generalization and copied wording.

### Stage 5 — translation (in progress)
- Freeze the reviewed English source before translation. The 168 English entries have completed statistical review and passed the current structural/cross-reference validation.
- Translate all user-facing text to ja, zh-CN, ko, es, de, fr and pt-BR.
- Preserve concept IDs, field semantics, statistical symbols, units, and cross-references.
- Review terminology consistently within each locale; do not translate function/export names or stable IDs.

### Stage 6 — delivery and validation
- Validate schema, IDs, references, required data-type fields, locale parity, and missing translations.
- Generate a coverage report and a concise maintenance guide.
- Keep the data independent of Studio's selectors. Application placement and mapping are a later task.

## Deliverables

1. A complete procedure inventory and coverage matrix.
2. A documented schema and validation rules.
3. The reviewed English explanation dataset.
4. Seven locale datasets with matching IDs and fields.
5. A source/provenance and review log, plus validation report.

## Completion criteria

- Every in-scope user-facing statistical procedure in the rStats.js inventory is represented, or explicitly excluded
  with a reason.
- Every concept identifies the required data types and observational/dependence structure.
- Explanations are statistically accurate, beginner-readable, and original.
- The seven translations have full concept/field parity with English and preserve its statistical meaning.
- Automated validation reports no duplicate IDs, broken references, missing required fields, or missing translations.
- No application-specific selector or screen dependency is introduced.
