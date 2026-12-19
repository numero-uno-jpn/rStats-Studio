# Statistical method navigator — research landscape and design implications

Status: initial source survey, 2026-12-20  
Scope: public tools, peer-reviewed / preprint literature, and methodological safeguards relevant to a data-aware navigator. This is a starting evidence register, not an exhaustive systematic review. URLs and claims below are retained so that later knowledge-base entries can cite specific evidence.

## 1. What is already available

### 1.1 Statistical Decision Tree (Holgado & Martarelli, 2026)

- Tool: https://statistical-decision-tree.unidistance.ch/
- Project: https://github.com/FernUni-UniDistance/funid-fac-psy-decision-tree
- Article / report: https://lakens.github.io/metaarxiv_metacheck/jz6tv_v1/
- DOI cited by the report: https://doi.org/10.5281/zenodo.23666850
- The report describes a free browser-based tool with guided questions and direct method search. It covers classical tests, regression, mixed models, latent-variable methods, machine learning, and meta-analysis. Recommendations connect to explanations, examples, datasets, jamovi/R instructions, effect-size guidance, and reporting scaffolds.
- Its architecture uses a directed graph of question nodes and recommendation endpoints; the report describes 27 question nodes and 62 recommendation endpoints in the October 2026 version. It preserves the decision path and reconstructs a path when a method is selected through search.
- Design lesson: a visible, revisable rationale and worked endpoint are valuable. We should not merely display a test name.
- Difference to investigate: this project is principally a question-guided chooser with examples. Our intended starting state is stronger data awareness: inspect the already-loaded data dictionary, variable measurement metadata, per-column missingness/sample size, and descriptive distribution summaries before asking research-purpose/design questions. Do not claim novelty until the comparator and its code are inspected directly.
- Caution: the report explicitly says the tool cannot infer causal identification from a method name or replace expert review in complex cases. Our navigator should make the same boundary explicit.

### 1.2 stat4med — Which statistical test is appropriate?

- Tool: https://www.stat4med.com/en/statistics-tools/which-statistical-test/
- The page describes a medically oriented assistant that asks a small number of questions about research question, outcome type, and independent/repeated measurements, then provides a method, assumptions, alternatives, effect measure, and executable R example.
- Design lesson: concise questions and a compact recommendation can serve medical beginners.
- Difference to investigate: determine whether it reads an uploaded dataset or only asks the user to specify variable types; do not assume that it performs automatic data profiling.

### 1.3 Smart Data Analysis V2

- Article: https://pmc.ncbi.nlm.nih.gov/articles/PMC11221694/
- Tool: https://jularatchumnaul.shinyapps.io/SDA-V2/
- The paper describes a novice-oriented web application that explores and visualizes data, checks assumptions associated with parametric tests, and selects a statistical method; it also covers instrument quality and sample-size planning.
- Design lesson: automatic exploratory summaries can reduce the burden on novices.
- Caution: our system must not turn automated assumption checks into simplistic pass/fail gates (for example, Shapiro-Wilk p-value selecting Student versus Welch). It should describe what the data profile can and cannot establish, and must keep study design and estimand ahead of distribution-driven method shopping.

### 1.4 Statsplorer: Guiding Novices in Statistical Analysis

- Paper: https://hci.rwth-aachen.de/publications/wacharamanotham2015a.pdf
- The paper studies a novice-facing statistical-analysis interface and discusses the limits of tools that choose predefined tests from selected variable types.
- Design lesson: do not hide the analytical reasoning behind a magic method picker. Provide contextual explanations and make the user understand the question and result.
- Follow-up task: inspect the full paper, its related-work references (including VisTa), and any available implementation or evaluation materials before deciding which interaction patterns to borrow.

### 1.5 University test choosers and conventional decision trees

- University of Maryland guide: https://lib.guides.umd.edu/c.php?g=1531555&p=11483219
- University of Exeter software test chooser: https://libguides.exeter.ac.uk/stats_software
- These are useful educational comparators for terminology and common workflows, but the conventional branch-by-variable-type approach is precisely what this project should improve rather than reproduce.

### 1.6 ChooseMyStat (2026 preprint)

- Preprint: https://www.medrxiv.org/content/10.64898/2026.06.02.26354730v1.full
- Describes a web tool combining method selection with statistical-analysis-plan templates, reporting examples, JASP instructions, and R code; reports content validation against 105 open-access articles.
- Design lesson: recommendation content can connect to the analysis plan and reporting, not stop at the method name.
- Caution: preprint evidence and the reported validation design should be appraised independently; article coverage is not the same as evidence that the tool improves decision quality.

## 2. Methodological safeguards

### 2.1 Protect confirmatory analyses from HARKing and selective analysis

- Wicherts et al. (2016), “Degrees of Freedom in Planning, Running, Analyzing, and Reporting Psychological Studies: A Checklist to Avoid p-Hacking”: https://doi.org/10.3389/fpsyg.2016.01832
- The checklist treats researcher degrees of freedom as choices across study planning, execution, analysis, and reporting. It recommends making the sampling plan, variables, operationalizations, and analysis decisions sufficiently explicit for confirmatory work, while allowing exploratory analyses if they are clearly identified as exploratory.
- Simmons, Nelson & Simonsohn (2011), “False-Positive Psychology”: https://doi.org/10.1177/0956797611417632
- Lakens (2019), “The value of preregistration for psychological science: A conceptual analysis”: https://doi.org/10.1177/1745691618771520
- Implementation implications:
  1. Ask whether the analysis plan / primary outcome / hypothesis was specified before inspecting outcome results. Offer “not specified / unsure” without shaming.
  2. Distinguish confirmatory, exploratory, and sensitivity analyses in the knowledge model and in result labels.
  3. Do not use observed p-values, effect directions, or subgroup differences to rank methods or suggest a more significant analysis.
  4. Do not automatically search many candidate outcomes, cut-points, transformations, subgroups, or model specifications and present the most favourable result.
  5. If the user changes an outcome, subgroup, exclusion, transformation, or model after viewing results, retain an analysis-decision log and label the subsequent analysis as exploratory / post hoc unless a genuinely independent, prior specification is supplied.
  6. Do not imply that a dataset's distribution can retrospectively determine the scientifically intended estimand or repair a weak study design.
  7. Keep a reproducible record of data-derived profile, user answers, recommendation version, and analysis choices; do not silently overwrite prior choices.

### 2.2 Avoid normality-pretest / variance-pretest selection recipes

- West (2021), “Best practice in statistics: Use the Welch t-test when testing the difference between two groups”: https://doi.org/10.1177/0004563221992088
- The article recommends Welch's two-sample t-test rather than first testing equality of variances and switching between Student and Welch. It also cautions against routine normality pretesting as a decision gate.
- Implementation implications:
  1. For two independent groups and a mean-difference estimand, Welch's t-test is the default candidate when the data/design support a mean-based analysis.
  2. Do not recommend a Shapiro-Wilk → Student/Welch branch. Do not recommend Bartlett/Levene → Student/Welch branch.
  3. Do not treat a non-significant normality test as proof of normality or a significant test as automatic invalidation.
  4. Use distribution summaries and visual diagnostics to identify severe skew, influential outliers, data errors, floor/ceiling effects, and whether a mean is a meaningful estimand. These diagnostics inform interpretation and robustness, not an automatic p-value gate.
  5. Rank-based procedures are not generic “nonparametric versions of a test of medians”; their estimands and null hypotheses differ. Explain the target quantity and distributional interpretation before recommending them.
  6. If a robust or permutation alternative is considered, justify it by the estimand/design and verified implementation, not simply because a normality test was significant.

### 2.3 Design before distribution

The data profile is evidence about the observed sample, not a substitute for the data-generating design. Recommendation priority should be:
1. Scientific target / estimand and intended use (description, estimation, confirmatory test, prediction, causal effect, agreement, synthesis, etc.).
2. Unit of analysis, sampling/assignment mechanism, temporal order, pairing, repeated measurements, clustering, and dependence.
3. Outcome and predictor measurement scales, event/censoring structure, and data layout.
4. Candidate model family and its assumptions, diagnostics, and robustness.
5. Precision, effect sizes, multiplicity, and reporting.

The navigator may ask about design facts that cannot be inferred from the table (randomization, matching, repeated observations, sampling frame, censoring mechanism, confounders, planned primary endpoint, and whether the hypothesis was specified before outcome inspection).

## 3. Data-aware knowledge base: proposed separation of facts

Do not mix automatically computed facts with user-supplied scientific meaning.

### A. Dataset profile (computed, with provenance)
- Dataset row count and row identifier candidates.
- Per-column storage type and inferred measurement type (numeric, binary, nominal, ordinal, date/time, count, duration, event indicator, identifier, free text, unknown).
- Whether a numeric column may actually be a category/code/ordinal score; inference must carry a confidence level and allow correction.
- Unique values, category labels/order, missingness, valid n, zero/near-zero variance, duplicate rows/IDs, and possible repeated units.
- Numeric distribution summaries: mean, SD, median, IQR, quantiles, range, skewness, robust outlier flags, histogram / density / Q-Q plot data.
- Group-wise summaries only after a grouping variable has a scientifically meaningful role; do not automatically mine every grouping to find interesting differences.
- Pairwise relationships and missingness patterns as descriptive diagnostics, not automatic hypothesis generators.
- Date/time spacing and plausible longitudinal / survival structure, flagged for user confirmation.

### B. Study context (user-confirmed)
- Primary scientific question and target population.
- Primary outcome and its role; exposure / intervention / predictor / adjustment variables.
- Unit of observation and unit of assignment; independent, paired, repeated, nested, clustered, matched, or time-to-event structure.
- Randomization, allocation, sampling design, observational versus experimental status.
- Event definition, censoring, competing events, follow-up start/end.
- Confounders and causal estimand if causal interpretation is intended.
- Primary hypothesis, primary outcome, planned contrasts, stopping rule, exclusions, transformations, and analysis plan timing relative to outcome inspection.
- Whether this is exploratory, confirmatory, validation, prediction, or sensitivity analysis.

### C. Method knowledge (curated, evidence-backed)
Each method entry should include:
- Stable ID, method family, user-facing name, aliases, and source citations.
- Scientific question / estimand it answers (not only a test name).
- Supported outcome and predictor scales.
- Compatible study designs and dependence structures.
- Required columns and data layout.
- Minimum data requirements and known failure / non-identifiability conditions.
- Assumptions stated precisely, distinguishing design assumptions from model assumptions.
- Diagnostics and what they can/cannot establish.
- Effect measure, interval estimate, and inferential target.
- Multiplicity / post-hoc relationship.
- Robustness and sensitivity alternatives with explicit differences in estimand.
- HARKing / researcher-degrees-of-freedom cautions where relevant.
- Exact rStats.js export, entry/subpath, version, API contract, and test evidence.
- Execution status in rStats Studio: available, needs integration, unavailable.
- Confidence / review state and date.

## 4. Proposed recommendation engine (not a static flowchart)

Use a constraint-and-evidence model:
- Hard constraints exclude methods that cannot answer the specified estimand or cannot accommodate the study design / outcome type.
- Soft evidence ranks the remaining methods based on fit, precision, robustness, interpretability, and implementation readiness.
- Missing design facts trigger targeted questions; missing optional facts do not force a dead end.
- Dataset summaries can trigger neutral clarifying prompts (e.g. “This column has only three distinct values; is it a category code or a measured quantity?”), not significance-seeking prompts.
- The system should be allowed to return “insufficient information”, “no supported method in the current app”, or “consult a statistician” rather than fabricate a recommendation.
- Explain why a candidate is included and why plausible alternatives are excluded.
- Do not score or rank methods by observed p-value, effect magnitude, statistical significance, or how attractive the result looks.
- The recommendation record must be reproducible from: knowledge-base version + dataset-profile version + user-confirmed context + rule-engine version.

## 5. Next evidence-gathering work

1. Inspect the Statistical Decision Tree website and repository directly: data model, question graph, recommendation content, test coverage, and how it handles uploaded/observed data.
2. Inspect Smart Data Analysis V2, stat4med, Statsplorer/VisTa, ChooseMyStat, and relevant R/jamovi/JASP modules for data profiling, variable-role inference, and safeguards.
3. Expand the literature register: method-selection education, statistical decision support, HARKing/preregistration, robust inference, missing data, multiplicity, causal inference, prediction validation, and measurement scales.
4. Build a claim-to-source matrix before encoding method rules. Every method-specific rule should cite primary documentation or a methodological source, and distinguish consensus guidance from discipline-specific convention.
5. Audit the full rStats.js guide and exports to establish exact executable capabilities, including version history and current Studio pin.

## References

- Holgado, D., & Martarelli, C. (2026). *Statistical Decision Tree*. MetaCheck report and project: https://lakens.github.io/metaarxiv_metacheck/jz6tv_v1/ ; https://github.com/FernUni-UniDistance/funid-fac-psy-decision-tree
- Wicherts, J. M., et al. (2016). Degrees of Freedom in Planning, Running, Analyzing, and Reporting Psychological Studies: A Checklist to Avoid p-Hacking. *Frontiers in Psychology*. https://doi.org/10.3389/fpsyg.2016.01832
- Simmons, J. P., Nelson, L. D., & Simonsohn, U. (2011). False-Positive Psychology: Undisclosed Flexibility in Data Collection and Analysis Allows Presenting Anything as Significant. *Psychological Science*. https://doi.org/10.1177/0956797611417632
- Lakens, D. (2019). The value of preregistration for psychological science: A conceptual analysis. *Perspectives on Psychological Science*. https://doi.org/10.1177/1745691618771520
- West, R. M. (2021). Best practice in statistics: Use the Welch t-test when testing the difference between two groups. *Annals of Clinical Biochemistry*, 58(4), 267–269. https://doi.org/10.1177/0004563221992088
- Wacharamanotham, C., et al. (2015). Statsplorer: Guiding Novices in Statistical Analysis. https://hci.rwth-aachen.de/publications/wacharamanotham2015a.pdf
- Smart Data Analysis V2 (2024). https://pmc.ncbi.nlm.nih.gov/articles/PMC11221694/
- ChooseMyStat (2026). Web-based interactive tool for statistical test selection and analysis plan generation in clinical research (preprint). https://www.medrxiv.org/content/10.64898/2026.06.02.26354730v1.full
- University of Maryland Libraries. Choosing the Right Statistical Test. https://lib.guides.umd.edu/c.php?g=1531555&p=11483219
- University of Exeter. Statistical Software Support / Test Chooser. https://libguides.exeter.ac.uk/stats_software


## 6. Direct source inspection: Statistical Decision Tree repository

Repository inspected: https://github.com/FernUni-UniDistance/funid-fac-psy-decision-tree

Files reviewed:
- `README.md` (project purpose, feature list, limits, directory layout)
- `app.js` (question graph, including `goal`, `researchGoal`, `comparisonOutcome`, `twoIndependentNormal`, and result wiring)
- `assumptions-details.js` (method assumption descriptions)
- `data/examples/README.md` (result-ID-to-example-CSV map)
- `apa-reporting.js` (per-result reporting metrics)

Findings:
- The project is a real, maintainable static client-side app with a question graph stored in JavaScript objects, localized UI content, result IDs shared across scenarios/procedures/assumptions/reporting, and curated example CSV files.
- The question graph starts by separating confirmatory/model testing from exploratory discovery, then asks about research aim, measurement scale, and design. This is a useful pattern to study.
- The README and data guide describe prepared teaching datasets offered for download. In the inspected `app.js`, no file-upload / `FileReader` workflow was found. This supports (but does not prove for every branch or deployment) the distinction that our proposed automatic profiling of the user's own loaded dataset is a meaningful product requirement.
- Important methodological issue found in the inspected current question graph: the two-independent-group route asks whether normality and variance homogeneity are plausible, then routes to an independent Student t-test or Mann–Whitney. The one-sample route similarly branches on normality. This is exactly the kind of mechanical assumption-pretest workflow that our project must not copy. We should not reproduce that branch structure.
- The project also has valuable supporting features: method search reconstructs a path, expanded assumptions, example data, software instructions, effect-size/reporting metrics, and an explicit limitations statement.
- Its example dataset guide documents 40+ method-specific CSVs. These are designed examples, not empirical benchmarks. This is useful for creating test scenarios, but not a substitute for independent validation.

## 7. Direct literature inspection: Statsplorer / VisiStat

- Project page: https://hci.rwth-aachen.de/statsplorer
- Paper: Wacharamanotham, C., Subramanian, K., Völkel, S. T., & Borchers, J. (2015). *Statsplorer: Guiding Novices in Statistical Analysis*. https://hci.rwth-aachen.de/publications/wacharamanotham2015a.pdf
- The paper describes a visualization-driven novice tool that starts from research questions, keeps plots in context, provides assumption explanations, generates reporting text, and tracks multiple comparisons to flag over-testing patterns (for example, repeated pairwise t-tests where a single multi-group model is more appropriate).
- The paper's historical implementation automatically tested normality and variance homogeneity, selected tests based on those checks, and explored transformations. That historical choice should be treated as a caution, not copied as current best practice.
- The paper's evaluation reports improved novice test scores after using Statsplorer before a lecture, specifically for understanding assumptions and selecting tests. This is useful HCI/education evidence, though it does not establish that all its statistical decision rules are methodologically current.
- The paper cites VisTa as an earlier workflow-graph system; Statsplorer notes that VisTa's graph editing required expertise. We should inspect the VisTa source/paper separately if its workflow representation is relevant.
- Design lessons for our project: persistent data visualization, decision transparency, explanation of the analysis process, and tracking multiplicity / over-testing are promising. The navigator should additionally preserve pre-analysis intent and distinguish exploratory from confirmatory decisions.

## 8. Updated comparator assessment

The project is not entering an empty field. There are at least three distinct design families:
1. **Static/interactive test choosers** (university guides, stat4med): compact question-to-method guidance.
2. **Data-visualization-driven novice assistants** (Statsplorer, Smart Data Analysis V2): inspect data and support analysis choices.
3. **Comprehensive method decision-support trees** (Statistical Decision Tree, ChooseMyStat): broad method coverage with assumptions, examples, code and reporting.

Our differentiating design hypothesis is a combination of:
- profiling the user's already-loaded dataset and making the inferred column roles editable;
- keeping scientific design, estimand and pre-analysis intent separate from observed distribution summaries;
- a source-backed knowledge base with explicit eligibility/exclusion logic;
- protection against post-hoc method shopping and over-testing;
- a direct, honest handoff to the methods actually implemented in rStats Studio.

This is a design hypothesis, not a novelty claim. It needs further comparison with tools and literature before being stated publicly.


## 9. Further direct review: stat4med and the full Statsplorer paper

### stat4med page (reviewed 2026-12-20)
- Exact page: https://www.stat4med.com/en/statistics-tools/which-statistical-test/
- The page says the assistant asks two to four questions about the research question, outcome, and design; it provides a method, assumptions, alternatives, effect measure, and R code. It explicitly covers Welch's t-test for two independent continuous groups.
- It recommends histograms/Q-Q plots rather than treating Shapiro-Wilk as the sole normality judge, and warns about paired-versus-independent mistakes, unadjusted multiple comparisons, choosing tests after seeing results, and reporting only p-values.
- It also states that the tool's input is not saved or transmitted. The public description does not establish that it automatically profiles an arbitrary user-uploaded dataset; this remains an open comparison question.
- The overview still uses a simplified “continuous and normally distributed” taxonomy and a rough sample-size robustness rule. We should avoid hard cutoffs and encode sample size / distribution as contextual evidence rather than universal pass/fail criteria.
- This is a strong comparator for concise medical guidance and an example of an expert-reviewed, browser-based test chooser.

### Statsplorer full-paper appraisal (Wacharamanotham et al., CHI 2015)
- Full paper: https://hci.rwth-aachen.de/publications/wacharamanotham2015a.pdf
- Useful details:
  - Persistent visualization and descriptive statistics help novices inspect the data.
  - The tool tracked comparisons and attempted to detect over-testing (multiple pairwise t-tests instead of a multi-group model; separate lower-order ANOVAs instead of a factorial model).
  - When over-testing was suspected, it asked users to clarify the research question and consider a higher-order model.
  - The post-study version added alternative tests and an explicit decision tree.
- Important limitations:
  - The paper's historical implementation selected tests using normality and variance-homogeneity tests and suggested transformations. This is not a pattern to reproduce.
  - The paper itself notes that the later alternatives could lead users to “fish” for significant results; its color coding included power and assumption violations. We must not rank alternatives by statistical power, number of violated assumptions, p-value, or favourable result.
  - The evaluation involved 34 students in a specific HCI course and synthetic task datasets. Evidence for some outcomes (including over-testing and the sequence effect) was weak; users also reported that the decision process and over-testing explanation were not sufficiently clear.
  - The conclusion supports usefulness for novice analysis/learning in that setting, but does not validate the statistical decision rules for current applied research.
- Design implications: preserve visual context, track the analysis history, detect repeated tests that may be inconsistent with the stated question, explain why the path matters, and make alternative choices transparent without encouraging test-shopping.

### Wicherts et al. (2016) — direct article review
- Full article: https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2016.01832/full
- The review enumerates researcher degrees of freedom across hypothesis formulation, design, data collection, analysis, and reporting. It describes preregistration as specifying the hypothesis, data-collection plan, analyses, and reporting in advance; it emphasizes plans being specific, precise, and exhaustive.
- Particularly relevant analysis freedoms include ad hoc handling of missing data, preprocessing, assumption violations, outliers, selecting among outcome measures, and trying additional hypotheses or analysis paths.
- Implementation implications: the navigator should log (rather than silently resolve) decisions about missing data, transformations, outliers, exclusions, and multiple outcomes; it should distinguish prespecified analysis from exploratory follow-up; and it should never use the observed results to recommend the next method or outcome.


## 10. Foundational sources on HARKing and undisclosed flexibility

- Kerr, N. L. (1998). *HARKing: Hypothesizing After the Results are Known*. Personality and Social Psychology Review, 2(3), 196–217. https://doi.org/10.1207/s15327957pspr0203_4
  - Defines HARKing as presenting a post hoc hypothesis informed by results as though it had been specified a priori.
  - Product implication: the UI must never silently reclassify a hypothesis formulated after result inspection as confirmatory. It should support honest exploratory reporting rather than forbid exploration.
- Simmons, J. P., Nelson, L. D., & Simonsohn, U. (2011). *False-Positive Psychology: Undisclosed Flexibility in Data Collection and Analysis Allows Presenting Anything as Significant*. Psychological Science, 22(11), 1359–1366. https://doi.org/10.1177/0956797611417632
  - Shows how undisclosed flexibility in data collection, analysis, and reporting inflates false-positive findings.
  - Product implication: analysis-history logging should include stopping/data collection decisions where available, outcome and contrast choices, covariates, exclusions, transformations, and the set of analyses run. The UI must not sort alternatives by observed p-values or surface “best-looking” results.
- Lakens, D. (2019). *The value of preregistration for psychological science: A conceptual analysis*. https://doi.org/10.24602/sjpr.62.3_221
  - A conceptual analysis of preregistration and its role in transparently evaluating the evidential value of tests. It also cautions against treating preregistration as a magic quality badge.
  - Product implication: record the status and timing of plans, but do not imply that preregistration alone validates design, data quality, or analysis.

These sources complement Wicherts et al. (2016). Together they motivate a neutral, non-punitive distinction between confirmatory and exploratory work, plus an audit trail for researcher degrees of freedom.


## 11. Rank-based two-sample methods: important estimand distinction

Primary methodological review:
- Fay, M. P., & Proschan, M. A. (2010). *Wilcoxon-Mann-Whitney or t-test? On assumptions for hypothesis tests and multiple interpretations of decision rules*. Statistics Surveys, 4, 1–39. https://doi.org/10.1214/09-SS051
- Full text: https://projecteuclid.org/journals/statistics-surveys/volume-4/issue-none/Wilcoxon-Mann-Whitney-or-t-test-On-assumptions-for-hypothesis/10.1214/09-SS051.pdf

Findings:
- The Wilcoxon–Mann–Whitney (WMW) decision rule has multiple interpretations under different assumptions. It is valid for equality of distributions and several location-shift / structured distribution perspectives.
- It is **not generally valid** for the null that the Mann–Whitney relative effect equals one half when the two distributions may differ in shape. Fay & Proschan explicitly discuss the nonparametric Behrens–Fisher problem and the Brunner–Munzel alternative.
- The Brunner–Munzel estimand is the relative effect θ = P(X<Y) + 0.5P(X=Y). It tests θ = 0.5 while allowing unequal distribution shapes and variances, with a small-sample t approximation.
- The standard two-sample Wilcoxon location estimate is not generally the difference between group medians. R's official documentation describes the two-sample Hodges–Lehmann estimate as a location parameter of pairwise differences, not a median difference.
- Sources:
  - Brunner & Munzel (2000): https://doi.org/10.1002/(SICI)1521-4036(200001)42:1<17::AID-BIMJ17>3.0.CO;2-U
  - R stats `wilcox.test` documentation: https://stat.ethz.ch/R-manual/R-devel/library/stats/html/wilcox.test.html
  - rStats.js v1.43.0 WMW API: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/wilcoxTest.ts
  - rStats.js v1.43.0 Brunner–Munzel API: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/brunnerMunzelTest.ts
- Product implication: never show WMW as a generic “nonparametric t-test”. Ask what the user wants to compare: means, a location shift under a common-shape model, the full distributions, or relative ordering/probability of superiority. These are different scientific targets and should lead to different entries. Do not let a normality pretest choose among them.

## 12. Current method-knowledge pilot and remaining evidence gaps

The first structured pilot now contains:
- Welch two-independent-group mean comparison;
- paired t-test for within-unit mean differences;
- Welch one-way test of means;
- Wilcoxon rank-sum / Mann–Whitney under explicitly stated null perspectives;
- Brunner–Munzel test of relative effect.

All five have exact rStats.js API checks against the pinned `v1.43.0` tag. This is not yet a comprehensive catalogue. The following still require source review before adding entries:
- paired Wilcoxon signed-rank / pseudomedian;
- multi-group ordinal/rank procedures and post-hoc comparisons;
- binary/proportion outcomes (independent and paired);
- correlation and association;
- linear, logistic, Poisson/negative-binomial, ordinal, survival, and mixed-effects models;
- missing-data methods, diagnostics, multiplicity, power/sample-size, agreement, and diagnostic accuracy.

A method is not eligible for a production recommendation merely because its function exists in the package. Its estimand, design compatibility, diagnostics, effect measure, confidence interval, and follow-up/multiplicity behavior must be documented and tested.


## 13. Paired Wilcoxon signed-rank versus paired t-test

- rStats.js v1.43.0 supports `wilcoxTest("Pair(a, b) ~ 1", data)`; the formula uses complete pairs and computes the first column minus the second.
- The signed-rank method's location estimator is a Hodges–Lehmann pseudomedian (median of Walsh averages). It is not automatically the median of the paired differences; the pseudomedian and median coincide under symmetry.
- Therefore:
  - paired t-test entry targets the mean of paired differences;
  - paired signed-rank entry targets the pseudomedian/location shift;
  - neither should be selected by a Shapiro-Wilk test on the two marginal columns;
  - inspect the within-pair difference distribution, not the two marginal distributions separately;
  - if the actual target is the median of asymmetric paired differences, do not label signed-rank as the solution. A separately verified sign/quantile procedure may be required.
- Sources:
  - Hodges & Lehmann (1963), Estimates of location based on rank tests: https://doi.org/10.1214/aoms/1177704172
  - R stats `wilcox.test` documentation: https://stat.ethz.ch/R-manual/R-devel/library/stats/html/wilcox.test.html
  - rStats.js v1.43.0 source: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/wilcoxTest.ts
  - rStats.js formula pair handling: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/testFormula.ts


## 14. Correlation methods: distinguish the shape and meaning of association

- Schober, P., Schwarte, L. A., & Boer, C. (2018). *Correlation coefficients: Appropriate use and interpretation*. Anesthesia & Analgesia, 126(5), 1763–1768. https://doi.org/10.1213/ANE.0000000000002864
- Spearman, C. (1904). *The Proof and Measurement of Association between Two Things*. American Journal of Psychology, 15(1), 72–101. https://doi.org/10.2307/1412159
- Kendall, M. G. (1938). *A New Measure of Rank Correlation*. Biometrika, 30(1–2), 81–93. https://doi.org/10.1093/biomet/30.1-2.81

Method distinctions:
- Pearson: linear association between two quantitative variables; the usual inferential t procedure and Fisher-z interval rely on sampling assumptions beyond simply having numeric columns. A scatterplot is essential; the coefficient alone cannot reveal nonlinearity, clusters, or influential points.
- Spearman: association between ranks; useful for ordinal variables and monotonic relationships that need not be linear. It does not summarize arbitrary non-monotonic patterns.
- Kendall: concordance/discordance between pairs. The rStats.js implementation computes tau-b when ties occur; this can be useful for ordinal data with many ties.
- Correlation is not agreement, causation, or prediction performance. A pooled association across distinct groups can be misleading, and repeated observations must not be treated as independent pairs.
- The exact rStats.js v1.43.0 `corTest` API supports Pearson, Spearman, and Kendall; only Pearson returns a confidence interval in this version. The navigator must disclose that limitation rather than invent an interval for rank coefficients.
- The method choice must follow the target (linear, monotonic, or concordance), not a normality-test gate. Do not scan all pairs of columns and show the most significant correlations as a discovery engine.
- Exact API source: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/cor.ts


## 15. Binary outcomes, contingency tables, and paired categorical data

### Independent categorical variables
- Pearson's chi-square test of independence is appropriate for two nominal variables observed on independent units. The expected cell counts and residuals are diagnostic outputs; sparse cells may make the asymptotic reference distribution unreliable.
- rStats.js `chisqTest` exposes observed/expected counts, standardized residuals, and Monte Carlo p-values. The navigator should not encode a universal “all expected counts ≥ 5” rule as a hard decision threshold.
- A contingency-table association test does not identify causality, and post-hoc cell comparisons require a defined comparison family and multiplicity handling.

### Independent 2×2 tables: sampling scheme and estimand matter
- Fisher's exact test conditions on both margins and, for 2×2 tables, reports a conditional maximum-likelihood odds ratio and interval.
- Boschloo's test is an unconditional exact test for two independent binomial samples; it tests equality of probabilities and reports a risk-difference estimate in the rStats.js implementation.
- These are not interchangeable “small sample” options. Ask how the samples were generated and which effect measure is scientifically relevant (risk difference, risk ratio, odds ratio). The design may fix group sizes but not outcome margins; conditioning on both margins can be conservative.
- Lydersen, Fagerland & Laake (2009) argue that unconditional tests and mid-p procedures deserve more use than traditional Fisher's exact test in 2×2 association testing. This is a methodological recommendation to appraise in context, not a universal rule to always use Boschloo.
- Sources:
  - Fisher (1922): https://doi.org/10.1111/j.2397-2335.1922.tb00768.x
  - Agresti (1992), *A Survey of Exact Inference for Contingency Tables*: https://doi.org/10.1214/ss/1177011454
  - Boschloo (1970): https://doi.org/10.1111/j.1467-9574.1970.tb00104.x
  - Lydersen, Fagerland & Laake (2009): https://doi.org/10.1002/sim.3531
  - rStats.js v1.43.0 source: `chisqTest.ts`, `fisherTest.ts`, `boschlooTest.ts`, `propTest.ts`, and `twoByTwo.ts` in https://github.com/numero-uno-jpn/rStats.js/tree/v1.43.0/src/htest

### Paired binary outcomes
- McNemar's test is for paired binary measurements and tests equality of marginal proportions. Its statistic depends on the two discordant off-diagonal cells; concordant pairs do not contribute to the test.
- The current rStats.js `mcnemarTest` is asymptotic chi-square (with continuity correction by default for 2×2). It does not itself provide an exact p-value.
- An exact conditional McNemar test can be computed as a binomial test on one discordant direction, (b sim Binomial(b+c, 0.5)). rStats.js has `binomTest`, so this can be implemented as a separate, clearly labelled method. Its interval is for the conditional direction probability, not the marginal risk difference.
- Sources:
  - McNemar (1947): https://doi.org/10.1007/BF02295996
  - Fay (2020), *Exact McNemar's Test and Matching Confidence Intervals*: https://cran.r-project.org/web/packages/exact2x2/vignettes/exactMcNemar.pdf
  - rStats.js v1.43.0: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/mcnemarTest.ts and https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/binomTest.ts

Important product rule: independent binary outcomes, paired binary outcomes, and multi-category paired outcomes must be separate branches in the knowledge base. A paired design cannot be repaired by choosing a different independent-samples exact test.


## 16. Paired multi-category data: marginal homogeneity is not symmetry

- Stuart–Maxwell (1955) tests equality of the two marginal category distributions in a paired square table:
  - https://doi.org/10.1093/biomet/42.3-4.412
  - rStats.js v1.43.0 `stuartMaxwellTest` source: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/tableTests.ts
- Bowker (1948) tests full symmetry of the paired transition table, (p_{ij}=p_{ji}) for every off-diagonal pair:
  - https://doi.org/10.1080/01621459.1948.10483284
  - rStats.js v1.43.0 `mcnemarTest` source: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/mcnemarTest.ts
- These null hypotheses differ. Full symmetry implies marginal homogeneity, but marginal homogeneity does not imply full symmetry. For a 2×2 table, McNemar is the special case; for k>2, rStats.js `mcnemarTest` implements the Bowker symmetry statistic, while `stuartMaxwellTest` tests marginal homogeneity.
- Neither test is an agreement coefficient. A question such as “do two raters agree beyond chance?” requires an agreement/reliability method (for example, Cohen's kappa), not McNemar, Stuart–Maxwell, or Bowker.
- Best & Rayner (2018) discuss the distinction and the risk of inaccurate asymptotic p-values with sparse discordant cells: https://documents.uow.edu.au/content/groups/public/%40web/%40inf/%40math/documents/mm/uow253028.pdf


## 17. Agreement, reliability, scale consistency, and method comparison

### Categorical rater agreement
- Cohen (1960): two raters, chance-corrected agreement for nominal categories; weighted versions are meaningful only when category order and disagreement distances are defensible. https://doi.org/10.1177/001316446002000104
- Fleiss (1971): multiple raters and nominal categories. https://doi.org/10.1037/h0031619
- rStats.js v1.43.0 exposes `kappa2` (two raters, unweighted/linear/squared weights) and `kappamFleiss` (multiple raters; complete matrix, equal number of ratings per subject). Both return agreement coefficients; Fleiss' kappa has a z test, while the optional Conger exact coefficient does not.
- Product implication: ask whether there are two or multiple raters, whether the categories are nominal or ordinal, and whether weighted disagreement is meaningful. Do not confuse kappa with correlation, marginal homogeneity, or validity against a gold standard.

### Quantitative reliability
- Shrout & Fleiss (1979): the six ICC forms depend on the model, intended generalization, absolute agreement versus consistency, and single versus average measurements. https://doi.org/10.1037/0033-2909.86.2.420
- rStats.js `icc` exposes one-way/two-way, consistency/agreement, and single/average choices; it returns an F test and confidence interval but requires a complete rectangular matrix.
- Product implication: do not recommend “ICC” without eliciting the design and intended use; never select the largest coefficient after inspecting the data.

### Internal consistency
- Cronbach (1951): original coefficient alpha. https://doi.org/10.1007/BF02310555
- Sijtsma (2009): critical review of alpha's limited usefulness as a reliability/internal-structure measure. https://doi.org/10.1007/s11336-008-9101-0
- rStats.js `cronbachAlpha` requires a complete respondent-by-item matrix and returns raw/standardized alpha, G6, average inter-item correlation, and alpha-drop values.
- Product implication: alpha is not a test of unidimensionality, validity, or general reliability. Do not automatically reverse or drop items to maximize alpha; instrument scoring rules and construct validity come first.

### Agreement between quantitative measurement methods
- Bland & Altman (1986): https://doi.org/10.1016/S0140-6736(86)90837-8
  - Correlation is misleading as a substitute for agreement. The key quantities are mean bias and limits of agreement in the original units, compared with prespecified acceptable differences.
- Bland & Altman (1999): https://doi.org/10.1177/096228029900800204
  - Regression-based limits allow bias and spread to depend on measurement magnitude.
- Bland & Altman (2007): https://doi.org/10.1080/10543400701329422
  - Repeated measurements per individual require methods that account for within-subject clustering and whether the true value changes across occasions.
- Zou (2013): https://doi.org/10.1177/0962280211402548
  - Confidence intervals for limits with multiple measurements per subject; distinguishes changing versus stable true values.
- rStats.js v1.43.0 provides `blandAltman`, `blandAltmanRegression`, and `blandAltmanRepeated`. The repeated API asks for `trueValue: varying | constant` and offers ANOVA or Zou intervals.
- Product implication: ask whether the question is reliability, agreement/interchangeability, or association; ask for acceptable measurement differences; detect repeated pairs and proportional bias. Never recommend Pearson correlation or a non-significant paired t-test as evidence of agreement.


## 18. Diagnostic accuracy and ROC methods

- Hanley & McNeil (1982), *The Meaning and Use of the Area under a Receiver Operating Characteristic (ROC) Curve*: https://doi.org/10.1148/radiology.143.1.7063747
  - AUC can be interpreted as the probability that a randomly selected case is ranked higher than a randomly selected control (given score direction).
- DeLong, DeLong & Clarke-Pearson (1988), *Comparing the Areas under Two or More Correlated ROC Curves*: https://doi.org/10.2307/2531595
  - Provides the paired comparison for correlated ROC curves measured on the same subjects.
- Bossuyt et al. (2015), STARD 2015 reporting guideline: https://doi.org/10.1136/bmj.h5527
  - Supports transparent reporting of participant flow, index test, reference standard, thresholds, and uncertainty.
- Blanche, Dartigues & Jacqmin-Gadda (2013), time-dependent ROC with censored event times and competing risks: https://doi.org/10.1002/sim.5958

Method distinctions:
- `diagnosticTests`: fixed binary index test versus a reference standard; reports sensitivity, specificity, PPV/NPV, likelihood ratios, accuracy, diagnostic odds ratio, and intervals. PPV/NPV depend on prevalence; case-control sample prevalence may not represent the target population.
- `roc` / `auc`: continuous marker against a binary reference outcome; summarizes discrimination across thresholds. AUC does not measure calibration, causal effect, or clinical utility.
- `rocTest`: compares two curves; paired DeLong is required for markers measured on the same subjects, while independent curves use unpaired inference. Other methods compare whole curves or sensitivity/specificity at a specified operating point.
- `timeROC`: handles right-censored event times with inverse-probability-of-censoring weights and explicit time horizons. With competing risks, two different control definitions are available; they are different estimands.
- The rStats.js `roc` default `direction: "auto"` selects direction based on sample medians. The navigator must not use that silently for confirmatory work. The direction, positive class, evaluation times, and clinical cutoff should be prespecified where possible.
- Youden/closest-to-top-left thresholds are data-derived optimization criteria, not proof of clinical optimality. Selecting a threshold on the same data and reporting its performance as validated invites optimism and researcher degrees of freedom. If no external validation or prespecified clinical criterion exists, label it exploratory and record the decision.
- Exact API sources: `roc.ts`, `rocTest.ts`, `diagnosticTests.ts`, and `timeROC.ts` in https://github.com/numero-uno-jpn/rStats.js/tree/v1.43.0/src/htest


## 19. Regression, count models, ordinal responses, and survival

### Linear and generalized linear models
- Harrell, F. E. (2015). *Regression Modeling Strategies* (2nd ed.). https://doi.org/10.1007/978-3-319-19425-7
  - Supports careful functional-form specification, avoiding data-driven predictor selection, diagnosing overfitting, and validating prediction models.
- The ordinary `lm` and generalized `glm` APIs are exported from the root tests entry in v1.43.0.
- For linear regression, raw outcome normality is not a prerequisite. Linearity of the conditional mean, dependence, heteroscedasticity, influential observations, and residual behavior for small-sample inference are the relevant concerns. Robust covariance options are available in the root API.
- For binary logistic regression, the event category must be confirmed, continuous predictors need appropriate functional form on the logit scale, and separation/sparse events must be considered. Odds ratios are not risk ratios.
- Do not use automatic stepwise p-value selection as the default covariate-selection procedure. The model must follow the research question and design.

### Count and rate outcomes
- Cameron, A. C., & Trivedi, P. K. (2013). *Regression Analysis of Count Data* (2nd ed.). https://doi.org/10.1017/CBO9781139013567
- The rStats.js guide 13 covers Poisson and negative-binomial regression, exposure offsets, and overdispersion: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/docs/guide/13-counts-negative-binomial.md
- A count is not just an integer-valued score. A rate needs an exposure denominator represented by an offset. Poisson assumes conditional variance equal to the conditional mean; negative binomial permits extra-Poisson variation. Overdispersion diagnostics inform model review but should not be a one-p-value automatic switch. Repeated counts and structural zeros need separate consideration.
- The root `glm` supports Poisson/quasi-Poisson; `glmNb` is in the public `/regression` subpath and estimates the negative-binomial dispersion parameter.

### Ordinal outcomes
- McCullagh, P. (1980). *Regression Models for Ordinal Data*. JRSS B, 42(2), 109–142. https://doi.org/10.1111/j.2517-6161.1980.tb01109.x
- The rStats.js guide 3 covers proportional odds, diagnostics, predicted category probabilities, and random effects: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/docs/guide/03-ordinal-responses.md
- Cumulative-link regression preserves the category order without assuming equal numerical intervals. The proportional-odds form uses common slopes across cumulative thresholds. `clm`, `clmNominalTest`, and `clmScaleTest` are in the public `/regression` subpath.
- If proportional odds is questionable, ask about predictor-specific effects and model alternatives; do not select a more complex model solely because its p-values are smaller.

### Survival outcomes
- Kaplan, E. L., & Meier, P. (1958). *Nonparametric Estimation from Incomplete Observations*. https://doi.org/10.1080/01621459.1958.10501452
- Cox, D. R. (1972). *Regression Models and Life-Tables*. https://doi.org/10.1111/j.2517-6161.1972.tb00899.x
- The rStats.js guide 4 covers Kaplan–Meier, hazard ratios, time-varying effects, frailty, and time-dependent covariates: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/docs/guide/04-survival.md
- Kaplan–Meier is descriptive; log-rank is an unadjusted whole-follow-up comparison; Cox estimates conditional hazard ratios under proportional hazards. The navigator must ask about time origin, event definition, censoring, competing risks, and time-varying covariates.
- `coxZph` and residual plots assess proportional hazards; a non-significant test does not prove the assumption. Do not treat censored subjects as ordinary controls or run linear regression on censored times.
- RMST is an alternative summary: it compares expected event-free time up to a prespecified τ. Tian, Zhao & Wei (2014): https://doi.org/10.1093/biostatistics/kxt050. The horizon must be clinically motivated and not selected by the best observed p-value.


### Nominal multi-category outcomes
- Agresti, A. (2013). *Categorical Data Analysis* (3rd ed.). https://doi.org/10.1002/0471249688
- Multinomial logistic regression is appropriate when the outcome has three or more categories with no defensible order. Coefficients compare each non-reference category with the selected reference category; predicted category probabilities are often more interpretable than a collection of odds ratios.
- If the categories have a meaningful order, cumulative-link ordinal regression may use that structure more efficiently; do not choose nominal versus ordinal based only on how the values are stored.
- rStats.js `multinom` is in the public `/regression` subpath; it accepts an explicit level order/reference category and returns category probabilities. Sparse categories and separation need careful diagnostics.
- Product implication: ask whether categories are genuinely unordered and select the reference category before inspecting results. Do not collapse categories or choose a baseline to improve significance.


## 20. Meta-analysis: effect measure, model, dependence, and small-study effects

Core guidance and methods:
- Cochrane Handbook, Chapter 10: https://training.cochrane.org/handbook/current/chapter-10
- PRISMA 2020: https://doi.org/10.1136/bmj.n71
- DerSimonian & Laird (1986), random-effects model: https://doi.org/10.1016/0197-2456(86)90046-2
- Higgins & Thompson (2002), heterogeneity measures: https://doi.org/10.1002/sim.1186
- Hartung & Knapp (2001), inference for overall effects: https://doi.org/10.1002/sim.791
- Borenstein et al. (2009), *Introduction to Meta-Analysis*: https://doi.org/10.1002/9780470743386

Effect-specific API distinctions in rStats.js v1.43.0:
- `metagen(TE, seTE)`: generic inverse-variance pooling of precomputed, harmonized effects and standard errors; common and random effects, tau² estimators, Hartung–Knapp intervals, heterogeneity intervals, and prediction intervals.
- `metacont`: two-arm continuous outcomes; MD, SMD (Hedges-corrected), or ratio of means. MD retains original units; SMD is justified when the same construct is measured on different scales, not because it gives a more favourable result.
- `metabin`: two-arm binary outcomes; RR, OR, or RD; Mantel–Haenszel, inverse variance, or Peto; zero-cell handling and continuity correction are explicit options. These choices affect the estimand and must be prespecified.
- `metaprop` / `metapropGlmm`: single-arm proportions using transformed inverse variance or a random-intercept binomial GLMM. Extreme proportions and small denominators require care.
- `metacor`: correlations, Fisher z transformation by default; studies must measure comparable construct pairs and correlation types.
- `metarate` / `metainc`: single-arm rates or two-arm incidence-rate comparisons using person-time; do not confuse incidence rate with cumulative risk.

Model and dependence rules:
- Common-effect versus random-effects is a scientific target/model decision, not a switch triggered by the Q-test p-value or an I² cutoff.
- Report tau² and its uncertainty, I²/H with intervals, and a prediction interval when estimable. I² is relative inconsistency, not the absolute magnitude or clinical importance of heterogeneity.
- Multiple outcomes, time points, arms, or reports from the same study are correlated. Do not treat them as independent rows in an ordinary univariate meta-analysis; use a multivariate/multilevel approach or a prespecified selection rule.
- Meta-regression is a study-level observational analysis, vulnerable to ecological bias and confounding. Thompson & Higgins (2002): https://doi.org/10.1002/sim.1187; Higgins & Thompson (2004): https://doi.org/10.1002/sim.1752. Prespecify moderators and avoid screening all study characteristics.

Small-study effects:
- Egger et al. (1997): https://doi.org/10.1136/bmj.315.7109.629
- Sterne et al. (2011): https://doi.org/10.1136/bmj.d4002
- Duval & Tweedie (2000), trim-and-fill: https://doi.org/10.1111/j.0006-341X.2000.00455.x
- Funnel asymmetry is not proof of publication bias; heterogeneity, methodological differences, and chance can also cause asymmetry. A non-significant test does not rule out bias. The rStats.js implementation technically allows `metabias` with three studies, but power is poor with small k.
- Trim-and-fill imputes hypothetical studies under a symmetry model. It is a sensitivity analysis, not a definitive correction. Always report original and adjusted estimates side by side and explain the model's assumptions.

Product implication: before recommending meta-analysis, ask whether the user has raw group summaries, event/person-time counts, or precomputed TE/SE; verify study independence and effect-scale compatibility; clarify common versus random target; and preserve a priori effect-measure and moderator decisions.


## 21. Sample-size planning, precision, and post-hoc power

- Hoenig & Heisey (2001), *The Abuse of Power: The Pervasive Fallacy of Power Calculations for Data Analysis*: https://doi.org/10.1198/000313001300339897
  - Observed/post-hoc power calculated from the observed effect and p-value is not useful evidence about a completed study; report the effect and confidence interval instead.
- Lakens (2022), *Sample Size Justification*: https://doi.org/10.1525/collabra.33267
  - Prospective sample-size justification should make the target effect, power/precision criterion, and assumptions transparent.
- The rStats.js v1.43.0 root entry provides:
  - `powerTTest`: one-sample, paired, or classical equal-variance two-sample t-test planning. For paired data the SD must be the SD of paired differences.
  - `powerPropTest`: approximate two-independent-proportion planning with equal group sizes.
  - `pwrRTest`: Fisher-z power for Pearson correlation, not Spearman/Kendall.
  - `powerPaired2x2` and `ssizePaired2x2`: exact McNemar planning based on discordant-pair probabilities.
  - `epiSssimpleestc` and `epiSssimpleestb`: precision-based sample size for estimating a mean or proportion, not hypothesis-test power.
- Important mismatch: `powerTTest(type: "two.sample")` and `powerAnovaTest` implement classical equal-variance t/ANOVA calculations. They are not exact power calculations for Welch's two-sample or Welch's one-way procedures. The navigator must not silently use them for its Welch defaults. A Welch-specific calculation or transparent simulation is needed; if unavailable, say so.
- The same distinction applies to paired versus independent proportions: `powerPropTest` is not for paired binary data; exact McNemar power uses discordant-pair probabilities.
- For future-study planning, use a smallest meaningful effect selected independently of the current observed effect. Pilot data may inform nuisance parameters (e.g., SD or baseline event rate) only after the user confirms its relevance. Show sensitivity over plausible assumptions.
- For completed studies, report estimates, confidence intervals, and precision. Do not show observed power as a quality label or use it to retroactively justify a result.
- API sources: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/power.ts ; https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/pwr.ts ; https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/sampleSize.ts ; https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/sampleSizeExtra.ts


## 22. Missing-data decisions: mechanism, estimand, and sensitivity

Sources reviewed:
- Heymans, M. W., & Twisk, J. W. (2022). *Handling missing data in clinical research*. Journal of Clinical Epidemiology, 151, 185–188. https://doi.org/10.1016/j.jclinepi.2022.08.016
- Sense About Science / Annals of Internal Medicine, *Missing Data* guidance: https://labs.annals.org/missingdata/
- ENCePP Guide on Methodological Standards in Pharmacoepidemiology, Revision 11: https://encepp.europa.eu/document/download/f6e403a6-8033-4c22-a5ff-195ba3666299_en?filename=01.ENCePPMethodsGuideRev.11.pdf

Evidence-based implications:
- Missingness amount alone does not identify the missing-data mechanism and must not mechanically choose complete-case analysis versus imputation.
- MCAR, MAR, and MNAR are assumptions about the missingness process. The mechanism cannot generally be proven from the observed data alone; in particular, MAR cannot be empirically distinguished from MNAR without additional assumptions or information.
- Complete-case analysis can be valid under some conditions, but may lose precision and can be biased when those conditions do not hold.
- Multiple imputation or likelihood-based methods can be appropriate under defensible MAR assumptions; the imputation model must preserve relevant outcome, predictor, design, and auxiliary-variable information. MNAR requires explicit sensitivity assumptions; ordinary MAR multiple imputation does not automatically solve MNAR.
- Avoid single-value substitutions (mean/last observation carried forward) and missing-indicator tricks as default general solutions. The reason and timing of missingness should be recorded where available.
- The navigator should not infer the mechanism from a missingness heatmap or a test alone. It should show per-variable and pattern summaries, ask why values are missing and whether the missingness process is understood, then abstain or request expert review when the inferential consequences cannot be assessed.
- Missing-data handling is a study-analysis decision, not an automatic preprocessing step. Log the chosen method, assumptions, variables included in the imputation model, and sensitivity analyses.
- Current Studio/rStats.js v1.43.0 integration status for a complete multiple-imputation workflow has not yet been verified. Do not present it as runnable until an exact public API, pooling procedure, and tests are confirmed.

## 23. Dependence, clustering, and unit-of-analysis integrity

Sources reviewed:
- Cochrane Handbook, Chapter 6, *Choosing effect measures and computing estimates of effect*: https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-06
- Cochrane Handbook, Chapter 23, *Including variants on randomized trials* (updated November 2026): https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-23

Verified guidance:
- The analysis must account for the level at which assignment/randomization occurred. Cluster-randomized studies cannot be treated as if every individual were independently randomized.
- Repeated observations, multiple body sites, matched units, crossover periods, and participants nested within clinics/schools/families create dependence. Ignoring within-cluster correlation can produce confidence intervals that are too narrow and p-values that are too small.
- In a crossover design, participants receive interventions in sequence; period and carry-over effects may matter. In cluster designs, the cluster—not the row/person—is the allocation unit.
- Multiple follow-up times from the same participants are not independent observations. The user must confirm the meaning of repeated rows and the unit of assignment; duplicate IDs or timestamps are only clues, not proof of the design.
- The data profiler may flag repeated IDs, nested group labels, and multiple rows per unit, but it must not infer independence, pairing, randomization, or the causal design from those patterns alone.
- The knowledge base must encode unit of observation, unit of assignment, cluster identifiers, repeated-measure structure, and time ordering separately. If the correct covariance/design structure is unsupported, the navigator should abstain rather than recommend an independent-sample method.
- Sources: Cochrane Handbook Chapter 6 (sections 6.2–6.3) and Chapter 23 (sections 23.1–23.2).

## 24. Prediction-model development and evaluation are distinct tasks

Source reviewed:
- Collins, G. S., et al. (2024). *TRIPOD+AI statement: updated guidance for reporting clinical prediction models that use regression or machine learning methods*. BMJ, 385, e078378. https://www.bmj.com/content/385/bmj-2023-078378

Verified guidance and product implications:
- Prediction-model development, internal evaluation, and evaluation in new/external data are distinct stages and should not be collapsed into a generic “predict” recommendation.
- The intended population, outcome definition, prediction time point, predictor availability at that time, and evaluation dataset must be explicit. Predictors unavailable at the intended prediction time create leakage.
- Discrimination alone is insufficient: calibration and clinical/decision usefulness are separate properties. Report performance with uncertainty and describe the population and setting to which it may generalize.
- Resampling or internal validation does not establish transportability to a new hospital, time period, or population. External evaluation requires data independent of model development and transparent handling of any recalibration or updating.
- The TRIPOD+AI statement is a reporting guideline; it does not itself certify that a model is valid or provide a substitute for risk-of-bias appraisal. The article explicitly cautions against the phrase “validated model” as an unqualified status.
- For a prediction intent, ask whether the goal is explanation/association or individual prediction; define the prediction horizon and intended-use population; identify the time at which each predictor is known; and establish whether a genuinely separate evaluation dataset exists.
- Never rank predictors by univariable p-values or default to stepwise selection. Do not report training performance as unbiased future performance. If the current Studio lacks the necessary validation/calibration workflow, label the method as not yet executable.

## 25. Evidence gaps and implementation gate

The landscape now has direct source reviews for method selection, data profiling, researcher degrees of freedom, common test families, paired/categorical tests, agreement, diagnostic accuracy, regression/count/ordinal/survival, meta-analysis, sample size, missing data, dependence, and prediction-model reporting.

Still required before the knowledge base can be called comprehensive:
1. Verify exact public API contracts and tests for every method entry, not merely the presence of a source file or guide example.
2. Add primary-source review for causal inference / propensity scores / weighting, multiplicity and simultaneous inference, longitudinal/mixed models, and model diagnostics.
3. Review each proposed method's estimand and minimum data requirements against the exact rStats.js v1.43.0 implementation.
4. Create a claim-to-source ledger that separates methodological evidence from package/API evidence and application execution evidence.
5. Build a traceable test matrix linking each knowledge entry and eligibility/exclusion rule to prespecified synthetic scenarios.

No new method should be marked production-ready based solely on this survey. The present document records evidence and design constraints; implementation readiness remains a separate verification gate.


## 26. Causal inference: define the intervention and target trial before adjustment

Sources reviewed:
- Hernán, M. A., & Robins, J. M. *Causal Inference: What If* (2025 edition materials): https://www.hsph.harvard.edu/miguel-hernan/wp-content/uploads/sites/1268/2024/01/hernanrobins_WhatIf_2jan24.pdf
- Oxford APTS, *Causal Inference*, introduction and target-trial emulation: https://www.stats.ox.ac.uk/~evans/APTS/intro.html
- Hernán & Robins (2016), *Using Big Data to Emulate a Target Trial When a Randomized Trial Is Not Available*: https://doi.org/10.1093/aje/kwv254

Methodological implications:
- A causal question is not simply an association question with extra covariates. It asks about the contrast between outcomes under well-defined interventions or treatment strategies.
- Before proposing propensity scores, weighting, matching, outcome regression, or g-methods, elicit the target population, eligibility criteria, treatment strategies, time zero, follow-up, outcome, causal contrast/estimand, and analysis plan. This is the target-trial protocol.
- Observational causal identification requires assumptions such as consistency, conditional exchangeability (no unmeasured confounding given the chosen covariates), and positivity. These are not verified merely by good balance or a fitted propensity model.
- Covariate selection must be guided by causal structure and temporal ordering, not by univariable p-values or automated significance screening. Adjusting for mediators, colliders, or variables measured after treatment can introduce bias.
- Propensity-score overlap and extreme weights are warnings about limited support/positivity, not a reason to search for a more favourable trimming threshold. Any restriction, trimming, or weighting target changes must be justified and recorded.
- Time-varying treatment/confounding requires methods beyond a single baseline propensity score; if the exact longitudinal causal estimand and required data are not available, abstain.
- Product implication: separate “explain association” from “estimate causal effect”; if causal intent is selected, ask about intervention, assignment, timing, confounders, and target population before method ranking. Clearly label causal identification assumptions and sensitivity limitations. A regression coefficient alone must never be presented as proof of a causal effect.

## 27. Multiplicity and analysis families must be planned, not discovered after results

Sources reviewed:
- U.S. FDA (2022). *Multiple Endpoints in Clinical Trials: Guidance for Industry*: https://www.fda.gov/regulatory-information/search-fda-guidance-documents/multiple-endpoints-clinical-trials
- ICH E9(R1), *Addendum on Estimands and Sensitivity Analysis in Clinical Trials*: https://ich.org/guidelines/e9-r1/
- ICH E9(R1) Japanese PMDA-hosted guideline: https://www.pmda.go.jp/files/000269157.pdf

Verified guidance:
- Testing multiple endpoints, contrasts, doses, time points, subgroups, or analysis populations can inflate the probability of at least one false-positive conclusion when any favourable result may support the claim.
- The multiplicity family and strategy depend on the scientific objective and decision rule. There is no universal correction that should be applied blindly to every collection of descriptive or exploratory summaries.
- Primary and secondary endpoints, hypotheses, contrasts, analysis populations, and the testing sequence should be specified prospectively for confirmatory claims. Hierarchical testing, alpha allocation, family-wise error control, and false-discovery-rate procedures address different goals and are not interchangeable.
- Co-primary endpoints requiring all specified outcomes to succeed differ from a family where any one significant endpoint is sufficient; their Type I error behavior differs. The navigator must ask what constitutes success rather than simply count p-values.
- Post-hoc subgroup, outcome, time-point, and model searches must be labelled exploratory and preserved in the decision log. A multiplicity correction applied after unplanned searching does not automatically restore confirmatory status.
- ICH E9(R1) links the estimand, intercurrent-event strategy, sensitivity analysis, and interpretation; a multiplicity choice cannot compensate for an ill-defined estimand.
- Product implication: capture the primary endpoint and contrast family before inferential results; track all analyses in the family; explain which error rate or decision objective is being controlled. Do not automatically run all pairwise comparisons or rank the smallest p-values.

## 28. Longitudinal and mixed-effects analyses: encode the dependence structure explicitly

Sources reviewed:
- Detry, M. A., & Ma, Y. *Analyzing Repeated Measurements Using Mixed Models*, JAMA Guide to Statistics and Methods: https://epidownload.i-med.ac.at/download/public/LV%20Ulmer/JAMA%20Statistics/Repeated%20Measurements%20using%20mixed%20Models/Statistics%20jgm150017.pdf
- Cochrane Handbook, Chapter 23 (cluster and crossover designs): https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-23
- rStats.js guide 2 (models and estimated marginal means), guide 3 (ordinal responses), and guide 4 (survival): https://github.com/numero-uno-jpn/rStats.js/tree/v1.43.0/docs/guide

Methodological implications:
- Repeated measurements on the same participant are correlated; treating each row as independent violates the usual independent-observation model and can make uncertainty too small.
- The user must clarify whether time is continuous, categorical/visit-based, or irregular; whether measurements are nested in people/sites/centres; whether treatment varies within or between units; and whether the target is a mean trajectory, treatment-by-time contrast, subject-specific prediction, or population-average effect.
- Mixed-effects models represent subject/cluster-specific random effects and covariance; marginal models such as GEE target population-average relationships. They are not interchangeable and require different assumptions and interpretation.
- Missing follow-up visits and dropout require explicit assumptions about the missingness process. Likelihood-based mixed models can use incomplete outcome histories under model/MAR assumptions, but do not make informative dropout disappear.
- Random-effects structure, covariance structure, time functional form, and small-cluster inference require expertise; singular fits or convergence do not justify automatic simplification until the estimand and design are reconsidered.
- Product implication: detect repeated IDs/time columns only as candidate structure, then ask the user to confirm it. Ask about the number of clusters and observations per cluster; if there are few clusters or complex randomization, flag specialist review. Do not route long data to ordinary independent t-tests/ANOVA.
- rStats.js specialized mixed-model APIs are in the separate public `/mixed` subpath. Their existence does not mean the current Studio root bundle can run them; verify the exact bundle, API contract, and browser behavior before enabling a runnable action.

## 29. Updated evidence-to-design synthesis

The source survey now supports the following cross-cutting rules:
1. Dataset profile is descriptive evidence, never a substitute for scientific intent, assignment mechanism, or causal identification.
2. Questions should resolve estimand, unit of analysis/assignment, temporal ordering, dependence, and prespecification before asking about diagnostics.
3. Observed distribution summaries can inform robustness and data-quality review but must not drive significance-seeking method switches.
4. Confirmatory claims require prospective specification of outcomes, contrasts, populations, and multiplicity strategy; exploratory work remains allowed but must be labelled and logged.
5. Missing-data, causal, prediction, survival, agreement, and meta-analysis paths require assumptions that cannot be inferred from column types alone.
6. The knowledge base must distinguish method suitability, exact package API availability, and actual Studio runtime integration.
7. When critical assumptions or design facts are unknown, the correct output may be a clarifying question, a sensitivity-analysis plan, or abstention—not a forced method recommendation.

Remaining evidence/engineering gates:
- Complete a claim-to-source matrix with separate columns for methodological claim, primary source, rStats.js API evidence, Studio runtime evidence, and review status.
- Audit exact APIs and test evidence for causal weighting, longitudinal/mixed models, missing-data handling, multiplicity procedures, and model validation.
- Ensure every knowledge entry identifies the estimand, unit/design constraints, assumptions, effect/uncertainty outputs, and exclusions.
- Test rule behavior with prespecified synthetic scenarios, including repeated IDs that are not true repeated measures, post-treatment covariates, positivity problems, MNAR uncertainty, and multiple endpoint families.


## 30. Additional source register: causal inference and multiplicity

### Causal inference
- Hernán, M. A., & Robins, J. M. (2025). *Causal Inference: What If*. Harvard T.H. Chan School of Public Health materials: https://www.hsph.harvard.edu/miguel-hernan/wp-content/uploads/sites/1268/2024/01/hernanrobins_WhatIf_2jan24.pdf
- Oxford APTS, *Causal Inference*, including target-trial emulation: https://www.stats.ox.ac.uk/~evans/APTS/intro.html
- Hernán, M. A., & Robins, J. M. (2016). Using Big Data to Emulate a Target Trial When a Randomized Trial Is Not Available. *American Journal of Epidemiology*, 183(8), 758–764. https://doi.org/10.1093/aje/kwv254

The target-trial framework is the key source for the requirement to specify eligibility, treatment strategies, time zero, follow-up, outcome, causal contrast, and analysis plan before choosing a causal estimator. The observational identification assumptions (consistency, exchangeability, positivity) remain substantive assumptions; model fit or covariate balance alone cannot prove them.

### Multiplicity
- U.S. FDA (2022). *Multiple Endpoints in Clinical Trials: Guidance for Industry*: https://www.fda.gov/regulatory-information/search-fda-guidance-documents/multiple-endpoints-clinical-trials
- ICH E9(R1), *Addendum on Estimands and Sensitivity Analysis in Clinical Trials*: https://ich.org/guidelines/e9-r1/
- PMDA, ICH E9(R1) guideline (Japanese regulatory-hosted PDF): https://www.pmda.go.jp/files/000269157.pdf

The FDA guidance explicitly requires prospective definition of endpoint families and analysis procedures when confirmatory conclusions depend on multiple endpoints. ICH E9(R1) emphasizes alignment between estimand, estimator, sensitivity analysis, and interpretation. These are clinical-trial guidance documents; their exact regulatory requirements should not be generalized mechanically to every exploratory or descriptive analysis, but the underlying need to define the decision family in advance is relevant to the navigator's audit trail.
