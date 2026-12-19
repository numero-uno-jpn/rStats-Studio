# Analysis governance and anti-cherry-picking behavior

The navigator must make exploratory analysis possible without presenting it as confirmatory evidence. It should be neutral and educational, not accusatory or punitive.

## 1. Before method recommendation

Ask whether the primary research question, outcome, hypothesis, planned contrasts, exclusions, transformations, and analysis plan were specified before inspecting outcome results. Use plain language and allow “partly” / “not sure”.

Do not require preregistration as an eligibility condition for statistical analysis. A written/preregistered plan is evidence of timing and intent, not a guarantee of good design or valid analysis.

## 2. Profile without outcome fishing

Permitted at initial data profiling:
- per-column descriptive summaries and distributions;
- missingness and data-quality flags;
- neutral prompts to clarify measurement type, units, and possible identifiers.

Not permitted as automatic discovery:
- scanning every outcome against every grouping/predictor and displaying the smallest p-values;
- searching for cut-points, subgroups, transformations, or covariates that maximize significance;
- selecting the primary outcome from observed effect size or p-value;
- recommending an alternative method because it gives a more favourable result.

Group-wise descriptive summaries are appropriate once a group variable is part of the stated question, or when the user explicitly requests an exploratory descriptive overview. Such summaries must not be silently promoted to confirmatory evidence.

## 3. Persistent decision log

Record each decision that can materially change the result:
- primary/secondary outcome and predictor selection;
- subgroup definitions and cut-points;
- planned contrasts and multiplicity family;
- exclusions and missing-data handling;
- outlier handling and transformations;
- covariate selection and model specification;
- stopping rules and interim looks;
- changes made after viewing results.

For every entry record timing, reason, affected columns, whether it was in the plan, and whether it changed a prior decision. The application must preserve the previous entry instead of overwriting it.

## 4. How recommendations respond

- If a hypothesis/outcome was specified before outcome inspection, show the confirmatory path as specified by the user; do not imply independent verification of the plan.
- If it was chosen after outcome inspection, still help with a statistically appropriate analysis, but label the result exploratory/post hoc and explain why it cannot be retroactively described as prespecified.
- If timing is unknown or partly specified, preserve that uncertainty and avoid a definitive confirmatory label.
- If the user changes an analysis after seeing results, create a new decision-log entry and retain the previous analysis.
- If the user asks to try several methods, explain that different methods can answer different questions; do not present a “winner” based on significance. If the analyses are scientifically justified, label them as sensitivity analyses or exploratory analyses and report all relevant results.
- If many outcomes/contrasts are planned, ask for the comparison family and choose multiplicity handling based on the inferential goal; do not quietly test each one separately.

## 5. UI language

Use factual language:
- “Specified before inspecting outcome results”
- “Exploratory analysis selected after reviewing the data”
- “Analysis plan timing is unclear”
- “Sensitivity analysis; not part of the primary prespecified analysis”

Avoid moralizing labels such as “p-hacking detected” or “bad analysis”. The application cannot infer intent from a dataset. It can identify workflow choices that increase analytic flexibility and make those choices transparent.

## 6. Reproducibility

Store the dataset-profile version, method-knowledge version, rule-engine version, study-context answers, and decision-log entries with each analysis. The recommendation engine must not use observed test results, p-values, effect directions, or effect sizes as ranking inputs.
