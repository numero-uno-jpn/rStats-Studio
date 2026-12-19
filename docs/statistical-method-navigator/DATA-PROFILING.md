# Dataset profiling specification

The navigator is entered after a dataset is loaded. Profiling is automatic and local to the browser. The profile is descriptive evidence for subsequent questions; it does not determine the scientific question, study design, causal structure, or measurement meaning.

## 1. Profile output

For the dataset:
- row count, column count, duplicate-row count;
- whether columns have inconsistent lengths or unsupported values;
- missingness by column and joint missingness for candidate analysis variables;
- possible identifier and repeated-unit signals, always labelled as candidates rather than conclusions.

For every column:
- storage type and inferred measurement type, separately;
- inference confidence and reason;
- valid n, missing n, unique-value count, category frequencies;
- observed category labels and order only when the order is supplied by metadata or confirmed by the user;
- numeric summary where meaningful: mean, SD, median, IQR, quantiles, min/max, skewness, kurtosis;
- distribution representation suitable for histogram, density, boxplot and Q-Q plot;
- potential data-quality signals: constant/near-constant, impossible/non-finite values, extreme values, suspicious numeric codes, date-like encodings, and very high cardinality.

The profile must retain the original column values and must never silently coerce or transform the dataset.

## 2. Conservative measurement-type inference

Storage type is not measurement scale. The following are prompts for review, not definitive rules:

| Observed pattern | Candidate inference | Required safeguard |
|---|---|---|
| Numeric values with many distinct values | Continuous | Ask whether the scale and units make arithmetic differences meaningful. |
| Numeric non-negative integers with a plausible event/occurrence meaning | Count | Ask whether values are counts, scores, or encoded categories. |
| Exactly two observed values | Binary | Ask whether the two values represent nominal classes, ordered states, or a numeric quantity. |
| Small number of repeated strings or numbers | Nominal category | Ask whether categories have a meaningful order. |
| Ordered labels / explicit factor metadata | Ordinal | Preserve explicit order; never infer order from alphabetic sorting alone. |
| Date/time values or validated date encodings | Date/time | Ask what event/time origin they represent and whether intervals are meaningful. |
| Repeated values, unique row-like values, or names such as id/code | Possible identifier | Never use as predictor or outcome until user confirms its semantic role. |
| Numeric values 1, 2, 3, 4, 5 | Unknown / possible ordinal score | Do not automatically call continuous or ordinal; ask about instrument semantics. |

The profile must allow the user to override every inferred measurement type. Overrides are saved separately from raw data and retain the original inference and reason.

## 3. Distribution summaries and plots

For numeric columns, compute descriptive summaries without first selecting an inferential method:
- n valid and missing;
- mean and SD;
- median and IQR;
- quantiles and range;
- histogram/density and boxplot data;
- Q-Q plot data only when useful for an identified model's residuals or a relevant sample/difference distribution;
- robust flags for potential extremes, with the rule and threshold displayed.

Do not run normality tests automatically as a universal data-profiling step. If a method's model assumptions make a distribution diagnostic relevant, show the relevant distribution (for example, paired differences, within-group outcomes, or model residuals) and explain the diagnostic's limited role.

Do not calculate group-wise p-values or scan all possible groupings to find differences during profiling. Group-wise descriptive summaries should be generated only after a variable has been assigned a meaningful role in the research question or requested as an explicitly exploratory description.

## 4. Analysis-specific sample size

Always distinguish:
- total rows in the dataset;
- non-missing n for each individual column;
- complete-case n for the exact variables required by a candidate method;
- number of independent units;
- number of pairs / clusters / studies / events, as relevant.

Never substitute total rows for the method-specific sample size. If the same unit contributes multiple rows, row count is not the independent sample size.

## 5. Signals that require user confirmation

A profile can detect repeated IDs, multiple rows with similar timestamps, date-like columns, binary columns, and missingness. It cannot establish:
- random allocation or intervention assignment;
- whether observations are paired or repeated for a scientific reason;
- whether a repeated ID is a patient, visit, technical replicate, or duplicate record;
- the unit of sampling versus unit of assignment;
- censoring, competing risks, or the event definition;
- temporal order or whether predictors precede outcomes;
- whether a variable is a confounder, mediator, collider, primary outcome, or exploratory covariate;
- whether hypotheses and analysis choices were specified before inspecting the outcome.

These must be asked as targeted, plain-language questions when they change method eligibility.

## 6. Privacy and reproducibility

- All profiling occurs in the browser; no data upload is required.
- The recommendation record should retain a profile version and a digest of the relevant profile facts, not duplicate raw personal data unnecessarily.
- Store user overrides and answers separately from the imported dataset.
- The user must be able to inspect which profile facts led to a prompt or recommendation.
- Do not store or log sensitive data in external analytics or telemetry.

## 7. Implemented profile-driven intake (2026-12-20)

The current profile module supplies candidate columns and data-quality signals to the question engine. These signals narrow choices; they do not assign scientific roles.

- The user selects the primary outcome column, then explicitly confirms its measurement scale. Numeric columns may offer continuous, positive-continuous (only when observed values are strictly positive), count, ordinal, or binary interpretations when supported by the profile. The user must confirm the scientific meaning; storage type is not enough.
- Grouping candidates exclude the selected outcome and are filtered by the selected comparison structure and observed number of levels.
- Comparison-structure options may include one-sample, independent-group, paired, and complete-block designs when the profile makes them plausible. The user must confirm the actual data-collection design.
- Paired/repeated candidates may expose unit-ID columns, but a detected ID name or repeated value pattern is not proof of subject identity or pairing.
- The profile provides upper-bound or descriptive sample-size information only. The engine avoids treating total rows as the number of independent units when repeated observations or missing selected variables are present.
