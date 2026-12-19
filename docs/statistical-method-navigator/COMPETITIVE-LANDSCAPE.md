# Competitive and research landscape

**Research snapshot:** 2026-12-20. This is a product/design review, not an endorsement. Availability, features, pricing, and privacy policies can change; verify before relying on them.

## Executive finding

There are already several statistical-test selectors and automated analysis tools. The closest precedents are:
- **DataTistics**: upload a dataset, detect column types, describe data, run analyses, and offer a question-led wizard.
- **Stat4Med Test Selection Assistant**: a short question-led selector with explanations, effect sizes, R code, and a browser-only privacy claim.
- **NABUO / PublicHealthVoice / Perinatology / SOCR**: interactive or table-based conventional test selectors, mostly design/data-type/normality flowcharts.
- **Choueiry & Salameh (2019)** and the earlier **NOSES** expert-system thesis: research precedents for automated method selection from raw data and user context.

None of the reviewed examples clearly combines all of the intended properties here:
1. dataset profiling before questions;
2. explicit research estimand and study-design context;
3. structured method knowledge with traceable source/API evidence;
4. adaptive clarification rather than a fixed flowchart;
5. strict anti-HARKing / anti-p-hacking guardrails;
6. an explicit separation between statistical suitability and whether the current application can actually run the method.

The proposed navigator should therefore not be another “choose your test” flowchart or an automatic test picker. It should be a transparent, data-aware decision-support layer over a curated statistical knowledge base.

## 1. Existing products and tools

### DataTistics — closest dataset-first commercial-style comparator
- Product: https://datatistics.app/
- Analysis workspace: https://datatistics.app/analysis
- Documentation: https://datatistics.app/docs
- Privacy policy: https://datatistics.app/privacy
- Features described on its public pages include CSV/Excel and other data imports, automatic column-type detection, descriptive statistics, correlations, data-quality flags, common tests, APA-style reports, and a wizard that asks the user's question and selects a test.
- Its documentation advertises automatic Shapiro–Wilk normality and Levene equal-variance checks; its analysis guide describes switching to non-parametric tests when assumptions fail.
- **Useful ideas:** profile columns immediately; show variable-type badges; make data-quality and missingness visible; support plain-language research questions; generate reproducible reports.
- **Do not copy:** automatic normality/variance pretests as gates that choose a different test; a “run all tests” workflow that can invite unplanned exploration; an unqualified AI narrative over exploratory findings.
- **Privacy note:** retention is tier-dependent: guest files are deleted after processing; Free keeps a small preview; Pro stores data for 7 days; Pro Plus for 15 days. The optional AI report sends summary statistics (not raw row-level data) to an AI provider. This is not a universal zero-retention/browser-only model. This navigator should keep the existing browser-local data principle and not upload data for method selection.

### Stat4Med — concise question-led selector
- Tool: https://www.stat4med.com/en/statistics-tools/which-statistical-test/
- The page describes a short (roughly 2–4 question) selection assistant, method explanations, effect-size information, R code, and a claim that data are not saved or transmitted.
- **Useful ideas:** short adaptive questions; explain why the method fits; show effect sizes; provide executable code; make privacy visible. The page says it runs entirely in the browser, does not save/transmit answers, and has 30 R examples executed plus automatically checked decision paths.
- **Limitations relative to this project:** it is a generic question selector, not a dataset-profile-driven knowledge system; users still self-classify outcome type and design. Its overview uses a normal-distribution branch and its FAQ uses a fixed expected-frequency threshold; those should not become universal hard gates.
- It recommends Welch for the common independent two-group mean comparison and cautions against relying solely on formal normality tests, which aligns with this project's default.

### PublicHealthVoice — form-based test recommendation
- Tool: https://publichealthvoice.com/statistical-test-recommendation-tool/
- Describes a dropdown workflow for study design, data type, normality, group count, and data structure.
- **Useful ideas:** accessible wording and explicit study-design questions.
- **Limitations:** fixed questionnaire/flowchart; normality is a direct branch; no evidence of dataset-level variable profiling or a traceable knowledge graph.

### Perinatology — clinical test-selection wizard
- Tool: https://www.perinatology.com/calculators/mfm-biostatistics.htm
- Uses a sequence of questions about outcome scale, independent/paired design, group count, normality/small expected counts, and adjustment for confounding.
- **Useful ideas:** makes paired versus independent structure and confounding visible.
- **Limitations:** a traditional decision tree; assumes the user already knows many design/statistical labels; uses simplified normality/expected-count rules.

### SOCR — choice-of-test educational table
- Tool: https://socr.umich.edu/Applets/ChoiceOfTest.html
- A structured educational reference for selecting among tests based on data/design.
- **Useful ideas:** useful as a coverage checklist for classic test families. It explicitly says to define confirmatory versus exploratory hypotheses a priori, asks whether observations are independent, and warns that matched designs require matched analyses.
- **Limitations:** a static educational reference, not adaptive or data-profile aware; its advice is not a substitute for a modern estimand-aware knowledge base.

### INSPECT-LB — laboratory/biomedical statistical toolset
- Tool: https://inspect-lb.org/statistical-tests/
- Describes a broader collection of statistical test selection and analysis tools, including mean comparisons, proportions, correlations, multivariable analysis, scale validation, and test–retest reliability.
- **Useful ideas:** breadth of method families and practical coverage of reliability/scale validation.
- **Limitations:** method selection is largely task/category driven; not the same as a knowledge base that reasons over the imported dataset's actual column roles, distributions, sample structure, and prespecified estimand.

### GraphPad Prism — established statistical workbench and method guidance
- Two-group test guide: https://www.graphpad.com/guides/prism/latest/statistics/stat_choosing_a_t_test.htm
- Q&A on test selection: https://www.graphpad.com/guides/prism/latest/statistics/stat_qa_choosing_a_test_to_compare_.htm
- P-hacking guidance: https://www.graphpad.com/guides/prism/latest/statistics/stat_multiple_comparisons_traps.htm
- GraphPad's current guide has a three-question test-selection workflow (paired/unpaired, distribution assumption, then test). Its Q&A explicitly says not to base a nonparametric choice solely on a normality test, says the equal-variance decision should be part of design rather than a pretest, and recommends Welch routinely for independent groups. It also warns not to run both tests and report the smaller p-value. This is a useful methodological reference, but its explicit distribution-assumption branch is not the desired navigator architecture.
- **Useful ideas:** transparent test choice, explicit treatment of unequal variances, residual diagnostics, effect estimates, and the warning not to run many alternatives and report the smallest p-value.
- **Limitations:** Prism is a general analysis workbench, not an adaptive dataset-first decision-support navigator. Its test-selection help is explanatory rather than a structured, traceable method knowledge base.

### jamovi and JASP — adjacent GUI workbenches
- jamovi: https://www.jamovi.org/
- JASP: https://jasp-stats.org/
- Both provide accessible point-and-click analysis workflows, data views, and reproducible/persistent results. They are useful references for a beginner-friendly analysis workspace and readable output, but their core workflow is analysis-menu driven rather than an adaptive method-recommendation system that starts from an automatically profiled dataset.

## 2. Research precedents

### Automated data-analysis software in epidemiology
- Choueiry, G., & Salameh, P. (2019). *Automating Data Analysis Methods in Epidemiology*. Journal of Data Science, 17(1), 55–80. https://doi.org/10.6339/JDS.201901_17(1).0003
- The paper describes an automated analysis workflow that profiles imported data, identifies variable types, handles missingness/outliers, and selects statistical procedures.
- **Why it matters:** it is a direct research precedent for data-aware automated analysis rather than a simple static flowchart.
- **Cautions:** the described workflow uses automatic normality prediction/testing, outlier rules, threshold/cut-point searches, bivariate p-value screening, stepwise regression, and other data-driven decisions. These can create researcher degrees of freedom and should not be copied as default confirmatory behavior. The proposed navigator should use profile information to describe data and expose diagnostics, not to search for whichever analysis produces significance.

### NOSES — early nonparametric statistical expert system
- Sipin, A. J. (1996). *The Nonparametric Statistical Expert System (NOSES)*, University of Connecticut dissertation. https://digitalcommons.lib.uconn.edu/dissertations/AAI9706850/
- The abstract describes an expert system that accepts raw data plus user-provided information (measurement scale, units, research problem), computes sample size/sums/means and related summaries, and recommends a nonparametric procedure.
- **Why it matters:** this is an early precedent for combining data summaries and user context in an expert recommendation system.
- **Limitations:** focused on nonparametric methods and an older expert-system paradigm; it is not a contemporary adaptive knowledge base spanning regression, survival, meta-analysis, causal inference, reliability, and diagnostics.

### Automated test-selection packages
- R package automatedtests: https://cran.r-project.org/package=automatedtests
- Related examples such as enhancedTtest: https://cran.r-project.org/package=enhancedTtest
- These illustrate automatic selection between parametric and nonparametric procedures using assumptions/data characteristics.
- **Design lesson:** avoid using a normality-test result as the switch that selects the inferential method. Method choice should start with the estimand and design; distributional diagnostics inform robustness and reporting, not a p-value-driven branch.

## 3. Research on researcher degrees of freedom and selective analysis

- Simmons, J. P., Nelson, L. D., & Simonsohn, U. (2011). False-Positive Psychology: Undisclosed Flexibility in Data Collection and Analysis Allows Presenting Anything as Significant. *Psychological Science*, 22(11), 1359–1366. https://doi.org/10.1177/0956797611417632
- Kerr, N. L. (1998). HARKing: Hypothesizing After the Results are Known. *Personality and Social Psychology Review*, 2(3), 196–217. https://doi.org/10.1207/s15327957pspr0203_4
- Gelman, A., & Loken, E. (2013). The Garden of Forking Paths: Why Multiple Comparisons Can Be a Problem, Even When There Is No “Fishing Expedition”. https://stat.columbia.edu/~gelman/research/unpublished/p_hacking.pdf
- Wicherts, J. M., et al. (2016). Degrees of Freedom in Planning, Running, Analyzing, and Reporting Psychological Studies: A Checklist to Avoid p-Hacking. *Frontiers in Psychology*, 7, 1832. https://doi.org/10.3389/fpsyg.2016.01832

These works motivate a first-class analysis decision log:
- preserve the primary question, outcome, contrast, and estimand before inferential results are shown;
- distinguish confirmatory from exploratory analyses;
- record when a question, subgroup, outcome, transformation, threshold, or model changes after seeing results;
- never rank candidate methods by p-value or present the most favourable result as if prespecified;
- preserve all attempted analyses and reasons for changes;
- use independent validation for data-derived thresholds or predictive claims.

## 4. Design implications for this navigator

1. **Start from the imported dataset, not a blank wizard.** Create a profile of columns, inferred measurement levels, ordered categories, missingness, sample counts, distributions, group sizes, repeated IDs, and candidate pairing structures. Every inference must be editable/confirmable.
2. **Ask about the scientific target, not “which test do you want?”** Elicit what is to be estimated (mean difference, risk difference, odds ratio, rate ratio, hazard ratio, correlation, agreement, prediction, etc.), the primary outcome, and the comparison/contrast.
3. **Separate hard design constraints from diagnostics.** Pairing, censoring, clustering, outcome measurement level, and sampling structure can exclude methods. Skewness, outliers, and variance patterns are diagnostic context; they should not automatically switch methods through a normality-test p-value.
4. **Use candidate sets, not a forced single branch.** Present a best-supported primary candidate plus meaningful alternatives, explaining how their estimands differ. Do not make the user follow a long sequence of generic yes/no questions.
5. **Default robustly where justified.** Welch for independent two-group means; Welch one-way for independent k-group means; appropriate rank/robust methods when the target or design calls for them; paired methods only when genuine pairing is confirmed.
6. **Do not automate scientific judgment.** The data profile cannot infer the research question, causal target, clinical importance, acceptable agreement margin, reference standard, or smallest meaningful effect.
7. **Make the knowledge base auditable.** Every method record needs a definition, suitable data pattern, estimand, design constraints, assumptions, diagnostics, effect measures, uncertainty, alternatives, anti-misuse rules, API/version status, and source citations.
8. **Separate “recommended” from “runnable”.** A statistically suitable method is not runnable until its exact public API/version is available in the current browser runtime and has passed tests.
9. **Keep data local.** Method selection needs only metadata and computed summaries; it should not require uploading patient-level data or sending raw data to a third-party AI service.
10. **Keep the UI small and adaptive.** Ask only unresolved, high-impact questions. The data profile should answer many questions before the user sees them.

## 5. Explicit anti-patterns to exclude

- Shapiro–Wilk p-value decides Student versus Mann–Whitney.
- Levene p-value decides Student versus Welch.
- Fixed expected-count cutoffs as the sole criterion for selecting chi-square versus exact tests.
- Running every test/variable pair and surfacing the smallest p-value.
- Automatically selecting a threshold, subgroup, transformation, covariate, or model after seeing the outcome.
- Stepwise p-value variable selection as the default.
- “Observed power” calculated from the completed study's observed effect and p-value.
- Treating a significant result as evidence of causality, agreement, prediction validity, or clinical utility.
- Treating a non-significant result as proof of no effect or proof of insufficient power.

## 6. Next research tasks

- Review the full Choueiry & Salameh paper and its supplementary material for the exact variable-type and assumption-selection rules.
- Review GraphPad's current Welch and normality guidance and the methodological papers behind it (e.g., Delacre et al. on Welch's t-test).
- Inspect the actual privacy/data-retention terms of each dataset-uploading tool before drawing privacy comparisons.
- Search for additional expert systems or clinical decision-support papers for survival, meta-analysis, repeated measures, and diagnostic accuracy.
- Continue building method records only from verified primary papers, authoritative guidance, and the exact rStats.js public API version.


## 7. Source verification notes

- The Stat4Med assistant page is the verified URL at `www.stat4med.com/en/statistics-tools/which-statistical-test/`; it documents the 2–4 question format, browser-only calculation claim, effect sizes, alternatives, and R code. Its quick reference still branches on approximate normality and uses a fixed expected-cell-frequency rule in its FAQ; those should not be copied as universal hard gates.
- The GraphPad references above are current Prism 11 guide pages. They explicitly caution against choosing a nonparametric test solely from a normality test, recommend Welch for independent two-group means when equal variances are not assured, and discuss p-hacking/multiple-comparison traps.
- INSPECT-LB's verified selection page is `https://inspect-lb.org/statistical-tests/`; it explicitly links its broader automated epidemiology analysis paper.
- NABUO was not retained in this review because its previously assumed direct URL could not be verified in the current source check.


## 8. Verified detail from key comparators

- Stat4Med's live page states that the assistant asks two to four questions, covers common tests plus regression/survival/agreement, explains assumptions/alternatives/effect sizes, supplies R code, and runs entirely in the browser without saving answers. Its guide recommends Welch for two independent groups, but its overview still uses a normality category and its FAQ uses an expected-cell count of five as a simplified rule. Source: https://www.stat4med.com/en/statistics-tools/which-statistical-test/
- GraphPad Prism 11's t-test guide asks whether the data are paired, what distribution is assumed, and which test to use. Its Q&A says a normality test should not be the sole basis for choosing a nonparametric test, says equal-variance decisions should be part of design rather than a test on the observed data, recommends Welch routinely, and rejects running both methods and reporting the smaller p-value. Sources: https://www.graphpad.com/guides/prism/latest/statistics/stat_choosing_a_t_test.htm and https://www.graphpad.com/guides/prism/latest/statistics/stat_qa_choosing_a_test_to_compare_.htm
- GraphPad's p-hacking page explicitly warns about unplanned preprocessing choices, sequential sample-size changes, and selecting whichever analysis gives the smallest p-value. Source: https://www.graphpad.com/guides/prism/latest/statistics/stat_multiple_comparisons_traps.htm
- SOCR's guide emphasizes a priori confirmatory versus exploratory hypotheses and matching the analysis to the dependence structure. Source: https://socr.umich.edu/Applets/ChoiceOfTest.html
- Perinatology's live wizard is a clear example of the conventional five-step decision tree: outcome type → paired/independent → group count → normality/small expected counts → confounder modeling. Source: https://www.perinatology.com/calculators/mfm-biostatistics.htm
- DataTistics' documentation confirms automatic type detection and 67 analyses, but also automatic Shapiro–Wilk and Levene checks. Its current privacy policy specifies guest deletion, preview-only Free retention, 7-day Pro retention, 15-day Pro Plus retention, and optional AI reports that send summary statistics to an AI provider. Sources: https://datatistics.app/docs and https://datatistics.app/privacy
