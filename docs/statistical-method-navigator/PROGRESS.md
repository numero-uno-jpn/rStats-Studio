# Work log — statistical method navigator

All work in this log is on `feature/statistical-method-navigator`, based on `main`. No changes are made to `main`.

## 2026-12-20

### Step 0 — Dedicated branch and initial plan
- Created `feature/statistical-method-navigator` from `main`.
- Added `PLAN.md` describing goals, initial scope, phases, and acceptance criteria.
- Commit: `13ceafdec06f6b16e12488e8e5474268ec62f368`.

### Step 1 — Confirmed data-aware premise and anti-HARKing constraints
- Revised the plan: the dataset is loaded before navigation begins; a computed profile is available at entry, but ambiguous semantic roles must be confirmed by the user.
- Separated computed dataset facts, user-confirmed study context, and curated method knowledge.
- Added explicit guardrails against significance-seeking, post-hoc hypothesis laundering, automatic subgroup/cut-point/model fishing, and pretest-gated method switching.
- Set a reproducibility requirement for every recommendation.
- Commit: `f8ef3179aa703ae2c7ea6b923cb4e75a750adaef`.

### Step 2 — Initial literature and product landscape
- Surveyed existing statistical method choosers and novice-facing assistants: Statistical Decision Tree, stat4med, Smart Data Analysis V2, Statsplorer, ChooseMyStat, and university test choosers.
- Added a source register with design implications and open questions in `RESEARCH-LANDSCAPE.md`.
- Recorded the distinction between question-guided selectors and tools that actually inspect user-uploaded data.
- Commit: `956e3906eac970fdfe6ce2981c403835b6a66402`.

### Step 3 — Direct inspection of a major comparator and an HCI paper
- Inspected the Statistical Decision Tree repository's README, `app.js`, `assumptions-details.js`, `data/examples/README.md`, and `apa-reporting.js`.
- Confirmed its graph-based architecture, example-data catalogue, assumption explanations, search-to-path reconstruction, and reporting scaffolds.
- Identified a methodological pattern not to copy: the current two-independent-group path uses a normality/variance-homogeneity question to choose between Student's t-test and Mann–Whitney; the one-sample route also uses a normality gate.
- Inspected the Statsplorer paper and project page. Recorded its useful visualization/context and over-testing tracking ideas, and its historical assumption-pretest limitation.
- Commit: `317a4821e74568eceab0dedcf9bb2f152579fc52`.

### Step 4 — rStats.js source baseline and version risk
- Inspected the 16-chapter English and Japanese analysis-guide indexes, public README API inventory, package exports, formula guide, plotting guide, and entry files for tests/regression/mixed models.
- Verified that rStats.js main is 1.46.0, while the current Studio page is pinned to 1.43.0. Newer capabilities cannot be marked executable until version and exact bundle compatibility are verified.
- Confirmed root entry exports are deliberately narrower than all subpath exports; e.g. regression and mixed model APIs live in dedicated entry points. This matters for the eventual browser integration.
- Relevant source URLs:
  - https://github.com/numero-uno-jpn/rStats.js/blob/main/README.md
  - https://github.com/numero-uno-jpn/rStats.js/blob/main/docs/guide/README.md
  - https://github.com/numero-uno-jpn/rStats.js/blob/main/docs/ja/guide/README.md
  - https://github.com/numero-uno-jpn/rStats.js/blob/main/package.json
  - https://github.com/numero-uno-jpn/rStats.js/blob/main/src/entries/tests.ts
  - https://github.com/numero-uno-jpn/rStats.js/blob/main/src/entries/regression.ts
  - https://github.com/numero-uno-jpn/rStats.js/blob/main/src/entries/mixed.ts

### Step 5 — Current state and next work
- Research register and plan are committed and remotely fetched back for verification in this branch.
- No navigator UI or decision rules have been implemented yet; that is intentional. The knowledge model and evidence matrix must come first.
- Next: inspect remaining comparator implementations and primary sources; then define the structured method-knowledge schema and data-profile schema; then populate a small, rigorously sourced pilot set (starting with common mean comparisons) and test the rule engine against counterexamples before building UI.


### Step 6 — Structured knowledge and profile schemas
- Added `method-knowledge.schema.json` to separate estimand, eligibility, design compatibility, assumptions, diagnostics, interpretation, alternatives, anti-misuse constraints, implementation evidence, and review status.
- Added `dataset-profile.schema.json` to represent storage type separately from measurement type, with inference confidence, per-column n/missingness, categorical levels, numeric summaries, and data-quality signals.
- Added `study-context.schema.json` for user-confirmed purpose, estimand, study design, dependence, causal context, and the timing/status of hypotheses and analysis plans.
- Added `DATA-PROFILING.md` specifying conservative type inference, distribution summaries, analysis-specific sample size, user confirmation boundaries, browser-local processing, and no automatic p-value scanning.
- Commits:
  - method schema: `ffe8ff29d951e83a99d2757996f58bc594902d9c`
  - dataset profile schema: `67e1add42ed54c72e95d1fe801d5e6787bfd4b49`
  - study context schema: `999bd4f69a780fda49328efa6b02eb19dfe2df39`
  - profiling specification: `5f9244038e02fba7b08b62a104a5f6646676c7b2`

### Step 7 — First source-checked method records
- Created `method-knowledge.v0.json` with two distinct records: Welch's two-independent-group mean comparison and paired t-test.
- Verified the exact API against the rStats.js `v1.43.0` tag, not the newer main branch: `tTest` is in the root package entry, Welch is the default (`varEqual: false`), and the formula form supports `Pair(a, b) ~ 1`.
- Confirmed that rStats.js `v1.43.0` is the version pinned by current Studio `main`; the two records are marked `needs-integration`, not falsely marked as already wired into the navigator.
- Added explicit rules against Shapiro-Wilk / Levene / Bartlett pretest gatekeeping, p-value-driven outcome or subgroup selection, and inferring pairing from row order.
- The records are source-checked first drafts, not yet production-approved. Alternatives and robustness branches will be added only after their estimands and exact API behavior are independently checked.
- Commit: `5fc56e2ce3470ad5c223e20a2df4771a8b5a15f5`.

### Step 8 — Prespecified decision-engine scenarios
- Added `decision-scenarios.v0.json` covering unequal group spreads, small-n skew/outliers, paired data with missing pairs, ambiguous pairing, long-format repeated IDs, numeric Likert-like scores, post-hoc primary-outcome selection, and observational data with a causal claim.
- The fixtures explicitly forbid common failure modes and require clarifying questions where the profile cannot establish scientific meaning.
- Commit: `72837b9db61be9f3ff8f40834f4f6c3495f8422d`.

### Validation performed
- Fetched all four JSON schema / knowledge files back from the branch and confirmed each parses as JSON.
- Fetched the exact rStats.js v1.43.0 source, guide, package metadata, and changelog. Confirmed tTest export and paired / Welch options in the pinned version.
- No UI implementation or statistical execution was added in this phase. Next work remains source review and method-knowledge expansion, then automated validation of the schemas and scenario expectations.


### Step 9 — Welch one-way means
- Inspected the exact rStats.js v1.43.0 implementation and TSDoc for `onewayTest`.
- Verified that `onewayTest("outcome ~ group", data)` is exported from the root entry and defaults to `varEqual=false` (Welch), with at least two observations per group.
- Added a separate method record for the omnibus Welch one-way test; explicitly state that it does not identify which groups differ and do not automatically attach Tukey HSD or unadjusted pairwise t-tests.
- Added a three-independent-group scenario with unequal observed spreads. It expects Welch one-way and forbids pooled-variance ANOVA as default, assumption-pretest gates, and automatic Tukey follow-up.
- Evidence: Welch (1951), Jan & Shieh (2014), and exact v1.43.0 source.
- Commits: method `67dea0ee3d70d2d562fb5aa919f632fe8c5d9184`; scenario `b4adbcce3a01f76235b8d9dcbbd83121e1a71cfb`.

### Step 10 — Rank-based methods and estimand discipline
- Read Fay & Proschan (2010) in full sections on WMW perspectives and the nonparametric Behrens–Fisher problem, the original Brunner & Munzel (2000) paper, R's official Wilcoxon documentation, and the exact rStats.js v1.43.0 APIs.
- Added separate entries for Wilcoxon rank-sum / Mann–Whitney and Brunner–Munzel. The former is not labelled a generic median test; the latter explicitly targets θ = P(X<Y)+0.5P(X=Y).
- Linked the entries only where the target estimand and null perspective differ; no automatic “nonparametric alternative” based on normality testing.
- Added scenarios for relative effect under unequal shapes, common-shape location shift, and a median target under unequal shapes (where neither rank procedure should be mislabelled as a median test).
- Commits: methods `419d992a80ce70c94bc0059597f749eb4b2f81ec`; scenarios `f0300c15909e1e72fe9e38ca2df06f717b040528`; literature review `2f51a078f59bbfa35850f76a8c80abd5af529837`.

### Step 11 — Anti-cherry-picking governance
- Added `analysis-decision-log.schema.json` for decisions about outcomes, predictors, subgroups, cut-points, contrasts, exclusions, missing data, outliers, transformations, model specifications, stopping, and multiplicity.
- Added `ANALYSIS-GOVERNANCE.md`: preserve exploratory analyses, label post-hoc choices accurately, retain changed decisions, avoid p-value-driven ranking, and record analysis history without moralizing or claiming to detect intent.
- Commits: schema `d9765b62cbf9852b99e5558b1571be0d4370effc`; governance `7afd8d6d1366f4945799e8894f250130eaad9ec4`.

### Validation checkpoint (2026-12-20)
- Fetched and parsed all four JSON Schema documents, the five-method knowledge file, and the 12 scenario fixtures from the feature branch.
- Checked that every method contains all required knowledge fields, every alternative method reference resolves, and every expected method in every scenario exists in the knowledge file. Result: zero structural/reference errors.
- Confirmed the feature branch still exists remotely.
- These are structural checks, not yet a full JSON Schema validator, statistical simulation suite, or browser UI test. The current work remains documentation/data-only; no production decision engine has been implemented.


### Step 12 — Paired Wilcoxon signed-rank
- Verified v1.43.0 `Pair(a, b) ~ 1` formula behavior: complete pairs are used and the difference is first column minus second.
- Added a distinct paired signed-rank entry targeting the pseudomedian of paired differences; the entry does not call it a general median-difference test. It is explicitly distinct from paired t-test's mean-difference estimand.
- Added scenarios for mean-change, pseudomedian/location-shift, and asymmetric differences when the user specifically asks for the median.
- Commits: method `e06793b269964943e03dac98b949bf750124f100`; scenarios `64f67096ed587edc60edd8cb8b4816d18dcb1ad0`; research `dd70adaf857584710599a2446665500915c61a96`.

### Step 13 — Correlation family
- Reviewed Schober et al. (2018), Spearman (1904), Kendall (1938), and the exact v1.43.0 `corTest` implementation.
- Added separate Pearson, Spearman, and Kendall entries: linear association, monotonic rank association, and concordance/tau-b respectively.
- Captured API constraints: Pearson needs at least 3 complete pairs and provides a Fisher-z interval from 4; rank methods use exact/approximate p-values depending on ties and sample size, but this version does not provide their confidence intervals.
- Added scenarios for linear, ordinal monotonic, tied ordinal concordance, U-shaped relationships, nominal categories, and repeated-measures dependence.
- Commits: methods `25f9742be440f78e08cf12bea067bcb259f9c40f`; scenarios `7b1f0096c1de03dc7ad2a9d5f99cde39701f9183`; research `79396a2855b40fd029903cbc820cb7d90b1444b0`.

### Step 14 — Categorical and binary outcomes
- Inspected exact v1.43.0 source for `chisqTest`, `fisherTest`, `boschlooTest`, `propTest`, `mcnemarTest`, and `binomTest`.
- Added six separate method entries: Pearson chi-square independence, conditional Fisher exact 2×2, unconditional Boschloo exact two proportions, independent proportions, asymptotic McNemar, and exact conditional McNemar constructed from a binomial test on discordant pairs.
- Added sampling-scheme and estimand distinctions: Fisher conditions on both margins and estimates an odds ratio; Boschloo is unconditional for independent binomial samples and reports a risk difference; McNemar is for paired binary data and depends on discordant pairs.
- Recorded that the current McNemar API is asymptotic; the exact conditional construction is a separate method and its interval concerns the conditional discordant direction, not the marginal risk difference.
- Added scenarios for independent 2×2 and r×c tables, case-control, k-group proportions, paired binary data, and few discordant pairs.
- Commits: methods `da5a39909cb88a5fb7f2c36901a988e139c6fd90`; scenarios `92f540cc1a842a72ba3b47e6636fb850ba1ed18d`; research `11fe1a04c1d17adba50d26605883ad9a847da662`.

### Validation checkpoint (after Steps 12–14)
- Parsed all four JSON schemas, the 15-method knowledge file, and 27 decision scenarios from the feature branch.
- Checked method IDs are unique; all required fields exist; all alternative-method links resolve; all expected methods in scenarios exist; all evidence URLs are HTTPS.
- Verified all 11 referenced test exports exist in rStats.js v1.43.0 `src/entries/tests.ts`, and the root entry re-exports the tests entry.
- Result: zero structural/reference/export errors. This remains a structural check, not a full JSON Schema implementation, statistical simulation suite, or UI integration test.


### Step 15 — Agreement, reliability, and internal consistency
- Inspected v1.43.0 source and TSDoc for Cohen/Fleiss kappa, ICC, Cronbach alpha, and Bland–Altman analysis.
- Added five method entries: Cohen kappa (two raters, weighted/unweighted), Fleiss kappa (multiple raters), ICC (one-way/two-way × consistency/agreement × single/average), Cronbach alpha, and basic Bland–Altman.
- Recorded essential differences: chance-corrected categorical agreement versus quantitative reliability versus internal consistency versus interchangeability of measurement methods.
- Added guardrails: never use correlation or a non-significant paired t-test as agreement evidence; do not select the highest ICC or drop scale items to maximize alpha; acceptable Bland–Altman limits must be domain-prespecified.
- Commits: methods `1a449e65a4123d70aa0518d835f07f7ce7cc0000`.

### Step 16 — Measurement-dependent and repeated-measures agreement
- Added separate entries for regression-based Bland–Altman (bias/spread vary with measurement magnitude) and repeated-measures Bland–Altman (multiple pairs per subject).
- The repeated entry requires the user to specify whether the underlying true value changes across occasions or remains constant; it distinguishes the ANOVA point-estimate method from Zou confidence intervals.
- Added scenarios for two/multiple raters, ordinal weighted agreement, ICC form selection, scale internal consistency, basic method agreement, proportional bias, and repeated measurement pairs.
- Added primary sources: Bland & Altman (1999, 2007) and Zou (2013).
- Commits: methods `d1de2764c72917bd17a10a60f8a6ad93664e643c`; scenarios `d6ce1efddfdf30c3fe05b8dc2179fd049ce59b8f`; research `d369d374e4398625a4c2d87c839a3defa9888e31`.

### Validation checkpoint (after Steps 15–16)
- Parsed all four JSON schemas, 24 method entries, and 38 scenario fixtures.
- Checked unique method IDs, required fields, alternative references, expected-method references, HTTPS evidence links, and the presence of all nine agreement/reliability exports in the v1.43.0 tests entry.
- Result: zero structural/reference/export errors. Full statistical and UI validation remains pending.


### Step 17 — Diagnostic accuracy and ROC
- Inspected v1.43.0 implementations for `diagnosticTests`, `roc`, `auc`, `coords`, `ciAuc`, `rocTest`, and `timeROC`.
- Added four entries: binary diagnostic accuracy from a 2×2 table; ROC/AUC for a continuous marker and binary reference; comparison of two ROC curves; time-dependent ROC for censored event times/competing risks.
- Recorded prevalence dependence of PPV/NPV, direction selection behavior (`roc` defaults to data-derived `direction: auto`), paired versus unpaired AUC comparisons, and the different control definitions in competing-risk timeROC.
- Added explicit anti-HARKing protections for cutoff optimization, direction choice, and evaluation-time selection. A same-sample “best” cutoff must be labelled exploratory unless independently validated.
- Added six scenarios for fixed binary cutoff, continuous marker, paired/unpaired ROC comparison, censored survival marker, and post-hoc threshold optimization.
- Commits: methods `416e132b681d56b5bafe18784949f42a7e525f12`; schema correction `44b865b3b4a99c54d23cd35eed82425a16410625`; scenarios `8da65d03de9d8981adb311a034684f5d1f8861b8`; research `a3b688f13f5ae507a433813e8127dd0fb70e74c5`; assumption taxonomy `40085f7b74aa387ba209d5e5f9d1f6571ed756f2`.

### Validation checkpoint (after Step 17)
- Parsed all four schemas, 28 method entries, and 44 scenario fixtures.
- Checked required method fields, valid assumption/evidence kinds, unique IDs, alternative links, scenario references, and all nine diagnostic/ROC exports in the v1.43.0 tests entry.
- Result: zero structural/reference/export errors. Statistical simulation and browser integration are still pending.


### Step 18 — Public API and current Studio integration audit
- Inspected the exact v1.43.0 package export map, root `src/index.ts`, `src/entries/regression.ts`, `src/entries/mixed.ts`, the bundling script, and current Studio `main/index.html`.
- Confirmed that `dist/rstats.js` is built from the root entry only; regression and mixed models are separate public subpath bundles.
- Audited the root entry, regression subpath, mixed subpath, package export map, bundler, and current Studio import. Confirmed that root `src/index.ts` re-exports `src/entries/tests.ts`, and that `tests.ts` exports `lm`, `glm`, `coxph`, survival, meta-analysis, ROC, and diagnostic APIs. Thus current Studio's `rs.lm` is supported by the pinned root API.
- Confirmed that specialized regression and mixed APIs are separate subpaths. Added `RSTATS-CAPABILITY-MATRIX.md` and updated `PLAN.md` to distinguish root APIs from subpath-only APIs and to require public bundle reachability before marking methods runnable.
- Commits: initial capability matrix `602ba04f0c3aee3d08c4ae0e54d6bb75a61a7ff2`; corrected matrix `ef931c51f4e6dce40d4a22f0e5e7cea6a3935caa`; corrected plan `def7b87d3d5e0219ee6d6877d7e63a9efc6bdb6f`.

### Validation checkpoint (after Step 18)
- Re-fetched and parsed all four JSON schemas, 28 method entries, and 44 scenario fixtures.
- Verified required fields, unique method IDs, assumption/evidence kinds, alternative references, scenario method references, HTTPS evidence URLs, and all 15 selected method exports in the v1.43.0 root tests entry.
- Result: zero structural/reference/export errors. The current Studio regression mismatch is documented as a source-level issue, not reported as a browser-tested defect.


### Step 18 correction — root lm export rechecked
- A second pass through the full `src/entries/tests.ts` export list found that `lm` is exported there, and the root `src/index.ts` re-exports the tests entry. The initial suspicion of a missing `rs.lm` export was wrong; it came from checking the specialized `regression.ts` file without checking `tests.ts`.
- Corrected both `RSTATS-CAPABILITY-MATRIX.md` and `PLAN.md`. No code or API change was made.
- This correction is retained in the work log so the earlier mistaken inference is transparent.


### Step 19 — Regression, count, ordinal, and survival methods
- Inspected v1.43.0 sources for `lm`, `glm`, `glmNb`, `clm`, `multinom`, `coxph`, `survfit`, `survdiff`, and `rmst2`, along with guide chapters 2, 3, 4, and 13.
- Added entries for multiple linear regression, binary logistic regression, Poisson count/rate regression, negative-binomial regression, cumulative-link ordinal regression, multinomial logistic regression, Cox proportional hazards, Kaplan–Meier/log-rank, and RMST.
- Recorded exact package-entry reachability: core `lm`, `glm`, `coxph`, `survfit`, `survdiff`, and `rmst2` are root exports; `glmNb`, `clm`, and `multinom` are in the public `/regression` subpath.
- Added rules for offsets in rate models, proportional-odds assumptions, PH diagnostics, event/censoring definitions, competing risks, and prespecified RMST horizon. Normality tests are not used as method-selection gates.
- Added scenarios for continuous/binary/count/ordinal/nominal outcomes, survival curves, Cox adjustment, and RMST.
- Commits: initial method batch `f9d9facb5053e47e13ffce4ce6af1aa8b817a2dd`; multinomial entry `c5bd41bd2afc586645ba190251143e2147e0df95`; scenarios `06fa87eb047c259381e18c11e9dbe5710b8ecbdf`; research `d5bca260477ea3a97ca552431be55526dd785ee8`.

### Validation checkpoint (after Step 19)
- Parsed all four schemas, 37 method entries, and 54 scenario fixtures.
- Verified unique method IDs, required fields, valid assumption/evidence types, alternative references, scenario references, and HTTPS source links.
- Verified all selected root and regression-subpath exports used by the new entries against the exact v1.43.0 entry files.
- Result: zero structural/reference/export errors. Full statistical simulations and browser execution remain pending.


### Step 20 — Meta-analysis methods and safeguards
- Inspected the v1.43.0 meta-analysis APIs and the public guide, including generic effects, continuous/binary outcomes, proportions, correlations, incidence rates, meta-regression, funnel-asymmetry tests, and trim-and-fill.
- Added seven pooled-effect method entries and three meta-analysis extension/diagnostic entries.
- Recorded effect-scale distinctions (MD/SMD, RR/OR/RD, risk vs incidence rate), study independence, correlated outcomes within studies, common versus random effects, heterogeneity measures, prediction intervals, ecological bias in meta-regression, and cautious interpretation of funnel asymmetry/trim-and-fill.
- Added scenarios for each data shape, multiple correlated effects per study, prespecified moderators, few-study funnel tests, and trim-and-fill sensitivity.
- Research sources include Cochrane Handbook, PRISMA 2020, DerSimonian–Laird, Higgins–Thompson, Hartung–Knapp, Egger, Sterne, Duval–Tweedie, and Thompson–Higgins.
- Files updated: `method-knowledge.v0.json`, `decision-scenarios.v0.json`, `RESEARCH-LANDSCAPE.md`.

### Step 21 — Prospective power and precision planning
- Inspected v1.43.0 power/sample-size APIs: `powerTTest`, `powerPropTest`, `pwrRTest`, `powerPaired2x2`, `ssizePaired2x2`, `epiSssimpleestb`, and `epiSssimpleestc`.
- Added six method entries for paired-mean power, independent-proportion power, Pearson-correlation power, precision-based mean/proportion sample size, and exact McNemar power.
- Added `SAMPLE-SIZE-GOVERNANCE.md`: no post-hoc observed power; use a prespecified smallest meaningful effect; show sensitivity to nuisance assumptions; separate power from precision.
- Important compatibility limitation: current `powerTTest(type: "two.sample")` and `powerAnovaTest` are classical equal-variance calculations, not exact power for Welch's t or Welch's one-way test. The navigator must not silently substitute them for its Welch defaults. It must state when a matching calculation is not available.
- Added scenarios for prospective planning, pilot nuisance estimates, post-hoc power refusal, and unsupported Welch power.
- Files updated: `method-knowledge.v0.json`, `decision-scenarios.v0.json`, `RESEARCH-LANDSCAPE.md`, `SAMPLE-SIZE-GOVERNANCE.md`.

### Validation checkpoint (after Steps 20–21)
- Parsed all four JSON schemas, 52 method entries, and 73 decision scenarios.
- Verified unique IDs, required fields, assumption/evidence types, method-alternative links, scenario method references, HTTPS evidence links, and all 18 selected meta-analysis/power/sample-size exports in the exact v1.43.0 root tests entry.
- Result: zero structural/reference/export errors. This does not yet constitute a full JSON Schema engine run, statistical simulation test suite, or browser UI test.


### Step 22 — Existing tools and research landscape
- Researched and documented existing products, tools, and research precedents in `COMPETITIVE-LANDSCAPE.md`.
- Reviewed dataset-first analysis tools (DataTistics), short question-led selectors (Stat4Med), conventional selectors (PublicHealthVoice, Perinatology, SOCR, INSPECT-LB), and adjacent GUI workbenches (GraphPad Prism, jamovi, JASP).
- Reviewed research precedents: Choueiry & Salameh (2019) automated epidemiology analysis and the earlier NOSES expert-system dissertation.
- Reviewed anti-p-hacking/HARKing sources: Simmons et al. (2011), Kerr (1998), Gelman & Loken (2013), and Wicherts et al. (2016).
- Key finding: some tools already profile uploaded data, but several use automatic Shapiro/Levene gates, arbitrary cutoffs, broad run-all analyses, or data-driven threshold/variable selection. These are explicitly documented as patterns not to copy.
- Useful patterns identified: short adaptive questions, effect-size and assumption explanations, reproducible code, local/browser-only calculation, and visible data-quality profiles.
- GraphPad Prism 11's current guidance explicitly cautions against using normality tests as the sole switch to nonparametric tests and recommends Welch for independent groups when equal variances are not assured. Stat4Med provides a concise browser-based assistant with method rationale, effect sizes, alternatives, and R code.
- Verified/corrected competitor URLs and removed an unverified NABUO link rather than retaining a guessed address.
- Files added/updated: `COMPETITIVE-LANDSCAPE.md`, `PLAN.md`.

### Current scope checkpoint
- The knowledge base now has 52 source-checked method entries and 73 decision scenarios, covering group comparisons, association, categorical/binary outcomes, agreement/reliability, diagnostic accuracy, regression, survival, meta-analysis, and prospective planning.
- The competitive review supports the main product distinction: not another static test-selection flowchart, but a transparent, dataset-first decision-support system with analysis-plan safeguards.


### Step 23 — Resume interrupted research and preserve new sources (2026-12-20)
- Recovered the prior research register and the existing structured artifacts before making changes. Preserved the 52 method records, 13 decision rules, 73 prespecified scenarios, four JSON schemas, and prior validation notes.
- Extended `RESEARCH-LANDSCAPE.md` with verified guidance on missing-data mechanisms/sensitivity (Heymans & Twisk; Annals/Sense About Science; ENCePP), unit-of-analysis and clustered/crossover designs (Cochrane Handbook 6 and 23), and prediction-model development/evaluation/reporting (TRIPOD+AI).
- Added further source-backed sections on target-trial emulation and causal identification (Hernán & Robins; Oxford APTS), multiplicity/estimands (FDA 2022; ICH E9(R1)), and longitudinal/mixed-effects design (JAMA Guide; Cochrane).
- The new material explicitly distinguishes methodological guidance from package/runtime support. It does not mark additional methods runnable.
- Commits:
  - missing data / dependence / prediction: `cedc18b6217cefe331c9346bbb70ad77bec9f6a9`
  - causal / multiplicity / longitudinal: `2e38ea1301cae8f8e398f8270877ae8185710b68`
  - expanded causal and multiplicity source register: `cdd7b27de59855c148f186c9394677862adca13e`

### Step 24 — Inspect current Studio integration boundary
- Inspected the current feature-branch `index.html` in full and confirmed that the app is a single static page with inline CSS and JavaScript, importing the rStats.js v1.43.0 root browser bundle.
- Confirmed the current eight worksheets and the minimal numeric-versus-text type helper. It does not yet profile measurement scales, missingness patterns, ordered categories, IDs, time/event roles, or repeated/cluster structures.
- Confirmed there is no navigator UI, no profile model, and no runtime method handoff yet. The existing CSV parser and worksheets must remain intact.
- Added `IMPLEMENTATION-BASELINE.md` to record the confirmed implementation boundary and integration safeguards.
- Commit: `e0a2b9d5891d6d6a2154453c0907cb4c7bb7b96b`.

### Resume checkpoint (2026-12-20)
- Re-fetched the remote branch and verified its current head is `e0a2b9d5891d6d6a2154453c0907cb4c7bb7b96b`; all work remains on `feature/statistical-method-navigator`.
- The repository already contains the detailed profiling specification, decision-engine draft, method coverage register, schemas, method knowledge, rules, and scenarios. These are the primary continuation artifacts; do not recreate them.
- Next: reconcile the new research sections with the coverage register and decision-engine spec; audit the 52 knowledge entries and their source/API/runtime status; then expand source-checked rules/scenarios for the identified high-risk design gaps before considering UI work.


### Step 23 — Repeated-measures and clustered-outcome model families
- Continued the next priority inventory pass from the coverage register, focusing on linear mixed models, generalized linear mixed models, and GEE.
- Inspected the exact rStats.js v1.43.0 public entry files and implementation/TSDoc:
  - `src/entries/mixed.ts`: `lmer`, `lmerSummary`, `lmerAnova`, `glmer`.
  - `src/models/lmer.ts`: REML default, fixed/random formula terms, missing-row behavior, singular-fit flag, coefficient table without p-values, and need to pass the original fit object to downstream methods.
  - `src/models/glmer.ts`: supported families, Laplace default, adaptive quadrature restrictions, and conditional random-effects interpretation.
  - `src/entries/regression.ts` and `src/models/gee.ts`: `geeglm`, required cluster ID, marginal mean model, supported working-correlation structures, robust sandwich covariance, and explicit rejection of the negative-binomial family.
  - `docs/guide/02-models-and-means.md`: worked repeated-measures mixed-model example and EMM workflow.
- Added three method-knowledge records: `linear-mixed-effects-model`, `generalized-linear-mixed-model`, and `generalized-estimating-equations`. All are marked `needs-integration`, because the current Studio page loads only the root rStats.js bundle.
- Added three prespecified scenarios: continuous repeated measurements with a subject-specific target; clustered binary data with a population-average target; and an ambiguous binary clustered target that must ask whether the user wants a marginal or conditional estimand.
- Updated `METHOD-COVERAGE-REGISTER.md` to reflect the verified partial coverage and keep integration/validation gaps visible.
- Commits:
  - methods: `419b58df28e259ad3bd348881cdf3eb19bd4f75c`
  - scenarios: `b6763483e33ec3fbeaf530231b7f3230bb61bfa1`
  - coverage register: `8344af5cba29759889715e53679d918a2a1b70cc`

### Validation checkpoint (after Step 23)
- Re-fetched both JSON datasets from the feature branch and parsed them.
- Checked unique method/scenario IDs, required top-level method fields, resolvable alternative references, HTTPS evidence URLs, and scenario expected-method references.
- Result: 55 methods, 76 scenarios, zero structural/reference errors.
- This checkpoint is not a full JSON Schema validator, a statistical simulation/reference suite, or browser integration testing. The three new methods remain knowledge-only and not runnable in Studio.
- Next: audit post-hoc and multiple-comparison families from the exact v1.43.0 API/guide, then GEE/mixed-model edge cases and independent statistical validation before any UI implementation.


### Step 25 — Reconcile rules, scenarios, and coverage after concurrent branch progress
- Re-fetched the branch after a GitHub contents update conflict; the branch had advanced to `b6763483e33ec3fbeaf530231b7f3230bb61bfa1` with three additional method entries (linear mixed-effects, generalized linear mixed-effects, and GEE) and three additional scenarios. No remote work was overwritten.
- Audited all current method/rule/scenario references: 55 methods, 13 rules, and 76 scenarios.
- Found incorrect scenario links in the Welch two-group and paired-mean rules. Corrected them to the mean-comparison scenarios; also linked the Welch one-way rule to its three-group scenario.
- Reconciled `METHOD-COVERAGE-REGISTER.md`: mixed-model/GEE coverage is now partial (knowledge records exist, runtime integration remains unverified); causal and missing-data research evidence is not misrepresented as executable method coverage.
- Structural/reference check after corrections: no duplicate method/rule/scenario IDs; no missing required method fields; every rule method ID and every scenario expected-method ID resolves; every rule testCaseId resolves to a scenario; all 55 methods have at least one HTTPS evidence URL. All 55 implementation statuses remain `needs-integration`.
- Commits:
  - rule/scenario corrections: `78db136c176e1eff25ffdc690e2853fa7b2a3ecc`
  - Welch one-way scenario link: `b4cc5dcff49afd762df1208b7b7157bba546e8ab`
  - coverage reconciliation: `3a16055da8170065cfee006ab1ef2b0f8f39f05f`
- This is a structural/reference check, not a full JSON Schema validator, statistical simulation, or browser execution test.


### Step 26 — JSON Schema and method-reference validation; mixed/GEE API recheck
- Ran a local structural validator against the two populated schemas: all 55 method entries pass `method-knowledge.schema.json`; all 13 decision rules pass `decision-rules.schema.json`.
- Parsed all six schema documents successfully (method knowledge, decision rules, rule set, dataset profile, study context, analysis decision log).
- Rechecked all cross-references: 0 unresolved rule→method, rule→scenario, or scenario→method references; 0 duplicate method/rule/scenario IDs; 0 missing required method fields; 0 methods without HTTPS evidence.
- Re-inspected the exact rStats.js v1.43.0 package export map and source files for `lmer`, `glmer`, and `geeglm`. Confirmed:
  - `lmer` and `glmer` are public through the `/mixed` subpath.
  - `geeglm`, `geeSummary`, `geeVcov`, and `geeQIC` are public through the `/regression` subpath, not `/mixed`.
  - `geeglm` requires a cluster `id`, rejects negative-binomial family, and supports the documented working-correlation choices; the knowledge entry already records these constraints.
- Corrected the coverage register to show two mixed-subpath entries (LMM/GLMM) and GEE under the regression subpath.
- The three mixed/GEE entries remain `needs-integration`; no runtime availability is claimed.
- Commits:
  - rule/scenario corrections: `78db136c176e1eff25ffdc690e2853fa7b2a3ecc`, `b4cc5dcff49afd762df1208b7b7157bba546e8ab`
  - coverage correction: `e85f30001ce94ef2bc21c57cde26a9aceb9b2c3e`
- Validation boundary: the populated method and rule records were checked against their schemas; the other four schemas were parsed but no representative profile/context/log instances have yet been validated. No statistical simulation or browser execution was run.


### Step 24 — Parametric all-pairs mean comparisons
- Audited the exact v1.43.0 guide and API for post-hoc mean comparisons:
  - docs/guide/01-comparing-groups.md worked TukeyHSD example.
  - docs/guide/06-posthoc-agreement-diagnosis.md post-hoc context and API catalogue.
  - src/entries/tests.ts public exports.
  - src/htest/multipleComparisons.ts TSDoc and implementation for tukeyTest and gamesHowellTest.
- Added separate source-checked method records:
  - tukey-hsd-all-pairs: pooled common-variance mean comparisons; Tukey–Kramer for unequal group sizes.
  - games-howell-all-pairs: pair-specific Welch standard errors and Satterthwaite degrees of freedom.
- Added two prespecified scenarios: a common-variance all-pairs family and a heteroscedastic all-pairs family. The scenarios explicitly forbid choosing procedures through Levene/Bartlett p-value gates or reporting only significant pairs.
- Updated METHOD-COVERAGE-REGISTER.md. Both methods are knowledge-only and marked needs-integration; no UI or analysis execution has been added.
- Commits:
  - methods: 3445bfc9e8909580d5f7d4e4a26630cc260ad9b5
  - scenarios: 0374ae0a5170f06a1f9348f5697234331bda6d7f
  - coverage register: ac877a6d3810a1f45ea344bc041b3e079ce55aec

### Validation checkpoint (after Step 24)
- Re-fetch and parse the knowledge and scenario JSON files; verify unique IDs, required fields, alternative references, HTTPS evidence URLs, and scenario method references.
- Current expected totals: 57 methods and 78 scenarios.
- Statistical reference/simulation validation and browser integration remain separate outstanding gates.
- Next: source-audit the post-Kruskal and post-Friedman rank-comparison families (Dunn, Conover, Nemenyi, DSCF), preserving their distinct procedures and omnibus/design context.


### Step 27 — Rank-based post-hoc methods after Kruskal–Wallis and Friedman
- Resumed from the branch's latest work-log entry, which had completed Tukey HSD and Games–Howell and identified rank post-hoc procedures as the next source audit.
- Inspected the exact rStats.js v1.43.0 guide 6, guide 1, package export map, src/entries/tests.ts, src/htest/multipleComparisons.ts, and src/htest/conoverNemenyi.ts.
- Reviewed primary sources: Dunn (1964), Steel (1960), Critchlow & Fligner (1991), Conover (1999), Nemenyi (1963), and Friedman (1937).
- Added six separate source-checked knowledge records:
  - Dunn all-pairs after Kruskal–Wallis (default Holm adjustment).
  - Conover all-pairs after Kruskal–Wallis (default single-step studentized-range; optional p-adjustment).
  - Nemenyi all-pairs after Kruskal–Wallis (default Tukey studentized-range approximation; tie-corrected chi-square option).
  - Dwass–Steel–Critchlow–Fligner all-pairs (pair-specific Mann–Whitney statistics with simultaneous studentized-range calibration).
  - Conover all-pairs after Friedman (complete-block design; single-step or adjusted t inference).
  - Nemenyi all-pairs after Friedman (complete-block design; studentized-range inference).
- The six entries deliberately distinguish pooled mean-rank, within-rank residual, pair-specific Mann–Whitney, and complete-block rank procedures. None is described as a generic median-difference test.
- Added seven scenarios: six prespecified procedure/design combinations and one case requiring clarification of the comparison family before post-hoc selection.
- Updated the coverage register. All six methods are knowledge-only and remain needs-integration.
- Commits:
  - method records: 2859f7bb599e7564e0e990f618ccb502d6b08efc
  - scenarios: d8b46058af292a0682c967fa7768ec19ecfcb0d6
  - coverage register: 935294876ad4bc1783dd3f9827cbf32729e39e5a

### Validation checkpoint (after Step 27)
- All 63 method entries pass the method-knowledge schema; all 13 rules pass the decision-rules schema.
- All 85 scenario expected-method references, all rule method references, all rule scenario references, and all method alternative references resolve.
- No duplicate method, rule, or scenario IDs; no missing required method fields; no method without at least one HTTPS evidence URL.
- The six new methods' public exports are all listed in the exact v1.43.0 tests entry. Their runtime status remains needs-integration.
- No statistical simulation/reference calculations or browser execution have been performed for this batch.


### Step 28 — Require an explicit multi-group comparison family
- Added the deterministic ask rule `multi-group-comparison-family-needs-specification` with question ID `posthoc-comparison-family`.
- The rule activates for a confirmed primary outcome and at least three confirmed independent/paired groups when the primary comparison family is `no`, `partly`, or `unsure`. It asks whether the target is an omnibus comparison, all pairs, treatment-versus-control, or selected contrasts; it does not run post-hoc tests automatically.
- Updated the `posthoc-comparison-family-not-prespecified` scenario with a study-context object matching the rule's actual paths and enum values.
- Updated the coverage register to show the new question rule; the UI question renderer is still pending.
- Revalidated the full current data set: 63 methods, 14 rules, 85 scenarios. All method entries pass the method schema; all rules pass the rule schema; all rule→method, rule→scenario, scenario→method, and method-alternative references resolve. No duplicate IDs, missing HTTPS evidence, or unexpected implementation statuses.
- Confirmed that the new rule predicate evaluates true for its linked scenario.
- Commits:
  - rule: 728db0c4cc27a6c1f8c79e828d9c916284b5b0ae
  - scenario context: 805af2953d06fc69a343743820fe4da169ae8b47
  - coverage: cd8dc69c7f2f11ffee75054e6907c4f9ed4627a5
- No statistical simulation or browser execution was performed.


### Step 29 — Add rank-based omnibus methods and design-confirmation rules
- Audited the exact rStats.js v1.43.0 `kruskalTest` and `friedmanTest` TSDoc/implementations in `src/htest/rankTests.ts`, their public exports in `src/entries/tests.ts`, and the corresponding R reference documentation.
- Verified primary sources: Kruskal & Wallis (1952), DOI 10.1080/01621459.1952.10483441; Friedman (1937), DOI 10.1080/01621459.1937.10503522.
- Added two knowledge records:
  - Kruskal–Wallis as an independent-group rank/distribution omnibus test, explicitly not a generic median test and not a substitute for a mean estimand.
  - Friedman as an unreplicated complete-block rank omnibus test, with the exact matrix-versus-formula missing-block behavior documented.
- Extended study-context schema estimands with `distributional-difference` and `rank-based-comparison`; added explicit `completeBlockConfirmed` and `requestedComparisonScope` fields.
- Added three rules: prefer Kruskal–Wallis only for a confirmed independent-group distributional omnibus target; prefer Friedman only for a confirmed complete-block rank omnibus target; ask about complete-block structure when paired rank data are present but completeness is unknown.
- Added five scenarios: Kruskal–Wallis distributional target, mean-target/Welch separation, confirmed Friedman complete blocks, unknown block completeness, and confirmed incomplete blocks.
- Refined the multi-group scope question so it asks only when scope is missing/unsure. A clearly specified omnibus comparison no longer triggers an unnecessary post-hoc-family question.
- Re-shaped the seven new study-context fixtures to the actual schema. All seven pass the study-context schema; the relevant ask/prefer predicates match their intended cases, and the explicit omnibus scenario does not trigger the scope question.
- Updated the method coverage register. New totals: 65 methods, 17 rules, 91 scenarios. All method entries remain `needs-integration`.
- Commits:
  - schema rank estimands/complete-block field: 5517997c404ed7c60c1bd6787d4a069afd5847a2
  - scenarios: 64141a7e66ad7d9f52523f6702edb64739d2ef7e
  - omnibus rules: 694af47879b5a667707a3e80dbe977c7ba73cbfc
  - schema-shaped study-context fixtures: 92c547c35f309ed2c490f39c22c2a76ad0372321
  - coverage register: 991dbcbace848aac1311a80a000caf65e0315c5f
- Related refinement commits for requested comparison scope: a97841cf71acfd93bfd8305d2f6ea4539522a06f, da5bbcfeedc7a98fc456ca4140a1ae1bff625c02, f4139a95f6d8f2cf06201530345145040b3ef58a.
- Validation boundary: schema and predicate checks are not statistical simulation or browser execution. Small-sample calibration and edge-case numerical behavior remain to be verified.


### Step 30 — Quade additivity clarification gate (2026-12-20)
- Rechecked the existing Quade record against the exact rStats.js v1.43.0 tests export and rankTests.ts implementation. Confirmed the matrix and formula interfaces, complete-block restrictions, missing-row behavior, and F reference output; reviewed Quade (1979) as the methodological source.
- The branch already contained a source-checked Quade inclusion rule and three scenarios for confirmed, unsupported, and unknown additive block effects. Preserved those canonical records rather than duplicating them.
- Added a distinct ask rule for the unknown-additivity case and linked it to the existing unknown scenario. The scenario now explicitly expects the clarification question; a negative confirmation continues to exclude Quade while retaining Friedman when otherwise eligible.
- Reconciled the coverage register. Current totals: 66 methods, 19 rules, and 94 scenarios.
- Commits:
  - ask rule: 402e30e6c05a3013fa3f7913dea3b07f55471e5c
  - scenario expectation: 22d17150ccffb62a50d15379ac931571e012e829
  - coverage register: 1bae0923e319b3b5b9d9dc6f84fa22d44ae24e20
- Structural checks after the update: unique method/rule/scenario IDs; all rule-to-method, rule-to-scenario, scenario-to-method, and method-alternative references resolve. Full statistical simulation and browser integration remain outstanding.

- Follow-up refinement: constrained the Quade clarification question to confirmed ordinal/continuous outcomes and confirmed outcome/group role bindings, and required an explicit requested Quade/either/unsure procedure scope. The unknown-additivity scenario carries the matching request field. The confirmed/false/unknown rule predicates now evaluate as intended.
- Final focused validation: all 66 method records pass the method schema; all 19 rules pass the decision-rule schema; all three Quade study-context fixtures pass the study-context schema; no duplicate IDs or broken method/rule/scenario/alternative references.
- Refinement commit: `c71f0ed174841685ca177258768fd7be7d6cb5b3`.


### Step 31 — Cochran Q for related binary proportions (2026-12-20)
- Audited the original Cochran (1950) paper and the exact rStats.js v1.43.0 root tests export and rankTests.ts implementation.
- Added a distinct source-checked method record for Cochran Q: three or more related binary conditions, one 0/1 response per independent complete block, confirmed success coding, and an omnibus marginal-proportion target. Recorded the matrix-only API, missing-row deletion, binary validation, and asymptotic chi-square output; the API has no exact small-sample method or formula overload.
- Added a prefer rule for confirmed complete blocks and an ask rule when complete-block status is unknown. The rules require confirmed outcome/condition roles, a positive response level, paired design, and at least three conditions. They do not route two-condition data to Cochran Q; the McNemar family remains the boundary.
- Added four scenarios: confirmed three-condition Cochran Q, unknown completeness, incomplete blocks, and the two-condition McNemar boundary.
- Added Cochran Q to the coverage register. Current totals: 67 methods, 21 rules, and 98 scenarios.
- Commits:
  - method record: `08fe964cf5a15f45b183f0acaae9e346633cb9c6` (evidence-kind schema correction: `23d4814bae983c2a6ebb76b1f9e0144e951bb6fe`)
  - scenarios: `dab15f81a8df2405f111100dcf2dba58db22ac3f`
  - rules: `6e45023e70164ddd9ebc6524646c617213aa278f`, boundary coverage: `b28776ac2ff491708239bfb6a883d23027e17073`
  - coverage register: `7039d06230a786605b31caf6ca587aae9e89dfe9`
- Validation: all 67 method records pass method-knowledge.schema.json; all 21 rules pass decision-rules.schema.json; all four Cochran Q / two-condition study-context fixtures pass study-context.schema.json; no duplicate IDs or broken method/rule/scenario/alternative references. The Cochran Q include/ask predicates match the positive, unknown, incomplete, and two-condition fixtures.
- Statistical simulation/reference calculations and browser integration remain pending.


### Step 32 — One-sample inference and explicit reference-value handling (2026-12-20)
- Audited the exact rStats.js v1.43.0 implementations and public exports for `tTest`, `wilcoxTest`, `zTest`, `binomTest`, and `propTest`; reviewed the matching R reference documentation and primary sources (Student 1908; Wilcoxon 1945; Hodges–Lehmann 1963; Clopper–Pearson 1934; Wilson 1927; Newcombe 1998).
- Added five knowledge records: one-sample t, one-sample Wilcoxon signed-rank, one-sample z with externally known population SD, exact binomial, and one-sample continuity-corrected chi-square proportion test.
- Updated study-context schema to represent one-sample-vs-reference structure, sample size, numeric reference value, known population SD, and expected successes/failures under a null proportion.
- Added six rules: ask for a missing reference value; prefer t when the mean is the target and population SD is not known; prefer z only when population SD is externally known and n≥3; prefer signed-rank only for a specified pseudomedian/location-shift target; prefer exact binomial for one-sample binary data; include asymptotic propTest only when both expected counts under p0 are at least five.
- Added six scenarios for t, z, signed-rank, sparse/adequate binomial counts, and a missing reference value. The default API values mu=0 and p=0.5 are never silently treated as the scientific null.
- Updated the coverage register. Current totals: 72 methods, 27 rules, and 104 scenarios. All five new method entries remain `needs-integration`.
- Validation against current branch after the concurrent Cochran Q addition: all 72 method records pass method-knowledge.schema.json; all 27 rules pass decision-rules.schema.json; all 20 schema-shaped study-context fixtures pass study-context.schema.json; all rule/method/scenario/alternative references resolve; no duplicate IDs; every method has an HTTPS evidence URL; all 72 implementation statuses remain `needs-integration`.
- New one-sample scenario predicates match their expected methods/questions, including exact-only handling for sparse expected counts and optional propTest inclusion when expected counts are adequate.
- Commits:
  - schema: 97bfe2bebd1a4cf0eac4a8c6e8d06632f91a370a
  - method records: 9c19429df4ca0037a665dfc024970f4cc97da38b
  - scenarios: 221a078bf2924a65a87bb2be83e55a0dc6aac828
  - rules: d2a706c9fa551486ea788201e10c3c6d156f7e2e
  - coverage register: b19fa7f5e1ca098f31dee4e27494df1789fd8a78
- No statistical simulation/reference calculations or browser execution have been performed for the one-sample batch.


### Step 32 — One-sample assumption and provenance gates (2026-12-20)
- Audited the five one-sample method records already added to the branch against the exact rStats.js v1.43.0 root exports and implementations. Preserved the existing source-checked records and decision rules.
- Added explicit study-context fields for signed-rank symmetry confirmation and external provenance of a known population SD; updated the corresponding scenarios.
- Tightened the one-sample z rule to require the external SD source, the signed-rank rule to require confirmed symmetry, and the binomial/propTest rules to require a confirmed positive event level.
- Added ask rules and scenarios for unknown symmetry, missing known-SD provenance, and unknown binary event level. Scoped all clarification rules to confirmed independent one-sample designs and outcome roles.
- Current totals: 72 methods, 30 rules, and 107 scenarios.
- Commits:
  - context schema: `ddd1cb4fb4b5f95626def36f144c73b62631b398`
  - scenarios: `af959d291a39674dd148e0aa2fa889dcc868748c`, `f45f27714bed6ae0c33d5629ca41da136e745ad7`
  - rule gates: `7f703f61b370c166ee400caacdb866d45e3c1b01`, refinement: `b9f911a479f9bf97b48dbdc7cde4a0c6ad88cd1d`
  - coverage register: `fc1b3bd60285a424c00368b099f46e04b1b4dd8a`
- Focused validation: all 72 method records pass the method schema; all 30 rules pass the decision-rule schema; all nine one-sample study-context fixtures pass the study-context schema; all references resolve and IDs are unique. Rule predicates match the intended positive, negative, and clarification scenarios.
- Numerical reference/simulation validation and browser integration remain outstanding.


### Step 33 — Many-to-one comparisons with a control (2026-12-20)
- Audited the exact rStats.js v1.43.0 public implementations and TSDoc for `dunnettTest`, `kwManyOneDunnTest`, `kwManyOneConoverTest`, and `frdManyOneNemenyiTest`.
- Added four method records:
  - Dunnett pooled-variance simultaneous treatment-versus-control mean comparisons.
  - Dunn many-to-one pooled mean-rank comparisons after Kruskal–Wallis.
  - Conover many-to-one rank-residual comparisons after Kruskal–Wallis.
  - Nemenyi–Wilcoxon–Wilcox–Miller many-to-one rank comparisons after Friedman.
- Verified the critical API constraint: the control is the first sorted group label for independent-group APIs; for matrix Friedman input it is the first column. Added a scenario requiring the adapter to reorder labels/columns to preserve the user's selected control.
- Added study-context fields for the control group and common-variance assumption, plus the selected rank post-hoc procedure.
- Added rules for control-group clarification, Dunnett common-variance clarification/preference, procedure-specific Dunn/Conover/Friedman-Nemenyi inclusion, and abstention when the selected many-to-one procedure is not supported.
- Corrected the Welch one-way rule to apply only to an explicit omnibus scope; it must not be recommended for a treatment-versus-control family.
- Added/retained negative boundary scenarios: Dunnett is excluded when common variance is not justified; the many-to-one DSCF route abstains because no verified public method is available for that family. The rule set also asks which rank procedure was prespecified when it is unknown.
- Deliberately did not register `manyOneUTest` as a separate method: the rStats.js TSDoc calls it Steel's many-to-one rank test in a normal approximation, while the external PMCMRplus manual describes it as a multiple Mann–Whitney U procedure; the exact bibliographic lineage and balance restrictions need reconciliation. `kwManyOneNdwTest` was not found in the v1.43.0 public exports and is not registered.
- Removed five redundant rules after newer, more specific rules were added, avoiding duplicate method recommendations and duplicate control-group prompts.
- Final focused validation on the current branch: 76 methods pass method-knowledge.schema.json; 39 rules pass decision-rules.schema.json; all 39 schema-shaped study-context fixtures pass study-context.schema.json; all rule/method/scenario/alternative references resolve; no duplicate IDs; every method has an HTTPS evidence URL; all 76 implementation statuses remain `needs-integration`.
- Positive, negative, and clarification predicates match their linked many-to-one scenarios, including the control-first transformation, common-variance abstention, missing-control ask, and unsupported DSCF abstention.
- Current totals: **76 methods, 39 rules, 118 scenarios**.
- Commits:
  - schema fields: d61d5c7b9e7b8311fbe0f917b6bdbd92d2c6cd33, f386f2cf9f60001c154d1e0720a38e0d949f4aa2
  - method records: a0fd211c9897f7e3c0930241e2cefe8fca7946cf
  - scenarios: 284b8349ca5253647911ad8d2687afa0c51842ec, e658a571d51aad4081a675696c18781c84221fca, c4f3dcd671aa0068811a84960681de293144d66c, 3e1e38e23788ba3e52909213a62de0f5006aa089
  - rules: 3265527b3400d594a85df50ff81abb4ba031a63f, a68facdf8ea33f4a66a13c9ac84941fd8f1719dd, 320101ac83f065590cae043da1a25bcc6caa01f3, 9f254b42bd7224829b2709b494ace614de09bb43, 6423c99a42ccd9e4191635069d252a626f94c20e
  - coverage register: e28c5abf2d44cebfe56e2faca2ad563416e549de
- No statistical simulation/reference calculations or browser execution have been performed for this batch.


### Step 33 — Many-to-one control comparisons and abstention boundaries (2026-12-20)
- Added/verified source-checked method records for Dunnett pooled-variance mean comparisons, Dunn and Conover many-to-one rank comparisons after Kruskal–Wallis, and Nemenyi–Wilcoxon–Wilcox–Miller many-to-one comparisons after Friedman.
- Added rules for explicit control identification, control-first API ordering, the Dunnett common-variance assumption, and design-specific many-to-one procedure eligibility. Added abstention rules where the registered API does not support the requested comparison: heteroscedastic Dunnett and many-to-one DSCF (the registered DSCF method is all-pairs only).
- Added scenarios for the positive method paths, missing control, missing common-variance assumption, control not initially first in factor order, unsupported heteroscedastic mean comparison, and unsupported many-to-one DSCF.
- Extended method-knowledge.schema.json to represent implementation-level requirements such as control-first factor ordering. Normalized five older partial studyContext fragments into schema-shaped contexts without discarding their design hints.
- Reconciled duplicate many-to-one rules on the branch; retained one canonical rule per decision path.
- Current totals: 76 methods, 39 rules, and 118 scenarios (39 scenarios carry a studyContext object).
- Commits: schema support `3a3e2a2db1540327329c989442118c46e5b2867a`; many-to-one question scenarios `c4f3dcd671aa0068811a84960681de293144d66c`; rule set `320101ac83f065590cae043da1a25bcc6caa01f3`; unsupported-boundary scenarios `3e1e38e23788ba3e52909213a62de0f5006aa089`; abstention rules `9f254b42bd7224829b2709b494ace614de09bb43`; duplicate-rule cleanup `6423c99a42ccd9e4191635069d252a626f94c20`; inventory reconciliation `e28c5abf2d44cebfe56e2faca2ad563416e549de`.
- Validation: all 76 method entries pass method-knowledge.schema.json; all 39 rules pass decision-rules.schema.json; all 39 study-context objects pass study-context.schema.json. IDs are unique and all rule/method/scenario/alternative references resolve. The many-to-one positive, clarification, and abstention predicates match their intended fixtures.
- Statistical simulation/reference validation and browser integration remain outstanding.


### Step 34 — Bilingual adaptive question registry (2026-12-20)
- Added question-catalog.schema.json and question-catalog.v0.json with 12 bilingual question definitions referenced by the current ask rules.
- The catalog defines answer types, help text, explicit not-sure behavior, study-context write paths, and dataset-profile-backed option sources for event levels and control groups. The control and rank-procedure questions explain API-required control-first ordering and design-specific available choices.
- Updated DECISION-ENGINE-SPEC.md to align its action vocabulary with decision-rules.schema.json (`prefer`, `include`, `exclude`, `ask`, `warn`, `label-exploratory`, `abstain`, `mark-not-runnable`) and require every ask-rule questionId to resolve to exactly one catalog entry.
- Updated PLAN.md to record the question-catalog contract and prohibit silent scientific defaults.
- Validation: all 12 catalog entries pass question-catalog.schema.json; all 12 rule question IDs resolve one-to-one; no orphan or duplicate questions; every catalog write path resolves in study-context.schema.json. The catalog remains a data contract; no question UI or runtime evaluator is implemented yet.
- Commits: question schema `ba5bd4483b258cf2dc5246ba09c9993037f1fdb8`; question catalog `3676ac863a475f7d510095168d9363cff32880ea`; engine spec `ed46cf21e01ae620cebd69340e82a5d8a77787b1`; plan `6ebaf5fcb477c4b5af50fa002d9ac730efc4d984`.
- Current inventory totals: 76 methods, 39 decision rules, 118 scenarios, and 12 adaptive questions. All methods remain separate from current Studio execution availability; statistical simulation and browser integration remain pending.


### Step 35 — Steel many-to-one rank sum and Tamhane T2 (2026-12-20)
- Rechecked `manyOneUTest` against the exact rStats.js v1.43.0 implementation and Steel's original 1959 paper (DOI 10.2307/2527654). Added it as Steel's many-to-one rank-sum procedure in its documented normal approximation, explicitly distinguishing it from the original exact critical-value tables and from Dunn/Conover pooled-rank methods.
- Added Tamhane T2 all-pairs mean comparison for unequal variances. Verified the T2/T2' switch, default Welch–Satterthwaite degrees of freedom, Sidak-adjusted pairwise p-values, and absence of returned confidence intervals. Primary Tamhane 1977 and 1979 sources were checked.
- Added two source-checked method records, two procedure-specific selection rules, and three scenarios. The Tamhane scenario confirms it is all-pairs only and must not be selected for treatment-versus-control comparisons.
- Extended the study-context schema with a mean-post-hoc procedure preference and added Steel to the rank-post-hoc preference enum.
- Confirmed from the v1.43.0 public export list that `kwManyOneNdwTest` and a heteroscedastic Tamhane-Dunnett control procedure are not available; neither is represented as an executable method.
- Updated the coverage register. Current totals: **78 methods, 41 rules, 121 scenarios, and 12 adaptive questions**.
- Full current-branch validation: all 78 methods pass method-knowledge.schema.json; all 41 rules pass decision-rules.schema.json; all 121 scenario references resolve; all 42 schema-shaped study contexts pass study-context.schema.json; all 12 question definitions pass question-catalog.schema.json; every ask rule maps to exactly one question; every question write path resolves; no duplicate method/rule/scenario/question IDs; every method has HTTPS evidence; all 78 implementation statuses remain `needs-integration`.
- Commits:
  - schema: 6334f833224104f9cd4d9f40f0dda71e61ad03f2
  - methods: 46ffeca3c19ec15534ec825cf4135e6f99e13acf
  - scenarios: b600d335279963769a4ed84686e6e4ebde29e179
  - rules: 37429eac0d6930d6c168f0157088a55a66952e6f
  - coverage register: 24181c86df28bc7bd8612fb619967688ef71b817
- No statistical simulation/reference calculations or browser execution have been performed for this batch.


### Step 36 — Classical one-way ANOVA and explicit Welch routing (2026-12-20)
- Audited rStats.js v1.43.0 `onewayTest`, `aov`, and `aovSummary`. Confirmed that `onewayTest` defaults to Welch and requires `varEqual: true` for the pooled-variance classical F test; `aov`/`aovSummary` provide the model/formula ANOVA table workflow.
- Added a source-checked classical one-way ANOVA method record, including the common-variance assumption, independent-group requirement, and the sequential Type I sums-of-squares caution for multi-factor unbalanced models.
- Refined the Welch one-way rule: it applies only to explicit omnibus mean comparisons when common variance is false or unspecified. Added a separate classical ANOVA rule only when common variance is explicitly accepted.
- Added positive/negative scenarios showing that the variance model, estimand, and comparison scope control selection; normality-test p-values do not switch methods.
- Updated the coverage register. Current totals: **79 methods, 42 rules, 123 scenarios, and 12 adaptive questions**.
- Validation on the current branch: all 79 method records pass method-knowledge.schema.json; all 42 rules pass decision-rules.schema.json; all 44 schema-shaped study contexts pass study-context.schema.json; all 12 question definitions pass question-catalog.schema.json; all rule/method/scenario/alternative references resolve; every ask rule maps to a catalog question; no duplicate IDs; every method has HTTPS evidence; all implementation statuses remain `needs-integration`.
- Commits:
  - method: 3b0c0afa9eff88f832d7a128283cf12c822c5edf
  - scenarios: 963db86c696799e8c090dea84596d419d5f4d6cb
  - rules: 570d1f597369a6c71a693515dabed279ae93dd81
  - coverage: fa553fce1e88e50d1bd5c264a2833aade949a47
- No statistical simulation/reference calculations or browser execution have been performed for this batch.


### Step 35 — Local dataset-profile module (2026-12-20)
- Added `navigator/dataset-profile.js`, a pure local profiler for the app's column-oriented in-memory dataset. It records storage type, provisional measurement inference/confidence, observed levels, missingness, unique counts, possible ID/time/group/outcome signals, duplicate rows, and display-only quality flags.
- Numeric summaries are delegated to the exact rStats.js v1.43.0 descriptive entry (`mean`, `sd`, `median`, `IQR`, `quantile`, `skewness`, `kurtosis`, `hist`); the profile module does not add handwritten statistical estimators.
- The profiler does not coerce, recode, impute, reorder, or remove source rows. It keeps measurement overrides separate from inference and requires explicit ordered levels for ordinal inference. Numeric-looking text and small integer scales remain ambiguous until confirmed.
- Added `navigator/dataset-profile.test.mjs` with eight Node built-in tests for numeric summaries, missingness, binary semantics, identifier detection, mixed storage, ordered levels, dates/duplicates, immutability, and invalid inputs. Run with `node --test navigator/dataset-profile.test.mjs` (Node 22+ recommended).
- The test suite has been authored and statically reviewed but has not been executed in this remote GitHub-only session; browser integration is not yet wired into `index.html`.
- Commits: profiler `b5672406c9b34bfd539ecacff454c9eb928f43df` and follow-up corrections `56c39ae8b6007aa59d4ad8e95726160cc8fcbe86`, `7ac4c9b515c8d8b88c4c8c697e6064f9a4b9cbb1`, `585fc9549481af376c09d230464f8d3ff32ba448`, `4461f369ff88d1d13ed869e1dff2bf231ab29579`, `bb78544a8066d7da85da2df92d63a020087551b2`, `2e37471eae49678fc67bf672587821635f7b1d19`; tests `004db46578752838819118b50ce77145dd6cd9a3`, `9d3c488ec750ef83847be7877c85ad4212cba28c`, `63b3b124aaef6b8da8dcf31c407898c23ca4bcd1`.
- Next implementation step: wire the profile refresh to initial sample load, CSV import, and data edits, then render a profile-first Navigator worksheet before implementing question sequencing and rule evaluation.


### Step 36 — Navigator worksheet integration (2026-12-20)
- Added a dedicated Navigator worksheet to `index.html`. The local profile refreshes after the initial sample render and after data changes that flow through `renderData()` (including CSV import and cell edits).
- The worksheet displays dataset shape, duplicate rows, columns with missingness, per-column storage type, provisional measurement role/confidence, valid/missing/unique counts, numeric mean/SD/median/IQR/skewness/kurtosis/range, observed levels, and rStats.js-derived histograms.
- Added English, Japanese, Chinese, and Korean labels. The view explicitly warns that column-name/value heuristics do not establish outcome meaning, ordering, treatment roles, independent units, or study design.
- The profile is computed in the browser from the in-memory dataset; the new profile module contains no network, storage, or upload operations. No automatic method recommendation is shown yet.
- Commits: initial worksheet `db2b385d511c753601351032aee265f7f59c84e4`; numeric distribution view `1a5d5ceff0f58f534f06fa409e6901b1adfb5e72`; integer/count inference refinement `914305bda611c0385aa8cf5395c744d3dfeb70b3`; corresponding test update `11df4272c98f255644ae35ca03c100eac6b88d2f`.
- Latest inventory after the equivalence-method audit: 86 methods, 48 rules, 130 scenarios, 51 study-context fixtures, and 13 adaptive questions. Full schema/reference validation passed: zero method/rule/context/question schema errors, zero unresolved references, and zero duplicate IDs.
- Runtime limitation: the Node test suite is committed but was not executed in this remote GitHub-only session; the worksheet has not been exercised in a real browser. These remain explicit verification tasks, not claimed as passed.
- Next: add user-confirmed semantic-role mapping from the profile, then sequence the registered questions from current profile/context and implement the deterministic rule evaluator with traceable include/exclude/ask/abstain explanations.

### Step 37 — Outcome semantics and adaptive decision engine (2026-12-20)
- Added a profile-first intake sequence with explicit stages and applicability predicates. The 10 intake questions identify the research purpose, optional free-text question, primary outcome, outcome measurement scale, comparison structure, grouping variable, estimand, dependence structure, pairing confirmation, and unit identifier.
- Added primaryOutcome.measurementTypeConfirmed and explicit confirmation of the scientific measurement scale. Numeric storage is not treated as proof of continuous, count, ordinal, or positive-continuous semantics. Positive-continuous is offered only when the observed minimum is positive, and the user must confirm that ratios are meaningful.
- Added navigator/decision-engine.js: deterministic expression evaluation, dynamic option sources, context updates, role-binding synchronization, question sequencing, recommendation aggregation, rule traces, and hard-constraint abstention. It preserves user-confirmed measurement types and does not derive a method from a normality-test result.
- Added twelve decision-engine tests. The test bodies were executed in an isolated JavaScript runtime with assertion shims: all 12 passed. The dataset-profile test bodies were also executed the same way: all 8 passed. This is not a claim that the Node node --test runner or a browser session was executed.
- Cross-checked the live catalog against its JSON schemas and study-context paths: zero schema errors, zero unresolved method/scenario/question references, zero invalid context paths, and zero unrecognized dynamic option sources.
- Simulated actual catalog/rule flows: independent two-group mean difference selects Welch; mean equivalence selects tTOST only after margin confirmation; ratio equivalence selects log-TOST only with a confirmed positive-continuous outcome; location equivalence selects Wilcoxon TOST only after model assumptions; binary risk-difference equivalence selects the two-proportion equivalence method. A refused margin and an unconfirmed outcome scale correctly block recommendations.
- Current inventory: 86 methods, 52 rules, 130 scenarios, 51 study-context fixtures, and 24 questions (10 intake, 14 adaptive).

### Step 38 — Navigator question and recommendation UI (2026-12-20)
- Integrated the decision engine into the dedicated Navigator worksheet in index.html. The UI loads the static question, rule, and method catalogs from same-origin repository files; imported user rows remain in the browser and are not uploaded to the knowledge files.
- Added one-question-at-a-time rendering for select, numeric, free-text, and composite questions; dynamic options; Not sure/skip; Back; Restart; and context reset when the underlying dataset changes. Language-only re-rendering preserves the current answers.
- Added recommendation cards showing preferred/candidate status, target estimand, rule-based reasons, eligibility conditions, assumptions, cautions, and evidence links. Methods whose runtime integration is incomplete are explicitly marked as not integrated; the Navigator does not claim to execute them.
- Checked the JavaScript module syntax after integration. The UI has not yet been exercised in a real browser, and the Node test runner has not been run. Browser QA, accessibility checks, deployed static-file path verification, and actual method execution remain open tasks.

- Rule-linkage audit: 32 of 86 method records currently have at least one prefer/include route; 54 are source-documented knowledge records without a recommendation rule. All 32 routed methods still have implementation.status needs-integration, so zero are currently executable in Studio. The UI now discloses this 32/86 routing coverage rather than implying all catalog methods are selectable.

### Step 39 — Quade/Friedman selection and prespecification safeguards (2026-12-20)
- Audited the existing Quade and Friedman rules against the actual study-context schema, adaptive question catalog, and three Quade scenarios. Found that the rule set could make Quade appear only when an internal preference field was already populated, but no user-facing question collected that preference; the confirmed-Quade scenario also still named Friedman as its primary method.
- Added an adaptive question that asks whether Friedman or Quade was prespecified, or whether all design-eligible procedures should be shown. The question explicitly prohibits choosing by observed p-values.
- Changed routing so explicitly prespecified Quade is preferred only when complete blocks and additive block effects are both confirmed. If neither method was prespecified, Friedman remains primary and Quade is shown as an alternative only after additive block effects are confirmed. If Quade's additional assumption is unsupported, Friedman remains eligible rather than disappearing.
- Added a positive scenario for the “show all eligible procedures” choice and corrected the explicit-Quade scenario's expected primary method.
- Added `navigator/decision-catalog.test.mjs` with five integration tests covering explicit Quade preference, both-method display, fallback to Friedman when additivity is unsupported, and both adaptive questions.
- Cross-catalog checks on the work branch: **86 methods, 54 rules, 25 questions, 131 scenarios**; no duplicate IDs, unresolved method/question/scenario references, or broken rule-to-question links. A direct rule-logic check passed all four routing cases (explicit Quade, either, unsupported additivity, and unknown additivity).
- Runtime verification limitation: attempted to clone the dedicated branch to run `node --test`, but the execution environment could not resolve github.com. The new Node test file is committed but has **not** been executed; no browser QA or independent statistical simulation was performed in this step.
- Commits:
  - rules and procedure preference: `5745121a1d6b3b9e009fb84c3e2e101d02e5e99c`
  - question catalog: `fe43c29b2cd8463dd0bd42d048c5280c4adca6bf`
  - scenarios: `ffe1687f78a3750716982e8a8cfcdb5ea0108314`
  - Quade/Friedman fallback correction: `5bb082f4407d36dfba36a9fe67ae3d7d473900ee`
  - catalog integration tests: `0334b968e713f9c98edd74d58f86d3dd21fa4e9a`
- Next: execute the committed Node tests in an environment with repository access, then validate the adaptive sequence and recommendation display in a browser. Do not treat catalog integrity checks as a substitute for runtime or statistical validation.

- Follow-up test hardening: added a dedicated `quade-procedure-unspecified-ask` scenario and linked the prespecification ask rule to that exact fixture; the integration test now consumes the fixture directly instead of deleting a field ad hoc. Final catalog counts for this step: **86 methods, 54 rules, 25 questions, 132 scenarios**. All rule/method/question/scenario references and ID uniqueness checks remain clean; direct rule evaluation confirms the procedure-selection ask fires for the new fixture.
- Follow-up commits: scenario `477e889872d37fe24049d7bb345db83a7aac2e52`; rule linkage `4c627b49a9868e5092375733b38c163f1eabdbde`; test fixture use `669077572817831986a4ed19f2ab681e3fbd06ac`.


### Step 40 — Validation checklist and honest test boundaries (2026-12-20)
- Added `VALIDATION-CHECKLIST.md` to make the remaining verification reproducible: exact Node test command, browser smoke checks, static-hosting path checks, accessibility checks, and statistical-reference checks.
- The checklist explicitly distinguishes source/schema inspection and isolated assertion-shim execution from a real Node test-runner pass, browser QA, and independent statistical validation. No unchecked item is represented as passed.
- Current catalog remains 86 methods, 54 rules, 25 questions, and 132 scenarios. The five Quade/Friedman integration test cases and the dataset-profile/decision-engine test suites are present in the branch, but have not been run with the Node test runner in this environment. No browser session or independent statistical simulation has been performed.
- Commit: checklist `f741307ed6f0afb22b4335f64dd41a4fe27d8fe3`.
- Next: run the exact Node test command in an environment with repository access; fix any failures before further recommendation expansion. Then perform the browser smoke test against this feature branch.


### Step 41 — Validation checklist branch alignment (2026-12-20)
- Corrected the checklist header to name `feature/statistical-method-navigator` as the sole work branch; it no longer instructs maintainers to validate against the temporary work branch that is being removed.
- Kept the explicit restriction that deployed `main` is not evidence for feature-branch behavior. No validation item was marked complete by this documentation-only correction.
- Checklist commit: `a73aee95c7d3f4d70aeebf3c5a15fa583f4f0a6f`.
- Next: inspect the current integration and runtime error paths, then prioritize executable validation; the Node test runner and real-browser checks remain unverified.


### Step 42 — Recoverable Navigator catalog-load failure (2026-12-20)
- Inspection found that a failed fetch or JSON parse set `navLoadError`, after which both the renderer and loader permanently short-circuited; users had no way to retry without reloading the whole page.
- Added an inline retry control to the error state (English, Japanese, Chinese, and Korean labels). Activating it clears the failed-load state and re-enters the normal catalog-loading path; successful loading still uses the same three same-origin JSON resources.
- Implementation commit: `fb1a20c0fb3ce1e7b67a51e4948563bb203fff30`.
- This is a source-level correction only. Network-failure recovery has not yet been exercised in a real browser; Node tests and browser QA remain pending.
- Next: inspect whether the Navigator's current data-profile and question state remain coherent across dataset edits/imports, then add targeted regression coverage for any reproducible state defect.


### Step 43 — Post-fix catalog integrity recheck (2026-12-20)
- Re-fetched and parsed the six current catalog/schema JSON documents from `feature/statistical-method-navigator` after the branch-alignment and retry changes.
- Confirmed current totals: **86 methods, 54 rules, 25 questions, 132 scenarios**; no duplicate IDs; no unresolved rule-to-method, ask-rule-to-question, or scenario-to-method references. All 86 method records still explicitly report `needs-integration` (zero executable integrations).
- This check validates JSON parseability and cross-catalog references only. It does not replace full JSON Schema validation, Node test-runner execution, browser QA, or independent statistical reference testing.
- No catalog data changed in this step; the audit result is recorded here.


### Step 44 — Browser checklist covers retry recovery (2026-12-20)
- Extended the static-hosting failure-path check to require a full recovery cycle: simulate a failed catalog fetch, verify the explicit error state, make the resource available, and confirm the Retry control reloads the catalogs instead of leaving the Navigator stuck.
- Checklist commit: `738920776f7929e367beb8acc2d200a01e4a4adb`.
- The browser scenario is documented but remains unchecked until it is executed against the feature branch in a real browser.


### Step 45 — Node.js test-runner execution and Quade fixture correction (2026-12-20)
- Added a root `package.json` with `npm test` / `npm run test:navigator` scripts using Node's built-in test runner, plus a GitHub Actions workflow pinned to Node.js 22.
- First CI run found 3 failures in the Quade/Friedman integration cases (22/25 passed). Root cause: the three scenarios declared an outcome measurement type but omitted the explicit `measurementTypeConfirmed: true` flag required by the global hard abstention gate. The gate was correct; weakening it would have been unsafe.
- Corrected only the three scenario fixtures and re-ran CI.
- Successful run: GitHub Actions run #2, Node v22.24.0, 25 tests, 25 passed, 0 failed, exit code 0. Run ID: `50557805836`; tested commit: `70505cc8e4c52f4b3725dbac117da0564066e71e`.
- Commits: test entry point `2c380245d8d1320ec36ea0c8e30b753ea86f69e0`; CI workflow `2aa859942d2b9992d2d9edf098cc60cce01cb280`; fixture correction `70505cc8e4c52f4b3725dbac117da0564066e71e`.
- This confirms the Node test-runner suite only. Browser smoke tests, static-hosting path checks, accessibility checks, and independent statistical reference/simulation checks remain pending.


### Step 46 — Chromium browser smoke test and DOM collection-selector fix (2026-12-20)
- Added a Playwright/Chromium smoke test served from the feature-branch working tree, and wired it after the Node suite in the branch CI workflow. The workflow path filter now includes `index.html` so application changes trigger the browser check.
- The first real-browser run exposed a pre-existing UI blocker: collection selectors in `renderData()`, `applyLanguage()`, and `setSheet()` used the single-element helper `$()` and then called `.forEach()`. Replaced these three calls with the plural helper `$$()`; the page now initializes and switches worksheets without those exceptions.
- Refined the smoke test to distinguish a non-empty error message from the always-present empty inline validation element, and to assert that language-only switching preserves the active question after an answer was submitted.
- Successful CI run #13: GitHub Actions run ID `50558541733`, tested commit `f745126f05ee8b2d835349cdec8fc6960ccb2f34`; Node 22 suite passed 25/25 and Chromium browser smoke passed.
- Browser smoke exercised: initial 24-row/5-column sample profile; catalog and first question render; submission advances to the next question; switching English → Japanese → English preserves the active question/state; importing a 3-row/2-column CSV refreshes the visible profile.
- Browser coverage remains partial. Cell-edit reset behavior, Back/Restart, catalog-load retry under network failure, narrow viewport/accessibility, legacy worksheet regression, and explicit network-request auditing for local-only row handling remain unverified. Independent statistical reference validation also remains pending.
- Commits include DOM selector correction `c1dca1ed7e18f0842b88e21454e94cb2733f00cb`, workflow trigger correction `b7b65c4a4d724f6572768d5f4f613a080fe6801b`, and browser regression assertions `187e3bad6f109692883dcdecbce3b9d129a2802b` / `f745126f05ee8b2d835349cdec8fc6960ccb2f34`.


### Step 47 — Quade measurement-scale suitability correction and independent reference calculation (2026-12-20)
- Source audit of the Quade procedure found a material suitability error: the method catalog and three routing rules allowed ordinal outcomes. NIST explicitly states that Quade requires at least interval-scale data because it computes and ranks the original-data range within each block; Friedman requires only ordinal-scale data. This was verified against NIST, R's `quade.test` / `friedman.test` documentation, and the exact rStats.js v1.43.0 implementation.
- Corrected Quade method outcomes to `continuous` / `positive-continuous`; added an interval-scale hard constraint and anti-misuse note. Restricted Quade preference, alternative inclusion, and additive-effects question rules to those scales. Restricted the procedure-prespecification question to those scales too.
- Corrected the Friedman fallback: a requested Quade procedure suppresses Friedman only when the outcome is also interval-scale and Quade's other conditions are met. For ordinal outcomes, Friedman remains primary even if Quade was requested and additive block effects were confirmed.
- Added scenario `quade-ordinal-outcome-ineligible-use-friedman` and two regression tests: Quade is excluded for ordinal outcomes and the navigator does not ask the user to choose between procedures when only Friedman is eligible.
- Updated-catalog integrity check: 86 methods, 54 rules, 25 questions, 133 scenarios; no duplicate IDs or unresolved rule/method/question/scenario references. Quade method and all relevant routing rules now show interval-scale-only eligibility.
- Independent numerical reference: recomputed the NIST/Conover 7×5 Quade example using midranks. Obtained A2=1366.500000, B=532.357143, F=3.829251584, df=(4,24), p=0.01518902, agreeing with NIST's published F=3.82925 and p=0.01518 to displayed precision. The same matrix's Friedman tie-corrected result was independently computed as chi-square=8.328358209, df=4, p=0.08026409. The different p-values reinforce that procedures must not be chosen by the smaller observed p-value.
- CI run #19: Node.js 22 suite **27/27 passed** and Chromium smoke passed; run ID `50558775780`, tested commit `f1895f493fa43909811b9ab7aa6cdf7d13844c9e`.
- The independent calculations validate the published formula/reference example, not actual Studio method execution. Both methods remain `needs-integration`; actual rStats.js bundle output comparison, broader tie/missingness/edge-case simulations, and browser method execution remain pending.
- Commits: Quade method record `6729edd9aa0419ee228bc63ec800879d4adabc42`; routing rules `93aa43ed5ab82e53751e73de1fc15a61b67a2c66`; ordinal scenario `d73db8dd0ac9f0345bd9d4977b3cc48aab208a5b`; regression tests `f1895f493fa43909811b9ab7aa6cdf7d13844c9e`; statistical validation note `1ff3f484324f8d6da2f8f30ab2040a6921f92f50`.


### Step 48 — Quade incomplete-block API behavior disclosure (2026-12-20)
- Further inspection of the exact pinned rStats.js v1.43.0 source and `docs/differences-from-r.md` identified a documented difference from R 4.5.2 for Quade matrix input containing an incomplete block (D0280). R 4.5.2 drops the incomplete block's values but retains the original block count in parts of the statistic and degrees of freedom; rStats.js recomputes using only retained complete blocks. The rStats.js behavior avoids the documented denominator inconsistency.
- Expanded the Quade method record and statistical validation note to disclose this behavior explicitly. Formula input still requires each block-treatment combination exactly once after missing-row handling. This is an API compatibility disclosure, not a claim that incomplete blocks are eligible for Quade.
- CI for the current docs/catalog commit is queued: run ID `50558924684`. The previous source/rule/test commit passed Node 27/27 and Chromium smoke; this latest run will recheck the current catalog state.
- Remaining: add dedicated edge-case tests for incomplete matrix rows, constant block ranges, and duplicate block-treatment cells; actual browser execution of Quade remains disabled until the exact integration is implemented.
- Commits: method record `cb92fc43038758bcc677d40824c8983ed2e3043c`; validation note `10fda7f0f2e67f6d5a204fd1254d0a642bb15074`.


### Step 49 — Incomplete-block regression guard and current CI recheck (2026-12-20)
- Added a regression test ensuring neither Friedman nor Quade is recommended when the confirmed design is incomplete; complete-block requirements remain hard eligibility conditions.
- Current CI run #26 completed successfully: Node.js suite **28/28 passed**, Chromium browser smoke passed; run ID `50558983718`, tested commit `3a03eb04d1cb457d2b6d722e4aab33f23e4a769c`.
- The statistical validation note's equations were also reformatted for clear Markdown rendering. Current statistical work documents the Quade interval-scale requirement, Friedman ordinal-scale fallback, the published Quade numerical reference, and the Quade incomplete-matrix API difference from R 4.5.2.
- Remaining statistical validation: actual rStats.js bundle execution is not yet wired; add automated edge-case tests for ties, constant block ranges, missing rows, duplicate block-treatment cells, and minimum dimensions before considering the Quade/Friedman work fully validated.
- Commits: incomplete-block regression test `3a03eb04d1cb457d2b6d722e4aab33f23e4a769c`; Quade incomplete-block API disclosure `cb92fc43038758bcc677d40824c8983ed2e3043c`; validation note formula cleanup `3f9daee3d317822b4293eda96074aa9d4510c3c9`.


### Step 50 — Explicit plan-revision gate for prespecified Quade on ordinal outcomes (2026-12-20)
- Identified a second safety issue in the ordinal-scale correction: automatically retaining Friedman when Quade had actually been prespecified would silently substitute a different procedure and could violate the analysis plan.
- Added an explicit bilingual question asking whether to amend the plan to Friedman. Until the user chooses `friedman`, a method-specific abstention suppresses Friedman; choosing `quade` or `unsure` keeps the navigator paused. Quade remains ineligible on ordinal outcomes regardless of the additive-block confirmation.
- Updated the ordinal/Quade scenario to expect abstention, and added regression tests for: no silent substitution, the plan-revision question, and Friedman becoming eligible only after explicit plan amendment. The prior additive-effects-not-supported scenario was changed to continuous scale so it tests additivity separately from the interval-scale gate.
- Current CI run #34: Node.js suite **29/29 passed**, Chromium smoke passed; run ID `50559256596`, tested commit `f638743267531c5e2db43c03d1dfe5a568b0ad92`.
- Latest catalog integrity check: 86 methods, 56 rules, 26 questions, 133 scenarios; no duplicate IDs and no unresolved method/question/scenario references. Quade remains `needs-integration` and is restricted to continuous/positive-continuous outcomes.
- Documentation now states that ordinal outcomes use Friedman only when no incompatible Quade plan is present, or after the user explicitly amends the plan; otherwise the navigator abstains.
- Commits: question `6da5dc6a1359a334a3df7504c2b94f8cb47acb37`; ask/abstain rules `327ac726a90c553f19e57f51f98ba1bade84b5ec`; scenario `cd7679e78d4de27ca387658ff6587dad74312eb6`; tests `de247d5e3816fae0a667cff7ab25bd1631865237`; isolated additivity fixture `f638743267531c5e2db43c03d1dfe5a568b0ad92`.
- Remaining: browser-test the new plan-revision interaction; broaden statistical simulations and verify actual rStats.js bundle outputs when the methods are integrated.


### Step 51 — Explicit plan-revision gate when Quade additivity is rejected (2026-12-20)
- Applied the same no-silent-substitution safeguard to a second Quade ineligibility path: if the user prespecified Quade but explicitly rejects the additive block-effects assumption, the navigator now asks whether to amend the plan to Friedman. Until the user explicitly chooses Friedman, Friedman is suppressed and the navigator abstains.
- Added a bilingual plan-revision question, ask/abstain rules, updated the scenario, and added three tests covering abstention, the follow-up question, and release of Friedman only after explicit plan amendment. The ordinal-scale and additive-assumption paths are now handled separately.
- CI run #42 passed: **31/31 Node tests**, 0 failures; Chromium browser smoke passed. Run ID `50559555728`, tested code commit `198737f2b8d204fd6d7da5d22846855ebe0cb94f`.
- Current catalog integrity: 86 methods, 58 rules, 27 questions, 133 scenarios; no duplicate IDs and no unresolved method/question/scenario references.
- Updated the Quade method record and statistical validation note to explain that Friedman is not an automatic substitute when a prespecified Quade procedure becomes ineligible because either measurement scale or additive-block assumption fails.
- Commits: additivity plan-revision question `e28e1dcc845ea023f156eac7d5eb13c7df3e0b45`; ask/abstain rules `935dc58485476c3cedc2ec81bc219b659d81866e`; scenario `8c66d5a9940016817db706ba51a8ad51999a3c26`; tests `198737f2b8d204fd6d7da5d22846855ebe0cb94f`; method record `10dd7ac1a4534e6cac956bfc6ca926e6cc61a5ff`; validation note `5d5ac7d505a55ddddae09cea606517591df4d3d6`.
- Remaining: browser-level exercise of the two new plan-revision questions; broader statistical simulation and actual method execution remain pending.


### Step 52 — Preserve abstention after an unsure plan-revision answer (2026-12-20)
- Found and fixed a follow-up edge case: the additivity-failure abstention originally matched only `requestedRankOmnibusProcedure = quade`. Because the plan-revision question allows an `unsure` answer, that response could have released Friedman accidentally. Both the ask and abstain rules now match `quade` or `unsure`.
- Added a regression test proving an unsure response keeps the abstention active. The ordinal-scale plan-revision path already used the same `quade` / `unsure` behavior.
- CI run #48 passed: **32/32 Node tests**, 0 failures; Chromium browser smoke passed. Run ID `50559740818`, tested commit `f44bc5b85e17a9068997c85836fdc57f9797f305`.
- Catalog integrity remains 86 methods, 58 rules, 27 questions, 133 scenarios; no duplicate IDs or unresolved references.
- Remaining: browser-level interaction tests for both plan-revision questions; broader simulation and actual rStats.js method execution remain pending.
- Commits: rule correction `3b5ad679da2f55cbc5439fe723275f1b9d0f4b06`; unsure-response test `f44bc5b85e17a9068997c85836fdc57f9797f305`.

### Step 53 — Browser verification of Quade plan-revision paths (2026-12-20)
- Extended the Playwright/Chromium smoke test with a synthetic long-format dataset containing four complete blocks and three conditions. It drives the actual Navigator UI through the ordinal-outcome / prespecified-Quade path and the interval-scale / rejected-additivity path.
- Both paths verify that an unsure response preserves abstention, Back returns to the plan-revision question, and Friedman becomes eligible only after the user explicitly amends the plan. Quade is not retained as a recommendation after the amendment.
- The browser test exposed a real routing gap: the rank-omnibus prespecification question was restricted to continuous outcomes, so an ordinal outcome could not record a prespecified Quade procedure and never reached its plan-revision gate. Expanded the ask rule to include ordinal outcomes and clarified that the question records the existing plan rather than asserting method suitability.
- Added a catalog regression test for the ordinal path (prespecification question → Quade answer → plan-revision question → abstention), and removed duplicate UI notices when a pending ask and an abstention carry the same explanation.
- Validation: GitHub Actions run [50560834661](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50560834661) passed on commit 5dc36e8d7574391a05112737f53bc6bcbad985aa; Node.js 22 suite **33/33 passed**, Chromium browser smoke passed, including both Quade plan-revision paths.
- Commits: rule correction aecf63d06f3d828eb43277d1170872094482e1cb; question clarification f0d34920b8b78274a455552fb2cb85fafe2e1fb2; catalog regression test ec982bbbd88e5bc2bc22d565d91caa20688f24ed; browser assertion b6366b016d3f396a12ddbc801cc75b4a3b7c9881; duplicate-notice fix fb529cc8a24172f54b5ef9edc32081088779bf64; complete scenario fixture 5dc36e8d7574391a05112737f53bc6bcbad985aa.
- Remaining browser QA is still broader than these focused cases: dataset-edit reset, Back/Restart across the general flow, retry after forced catalog-load failure, narrow viewport/accessibility, legacy worksheets, static-hosting subpaths, and network-upload auditing remain unchecked. Statistical method execution remains disabled until each method's exact API and numerical behavior are independently verified.

### Step 54 — Dataset-edit profile refresh and stale-answer reset in Chromium (2026-12-20)
- Extended the Playwright smoke flow after CSV import: answer the first Navigator question, switch to the Data worksheet, edit a score cell, then reopen Navigator.
- Verified that the score profile row changes after the edit and the Navigator returns to its first intake question rather than retaining the previous answer or stale question sequence.
- Exercised Restart after answering the first question and verified that the Navigator returns to the initial purpose question.
- Validation: GitHub Actions run [50560975428](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50560975428) passed on commit 13fdf18e56263465cdd31f6abe097f528b97c13f; Node.js 22 suite **33/33 passed**, Chromium smoke passed for CSV refresh, cell-edit refresh/reset, Restart, and both Quade plan-revision paths.
- Scope limitation: the test confirms profile refresh and answer reset, not exact agreement of every descriptive statistic or absence of network upload. The upload audit, full numeric-profile comparison, retry failure/recovery, accessibility, legacy worksheet, and static-hosting subpath checks remain pending.

### Step 55 — Browser request audit for CSV data egress (2026-12-20)
- Added a unique local-only sentinel value to the CSV fixture and recorded every browser request made by the app page.
- The smoke test fails on any non-GET/HEAD/OPTIONS request, or if the sentinel appears in a request URL or body. The import, profile refresh, cell edit, and Navigator interactions completed with an empty audit result.
- Validation: GitHub Actions run [50561107361](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50561107361) passed on commit d6c79b8ca1663cda09e7f4480af9e3c02a46fe80; Node.js 22 suite **33/33 passed**, Chromium smoke and the request audit passed.
- Scope limitation: this is a browser-request audit for the tested workflow and sentinel. It is not a formal security audit of all browser APIs, extensions, browser telemetry, every possible serialization/encoding, or future application code paths.

### Step 56 — GitHub Pages repository-subpath browser validation (2026-12-20)
- Updated the smoke-test server to map both the root path and the repository path `/rStats-Studio/` to the same static files, matching GitHub Pages deployment semantics.
- Ran the full Navigator browser smoke suite under `/rStats-Studio/`, including module imports, catalog JSON loading, CSV import, profile refresh, cell edits, Restart, Quade plan-revision flows, and the CSV request audit.
- Validation: GitHub Actions run [50561220874](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50561220874) passed on commit 49c4554cc85c314bd537e08b21798301e7355486. The earlier root-path run [50560975428](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50560975428) also passed.
- Remaining static-hosting work: simulate a failed catalog fetch and verify the retry/recovery path; this test has not yet been run.

### Step 57 — Catalog-load failure and Retry recovery in Chromium (2026-12-20)
- Added a Playwright route interception that aborts the question-catalog JSON request while allowing the app and other static resources to load.
- Verified the Navigator displays a recoverable error and does not render a question or shortlist from incomplete catalog data. Removed the interception, activated Retry, and verified the initial question loads successfully.
- Validation: GitHub Actions run [50561363665](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50561363665) passed on commit 244e137694c115bcea3e59882ccf954fc7f766aa; Node.js suite and full Chromium smoke passed, including retry recovery, repository-subpath loading, CSV request audit, cell-edit reset, and both Quade plan-revision flows.

### Step 58 — Responsive layout and initial-control accessibility checks (2026-12-20)
- Added Chromium checks at 320, 390, 768, and 1440 CSS-pixel viewport widths. Each viewport loads the Navigator under the GitHub Pages repository subpath and checks document/body width, initial select visibility, and its associated visible label.
- The 320px test initially exposed horizontal overflow caused by the three-column numeric-distribution row (fixed minimum column widths). Changed the mobile layout to stack distribution labels, histograms, and ranges vertically, and reduced narrow-screen profile/card padding.
- Validation: GitHub Actions run [50561578168](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50561578168) passed on commit 6b4e95a08aff320a75a3ed58d3d56b4cb517b03a; Node.js suite **33/33 passed**, Chromium responsive checks passed at all four widths with no horizontal page overflow or clipped/unlabelled initial controls. Existing Quade, Retry, subpath, CSV, and request-audit tests also passed.
- Scope limitation: this is a focused layout and initial-form-label check, not a complete WCAG audit, screen-reader test, keyboard-only workflow audit, or color-contrast certification.

### Step 59 — Focused keyboard interaction and focus-visibility check (2026-12-20)
- Added a Chromium keyboard-only smoke sequence: first Tab focuses the skip link; Enter moves focus to main content; Enter activates Navigator; ArrowDown selects an answer; Tab moves to Continue; Enter submits the answer.
- Verified the Continue button has a visible keyboard focus indicator, the Navigator question container exposes a polite live region, and the next question appears after keyboard submission.
- Validation: GitHub Actions run [50561748634](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50561748634) passed on commit f38b4b0c1bd8a2acdd779c77c206c9868b3fb899; Node.js suite and full Chromium smoke passed, including responsive widths, catalog Retry, subpath, CSV request audit, and Quade plan-revision flows.
- Scope limitation: this is a focused keyboard smoke test, not full keyboard-only coverage of every worksheet/question, a screen-reader test, or a WCAG conformance audit.

### Step 60 — Existing worksheet regression smoke (2026-12-20)
- Added Chromium coverage for the seven non-Navigator worksheets: Descriptives, T-Tests, ANOVA, Nonparametric, Correlation, Regression, and Frequencies.
- Each worksheet was opened with the existing sample data, its analysis action was invoked, and the test verified that a non-empty result rendered without a UI error.
- Validation: GitHub Actions run [50561852859](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50561852859) passed on commit 3c220a3112d0bdd7a4557cff2f361ca76a527d8a; Node.js suite and full Chromium smoke passed, including all seven legacy worksheets.
- Scope limitation: this checks worksheet availability and rendering only. It does not validate the numerical correctness of those analyses or their edge-case behavior.

### Step 61 — Exact dataset-profile statistic assertions (2026-12-20)
- Strengthened the CSV browser fixture from change-detection only to exact assertions: for score values 10, 20, 30, valid count = 3, missing count = 0, unique count = 3, and mean = 20.
- After editing the first score to 100, 20, 30, the refreshed profile mean must equal 50. The test fails with the full profile row if any expected value differs.
- Validation: GitHub Actions run [50561963048](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50561963048) passed on commit c8cb2e843b53593ace892acddd699ef65ec086fc; Node.js suite **33/33 passed**, and the complete Chromium suite passed.

### Step 62 — Explicit ordinal category-order confirmation (2026-12-20)
- Added an intake question for ordinal outcomes requiring the user to enter every observed level exactly once in scientifically justified order, separated by `>`, and explicitly confirm that order.
- The answer handler validates the entered values as an exact permutation of the observed levels and stores the typed observed values in order. It does not infer order from first appearance in the dataset.
- An invalid, negative, or unsure response sets the order as unconfirmed and triggers a global hard abstention, preventing all ordinal-method recommendations until the order is confirmed.
- Updated ordinal decision scenarios to state their category-order confirmation explicitly. Also strengthened the Quade incompatibility abstentions for ordinal outcomes and non-additive block effects into global hard stops, preventing any alternative method from being silently substituted.
- Validation: GitHub Actions run [50562707925](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50562707925) passed on commit da9346176f51de7d752028057ac7b4e1b7e492ca; Node.js suite **34/34 passed**, Chromium confirmed the valid ordinal-order Quade flow and the unsure-order global abstention, plus all existing browser smoke cases.

### Step 63 — Data-profile-driven option filtering and numeric-code ambiguity (2026-12-20)
- Strengthened the complete-block browser scenario to assert the exact observed option sets. The primary-outcome list includes the small-integer score column with its provisional unknown scale, valid count, and level count, while excluding the repeated-unit identifier.
- Verified the measurement-scale selector offers unknown, continuous, nominal, and ordinal interpretations for the ambiguous numeric codes; the user must explicitly choose and confirm ordinal.
- Verified the group selector offers the observed condition column but excludes the selected outcome and unit identifier. The paired-unit selector offers the repeated subject identifier with a verification cue and excludes the outcome/group columns.
- Validation: GitHub Actions run [50562839161](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50562839161) passed on commit 477e1f3cbc35f08b1f19b60d704875bf6253be0e; Node.js suite **34/34 passed** and the complete Chromium smoke passed.

### Step 64 — One-sample binary event-level confirmation (2026-12-20)
- Expanded the dependence-confirmation question to include one-sample designs. The user must explicitly confirm whether observations are independent units before one-sample proportion inference.
- Added an end-to-end Chromium scenario with eight binary observations coded 0/1. It confirms the binary outcome, selects a one-sample reference design and proportion estimand, confirms independent units, enters p0 = 0.5, and then receives the event-level question with the two observed values.
- The test deliberately selects **0** as the event/success level and verifies the exact one-sample binomial method is released. The system does not assume that 1 or the larger code is the event.
- Added catalog regression tests for the one-sample dependence question and for the event-level options resolved from observed values.
- Validation: GitHub Actions run [50563081464](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50563081464) passed on commit 631710ddc579db0213ef13cf44f655b9aa51e107; Node.js suite **36/36 passed**, Chromium full smoke passed.

### Step 65 — Uncertain binary event-level abstention (2026-12-20)
- Extended the one-sample binary browser scenario with a second run in which the user selects Not sure at the event/success-level question.
- Verified that the unresolved event level remains visible as a pending issue and no one-sample proportion method is recommended. The app does not silently default to 1 or to the larger observed value.
- Validation: GitHub Actions run [50563200934](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50563200934) passed on commit 5476bb110cf1ffdbe3d654285fdef6b9ea718b43; Node.js suite and full Chromium smoke passed, including both explicit event-level selection and Not sure abstention.

### Step 66 — Recommendation evidence and execution-status presentation (2026-12-20)
- Added browser assertions for the one-sample exact-binomial recommendation card. The card must display the estimand, rationale, eligibility conditions, assumptions, cautions, verified references, and implementation status.
- Verified the source evidence link is present and the method's `needs-integration` status is shown as not yet integrated. The card exposes no Run/execute button.
- Validation: GitHub Actions run [50563445395](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50563445395) passed on commit e7b9521e669e42633e745a789ab851d01d28b96f; Node.js suite **36/36 passed**, full Chromium smoke passed.
- Scope limitation: this is a focused rendering/execution-gating check for the exact-binomial method card, not a completeness audit of every method record or a numerical validation of the underlying statistical API.

### Step 67 — Profile-driven first question and storage-type labels (2026-12-20)
- Verified the first research-purpose question is filtered from the loaded profile: the default dataset exposes prediction because it has multiple numeric columns, while diagnostic-accuracy analysis is omitted because the required binary columns are absent.
- Updated column option labels to show both storage type and inferred measurement type, plus valid count and observed level count (for example, `score (number; unknown; n=12; levels=5)`).
- Browser assertions now verify the primary outcome, group, paired-unit ID, and binary event option labels include the correct storage/measurement metadata and exclude ineligible columns.
- Validation: GitHub Actions run [50563707589](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50563707589) passed on commit 6be61daade4a5334ec5fd19b3488290504cac31c; Node.js suite **36/36 passed**, full Chromium smoke passed.

### Step 68 — Public API provenance separated from Studio execution status (2026-12-20)
- Audited all 86 method records against the pinned rStats.js `v1.43.0` package metadata and public entry modules (`root`, `tests`, `regression`, and `mixed`). All 45 unique pinned source paths exist in the tag tree, and each method's declared export symbol(s) are present in its corresponding public entrypoint.
- Added explicit metadata to every method: `apiAvailability: verified-public-export` and `studioExecutionStatus: not-integrated`. Kept the existing `status: needs-integration` field as a compatibility marker.
- Tightened the execution gate: a method is runnable only when the public export is verified, Studio execution is explicitly `implemented-and-verified`, the legacy implementation status is `implemented`, and the method is not on the explicit non-runnable list.
- The recommendation card now displays the public API verification, pinned rStats.js version/export, and Studio integration status as separate facts. All 86 methods are currently marked not integrated; **zero methods are runnable**.
- Validation: Node.js run [50564185773](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50564185773) passed **37/37**; Chromium run [50564157514](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50564157514) passed, including status display and absence of an execution button.
- Remaining work: source-path/export presence is checked, but the complete argument-contract and numerical-result audit is not yet complete. No method should be enabled for execution before that audit and an independent Studio integration test.

### Step 69 — Expandable pinned API contract on recommendation cards (2026-12-20)
- Added a separate expandable Public API / argument contract section to every method card, sourced from the pinned method-knowledge record. This keeps suitability, public API provenance, Studio execution status, and the documented call contract distinct.
- Chromium opened the exact-binomial card's contract and verified the documented `binomTest(successes, trials, { p: p0 })` form and reference-probability parameter are visible alongside the pinned export/version and verified source link.
- Validation: GitHub Actions run [50564412974](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50564412974) passed on commit 06a3ae949244db8fe94f50f454d7b2b50ba21c10; Node.js suite **37/37 passed**, Chromium full smoke passed.
- Scope limitation: exposing the documented contract is not equivalent to independently auditing every argument, default, alias, and edge case. That audit remains required before integration.

### Step 70 — Reconcile catalog counts and reference integrity (2026-12-20)
- Re-fetched the four versioned catalogs from `feature/statistical-method-navigator` and recalculated their counts: 86 methods, 59 rules, 28 questions, and 133 scenarios.
- Checked duplicate IDs across all four catalogs: zero.
- Checked rule references: zero unresolved method/question references; all 18 `ask` rules resolve to question IDs (17 distinct question IDs; one question is targeted by two rules).
- Checked structured scenario method/question references: zero unresolved IDs in the ID-valued fields. The scenario set references 110 distinct methods across its inclusion/exclusion/primary expectations.
- Direct method linkage remains 32 of 86; the other 54 records are knowledge-only. All 86 implementation records remain `not-integrated`, so no Navigator method is currently executable.
- Reconciled the stale catalog counts in `PLAN.md`. The recorded CI checkpoint at commit `6cdc2b1474f0b92856df0444d6672438825fcc16` (run [50559949642](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50559949642)) passed the Node and Chromium jobs.
- Scope: this is a catalog/reference integrity audit, not a review of the scientific correctness of every rule or a numerical validation of all 86 methods.
- Commit: `712c352484f87672c3794324c2232e11680c694b`.

### Step 71 — Profile-driven categorical-association intake and design routing (2026-12-20)
- Added a distinct `association` research purpose only when the loaded profile contains at least two usable nominal/binary columns.
- Added sequential, profile-derived selection of two distinct categorical columns. The second selector excludes the first selected column; profile facts (category counts and measurement types) are synchronized into the study context.
- Added explicit confirmation of independent, paired, repeated, clustered, nested, or time-dependent observations. The profile alone is not treated as proof of independence.
- Added a 2×2 sampling-framework question that distinguishes conditional inference on both margins from two independent binomial samples with group sizes fixed by design.
- Added rule paths for Pearson chi-square (general tables beyond 2×2), Fisher exact (explicit conditional 2×2 framework), Boschloo unconditional exact (independent-binomial 2×2 framework), and McNemar (confirmed paired binary measurements). Unknown/unsupported dependence produces a hard abstention.
- Added four decision scenarios for Fisher, Boschloo, paired binary, and clustered-abstention cases.
- Added unit tests for candidate filtering, distinct variable selection, question progression, and method routing from the live JSON rule/method catalogs.
- Validation: pending CI after this commit. All four methods remain marked `not-integrated`; this step adds recommendations only and does not enable execution.
- Commits: engine `67da381f5042bcf769912f7fc351be82704e1da5`; questions `77c9a6025499c25f385d8af22769f81fb622bdfa`; rules `934d95477390579d14d176ac572e86efa7cf0178`; tests `8535930f07cf4398567a2129a481df100db5d379`; scenarios `6a37d5e3f6714622684caae4b1b7a28310e11ea7`.

### Step 72 — Browser coverage and plan update (2026-12-20)
- Extended the Chromium smoke test with real CSV-imported categorical datasets and UI-driven answers for four paths: conditional Fisher, independent-binomial Boschloo, general Pearson contingency tables, and paired-binary McNemar.
- The smoke assertions also check that Fisher and Boschloo are not incorrectly interchanged and that independent-table methods are not offered for paired binary data.
- Updated `PLAN.md` with the dedicated profile-driven association path and its explicit abstention conditions.
- Node unit tests and the earlier browser smoke job passed on commit `6a37d5e3f6714622684caae4b1b7a28310e11ea7`; the expanded browser suite is running on commit `8cba0c4cfeff398d4036ff7cb096916fc6ea9b07` (workflow run [50567740842](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50567740842)).
- Plan commit: `a676d3a406f88382e300d60a880500ca8e667ce5`. Browser test commit: `8cba0c4cfeff398d4036ff7cb096916fc6ea9b07`.
- Final status: pending expanded Chromium result and catalog integrity re-check.

### Step 73 — Require verifiable row-level pairs before McNemar (2026-12-20)
- Review of the paired-binary path identified a missing prerequisite: confirming that the study is paired does not prove that the two selected columns are matched row-by-row to the same unit.
- Added a dedicated question requiring explicit confirmation that each row contains both measurements from the same observational unit; row order alone is explicitly rejected as evidence of matching.
- Tightened the McNemar rule to require `pairedRecordsConfirmed === true`; otherwise a hard abstention suppresses the recommendation.
- Updated the paired scenario, unit test, and browser flow to cover the additional gate.
- Commits: question `7f374b8a8e5c588c61b6529337ae1787ee0ae8e2`; rule `de2b4f23254eab8c023152c7bc29db20bf94f9cf`; test `801e80a2a70f6fb965c7d624e6bb83f04e197b0f`; browser `124be56f1ed4fed06810be07e315c8f1432647a4`; scenario `883d57bd1ad1c2fa2e86e6556766203319b536a2`.
- Expanded Chromium validation is pending on the latest branch commit.

### Step 74 — Stabilize browser test data-profile timing (2026-12-20)
- The first expanded browser run exposed a test-harness race: the new CSV scenario attempted to select the association purpose before the imported dataset profile had refreshed. The Node test suite passed; the browser flow failed at the first purpose selection.
- Added an explicit wait for the expected 8-row / 2-column data shape and the refreshed two-column profile before starting the question flow. Added a clearer option-mismatch diagnostic to the shared browser helper.
- This is a test synchronization correction, not a change to the Navigator's recommendation logic.
- Latest validation run for the CSV-profile wait is [50568008666](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50568008666); Node tests passed and Chromium installation/browser smoke are in progress.
- Plan catalog-count update: `7d6d6584093d46b6fa1291a419cc68f99ee617b2`; CSV-profile wait: `f9af12d0d136d4f61d1236f45f958f291a52193f`.

### Step 75 — Abstain when the 2×2 sampling framework is unknown (2026-12-20)
- Added a hard abstention for independent 2×2 tables when the user cannot establish the sampling/inferential framework. The Navigator does not silently fall through to Fisher or Boschloo.
- Added a matching scenario and unit test; expanded the browser flow to check the unknown-framework abstention.
- The prior browser attempt showed that the CSV import harness was not waiting for a reliably active data sheet. The helper now explicitly activates the Data sheet before importing the file, then waits for the 8-row / 2-column shape and refreshed profile.
- Commits: rule `557f18e62d3ccc741b779eaded46289424e77e48`; test `b19d39508a36d018dc008619c1d9181847b99912`; scenario `74ddb7e04e5102d7b550915d9ecf18d22c9fdf10`; browser import fix `74d4ec05c7f1bb862a481f4bc7dcff2a28791b99`; browser abstention check `391842016d460ef521e6c9a99e830401cacf6831`; plan `e62d15bb5732b91ec84d4bba0dfd264292807189`.
- Validation: Node suite has passed on the previous commit; expanded Chromium suite with explicit data-sheet activation and unknown-framework assertion is pending.

### Step 76 — Complete categorical-association browser verification (2026-12-20)
- Diagnosed the remaining CSV smoke failure: the newly authored fixture strings contained literal backslash-n sequences, so the CSV parser correctly saw a single line and rejected the file. Corrected the fixtures to use actual newline escapes; the test now waits for the imported filename and reports parser dialogs on failure.
- GitHub Actions run [50568784939](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50568784939) completed successfully:
  - `npm test`: passed.
  - Playwright / Chromium browser smoke: passed.
  - Browser routing checks passed for conditional Fisher, independent-binomial Boschloo, general Pearson, paired-binary McNemar, and hard abstention for unknown 2×2 sampling framework.
  - Existing Quade, ordinal abstention, retry, responsive, keyboard, legacy worksheet, one-sample binary, and no-upload checks also passed.
- The paired-binary path additionally requires explicit row-level matching confirmation; the 2×2 unknown-framework path hard-abstains. All four statistical methods remain non-runnable pending a separate verified execution integration.
- Final catalog integrity re-check: 86 methods, 66 rules, 33 questions, 138 scenarios; no duplicate IDs, unresolved rule references, or unresolved scenario ID references.
- Validation commit: `7b49b1530c38b6b21a85362c7141106c5845b5c8`; full passing run: `50568784939`.

### Step 77 — Confirm group/outcome roles for Boschloo (2026-12-20)
- Identified that the independent-binomial framework alone does not establish which selected binary variable is the group and which is the event outcome. Added a profile-derived question that offers only the two previously selected variables.
- The engine now derives the other selected column as the binary outcome only after the user identifies the group variable. Boschloo's rule requires both role bindings; a hard abstention prevents recommendation while roles are unresolved.
- Updated the Boschloo method record's required context and its scenario fixture.
- Added unit tests for role selection, derived outcome binding, and abstention without roles. Updated the Chromium flow to select the group column explicitly.
- Catalog counts: 86 methods, 67 rules, 34 questions, 138 scenarios. Integrity audit: no duplicate IDs or unresolved rule/scenario ID references.
- Validation: GitHub Actions run [50569000928](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50569000928) passed Node tests and Chromium browser smoke, including the Boschloo path.
- Commits: engine `fc8c2c95583e661dc66ac811ad9a1515cc9acb28`; question `4be91e586c69447cb89cdae73617743e4dcf8627`; rule `c417f0bdee1e3dc71ad17d96e62b24943aadf15f`; tests `2f145f984fac80eeafa580784d84448f5263ecef`; scenario `5e681b680458e280f17a89c5c56b1d72677cb024`; browser `6a0675784a59b16ec2f60eb415197d66f75cce35`; method record `aa1ac8a2ca5e37c4845c026901e3650ce2ce8986`; plan `9000e81fd0f7b1c1e824e943696c3058e5863684`.

### Step 78 — Audit Cramér's V availability before promising an effect size (2026-12-20)
- Checked the pinned rStats.js v1.43.0 package export map and public declaration files for the root package, tests entry, and descriptive entry.
- No public Cramér's V export is present in those declaration surfaces. Recorded this as an upstream capability gap in the Pearson method knowledge and plan.
- The Navigator will not hand-code Cramér's V in Studio or present it as a computed output until a separately tested public rStats.js implementation exists. This preserves the project rule that statistical calculations belong in rStats.js.
- Commits: method knowledge `18dc21ad482c4f5391caf2f18f06fa4d7e26c5a4`; plan `c266a2be058b9e01ec5248def621fba44986e588`.

### Step 79 — Cover no-data, all-missing, and positive-continuous boundaries (2026-12-20)
- Added dataset-profile unit coverage for zero-row and all-missing columns; all remain unclassified with no invented levels or numeric summaries.
- Added browser checks for header-only CSV rejection without replacing the active dataset, all-missing outcome suppression of hypothesis testing, and explicit positive-continuous scale confirmation.
- Existing browser checks continue to cover binary event-level confirmation and ordinal category-order confirmation.
- Validation: GitHub Actions run [50569376578](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50569376578) passed Node.js tests and the full Chromium browser smoke suite.
- Commit: browser and dataset-profile tests `43f3017004540e9729bc17e960300f44f4bcd115`; this log update follows.

### Step 80 — Integrate the first verified calculation: Pearson chi-square (2026-12-20)
- Added `navigator/method-execution.js` as a narrow adapter. It only maps category labels to strings and missing values to `null`; all contingency counts, expected counts, statistic, degrees of freedom, p-value, residuals, and warnings come from rStats.js.
- Imported the pinned `chisqTest` export from rStats.js v1.43.0's `tests` entry. Corrected the Pearson method record's entry and execution status; it is now the only method marked `implemented-and-verified`.
- Added a guarded “Run on current data” action for the Pearson recommendation and a result view for statistic, df, p-value, observed counts, and expected counts. Results are cleared when answers/data change or the Navigator is restarted.
- Added adapter unit tests and a browser numerical fixture. The 2×3 table reference is X-squared = 18, df = 2, p ≈ 0.0001234098, expected counts 12.5 and 5. This avoids sparse expected counts below 5.
- Updated catalog metadata tests to allow only Pearson as integrated; Fisher, Boschloo, McNemar, and the other 82 methods remain non-runnable.
- Initial CI run [50569753056](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50569753056) caught and fixed the stale catalog test expectation. Node and browser checks then passed on run [50569753056](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50569753056).
- Strengthened the browser assertion to verify expected counts and added an explicit numeric success log; final validation run [50569873598](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50569873598) passed Node.js tests and Chromium browser smoke. The browser log confirms X-squared = 18, df = 2, p ≈ 0.0001234098, and expected counts 12.5 and 5.

### Step 81 — Finalize Pearson execution verification (2026-12-20)
- Final workflow run [50569873598](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50569873598) passed all 46 Node tests and the complete Chromium smoke suite.
- Browser log explicitly confirms the Pearson numerical reference: X-squared = 18, df = 2, p ≈ 0.0001234098, expected counts include 12.5 and 5.
- Final catalog audit: 86 methods, 67 rules, 34 questions, 138 scenarios; zero duplicate IDs and zero unresolved rule/scenario references.
- Execution status: exactly one runnable method (`pearson-chi-square-independence`); 85 remain `not-integrated`.
- Commits: stronger numerical browser assertion `c2e90ced76a2e58daab969597582729efc765647`; log formatting `e0e1e7dfff85e1749ec187d97ea8ae83d34e02c8`; Plan update `219a9d4aef2a5ceeb6642672c52179ffd16ff457`.

### Step 82 — Integrate and verify Fisher's exact test (2026-12-20)
- Added `buildContingencyTable` and `executeFisherExact` to the execution adapter. The adapter only removes incomplete pairs, normalizes category labels, and builds the observed 2×2 count table; exact inference remains entirely in rStats.js.
- Imported `fisherTest` from the pinned rStats.js v1.43.0 `tests` entry with explicit two-sided alternative and 95% confidence interval.
- Added a guarded run button and result view for the conditional odds-ratio estimate, confidence interval, p-value, and observed counts. The Fisher route is only runnable after explicit conditional-on-both-margins selection.
- Added unit tests for complete-pair table construction, deterministic level ordering, missing-pair omission, and API delegation. Browser fixture [[9, 1], [3, 11]] verifies two-sided p ≈ 0.0027594562 and displays the odds-ratio estimate and 95% interval.
- Updated the catalog status test: Pearson and Fisher are integrated; Boschloo, McNemar, and the remaining methods remain non-runnable.
- Validation: GitHub Actions run [50570150737](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50570150737) passed Node.js tests and Chromium browser smoke. The browser log explicitly confirms both Fisher and Pearson numerical references.
- Commits: adapter `1bd877c217244510731eb8002ed56a83b04f3c54`; adapter tests `8c44fa091e9e81509d6a2c7409ae949f5f5a592e`; UI `15e247a73d1268f1d6e71d7262ae34c67c4569bb`; method metadata `838fc10b7b54db91b2d4b394b4830e4590e41605`; catalog test `069f65504fc35d6487233a1ba1f90c95c6dbe916`; browser test `06506b3c7d7b175172914809bb091e7be68c49f1`; Plan `e8fbdfa40c68f20cc1e167240428bb6e14cbe167`.

### Step 83 — Reconcile method execution status after Fisher integration (2026-12-20)
- Final catalog audit: 86 methods, 67 rules, 34 questions, 138 scenarios; zero duplicate IDs and zero unresolved rule/scenario references.
- Exactly two methods are now runnable: `pearson-chi-square-independence` and `fisher-exact-conditional-2x2`. The remaining 84 stay `not-integrated`.
- Fisher's numerical browser reference and the prior Pearson numerical reference both passed in workflow [50570150737](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50570150737).
- Updated `PLAN.md` to distinguish the two integrated methods from the still recommendation-only Boschloo and McNemar paths.
- Plan reconciliation commit: `50b90b65392a6acc60bc08f862906f30619a63b9`.

### Step 84 — Require an explicit event level for Boschloo (2026-12-20)
- Audited the rStats.js v1.43.0 Boschloo API: its 2×2 input treats the first outcome column as the event count. The selected group variable alone is therefore insufficient to orient the table safely.
- Added a profile-derived event/success-level question after group/outcome role selection. The question offers only observed levels from the selected binary outcome.
- Boschloo's recommendation now requires the event level; a hard abstention prevents fallback to the sorted first category when the level is unknown.
- Updated the Boschloo method knowledge and scenario; added engine tests for level candidates, answer binding, and abstention when the event level is missing. Browser smoke now answers both group and event-role questions.
- Catalog counts: 86 methods, 68 rules, 35 questions, 138 scenarios. Pearson and Fisher remain the only runnable methods; Boschloo remains recommendation-only pending independent numerical verification and execution tests.
- Commits: engine `8dc1338f30ee3e479e652da4c7ac7956440b7fba`; question `c641aadb1d32b092980ef61b1df22a26523d10ce`; rules `d92b7dfb7220fa2641e93ea224625098910264c2`; method record `46490973904f5cdade417ed09cad7b3935b5a5a9`; scenario `a55ada016339f8518383b1e485b2b9e529317ea0`; tests `66c81cbd732ee2baff50fabd80f31dbacbd287c4`; browser `2e03d5c7d5d3302df78b30a9723cd956b58497b1`; plan `1eb44db1177253eb2b08c6b115915de089effc27`.

### Step 85 — Fix Boschloo hypothesis orientation completely (2026-12-20)
- Added two additional intake questions: explicit reference/first group and the prespecified alternative relative to that group (two-sided, lower, or higher event proportion).
- Added profile-derived group-level options and hard abstentions for unresolved reference group or alternative. The Boschloo rule now requires group, outcome, event level, reference group, and alternative.
- Updated the Boschloo method record and scenario to capture the complete directional hypothesis. Browser smoke now answers the full sequence.
- Catalog counts: 86 methods, 70 rules, 37 questions, 138 scenarios. Boschloo remains recommendation-only until its exact numerical behavior is independently validated; Pearson and Fisher are the only runnable methods.
- The prior event-level-only browser run [50570480015](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50570480015) passed Node and Chromium. The expanded reference-group/alternative flow passed in run [50570831121](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50570831121).
- Commits: group-level engine helper `3663f20bd83078c82d919862b4b7fad95272db6d`; questions `0586ce68946a5c399d24ae271f8705d36e256f01`; rules `82e0d2ee00d8b5ba17c073e2fabb430a7c270a46`; method record `209337d43b57da8fb9d40f8a60f64daee743be7d`; scenario `4a0e0bddf4728370c0b6fc39683e2e44f046fd29`; tests `98093d06254ee4710b68d246a62904548731a8de`; browser `c4e6810424779c59d24b68792508d4c8d0e2e127`; plan `4d267878caf014d3abeb355817fc9efb1149a35b`.

- Test-fixture correction: the first CI run [50570632863](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50570632863) caught an inconsistent unit fixture (the group variable's observed levels were still `no/yes`, while the reference-group assertion expected `A/B`). The fixture now explicitly uses group levels `A/B` and outcome levels `no/yes`; rerun [50570765436](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50570765436) is in progress.

- Follow-up fixture correction: run [50570765436](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50570765436) still exposed the old fixture block in the branch. Replaced the complete fixture explicitly so the selected exposure column has levels `A/B` and the response column has levels `no/yes` (commit `dd6b99ed43b2da7b35b28732c6a0f86f91b42293`). Final run [50570831121](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50570831121) passed all Node tests and Chromium smoke; the browser log confirms the complete Boschloo group/event/reference/alternative question flow.

### Step 86 — Integrate and verify Boschloo unconditional exact test (2026-12-20)
- Added `executeBoschloo` to the execution adapter. It reorders the 2×2 table from the user's confirmed group, event, reference-group, and alternative selections; the adapter performs no inferential calculations.
- Delegated the test to rStats.js v1.43.0 `tests.boschlooTest` with explicit `tsmethod: "square"`. The UI displays p-value, test statistic, difference in proportions, nuisance parameter, and the role-ordered observed table.
- Added adapter unit tests for role-based row/column ordering and invalid roles. Added a browser test using the documented `Exact::exact.test` reference table [[3, 7], [8, 2]], alternative `less`; the observed p-value was 0.020694732666015625.
- GitHub Actions run [50571084323](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50571084323) passed Node tests and Chromium smoke. The browser log explicitly confirms the Boschloo reference p-value along with the Fisher and Pearson numeric references.
- Final catalog audit: 86 methods, 70 rules, 37 questions, 138 scenarios; zero duplicate IDs and zero unresolved rule/scenario references. Exactly three methods are runnable (Pearson, Fisher, Boschloo); 83 remain `not-integrated`.
- Commits: adapter `cb0d12d49940c73f457f608446b2c4a0cb0147ba`; adapter tests `817f1a5505ce7b28c16adc446cc1a67cf44f1372`; UI `82e8f310a7869ff83571ea7792a001ee80fc6aed`; method metadata `f4d6973a27f1e8a6d12d694e85b94e49e6648564`; catalog test `29f0b33e103237c4f205782e070e56111f594a7d`; browser `f14252747217e5a730066749f41f3c06fb03353c`; result display `2111a26f2286cad73504f294e745e83670ade39f`; plan `d3e2d9864855997c23f464a697c0e1095ef8ac64`.

### Step 86 — Final Boschloo execution validation (2026-12-20)
- Final workflow run [50571084323](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50571084323) passed Node tests and Chromium smoke.
- Browser log confirms the documented rStats.js/Exact reference: Boschloo's one-sided `less` p-value is `0.020694732666015625` for [[3, 7], [8, 2]]. Pearson and Fisher numerical browser references also passed.
- Exactly three methods are runnable (Pearson, Fisher, Boschloo); 83 remain non-runnable. Catalog integrity remains clean: 86 methods, 70 rules, 37 questions, 138 scenarios, no duplicate IDs or unresolved references.
- This run verifies the role-ordered execution path and numerical reference; no other method was enabled.

### Step 87 — Integrate and verify McNemar paired-binary execution (2026-12-20)
- Added a profile-derived category-alignment check and questions confirming that both paired columns use the same two labels/meanings, which column is baseline, and which category is positive. The engine derives follow-up from the selected baseline column.
- Added hard abstentions for mismatched category sets, unconfirmed category meaning, missing baseline/follow-up orientation, or unknown positive category. The McNemar rule requires every confirmation.
- Added `executeMcNemar` to the execution adapter. It validates aligned levels, prepares the observed table/discordant-pair count for display, and delegates the continuity-corrected statistic and p-value to rStats.js v1.43.0 `tests.mcnemarTest`.
- Added unit tests for category alignment, missing pairs, and API delegation. Chromium fixture [[794, 86], [150, 570]] verifies corrected X-squared = 16.81779661016949, df = 1, p ≈ 0.0000411456.
- GitHub Actions run [50571687504](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50571687504) passed Node tests and Chromium smoke. Browser logs confirm McNemar, Boschloo, Pearson, and Fisher numeric references.
- Catalog audit: 86 methods, 74 rules, 40 questions, 138 scenarios; exactly four runnable methods (Pearson, Fisher, Boschloo, McNemar), 82 remain `not-integrated`. No duplicate IDs or unresolved rule/scenario references were found.
- Key commits: adapter `997c4cdc62bfc1a69673e7637ec16461d7c32b41`; adapter tests `d8746daafbe781ca38fcc703b091eb3534ac1d65`; UI `247c6cbcb63da6af2a14170cb8873554269cddec`; method metadata `9ccb9507feb8b6fe8677c95fbcda1233ad756e9b`; catalog test `86a8c5cc994ac01e60ada572371c49fbaf59f959`; browser `90ba23cdc8fdbae070b41d3ed732fd21ee97b8f4`; final Node assertion fixes `5426b51020829186ae004c617bbb438f013094e0`; Plan `bd1aad986cbe4964f42085387fc981c9646cf2a6`.

### Step 88 — Integrate and verify exact conditional McNemar (2026-12-20)
- Added an exact conditional McNemar candidate alongside the asymptotic McNemar test. It uses the same confirmed paired-category, baseline/follow-up, and positive-level roles.
- The adapter derives only the discordant cells: negative→positive `b` and positive→negative `c`; it calls rStats.js v1.43.0 `tests.binomTest(b, b+c, { p: 0.5, alternative: "two.sided", confLevel: 0.95 })`. Concordant pairs are excluded.
- The UI displays the exact p-value, conditional directional fraction, Clopper–Pearson interval, b/c counts, and observed table, with an explicit warning that the interval is not for the marginal risk difference.
- Browser reference: b=86, c=150, n=236; exact p ≈ 0.0000371594. GitHub Actions run [50572179849](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50572179849) passed Node tests and Chromium smoke; the browser log explicitly confirms the exact McNemar reference alongside the asymptotic McNemar, Boschloo, Pearson, and Fisher references.
- Catalog counts: 86 methods, 75 rules, 40 questions, 138 scenarios. Exactly five methods are runnable (Pearson, Fisher, Boschloo, asymptotic McNemar, exact McNemar); 81 remain `not-integrated`.
- The first browser run [50572062935](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50572062935) caught an ambiguous heading locator because “McNemar test” matched both methods. The test now targets the full asymptotic method name; final run [50572179849](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50572179849) passed.
- Commits: adapter `4f742e923401461556ac28d111f8690ca08eeff9`; adapter tests `e0e65f84c86a7456b54216a2137e9c598a8d4e13`; include rule `5bfd975a894ed0f1f7469a1c02b5d890648bb986`; method metadata `85fe68541b82266d96289a120309597c18a691ca`; catalog test `aeecf523fe2a9739f763f0410ca25add799fdc63`; UI `d156deba116b2ff59d4a8f93e4c904964c1d6fda`; browser `45d097fdf2720d24fa47fb9b720a5d185f4dc5a5`; scenario `0f398a2c30e926777213381256747adb264fc44f`; final browser selector `7f8ae7b8f77f0a3b57f60cfca7e8b08198d6d106`; Plan `08de9638dd53ff12ba8f66f6e64ded0277e7f14f`.


### Step 89 — Route agreement intake directly to rater selection (2026-12-20)
- Investigated the failing browser smoke run [50573528618](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50573528618). The test reached the agreement flow but the generic single-outcome question appeared before the rater-column questions.
- Removed `agreement` from the eligibility values for `primary-outcome-column`. Cohen's kappa compares two rater columns and does not have a single primary outcome column; the Navigator now proceeds from the required research-question prompt to first/second rater selection.
- Added a decision-engine regression test that uses the complete question catalog and confirms the next question after the agreement research prompt is `agreement-rater-a-column`, not `primary-outcome-column`.
- The first regression-test commit had a duplicate local fixture declaration; corrected it before final validation. No production-code change was needed for that test-only correction.
- Final validation: GitHub Actions run [50577170999](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50577170999) passed all 60 Node.js tests and the complete Chromium browser smoke suite. Browser logs confirm Cohen's kappa execution (κ=0.5, z=1.73205, p≈0.0832645, observed agreement=4/6), in addition to the existing Pearson, Fisher, Boschloo, McNemar, and exact McNemar checks.
- Current catalog audit: 86 methods, 83 decision rules, 47 questions, 138 scenarios. Six methods are `implemented-and-verified` (Pearson, Fisher, Boschloo, asymptotic McNemar, exact conditional McNemar, and Cohen's kappa); the remaining 80 are not runnable.
- Commits: eligibility fix `7280f20052eb400e508edfcca64c528834e7bc90`; regression test `1af1f685330fa7d8852e1da90b3c90e15392c4b6`; test-fixture scope correction `74476d8b19cef3d9d912920ab9c788d21b1156c3`.


### Step 90 — Add evidence-backed correlation decision path (2026-12-20)
- Verified the pinned rStats.js v1.43.0 public `tests.corTest` export and its Pearson, Spearman, and Kendall method contracts before adding the route.
- Added adaptive selection of two variables, explicit per-variable measurement-scale confirmation, independent-pair confirmation, adjustment-target confirmation, and a target-estimand question. Numeric storage alone is not accepted as proof of a quantitative scale; nominal categories are explicitly excluded.
- Added explicit category-order entry for each ordinal variable. The engine validates the order against every observed category and revalidates it against the current profile before any rank method is eligible.
- Added hard abstentions for nominal/uncertain scales, dependent or unknown pairs, adjustment requests, unconfirmed ordinal order, Pearson with ordinal variables, and non-monotonic patterns.
- Added positive and negative decision-engine tests and an adjusted-correlation scenario. Current correlation route has 9 dedicated questions and 9 decision rules across the three methods and abstention boundaries.
- Node.js decision tests passed in final run [50578333084](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50578333084).
- Key commits: profile helpers `dbaf561`; adaptive questions `3fbb41b`; correlation rules `cc1def5`; scale-confirmation safeguards `7afb09d`, `640e1ad`, `5f450c4`; purpose/candidate handling `b88337a`, `70a8109`.

### Step 91 — Integrate and numerically verify three correlation methods (2026-12-20)
- Added a browser-only execution adapter that delegates all coefficients, statistics, p-values, and available confidence intervals to rStats.js v1.43.0 `tests.corTest`. Local code is limited to input validation, mapping explicitly ordered ordinal labels to rank codes, and counting complete pairs.
- Wired Pearson, Spearman, and Kendall into the Navigator's run action and result display. Method metadata now marks these three methods `implemented-and-verified`.
- Added Node tests for missingness, exact ordinal category-set validation, role/scale restrictions, and delegation options. Added Chromium tests for all three continuous-variable methods and a separate ordinal Spearman flow that confirms category order before execution.
- Final GitHub Actions run [50578333084](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50578333084) passed all 66 Node.js tests and the full Chromium browser smoke suite.
- Verified browser results (six complete pairs): Pearson r = 0.90146, p = 0.0140868; Spearman ρ = 0.885714, p = 0.0333333; Kendall τ = 0.733333, p = 0.0555556. The ordinal Spearman flow also passed.
- Key commits: adapter `e9f4913`; adapter tests `2dbf3df`; browser integration `bf4efa3`; runnable metadata `c3e294f`; continuous/ordinal browser coverage `4706c25`, `6bd0e1b`; strict ordinal validation `d20c5dc`.

### Step 92 — Reconcile plan and coverage documentation (2026-12-20)
- Refreshed `ROUTING-COVERAGE.md`, `METHOD-COVERAGE-REGISTER.md`, and `PLAN.md` to reflect the current source-backed inventory and verified execution status.
- Current totals: 86 methods, 92 decision rules, 56 questions, and 139 scenarios. There are 39 routed methods (45.3%), 47 not yet routable, 9 runnable methods, 30 routed-but-not-runnable methods, and 77 non-runnable methods.
- Updated the next-work priority: the remaining independent-proportions method, paired categorical/multiple-rater methods, reliability/agreement, diagnostic accuracy, regression/GLM/count, survival, meta-analysis, and planning methods.
- Documentation commits: `253a0355` (routing coverage), `a1f3636f` (method register), `ef349048` (plan).


### Step 93 — Source audit and decision route for independent proportions (2026-12-20)
- Verified rStats.js v1.43.0 public `tests.propTest` semantics: k-group equality test uses a chi-square approximation; two-group output includes a risk-difference interval in input group order; continuity correction defaults on for two groups; the API emits an approximation warning for small expected counts but does not return an expected-count table.
- Corrected the method record so it does not claim a risk ratio, odds ratio, or expected-count table from `propTest`. The route requires a binary event, group denominators, independent Bernoulli units, and an explicitly selected asymptotic framework.
- Added separate two-group and multi-group estimand questions. Two groups require a user-selected first group and risk-difference target; three or more groups require an omnibus equality target. Exact inference, dependent units, unsupported effect measures, and pairwise multi-group requests abstain.
- Added 8 adaptive questions, 5 decision rules, and 5 design/estimand scenarios. Key commits: method contract `f6de347b5e`; candidate helpers `05789642c1`; question catalog `b998994afb`; scenarios `9fbea9eaeb`; rules `87e55e9acd`.

### Step 94 — Integrate and verify independent proportions execution (2026-12-20)
- Added a data-preparation adapter that aggregates success/failure counts and missingness by group, preserves the user-selected two-group order, and delegates all inferential calculations to rStats.js `tests.propTest`.
- Wired the method into the Navigator run action and result display. The result shows group denominators, observed proportions, test statistic, degrees of freedom, p-value, the two-group risk-difference interval when available, and API warnings. No expected counts or test statistics are calculated locally.
- Added unit tests for three-group aggregation, two-group orientation, missingness, invalid levels, and unavailable API export. Added Chromium tests for both three-group omnibus and two-group risk-difference flows.
- Final GitHub Actions run [50579442715](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50579442715) passed all 71 Node.js tests and the complete Chromium browser smoke suite.
- Verified three-group browser result: proportions 0.5, 0.25, 0.75; X-squared = 2; df = 2; p = 0.367879; the API approximation warning was displayed. The two-group browser test confirmed that choosing treated as group 1 puts treated before control and displays the risk-difference interval.
- Key commits: adapter `ed817802b8`; adapter tests `78b293bce9`; decision-engine tests `944dff3639`; UI integration `84ffbb3621`; browser checks `51ade52717`; question-order and browser option fixes `a2e17d5ca0`, `d2531c2a66`.

### Step 95 — Reconcile current plan and coverage (2026-12-20)
- Updated `ROUTING-COVERAGE.md`, `METHOD-COVERAGE-REGISTER.md`, and `PLAN.md` after propTest verification.
- Current totals: 86 methods, 97 decision rules, 64 questions, and 144 scenarios. There are 40 routed methods (46.5%), 46 unrouted methods, 10 runnable methods, 30 routed-but-not-runnable methods, and 76 non-runnable methods.
- Next priority is paired categorical and multiple-rater methods: Stuart–Maxwell, Bowker, and Fleiss kappa.
- Documentation commits: routing coverage `8d2e4064a0`; method register `8a61d0fa51`; plan `a1a4825507`.


### Step 96 — Source audit and paired multi-category decision route (2026-12-20)
- Verified the rStats.js v1.43.0 public contracts for `stuartMaxwellTest` and `mcnemarTest`: Stuart–Maxwell tests equality of row/column marginals; for k>2, `mcnemarTest` implements Bowker symmetry with df = k(k−1)/2. The k=2 case remains the existing McNemar route.
- Added an explicit scientific-target question distinguishing marginal homogeneity from full transition-table symmetry. The route also requires paired records, identical observed category sets, semantic category alignment, and a user-selected baseline/follow-up orientation.
- Generalized the paired-record confirmation question from binary-only to all categorical levels. Added hard abstentions for unconfirmed row matching, category-set mismatch, unconfirmed category meanings, missing baseline orientation, and uncertain null hypothesis.
- Added two candidate rules and five hard-abstention rules, two adaptive questions, and seven paired multi-category scenarios. Key commits: category-set synchronization `3a23e5e073`; question catalog `e3871d846b`; preference/abstention rules `7298623e7c`, `cba18af925`.

### Step 97 — Integrate and numerically verify Stuart–Maxwell and Bowker (2026-12-20)
- Added a square transition-table adapter that validates exact category-set equality, excludes and counts incomplete pairs, and delegates all inferential calculations to rStats.js `tests.stuartMaxwellTest` or `tests.mcnemarTest` (Bowker for k>2).
- Added separate result rendering with the full transition table, statistic, degrees of freedom, p-value, complete/missing pair counts, and asymptotic chi-square caveat. No expected counts or inferential statistics are calculated locally.
- Added unit tests for table construction, missing pairs, category mismatch, and delegation. Added Chromium flows for both null hypotheses using the same 3×3 transition table.
- GitHub Actions run [50580550149](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50580550149) passed all 75 Node.js tests and the complete Chromium browser smoke suite.
- Verified browser results (86 complete pairs, table `[[20,3,2],[4,15,6],[1,5,30]]`): Stuart–Maxwell X-squared = 0.305344, df = 2, p = 0.858411; Bowker X-squared = 0.5671, df = 3, p = 0.903921.
- Key commits: adapter `a5c43e0624`; adapter tests `4b17d21df1`; UI integration `8bb00522ba`; browser tests `ebf7bed974`, `2860b5eb94`; runnable metadata `042de2626a`.

### Step 98 — Refresh plan and routing inventory (2026-12-20)
- Updated `ROUTING-COVERAGE.md`, `METHOD-COVERAGE-REGISTER.md`, and `PLAN.md` to reflect the paired multi-category integration.
- Current totals: 86 methods, 104 decision rules, 66 questions, and 151 scenarios. There are 42 routed methods (48.8%), 44 unrouted methods, 12 runnable methods, 30 routed-but-not-runnable methods, and 74 non-runnable methods.
- Next priority: Fleiss kappa for three or more raters, then reliability and quantitative method agreement.
- Documentation commits: `e31e2434b6` (routing coverage), `a657fe37de` (method register), `4b122ddb70` (plan).


### Step 99 — Source audit and multi-rater Fleiss route (2026-12-20)
- Verified rStats.js v1.43.0 `kappamFleiss`: input is a complete numeric subject-by-rater matrix; at least two subjects and raters are required by the API, but the Navigator reserves this route for three or more raters. With `exact:false`, the API returns Fleiss kappa, z statistic, and p-value. `exact:true` instead returns Conger's exact kappa without a test.
- Added a dedicated multi-rater agreement purpose and a multi-select question requiring at least three rater columns. The route confirms independent subjects, nominal categories, and common category labels/meanings. Any missing rating, category-set mismatch, ordinal target, or unresolved design abstains.
- Low-cardinality numeric-coded columns are allowed as candidates, but only after explicit confirmation that the ratings are nominal rather than ordered. The adapter recodes labels to integer IDs; numeric distances are not used.
- Added 4 adaptive questions, 7 decision rules, and 8 design/missingness scenarios. Key commits: multi-select UI `1d4617f7d4`; candidate helpers `de7da0a15d`, `a2ccf0a437`; questions `6080d24768`; scenarios `04f332c44d`; rules `c9c5594214`.

### Step 100 — Integrate and numerically verify Fleiss kappa (2026-12-20)
- Added a matrix adapter that preserves rows as subjects and columns as raters, validates a shared category set, rejects missing ratings, and delegates kappa/z/p-value to rStats.js `tests.kappamFleiss` with `exact:false`.
- Added a result panel for Fleiss kappa, z, p-value, subject/rater/category counts, and the nominal-scale/no-confidence-interval interpretation.
- Added unit tests for numeric-label recoding, API option selection, missingness, category mismatch, and undersized matrices. Chromium tested the multi-select minimum (two columns rejected) and a three-rater execution.
- Browser reference example (5 subjects, 3 raters, 3 categories): κ = 0.391892, z = 2.13174, p = 0.0330284.
- GitHub Actions run [50581493540](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50581493540) passed all 79 Node.js tests and the complete Chromium browser smoke suite.
- Key commits: adapter `af6b97465c`; adapter tests `7c11e03e1a`; decision-engine tests `9a56684d02`, `534185e0f1`; UI integration `04c1d49694`; browser checks `014943fd81`, `1463a0ac9a`; method metadata `b152ccb244`.

### Step 101 — Refresh plan and coverage inventory (2026-12-20)
- Updated `ROUTING-COVERAGE.md`, `METHOD-COVERAGE-REGISTER.md`, and `PLAN.md` after Fleiss verification.
- Current totals: 86 methods, 111 decision rules, 70 questions, and 159 scenarios. There are 43 routed methods (50.0%), 43 unrouted methods, 13 runnable methods, 30 routed-but-not-runnable methods, and 73 non-runnable methods.
- Next priority: reliability and quantitative method agreement (ICC, Cronbach alpha, Bland–Altman).
- Documentation commits: `81f4f56a46` (routing coverage), `e259e1d7b5` (method register), `89dcf7e3c6` (plan).

### Step 102 — Add unit coverage for Bland–Altman execution adapter (2026-12-20)

- Added adapter tests for paired numeric preparation, complete-pair/missing-pair accounting, invalid columns and infinite values, explicit difference direction, positive prespecified margin, exact-CI option delegation, and rejection of malformed rStats.js results.
- The first CI run exposed an incorrect test expectation: the fixture contains three complete pairs, not two. Corrected the fixture assertion; production adapter code was unchanged.
- Final GitHub Actions run [50584088026](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50584088026) passed all Node.js tests and the existing Chromium browser smoke suite.
- Commits: adapter tests `9c6c8cce57b46d0bc7472e00051fa24d38347e7c`; corrected complete-pair fixture `35dbaa7c550daf5e337eac24bcbcafd26b7de707`.

### Step 103 — Wire the basic Bland–Altman execution into the Navigator UI (2026-12-20)

- Imported the verified root `rs.blandAltman` export and connected the basic method to the execution adapter using the user-confirmed x−y / y−x direction.
- Added a bilingual result panel for mean bias, both limits of agreement, confidence intervals for the mean and limits, complete/missing pair counts, and the prespecified acceptable difference.
- The result explicitly states that the acceptable margin is interpretive context, not an inferential API argument, and does not automatically classify interchangeability.
- UI commit: `026e407355d2bca9f224b1765e0f1f934ec91fea`. Browser verification passed in GitHub Actions run [50584737791](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50584737791), including both x−y and y−x directions against the published 10-pair example. The production method record is now marked `implemented` / `implemented-and-verified`; the browser test runs against that production metadata without a fixture override.


### Step 104 — Reconcile method status and coverage documentation (2026-12-20)

- Marked `bland-altman-method-agreement` as `implemented` / `implemented-and-verified` after the 83-test Node.js suite and Chromium browser smoke suite passed on the real production catalog status.
- Extended the method metadata audit allowlist to include the newly verified method. The browser smoke test no longer modifies the catalog response.
- Reconciled current totals across PLAN, ROUTING-COVERAGE, and METHOD-COVERAGE-REGISTER: 86 methods, 119 rules, 77 questions, 167 scenarios, 45 routed methods (52.3%), 41 unrouted, 14 verified, 31 routed-but-not-executable, and 72 non-runnable.
- Remaining Bland–Altman variants (regression-based and repeated-measures) remain knowledge-only candidates; they were not enabled.
- Verification: GitHub Actions run [50584737791](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50584737791) passed all 83 Node.js tests and the full Chromium browser smoke suite.


### Step 105 — Add profile-first scale-item candidates for Cronbach's alpha (2026-12-20)

- Added `getCronbachItemCandidates` for numeric score columns, including constant columns so they are not silently removed before the public API can report diagnostics.
- The analysis-purpose list now exposes internal consistency only when the loaded profile has at least two candidate item columns and at least two respondents.
- `synchronizeContext` derives selected item count, respondent count, numeric storage, column availability, and complete-matrix status from the loaded profile.
- Added tests for candidate filtering, constant-item retention, and complete/missing/unavailable selected columns.
- Commits: `fdf951ed04201dfcfcfbbe5d7e724e9486d25035`, `76c6e17b6f6d319a093259fac1a66e1c09073598`.

### Step 106 — Add guarded Cronbach scale questions, routing rules, and scenarios (2026-12-20)

- Added five questions for explicit item selection, one independent respondent per row, prespecified scale membership, numeric score interpretation, and reverse-coding status.
- Added one positive recommendation rule and six hard abstention rules covering unknown/fewer-than-two items, incomplete data, dependent respondents, unconfirmed scale membership, unjustified numeric spacing, and unresolved reverse coding.
- Added eight positive/negative/boundary scenarios and tests for recommendation/abstention behavior and profile-first question order.
- Commits: questions `891318e0f082c2e6d1c813e1d85303020a403b7e`; rules `6482ea7342146842a24d7d98e5fb3de3b50d0ab0`; scenarios `dd171dfdae4170156a3d7d46e0c422785db66e08`; decision tests `a62d76aaee047928f5aa268b749e5bca92f9c119`.

### Step 107 — Add the Cronbach alpha execution adapter (2026-12-20)

- Added a complete respondent-by-item matrix preparation adapter preserving the user's selected item order.
- Rejects fewer than two items/respondents, duplicate or unavailable columns, unequal row counts, missing values, nonnumeric values, and infinities. Constant items are retained for API warnings.
- Delegates all statistics to the root `cronbachAlpha` export; the adapter performs no reverse scoring, imputation, item deletion, or statistical calculation.
- Added tests for matrix shape, missingness, numeric validation, constant-item retention, result contract, and delegation.
- Commits: implementation `858ee083a1d1e3aea98ba1415f2e1f47c9ec6aa9`; tests `bfd6865db37b4aa40c2953808c6560966159f4ae`.

### Step 108 — Integrate Cronbach alpha into the Navigator UI and browser smoke suite (2026-12-20)

- Connected the adapter to `rs.cronbachAlpha` and added a bilingual result panel for raw alpha, standardized alpha, Guttman's lambda 6, average inter-item correlation, and alpha-if-item-dropped diagnostics.
- Displayed API warnings and explicit cautions: alpha does not establish unidimensionality/validity, does not justify deleting items solely to increase alpha, and this API returns no confidence interval.
- Chromium verified the published five-respondent, three-item example with raw alpha 0.935483870967742 and all remaining diagnostics displayed.
- Commits: UI `ea7013eccef525a96e8bf65b99c6ec0a7daa806b`; browser smoke `dcc7447ac53c6614e0279e3443129273e76439e4`.

### Step 109 — Verify production metadata and reconcile coverage (2026-12-20)

- Marked Cronbach alpha `implemented` / `implemented-and-verified` only after the browser smoke test passed with the isolated test fixture.
- Removed the fixture override and reran the full suite against the production method metadata.
- GitHub Actions run [50585943305](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50585943305) passed all 99 Node.js tests and the full Chromium browser smoke suite; the log confirms the published Cronbach example and the Bland–Altman direction checks.
- Reconciled current inventory across PLAN, ROUTING-COVERAGE, and METHOD-COVERAGE-REGISTER: 86 methods, 126 rules, 82 questions, 175 scenarios, 46 routed methods (53.5%), 40 unrouted, 15 verified, 31 routed-but-not-executable, and 71 non-runnable.
- Documentation commits: PLAN `5c2aa6e92ecffe0819a7930d7f6277c876f18cd2`; routing coverage `77a020cf2e26d16f18249fad698e3e2e70c30347`; method register `b094be0caaada34b2c82d7ea0f204203b6e46023`.


### Step 110 — Add ICC rating-column profile support (2026-12-20)

- Added `getIccRatingCandidates` for usable numeric continuous, positive-continuous, ordinal, count, and unknown-measurement columns; nominal, binary, text, and identifier columns are excluded.
- Added the `quantitative-reliability` analysis purpose when at least two eligible rating columns and two subjects are present.
- `synchronizeContext` derives rater count, subject count, numeric storage, selected-column availability, and complete-matrix status from the loaded profile.
- Added tests for candidate filtering, numeric count/unknown columns, and complete/missing/unavailable matrices.
- Commits: profile helper `9ae9a172e8e2245954a2aa4bd361c1f84685d9ca`; tests `6ad49515fe370eecc13a8723c81c002ec9c2b378`.

### Step 111 — Add ICC design questions, guarded rules, and scenarios (2026-12-20)

- Added six questions: rating-column selection, independent/aligned subject rows, numeric-score interpretation, supported model form, single-versus-average unit, and confidence level.
- Added one positive routing rule and six hard abstention rules for uncertain/insufficient columns, incomplete ratings, invalid row structure, nonquantitative scores, unsupported ICC forms, and unresolved unit/confidence.
- Added ten positive/negative/boundary scenarios, covering ICC(1), ICC(2), ICC(3), single/average units, missingness, unsupported forms, and unresolved design choices.
- Commits: questions `501ca478aa5d7ba85aa9dde2c15a7a4038a56504`; rules `4a9a6acf8f44ae686ab040436bd0514260766f71`; scenarios `2cba5a904b273bf2d84185227d7408ddd34091cd`; tests `283fd1e56808d05bfde76b1a364a3092980317de`.

### Step 112 — Add the ICC execution adapter and six-form mapping tests (2026-12-20)

- Added complete subject-by-rater matrix preparation with no coercion, imputation, or row deletion.
- Maps the six supported forms to the lowercase root `icc` export: one-way random agreement → ICC(1,1)/(1,k), two-way random agreement → ICC(2,1)/(2,k), and two-way mixed consistency → ICC(3,1)/(3,k).
- Passes explicit `model`, `type`, `unit`, `r0=0`, and `confLevel`; validates result fields while allowing legitimate infinite F statistics.
- Adapter tests cover all six mappings, matrix validation, unsupported forms, confidence levels, and public result shape.
- Commits: adapter `0484623039d5d76d3bc996fe6291606a69252edb`; tests `3ac960ad11a7761ca1e07941ae55c6b9d429c23b`.

### Step 113 — Integrate ICC results and verify the R reference fixture in Chromium (2026-12-20)

- Connected the adapter to `rs.icc` and added a bilingual result panel for exact ICC form, model/type/unit, estimate, confidence interval, F statistic, degrees of freedom, p-value, subjects, and rating columns.
- Added explicit cautions against universal ICC quality cutoffs and clarified that interchangeability/bias/limits-of-agreement questions should use Bland–Altman.
- Chromium verified the six-subject, four-rater reference for ICC(2,1): estimate 0.289764, 95% CI approximately [0.018787, 0.761084], F=11.0272, df1=5, df2=15, p=0.000134567.
- Commits: UI `86ca53f54ec6db1160e6222f75308981d08c9c91`; browser test `d43a2c83c0bab940281a906d3a615e441ad81ed2`; exact option-label correction `ef19d3c736d6c831865b5cc9d0081073f756a4ab`.

### Step 114 — Verify production ICC metadata and reconcile coverage (2026-12-20)

- Marked ICC `implemented` / `implemented-and-verified` after the isolated browser fixture passed; added ICC to the execution metadata audit allowlist.
- Removed the temporary test metadata override and reran Chromium against the production method metadata.
- GitHub Actions run [50587035448](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50587035448) passed all 114 Node.js tests and the full Chromium browser smoke suite. The log confirms ICC, Cronbach alpha, Bland–Altman direction, and Cohen kappa execution checks.
- Reconciled current inventory across PLAN, ROUTING-COVERAGE, and METHOD-COVERAGE-REGISTER: 86 methods, 133 rules, 88 questions, 185 scenarios, 47 routed methods (54.7%), 39 unrouted, 16 verified, 31 routed-but-not-executable, and 70 non-runnable. The unrouted family table was cross-checked against the actual rule graph and sums to 39.
- Documentation-only final checkpoint [50587281905](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50587281905) passed the full Node.js and Chromium workflows.
- Commits: method record `8961bcbdc912f7850f34b9dbd6d9919f5419b3f8`; allowlist `bbc0b904952de0fcadf42dc69ab683dd16ab219e`; production browser check `9544ec5e138a50388fbde7c4e030bb9f140c2830`; PLAN `a168c177cb497a5ddb6bb1dd9e67f48768ed8bca`; routing coverage `29aeb8d3e5f4cbdd755421acaa99d83ccfbcb0c8`; method register `48a97141e53a92386399b9a11c5e269ca71b5439`; chronological PLAN note `866666ef3f9fa20e4bb228e5353ddff784bdb77a`; unrouted-inventory reconciliation `25dbcbf5d239ef51dada385f619d012e4eb345a0`.


### Step 115 — Audit regression-based Bland–Altman API and R reference (2026-12-20)

- Confirmed the public rStats.js `blandAltmanRegression` signature and output: `mode` controls x−y/y−x; `two` is a positive limit multiplier (default 1.96); the API fits bias and absolute-residual regressions and returns lower/upper limits as functions of pair mean.
- Confirmed source behavior: at least three complete pairs are required, pair means must vary, incomplete pairs are dropped, and regression-limit confidence intervals are not returned.
- Verified the ten-pair reference fixture in `test/fixtures/loaMore.json` (R 4.6.2), including bias regression coefficients and conditional lower/upper limits.

### Step 116 — Add regression Bland–Altman adapter and tests (2026-12-20)

- Added `executeBlandAltmanRegression` using the existing pair-preparation path. It passes `mode` and `two=1.96` to the public API and validates the returned regression lines and pair-level arrays.
- Preserves paired row order and exposes both complete-pair and missing-pair counts; the API performs the documented incomplete-pair exclusion. No regression calculations are duplicated in Studio.
- Added tests for mode 1/2, explicit multiplier, missing-pair accounting, acceptable-difference validation, unavailable API, and result-shape validation.
- Commits: adapter `5704fc3fe8a37bef7e8bdf3c291a38963ef2de81`; tests `98b2fe0fcf5f1c455e04fd315d5053e404a5bd10`.

### Step 117 — Integrate regression Bland–Altman result display and Chromium reference check (2026-12-20)

- Added a bilingual result panel with bias, absolute-residual and SD regression coefficients, lower/upper limit lines, pair-level fitted values, complete/excluded pair counts, difference direction, multiplier, and acceptable difference.
- The panel states that regression-limit confidence intervals are unavailable from this API and prohibits extrapolation beyond the observed pair-mean range.
- Chromium verified the ten-pair R 4.6.2 fixture. The bias regression intercept/slope and first lower/upper fitted limits match the reference.
- Commits: UI `5cfef10639fd859204d50a9ec919c7f58d6cd5fe`; browser test `387e543061c21e3beee8894e786e1b1c15833112`; expected lower-limit rounding `8207601d15800cb2174a41a0541d2e24e13e8934`.

### Step 118 — Correct nonconstant-error routing and strengthen scenario context (2026-12-20)

- Fixed a pre-existing global abstention: when constant-error assumptions are not plausible, the rule now excludes only fixed-limit Bland–Altman instead of suppressing every candidate. The regression alternative remains eligible when all its own design conditions are met.
- Strengthened the regression include rule to require same-quantity paired columns, one pair per independent unit, explicit difference direction, positive acceptable difference, and confirmed magnitude-dependent error.
- Added explicit study context to positive and uncertain proportional-bias scenarios and tests ensuring uncertainty abstains without a global block.
- Commits: abstention scope fix `328164846dd7bd6be754f598a921082c760b4cfa`; rule guard `3e8338a31976b04580dcdb4d425d7121c20307f2`; positive/uncertain scenario context `4cff11639b39ac38ed60cad0b7fb08504bdd708d`; generic scenario context `2efde9699d53bde0840bc827221dd860728af6a0`.

### Step 119 — Verify production regression Bland–Altman metadata and reconcile coverage (2026-12-20)

- Marked regression-based Bland–Altman `implemented` / `implemented-and-verified`, added it to the execution metadata audit allowlist, and removed the temporary browser metadata override.
- GitHub Actions run [50588255646](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50588255646) passed all 118 Node.js tests and the full Chromium browser smoke suite against production method metadata. Regression Bland–Altman, ICC, Cronbach alpha, basic Bland–Altman in both directions, and Cohen kappa checks passed.
- Current catalog totals remain 86 methods, 133 rules, 88 questions, and 185 scenarios. There are 47 routed methods (54.7%), 39 unrouted methods, 17 verified executions, 30 routed-but-not-executable methods, and 69 non-runnable methods.
- Commits: method record `732411671bcdf71bf0d7723f4e723c3aabcc68db`; allowlist `e608f4a572bab6ae1f7130a9d6c878f4886c4e8b`; production browser check `520a70407aab896a41c94d358b662964842f1657`; PLAN `ee11a78fe5c5b6b6807ea6de33ccff0750dbc15f`; routing coverage `d0e3dd3e386e2f72b477f6e99b5427bd0868ab21`; method register `3b9358bc2cac54839dc0aca449c98e6027d96a3b`.


### Step 120 — Audit repeated-measures Bland–Altman API and R fixtures (2026-12-20)

- Confirmed the public `blandAltmanRepeated` contract and its two distinct data structures:
  - `trueValue: "varying"`: x/y are paired on each occasion, with one subject ID per pair; `method: "anova"` returns limits without confidence intervals, while `method: "zou"` returns Zou MOVER confidence intervals.
  - `trueValue: "constant"`: the underlying true value is stable within subject; x and y replicates are grouped independently by `subject` and optional `ySubject`, so the two method arrays may have different lengths. Confidence intervals are returned for this branch with either method setting.
- Confirmed the API supports x−y/y−x via `mode`, uses `two=1.96) by default, accepts `confLevel), reports subjects and variance components, and drops incomplete paired observations in the varying branch.
- Inspected the R 4.6.2 `loaMore` fixture cases for varying/ANOVA, varying/Zou, and constant/unpaired-replicate designs. The constant fixture has 42 x measurements, 22 y measurements, and 12 shared subjects; the varying fixture has 10 paired observations across 4 subjects.


### Step 121 — Integrate repeated-measures Bland–Altman execution (2026-12-20)

- Wired the existing repeated-measures adapter to the Navigator UI for both supported structures: paired repeated occasions with a varying true value, and unpaired replicate sets with a constant true value (including distinct x/y subject-ID columns and unequal valid measurement counts).
- Added a bilingual result panel for bias, SD of a single-measurement difference, limits of agreement, subject/measurement counts, variance components, confidence intervals when returned by the API, warnings, and the prespecified acceptable difference. The margin is not estimated from the data and does not automatically classify interchangeability.
- Updated the method's execution metadata and decision-catalog assertions so the already-routed method is eligible for execution.
- Added two Chromium smoke scenarios using the rStats.js v1.43.0 `loaMore` fixture generated against R 4.6.2: varying true value with Zou MOVER intervals, and constant true value with unequal x/y replicate counts and separate subject columns.
- Static verification: the index module and browser smoke script parse successfully; all four catalog JSON files parse; 86 method, 139 rule, 93 question, and 194 scenario IDs are unique; there are zero unresolved method/question references in rules; 47 methods are routed and 18 are marked integrated.
- Runtime limitation: GitHub Actions has not reported a run for the new integration commits. The new Chromium smoke tests have been authored but are **not yet confirmed passing**. The previous successful run remains the last verified CI checkpoint.
- Commits: integration `cf9362c59b493e51f82e376cae7c49555d861070`; formatter expectation correction `1d3f0febd1f5f4aeed1402d9e43f2830521cb340`.

### Step 122 — Reconcile the live catalog inventory after integration (2026-12-20)

- Re-read all four versioned catalogs from the target branch rather than carrying forward the Step 120 snapshot.
- Current totals: 86 methods, 139 rules, 93 questions, and 194 scenarios. There are 47 routed methods (54.7%), 39 unrouted methods, 18 marked integrated, 29 routed-but-not-executable methods, and 68 non-runnable methods.
- Duplicate-ID and rule-reference checks are clean. This inventory supersedes earlier totals of 133/88/185.
- The next implementation family is diagnostic accuracy, but repeated-measures Bland–Altman browser execution remains a release gate before starting another execution integration.


### Step 123 — Verify both repeated-measures Bland–Altman browser paths (2026-12-20)

- The first full browser run [50590999857](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50590999857) passed all 125 Node.js tests and all prior browser checks, and confirmed the varying/Zou numerical output against R 4.6.2. It stopped only because CSS text transformation rendered the kicker as `ZOU MOVER` while the smoke assertion expected case-sensitive `Zou MOVER`.
- Corrected the browser assertion to compare normalized, case-insensitive text in commit `28c371d2d465d9fc2854faf42ed0938dd32b2b37`; no statistical calculation or application behavior was changed.
- Final GitHub Actions run [50591095489](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50591095489) passed all 125 Node.js tests (125 passed, 0 failed) and the full Chromium smoke suite.
- The varying/Zou case passed with 10 paired occasions across 4 subjects: mean difference 0.216667; limits −0.560384 to 0.993717; both MOVER intervals displayed.
- The constant/unpaired case passed with 42 x measurements, 22 y measurements, and 12 shared subjects: mean difference −2.425; limits −16.794 to 11.944; both MOVER intervals displayed.
- Existing basic and regression Bland–Altman browser checks also passed. Repeated-measures Bland–Altman is now verified in Studio for both supported true-value structures.
- Commits: UI integration `cf9362c59b493e51f82e376cae7c49555d861070`; smoke text-normalization fix `28c371d2d465d9fc2854faf42ed0938dd32b2b37`.


### Step 124 — Audit binary diagnostic accuracy API and R reference (2026-12-20)

- Inspected rStats.js v1.43.0 `diagnosticTests` implementation, its TSDoc and tests, the public `tests` entry, and the R 4.6.2 `epiTests` fixture/oracle notes. Confirmed that the API is available as `tests.diagnosticTests`; the method metadata now points to the directly imported `tests` entry.
- Confirmed the required count-table orientation `[[TP, FP], [FN, TN]]`, with rows index-test positive/negative and columns reference-standard positive/negative. Input cells must be nonnegative integers and every row/column total must be positive.
- Confirmed exact (Clopper–Pearson), Wilson, and Jeffreys proportion intervals; optional target prevalence returns PPV/NPV point estimates only. Agresti is not supported. LR intervals use Simel et al.; diagnostic OR uses Woolf; Youden/NND endpoint intervals have no stated coverage.
- Reviewed the 117-case R 4.6.2 `epiTests` fixture and upstream tests for zero cells, invalid options, and target-prevalence calculations. Zero cells may yield infinite ratios and NaN interval endpoints without correction; zero margins are rejected.
- Identified mandatory design guards: one independent subject per row; both binary test/reference results per subject; explicit positive levels; consistent reference-standard verification; visible missing/indeterminate counts; and explicit sampling/prevalence context. Case-control/enriched samples must not present sample PPV/NPV as population predictive values. Continuous markers without a prespecified threshold remain on the ROC path.
- Added `diagnostic-accuracy-audit.md` and updated the method register. The method remains `needs-integration` / `not-integrated`; no recommendation or execution rule has been added in this audit step.


### Step 125 — Add profile-aware binary diagnostic candidates (2026-12-20)

- Added candidate helpers that accept only usable two-level binary columns and exclude identifier-like columns. Reference-standard candidates exclude the selected index-test column; positive-level options are derived from the selected column's observed categories.
- Extended context synchronization to record index/reference measurement types, per-column missing counts, distinct-role status, and whether either selected column contains missing values. Positive categories are never inferred.
- Extended the study-context schema for diagnostic design metadata and the positive reference-standard level.
- Commit: `078dec6831020430fba2392c98b6498d7b2bbb86`.

### Step 126 — Add profile-driven diagnostic-accuracy questions (2026-12-20)

- Added the index-test and reference-standard role questions, explicit positive-level questions, design and verification confirmations, sampling framework, optional case-control target prevalence, missing-pair handling, interval method, and confidence level.
- The generic primary-outcome question is skipped for diagnostic accuracy. A profile-based simulation confirmed the intended question order and that case-control prevalence and missing-pair questions appear only when applicable.
- Commit: `3a7d0a5584e3cde1dd7a61ea1f510975eea5f27b`.

### Step 127 — Add guarded binary diagnostic-accuracy routing (2026-12-20)

- Added the reference-standard definition question and preserved an explicit `unsure` response for positive levels so the rule engine can abstain rather than silently erase uncertainty.
- Added one `prefer` rule, six hard `abstain` rules, one case-control/no-target-prevalence `warn` rule, and nine scenarios. Case-control samples without external prevalence can still be recommended for sensitivity/specificity and likelihood-ratio analysis, but the warning forbids presenting sample PPV/NPV as population values.
- The first CI attempt caught a missing reference-standard-definition answer in the question-flow test; the test sequence was corrected in commit `be41671ddaf17ec2aee3d5d6e02e3e4f741c4002`.
- Final GitHub Actions run [50592595321](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50592595321) passed all 136 Node.js tests and the complete Chromium browser smoke suite.
- Current totals: 86 methods, 147 rules, 105 questions, and 203 scenarios; 48 routed (55.8%), 38 unrouted, 18 integrated, 30 routed-but-not-executable, and 68 non-runnable.
- Commits: candidate/context `078dec6831020430fba2392c98b6498d7b2bbb86`; question flow `3a7d0a5584e3cde1dd7a61ea1f510975eea5f27b`; guarded rules/scenarios `2283b4582e12f1484172dc5221efcfd2f2eb7ef6`; final test correction `be41671ddaf17ec2aee3d5d6e02e3e4f741c4002`.


### Step 128 — Integrate and verify binary diagnostic accuracy (2026-12-20)

- Added a row-level adapter that validates two-level binary columns, positive categories, independent subjects, consistent reference-standard verification, sampling framework, missing-pair policy, interval method, and confidence level.
- The adapter aggregates only the 2×2 counts in the documented orientation `[[TP, FP], [FN, TN]]`. All diagnostic measures and confidence intervals are delegated to the pinned `tests.diagnosticTests` API; Studio does not reimplement statistical formulas.
- Added a result panel for sensitivity, specificity, LR+/LR−, accuracy, diagnostic odds ratio, prevalence, apparent prevalence, Youden, and NND. It handles non-finite results explicitly, reports excluded incomplete pairs, and never applies an automatic continuity correction.
- Predictive-value display is sampling-aware: representative samples show sample PPV/NPV; case-control/enriched samples show prevalence-adjusted PPV/NPV only when an external target prevalence is supplied; otherwise sample PPV/NPV are suppressed.
- GitHub Actions run [50593729739](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50593729739) passed all 141 Node.js tests and the full Chromium browser smoke suite. The three browser cases (representative sample, case-control with external prevalence, case-control without prevalence) matched the R 4.6.2 reference behavior.
- Current totals: 86 methods, 147 rules, 105 questions, 203 scenarios; 48 routed (55.8%), 38 unrouted, 19 integrated, 29 routed-but-not-executable, and 67 non-runnable.
- Commits: adapter `a58e519e8b9e84c1308669048be92d9df4cc8f15`; Studio integration `3b57d423368b217aa17a9771e66c4c84d2b512f8`; CSV fixture correction `3829039b583d5f8abdab875334177f8a3206aea3`; final validation correction `08d5e41f4177d8a9127169b6c4e5419631e675aa`.


### Step 129 — Harden diagnostic role selection and context resets (2026-12-20)

- Binary candidate discovery now includes boolean-typed columns while continuing to exclude identifier-like and non-binary columns.
- Index-test and reference-standard columns require explicit selection; the UI no longer offers a misleading “Not sure” role value.
- Positive-level questions require a defined reference-standard description. If either positive category is unresolved, downstream design and execution questions are skipped so the Navigator stops at the relevant abstention.
- Changing an index/reference role, reference-standard definition, positive level, independence, verification, sampling, missingness policy, or interval method clears dependent values and removes stale answered-question IDs. This prevents recommendations from reusing answers tied to a previous design.
- Added tests for boolean categories, numeric NaN missing values, role-change invalidation, explicit role selection, and early stopping when the positive category is unresolved.
- GitHub Actions run [50594351902](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50594351902) passed all 146 Node.js tests and the complete Chromium browser smoke suite.
- Commit: `c344c5bb1b355ac556866945d3d79acadff79887`; test correction: `ff659aaeec0597987be00b1054bb758e632a11a5`.


### Step 130 — Audit continuous-marker ROC and two-curve comparison APIs (2026-12-20)

- Inspected the exact rStats.js v1.43.0 public source and tests for `roc`, `auc`, `ciAuc`, and `rocTest`; recorded confirmed signatures, class ordering, direction, missingness, pairing, method-specific estimands, and minimum class counts.
- Documented safeguards against median-driven automatic direction, silent complete-case deletion, post-hoc threshold selection, inappropriate paired/unpaired inference, and conflating AUC difference with whole-curve or operating-point comparisons.
- Added `roc-analysis-audit.md`. Both catalog methods remain non-runnable pending question/rule design, adapters, R reference fixtures, and Chromium verification.
- Commit: `2fea87520fad011ad7165a62f738d9e204be0f73`.


### Step 131 — Add guarded single-marker ROC adapter (2026-12-20)

- Added `prepareRocInputs` and `executeRoc` for a single continuous marker against an explicitly selected binary reference standard.
- The adapter requires explicit control/case levels and expected direction (`<` or `>`), rejects non-binary observed reference values and infinite/non-numeric marker values, and requires an explicit no-missing or prespecified complete-case policy.
- At least two complete controls and two complete cases are required for the selected DeLong interval. ROC curve, AUC, and confidence interval calculations are delegated to the pinned public `roc`, `auc`, and `ciAuc` functions; no statistical formulas are duplicated.
- Added unit tests for role/level/direction validation, missingness, class counts, export/result validation, and API delegation. The tests have been committed but have not yet been run in CI.
- Commits: adapter `bbdc2486db90505240ce8d3c2718bfd033f0e6f6`; tests `b9858cf5a88dd5a10fc7afd854e58cac919f05a6`.


### Step 132 — Add continuous-marker ROC decision route (2026-12-20)

- Added the `roc-analysis` study purpose, profile-derived binary-reference and continuous-marker candidates, explicit case-level and direction questions, reference-standard definition, independent-subject confirmation, missingness policy, and confidence-level question.
- Added context-schema fields, upstream-answer invalidation, a guarded recommendation rule, and hard abstentions for unknown direction/case level, dependent subjects, unprespecified missingness, and undefined reference standard.
- Added the UI execution adapter call and result renderer, but kept the method explicitly non-runnable until browser execution verification is complete.
- Added decision-engine tests and a Chromium routing smoke scenario. Latest Node.js test stage passed; the Chromium installation/browser stage is still running as of this entry.
- Source audit: `roc-analysis-audit.md`. The single-marker adapter delegates all ROC/AUC/interval calculations to rStats.js v1.43.0.


### Step 133 — Verify single continuous-marker ROC/AUC execution (2026-12-20)

- Connected the previously added ROC adapter to the actual Navigator execution branch and result renderer. The earlier browser timeout exposed that the adapter/renderer had been added without wiring the run-button dispatch; this was corrected and covered by the final browser test.
- Updated the production method record to `implemented` / `implemented-and-verified` only after the final Chromium run passed.
- The final fixture checks AUC 0.944444, the DeLong confidence interval, class counts, and the ROC operating-point table. The UI also reports exclusions and explains that AUC is not calibration or clinical utility.
- GitHub Actions run [50597425926](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50597425926) passed all 155 Node.js tests and the complete Chromium smoke suite. A subsequent smoke-output-only correction aligns the success message with the asserted AUC.
- Plan updated: single-marker ROC/AUC is complete; next is paired/unpaired comparison of two ROC curves using `rocTest`.
- Key commits: execution wiring `8a57a11d7a8cb8a7b11d4ddae3400540cb382452`; plan `87710a773bae7546c79700d09bd5d6a6cd2c994b`.


### Step 135 — Verify paired and unpaired two-curve ROC comparison (2026-12-20)

- Added paired and unpaired data-preparation/execution adapters. Both construct ROC curves through the pinned rStats.js `roc` export and delegate the AUC comparison to `rocTest`; no AUC, variance, test-statistic, or p-value formula is duplicated in Studio code.
- Paired route: same subjects, shared complete-pair set, explicit case level, same prespecified direction, paired DeLong test and confidence interval.
- Unpaired route: two explicitly selected, disjoint cohorts; a cohort column and distinct cohort levels; one marker structurally present only in its assigned cohort; user confirmation of independent subjects; within-cohort missing-pair policy; unpaired DeLong test. Mixed or uncertain overlap is blocked.
- Added bilingual questions, context schema, dynamic cohort/marker candidates, answer invalidation, recommendation/abstention rules, and result rendering for both designs.
- GitHub Actions run [50598622779](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50598622779) passed **170/170 Node.js tests** and Chromium smoke checks for both paired and unpaired comparisons.
- Plan updated. Remaining ROC extensions: bootstrap, whole-curve comparison, fixed operating-point comparison, and partial AUC.


### Step 136 — Audit stochastic ROC comparison reproducibility (2026-12-20)

- Inspected the exact v1.43.0 `rocTest` implementation, `src/index.ts`, `src/entries/tests.ts`, `src/random/rng.ts`, and package export map.
- Confirmed bootstrap and Venkatraman use the shared random stream; `bootN` is replicate count, not a seed. `setSeed` exists internally but is not available through the pinned public root or a public random subpath.
- Deferred stochastic comparison methods (bootstrap, Venkatraman, fixed-specificity/fixed-sensitivity, partial AUC) rather than importing private files or silently using an uncontrolled seed.
- Recorded the gate in `roc-analysis-audit.md`, `PLAN.md`, and the comparison method review notes. Deterministic paired/unpaired DeLong remains the supported verified scope.


### Step 137 — Require explicit ROC comparison estimand (2026-12-20)

- Added a bilingual question to distinguish full-AUC difference, whole-curve difference, fixed-specificity sensitivity, fixed-sensitivity specificity, and partial AUC.
- Paired/unpaired DeLong recommendations now require explicit `auc-difference`. Unsupported estimands trigger hard abstention; downstream design questions are gated so the Navigator does not proceed as though a different estimand were an AUC comparison.
- Added schema, context invalidation, four abstention rules, unit tests, and browser answers for both paired and unpaired flows.
- GitHub Actions run [50599074640](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50599074640) passed **171/171 Node.js tests** and both Chromium ROC comparison execution checks.


### Step 138 — Reconcile current catalog and verification snapshot (2026-12-20)

- Re-fetched and parsed all four versioned catalogs on the target branch. Current counts: 86 methods, 170 rules, 129 questions, and 203 scenarios.
- Integrity check: zero duplicate IDs across the four catalogs; zero unresolved method references in rules; zero unresolved question references in `ask` rules; all checked scenario method/question references resolve.
- 49 methods are linked from `prefer`/`include` rules; 37 remain knowledge-only. 21 methods are marked `implemented-and-verified`, 28 are recommendation-only.
- Latest code-verification checkpoint remains GitHub Actions run [50599074640](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50599074640): 171/171 Node.js tests and complete Chromium suite passed. Subsequent commits update only plan/progress documentation.


### Step 139 — Reconcile catalog and routing coverage after ROC comparison (2026-12-20)

- Re-fetched and parsed the current branch's method, rule, question, and scenario catalogs instead of relying on prior progress counts.
- Confirmed current totals: 86 methods, 178 rules, 141 questions, and 203 scenarios. The 58 candidate-producing rules (53 `prefer`, 5 `include`) connect 49 distinct methods (57.0%); 37 methods remain knowledge-only.
- Recomputed execution status from method records: 22 are `implemented-and-verified`, 27 are routed but recommendation-only, and 64 are not yet executable overall.
- Verified rule action totals (99 abstain, 18 ask, 2 warn, 1 label-exploratory) and found zero duplicate method/question IDs, zero unresolved rule-to-method references, and zero unresolved `ask` question references.
- Replaced the stale `ROUTING-COVERAGE.md` inventory, including the exact runnable, recommendation-only, and unrouted method IDs and updated work priorities.
- Latest branch head before this documentation reconciliation: `c151fbf26452ba657a1159a0aa4125093b5a2525`. The latest Node.js workflow run for that commit ([50600521063](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50600521063)) completed successfully. This run is a Node.js test workflow; it is not claimed as a new Chromium run.
- Coverage inventory commit: `9520e68011395906d307f768347efec63f2d1002`.


### Step 140 — Add automated catalog referential-integrity guard (2026-12-20)

- Added a regression test to `navigator/decision-catalog.test.mjs` that checks unique IDs, candidate-rule method references, `ask` question references, scenario expected-method references, and consistency of the `implemented-and-verified` execution status with implementation evidence.
- GitHub Actions run [50601608460](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50601608460) passed the complete workflow: Node.js tests, Playwright installation, Chromium installation, and the full browser smoke suite.
- Commit: `b6999f71f0e0300b03c730e006868d67f3a1c500`.

### Step 141 — Audit paired t-test public API and R reference behavior (2026-12-20)

- Inspected the exact rStats.js v1.43.0 root export chain, `tTest` TSDoc/implementation, formula data preparation, package export map, and R 4.6.2 test fixture.
- Confirmed the public vector API `tTest(x, y, { paired: true, ... })`, the tested difference orientation x−y, null mean difference, alternative and confidence-level options, complete-pair handling, minimum sample size, and constant-difference error behavior.
- Recorded complete-pair and incomplete-pair numerical reference cases in `paired-mean-audit.md`; documented that row order alone cannot establish pairing and that the initial execution slice should abstain on unverified long-format reshaping or clustered/repeated pairs.
- Kept the method `paired-t-mean-difference` marked `not-integrated`; source/API verification is not treated as browser execution verification.
- Commits: audit `8d41a398720a4bd584501046e3a586aaccffee7a`; method-record cross-link `ad3de22ceb85392a3615fdacb4751cd64c33b2a8`.


### Step 142 — Add guarded paired-mean execution adapter (2026-12-20)

- Added `preparePairedMeanInputs` for wide-format aligned numeric pairs. It preserves row pairing, rejects mismatched column lengths and non-finite/non-numeric values, counts incomplete pairs, requires prespecified complete-pair exclusion when needed, and requires at least two complete pairs.
- Added `executePairedMeanDifference`, which delegates all inference to the pinned `tTest` export with `paired: true`, explicit null mean difference, alternative, and confidence level; it validates the returned result contract.
- Added unit coverage for alignment, missingness, invalid data, insufficient pairs, API argument delegation, the audited R fixture result, and malformed API results.
- GitHub Actions run [50601827372](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50601827372) passed Node.js tests and the complete Chromium browser smoke suite.
- Commits: adapter `2cbc6fc107e934de7aac8dbe49efeb5a4ee9967c`; tests `1b0915a73837fe11e18e95f72f7ccd3372a4118b`.
- The method remains non-runnable in the Navigator until its intake questions, rule gating, UI execution wiring, result rendering, and end-to-end browser scenario are complete.


### Step 143 — Build adaptive paired-mean decision path and safety gates (2026-12-20)

- Added the `compare-paired-means` purpose only when the loaded profile contains at least two usable numeric measurement candidates. Unclassified numeric columns may be offered, but the user must explicitly verify that they are measured values rather than identifiers/codes.
- Added bilingual adaptive questions for first/second measurement columns, measurement-vs-ID confirmation, same-unit row pairing, quantitative scale, compatible construct/units, independent pairs, mean-difference estimand, causal intent, missingness policy, null difference, alternative, and confidence level.
- Added context synchronization and dependent-answer invalidation so changing either selected column clears all downstream design and inference answers. The wide-format route does not request a long-format unit ID.
- Tightened the paired t-test preference rule to require the complete design and inference contract. Added method-specific hard abstentions for unverified pairing, identifier/code columns, clustered pairs, incompatible/non-quantitative measurements, other estimands, causal claims, unprespecified missingness, and incomplete test specifications.
- Added positive and negative scenario fixtures, including all-unique numeric measurement columns, to prevent profile heuristics from silently treating a measured value as an ID or vice versa.
- The full Node.js suite passed after these changes; the paired route remains restricted to one pair per independent unit in wide format.

### Step 144 — Wire paired t-test execution and verify in Chromium (2026-12-20)

- Wired `executePairedMeanDifference` into the Navigator action and added a bilingual result panel with first-minus-second mean difference, CI, t, df, p-value, complete-pair count, and excluded-pair count.
- Added an end-to-end browser smoke that imports paired data, completes the adaptive questions, runs the real pinned rStats.js `tTest` export, and checks the R 4.6.2 reference result and non-causal interpretation.
- GitHub Actions run [50605030631](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50605030631) passed **191/191 Node.js tests** and the complete Chromium smoke suite. The browser log explicitly confirms paired t-test execution, x-minus-y orientation, t/df/p/CI values, and interpretation safeguards.
- The method record is now `implemented` / `implemented-and-verified`. The integration audit and numerical reference are documented in `paired-mean-audit.md`.

### Step 145 — Reconcile routing inventory and plan after paired t-test integration (2026-12-20)

- Recomputed all four catalogs from the branch: 86 methods, 188 rules, 155 questions, and 212 scenarios.
- Candidate-producing rules still connect 49 methods; 37 remain unrouted. The verified executable count is now 23, with 26 routed-but-not-executable methods and 63 not executable overall.
- Updated `ROUTING-COVERAGE.md` and added the twenty-third verified execution to `PLAN.md`. The paired t-test is removed from the recommendation-only queue.
- The catalog integrity test continues to check unique IDs, closed method/question references, scenario references, and evidence for every `implemented-and-verified` method.


### Step 146 — Finalize paired t-test verification and remove diagnostics (2026-12-20)

- Removed the temporary browser-debug hook and diagnostic wrappers after the wide-pair context and question sequence were verified.
- Restored `implementation.verifiedSource` to the catalog's required pinned-source string format, retaining the exact rStats.js v1.43.0 export chain, R fixture, Studio adapter, and browser smoke references.
- Final clean verification run [50605030631](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50605030631) passed **191/191 Node.js tests** and the full Chromium browser smoke suite; the paired t-test reference check passed.
- Rechecked the routing inventory: paired t-test appears in the 23 verified executable methods and no longer appears in the 26 recommendation-only methods. Catalog totals remain 86 methods, 188 rules, 155 questions, and 212 scenarios.


### Step 147 — Correct Welch one-way browser assertion and confirm clean CI (2026-12-20)

- The previous run passed all Node.js tests but failed the Welch one-way browser smoke because the expected p-value string used scientific notation while the result renderer correctly displayed the same value in fixed decimal notation.
- Changed only the smoke assertion from `6.86716e-5` to `0.0000686716`; no application code, statistical calculation, or reference value was changed.
- GitHub Actions run [50608468034](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50608468034) passed **198/198 Node.js tests** and the complete Chromium browser smoke suite. The Welch one-way result matched the R 4.6.2 five-group reference (F, numerator/denominator df, p-value, group counts) and retained the omnibus-only interpretation warning.
- Commit: `9d7ed68c5dc3e385effe0acd4d16b09d1202c683`.


### Step 148 — Reconcile catalog coverage after Welch one-way integration (2026-12-20)

- Re-read and counted all four versioned catalogs from the current branch: 86 methods, 191 rules, 156 questions, and 214 scenarios.
- Candidate-producing rules connect 49 methods (57.0%); 37 remain unrouted. There are now 24 `implemented-and-verified` executions, 25 routed-but-not-executable methods, and 62 methods not executable overall.
- Recomputed rule actions: 53 `prefer`, 5 `include`, 110 `abstain`, 20 `ask`, 2 `warn`, and 1 `label-exploratory`.
- Integrity checks found zero duplicate IDs across methods, rules, questions, and scenarios; zero unresolved rule-to-method references; and zero unresolved question references in `ask` rules.
- Updated `ROUTING-COVERAGE.md` and `PLAN.md` to move Welch one-way from the recommendation-only queue into the verified execution inventory. Welch one-way is the 24th verified execution.
- Commits: coverage `8ced780c89b919f4b3e3a554970863dd52cb4320`; plan `d81c7b78773c1cd6ca98b63cd5d2b7c9ea76b0b1`.


### Step 149 — Audit one-sample t-test API and R reference (2026-12-20)

- Rechecked the pinned rStats.js v1.43.0 `tTest` implementation, TSDoc, public root/tests export chain, vector and formula overload distinction, defaults, NaN handling, minimum sample size, constant-data error, and result fields.
- Confirmed an important display distinction: `confInt` is the confidence interval for the population mean; it is not an interval for the mean-minus-reference null contrast. The Navigator must label it accordingly and display the explicitly supplied reference value separately.
- Extracted upstream R 4.6.2 fixture case 0 into `fixtures/one-sample-t-rstats-1.43.0.json`: x=[1.2, 3.4, 2.2, 5.1], mu=0, t=3.5457939352911922, df=3, p=0.03820522418562889, 95% population-mean CI [0.30485674548470171, 5.6451432545152986].
- Added `one-sample-t-audit.md` with the confirmed API contract, design limits, missingness policy, R reference, and integration gates. Updated the method record's review confidence/evidence while deliberately leaving execution status `not-integrated`.
- This step confirms the API and reference case only; adapter, UI, and Chromium verification remain pending.
- Commits: fixture `5f4055eaa92d89f151acb6732f38a3d7689228e6`; audit `73eea52aff71c15f5077a7fa1d39d59855a9b5ef`; method evidence `a8d2d1cae438c4e77aa4b7485966ac421c193647`.


### Step 150 — Add and test the guarded one-sample t-test adapter (2026-12-20)

- Added `prepareOneSampleTInputs` and `executeOneSampleTTest`. The adapter accepts only finite numeric measurements, counts recognized missing cells, requires a prespecified complete-case policy when needed, and requires at least two complete observations.
- Requires an explicit finite reference value, a prespecified two-sided/one-sided alternative, and a supported confidence level. Calls the public `tTest(sample, { mu, alternative, confLevel })` overload; all inferential calculations remain in rStats.js.
- Validates the returned t/df/p/CI/estimate/reference/SE contract while permitting the infinite endpoint returned for one-sided confidence intervals.
- Added tests for missingness accounting, input validation, reference/option forwarding, the extracted R fixture, one-sided intervals, unavailable API, and malformed results.
- GitHub Actions run [50608830753](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50608830753) passed **202/202 Node.js tests** and the complete existing Chromium smoke suite. Browser execution of this new method is not yet wired and remains a later gate.
- Commits: adapter `e4a349e5233530f2fc10b0b30aae8bbd8a15446e`; tests `fb46355d4d322b7a0a2eb9c9297f2f533bf7ad74`.


### Step 151 — Add adaptive one-sample mean questions and synchronized context (2026-12-20)

- Added bilingual adaptive questions for the one-sample t alternative, prespecified complete-case policy when the selected outcome has missing values, and confidence level for the population-mean interval.
- Added the `oneSampleMean` context schema and profile synchronization for selected outcome, missing count, and missingness state. When no values are missing, the context records `no-missing-values`; when values are missing, it does not assume a policy.
- Changing the selected outcome, comparison structure, or estimand clears dependent one-sample answers and their answered-question IDs. Changing the alternative clears the downstream confidence-level answer.
- Added tests for profile-derived missingness, no-missing defaults, and stale-answer invalidation.
- GitHub Actions run [50609110850](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50609110850) passed **204/204 Node.js tests** and the complete Chromium browser smoke suite.
- The new questions are not yet exposed by adaptive ask rules; that is the next step. Commits: questions `2728552dfcb7b70a7ba9932bf3fd32c695d64fa4`; context schema `da9513950a3980235a226a1a20f40b5cdcae0c4a`; context synchronization `aac6ecc7c7a6fbe740c5555b1b7c34051fb856ad`; tests `f8d04fb563036f33ab25ad5bfd18255aef42a6a5`.


### Step 152 — Gate one-sample t recommendations on complete design choices (2026-12-20)

- Added adaptive ask rules for prespecified missingness handling, alternative hypothesis, and confidence level. The one-sample t prefer rule now requires all three in addition to the existing confirmed continuous outcome, reference value, independent units, and sample-size gate.
- Added hard method-specific abstentions for dependent observations, unprespecified missingness, and an unresolved alternative. Existing one-sample binary and signed-rank routes are not altered.
- Updated the positive one-sample mean scenario to include explicit scale confirmation and added boundary scenarios for prespecified missingness, unprespecified missingness, uncertain alternative, and clustered observations.
- The first scenario run exposed a missing `measurementTypeConfirmed: true` field in the legacy positive fixture; corrected the fixture rather than weakening the existing global scale-confirmation abstention.
- GitHub Actions run [50609447368](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50609447368) passed **206/206 Node.js tests** and the complete Chromium browser smoke suite.
- Recomputed inventory: 86 methods, 197 rules, 159 questions, 218 scenarios; 49 routed, 37 unrouted, 24 verified, 25 routed-but-not-executable, 62 not executable. No duplicate IDs, unresolved method references, unresolved ask-question references, or unresolved scenario abstention references.
- Updated `ROUTING-COVERAGE.md`. Commits: rules `85c3df3350e4da6a0c35196ac3c9426616f08170`; scenarios `ecb7014454f54df355c99d4617e4e449155dd773`; routing tests `e1eecd027ecf14f93cf768e766fb7207cfacd68f`; fixture correction `abfce17cb75d752552cce5d0558012f6615cb660`; coverage `8e0e5345714e6cda2f120339b9de7a29ced7089a`.


### Step 153 — Integrate one-sample t execution UI and verify the R fixture in Chromium (2026-12-20)

- Connected the guarded adapter to the Navigator run dispatch using the public root `rs.tTest` export and added a bilingual result panel for sample mean, population-mean confidence interval, explicit μ0, t, df, p-value, standard error, complete observations, and excluded missing observations.
- The result panel explicitly distinguishes the confidence interval for the population mean from the mean-minus-reference contrast and warns against mechanical normality-test method switching.
- Added a temporary test-server metadata override for `one-sample-t-test` only, allowing the run button to be exercised without prematurely marking the production catalog executable.
- Added a Chromium flow that starts from the loaded CSV profile, confirms measurement scale and independent units, supplies μ0/alternative/confidence level, runs the public API, and compares t/df/p/CI/mean against the extracted R 4.6.2 fixture.
- GitHub Actions run [50609780503](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50609780503) passed **206/206 Node.js tests** and the complete Chromium suite, including the new one-sample numerical execution check.
- Production method metadata intentionally remains `not-integrated` until the fixture override is removed and the same browser test passes against the production catalog.
- Commits: UI `a77cb08ed7287054310a0d48cc84cfa1748a6f27`; browser smoke `f2b19a3e57dda58340351af03960fd066f5530d1`; CI `50609780503`.


### Step 154 — Verify one-sample t against production metadata and reconcile execution status (2026-12-20)

- Promoted `one-sample-t-test` to `implemented` / `implemented-and-verified` only after the temporary browser metadata override was removed.
- Extended the method metadata schema to include the execution-status fields and the software-reference-fixture evidence kind used by the catalog; corrected the method record to describe the returned confidence interval as an interval for the population mean.
- Added the method to the verified-execution audit allowlist, removed the smoke-server override, and reran the full Chromium suite against the production method catalog.
- GitHub Actions run [50610005748](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50610005748) passed **206/206 Node.js tests** and the complete Chromium suite. The one-sample R 4.6.2 numerical check passed with the production run button enabled.
- Reconciled coverage: 86 methods, 197 rules, 159 questions, 218 scenarios; 49 routed, 37 unrouted, 25 verified executions, 24 routed-but-not-executable, and 61 not executable overall.
- Updated `ROUTING-COVERAGE.md` and `PLAN.md`. Commits: method status `a61d448efe0c5396f24d85ba927126e3953036f0`; schema `0e587997b7bcca713c19d8150b860fb7cade2fe8`; execution allowlist `bf148964b7154ab8796f8823eeb47bf7113f7971`; production smoke `e13d03f2c5cf18ef7122f879098a31221a4cf64f`; coverage `b497bfb3261759f61cd8fa776055c0252c04365d`; plan `ba8ffecc1691839eb664e9cf9ff4d0852c4243ac`.


### Step 155 — Audit classical one-way ANOVA API and R reference (2026-12-20)

- Rechecked rStats.js v1.43.0 `onewayTest` source/TSDoc and the public tests export. Confirmed `varEqual` defaults to false (Welch), so classical ANOVA must pass `{ varEqual: true }` explicitly; the group-array overload requires at least two observations per group and errors when pooled within-group variance is zero.
- Confirmed the result contract is omnibus F, numerator/denominator df, p-value, method label, and warnings; no post-hoc contrasts are returned. The Studio adapter will prepare complete cases explicitly rather than relying on API-side missing-value behavior.
- Extracted R 4.6.2 `aovOneway` fixture case 10 into `fixtures/classical-oneway-anova-rstats-1.43.0.json`: four groups (n=40,35,38,33), F=3.2439617537471075, df=(3,142), p=0.023915449860525916. For a one-factor independent-groups design, this is the classical equal-variance F test equivalent to `onewayTest(groups, { varEqual: true })`.
- Added `classical-oneway-anova-audit.md` with design/assumption gates and the R reference. Updated the method record's review confidence and evidence; execution status remains `not-integrated`.
- Commits: fixture `e3bfba4babeb51b131e9fb16db80fa24453bbee9`; audit `04640738ffe44beb9cd5e089acbb4a057be392b8`; method evidence `3b43d3ee9b28db8917c44bd764a2f32d7e6ead63`.


### Step 156 — Add shared one-way input preparation and guarded classical ANOVA adapter (2026-12-20)

- Refactored Welch one-way input preparation into a shared profile-confirmed grouping/complete-case helper while preserving the existing Welch public adapter and error semantics.
- Added `prepareClassicalOneWayInputs` and `executeClassicalOneWay`. The adapter requires `commonVarianceAssumed === true`, explicitly calls `onewayTest(groups, { varEqual: true })`, and validates the classical method label, F statistic, df1=k−1, df2=N−k, and p-value. It surfaces zero pooled-variance/API errors rather than fabricating results.
- Added tests for explicit common-variance confirmation, exact option forwarding, group-level and minimum-size validation, prespecified complete-case handling, invalid result shapes, and the R 4.6.2 reference fixture.
- GitHub Actions run [50610502130](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50610502130) passed **209/209 Node.js tests** and the complete Chromium browser smoke suite.
- Commits: shared adapter/classical executor `306f9efdf5b8386e12212b3c0bf2e413436ae881`; tests `b6c9fe8027e27d2d2275cc126aaa6345b1db094c`.


### Step 157 — Integrate classical one-way ANOVA UI and verify the R fixture in Chromium (2026-12-20)

- Added the classical one-way execution branch to the Navigator and reused a shared bilingual one-way result renderer for Welch and pooled-variance models. The panel shows F, numerator/denominator df, p-value, group count, complete/excluded counts, and per-group counts.
- The classical route passes the user's explicit `commonVarianceAssumed === true` decision to the adapter, which calls the public `tests.onewayTest(groups, { varEqual: true })` overload.
- Added a temporary test-server metadata override for this method only, then exercised the full profile-first intake and actual rStats.js execution in Chromium using the extracted R 4.6.2 `aov` fixture.
- The browser check matched F=3.2439617537, df=(3,142), p=0.0239154499 and group counts 40/35/38/33; it also verified the pooled-variance and omnibus-only interpretation text.
- GitHub Actions run [50610773239](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50610773239) passed **209/209 Node.js tests** and the complete Chromium suite, including the new classical ANOVA check.
- Production method metadata remains `not-integrated` until the override is removed and the browser test passes against the production catalog.
- Commits: UI `15511dea954d20787e3118aad35477606c824be3`; browser smoke `f0ca9e49ae789d3c6642b3b544c5c905dfc4ff33`.


### Step 158 — Verify classical one-way ANOVA against production metadata and reconcile coverage (2026-12-20)

- Promoted `classical-one-way-anova-equal-variance` to `implemented` / `implemented-and-verified` only after removing the temporary browser metadata override.
- Added the method to the execution audit allowlist and reran the full Chromium suite against the production method catalog. The test exercised the explicit common-variance response and actual `onewayTest(groups, { varEqual: true })` execution.
- GitHub Actions run [50610959600](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50610959600) passed **209/209 Node.js tests** and the complete Chromium suite. F/df/p and group counts matched the R 4.6.2 one-factor `aov` fixture.
- Reconciled coverage: 86 methods, 197 rules, 159 questions, 218 scenarios; 49 routed, 37 unrouted, 26 verified executions, 23 routed-but-not-executable, and 60 not executable overall. The exact verified/routed ID lists were reconciled from the live catalogs.
- Updated `ROUTING-COVERAGE.md` and `PLAN.md`. Commits: method status `3a17eb204fb15ad875e8c60af10e05faec819f44`; execution allowlist `d9a57c94bf1d4ab60cb6b3d22739139ad474ca83`; production smoke `490143044a171a831c2770c634b310f9a3ab5fdf`; coverage counts/section `329a1a5f842a9f3e7511b14030405254803af833`; exact inventory reconciliation `a5dfb7250fd221ae000d4c570dd29f45c4d746d8`; plan `835d1b848854f6733e6c0ea9f89a3957cce3c209`.


### Step 159 — Audit Kruskal–Wallis API and tied-data R reference (2026-12-20)

- Rechecked the pinned rStats.js v1.43.0 `rankTests.ts` implementation and public tests export. Confirmed the direct grouped-sample overload `kruskalTest(groups)`, pooled ranking with average ranks for ties, tie correction, asymptotic chi-square reference with k−1 df, and absence of an exact/permutation option.
- Confirmed the grouped-sample path drops NaN values but rejects empty groups; the Studio adapter will use explicit complete-case preparation and reject non-finite values rather than rely on implicit omission.
- Extracted R 4.6.2 fixture case 2 into `fixtures/kruskal-wallis-rstats-1.43.0.json`: five groups (n=27/11/7/12/14) with tied observations, H=11.367442674201655, df=4, p=0.022730527861344517.
- Added `kruskal-wallis-audit.md` and updated the method record. Confirmed ordinal labels require the existing explicit order-confirmation flow and can be mapped to increasing numeric codes without implying equal intervals.
- The method remains `needs-integration` / `not-integrated`; adapter, UI, and browser verification are pending.
- Commits: fixture `b946b7409ba32a1ee8f919d777b6c46012aca3b0`; audit `56ed0fb88e1ceeb7294ac2c833edf87b8a476ce9`; method evidence `201557f6e8d5b2a35274dc77ea379694adf65f1d`.


### Step 160 — Harden Kruskal–Wallis routing for ordinal order and missingness (2026-12-20)

- Updated the Kruskal–Wallis prefer rule to require explicit measurement-scale confirmation; continuous outcomes are eligible directly, while ordinal outcomes require a validated `categoryOrderConfirmed === true` and a complete `orderedLevels` sequence.
- Added the no-missing/prespecified-complete-case requirement and extended the shared multi-group missingness abstention to include Kruskal–Wallis. Existing ordinal-order abstention remains global.
- Updated the positive ordinal scenario with confirmed scale/order and explicit no-missing state. Added positive cases for continuous outcomes and prespecified complete-case handling, plus abstention cases for unprespecified missingness and unconfirmed ordinal order.
- Added decision-catalog tests and profile-first question-flow tests confirming the missingness question and the exact observed-category-order validation.
- GitHub Actions run [50611960868](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50611960868) passed **212/212 Node.js tests** and the complete Chromium suite.
- Reconciled inventory: 86 methods, 197 rules, 159 questions, 222 scenarios; 49 routed, 37 unrouted, 26 verified, 23 routed-but-not-executable, and 60 not executable. No duplicate IDs or unresolved rule/scenario references.
- Updated `ROUTING-COVERAGE.md`. Commits: prefer/missingness guards `80f976bf280bd0458047b07455e61de1ffcfd518`; scenarios `b995e3da9731d0cbe9c9fb3ef15f37a348352769`; routing tests `b5db9cb01f5233eaf0e01373aa11f727ba08bd20`; explicit scenario structure `93a6230068a268e7301777d2b25e43e87e22e941`; engine tests `b13ef4069ec6ba8511f6d0f236260fd2c4e4d0a5`; test catalog loading `867984c350fb0984ee144c3acdc83f7ae4fa670c`; assertion correction `6306d3ec1cc17575122b784a1d6007e89c5a334b`; coverage `587fdc5c827e57eee890d2632c11fa128056230d`.


### Step 161 — Add reusable grouped-sample preparation and guarded Kruskal–Wallis adapter (2026-12-20)

- Generalized the shared independent-group preparation path so Welch/classical ANOVA retain their two-observation-per-group rule while Kruskal–Wallis uses the API's one-observation-per-group minimum.
- Added `prepareKruskalInputs` and `executeKruskalWallis`. The adapter requires explicit scale confirmation, accepts finite numeric continuous values or maps explicitly ordered ordinal labels to increasing codes, validates that the order covers every observed category exactly once, and requires a prespecified complete-case policy when missing rows exist.
- Delegates H, tie correction, df, and asymptotic p-value to the public `tests.kruskalTest(groups)` export. Validates the method label, H, df=k−1, and p-value; reports sparse groups without silently excluding them.
- Added tests for the tied R 4.6.2 fixture, ordinal order-preserving mapping, explicit scale/order confirmation, missingness, empty groups, non-finite values, and malformed API results.
- The initial refactor changed two legacy validation-message wordings; restored the existing Welch/classical message semantics and aligned the new Kruskal assertions without weakening any checks.
- GitHub Actions run [50612441017](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50612441017) passed **216/216 Node.js tests** and the complete Chromium suite.
- Commits: shared grouped adapter/Kruskal execution `d811bcb052`; explicit scale confirmation `4ee0b2693320975cdbd9f84246cfb9420683b64b`; validation wording `2367b6ad24b528876110958a21feb2985be16b62`; Kruskal test expectation updates `00bcfaf69063ef52ee880b7ce4930721da788e13`; scale-confirmation assertion `cd2822016d49beb36bfb4d136c6a42993ac5e03b`.


### Step 162 — Verify Kruskal–Wallis execution against the production catalog (2026-12-20)

- Removed the temporary Chromium test-server metadata override; the browser smoke now loads the unchanged production method catalog and enables the Kruskal–Wallis run action only from committed metadata.
- Promoted `kruskal-wallis-independent-groups` to `implemented` / `implemented-and-verified` and added it to the execution-status allowlist.
- The production Chromium flow confirmed the profile-first intake, explicit continuous/ordinal scale and order handling, independent-group design, omnibus rank/distributional target, and missingness gate; it then executed the pinned rStats.js v1.43.0 public `kruskalTest(groups)` export.
- The tied-data R 4.6.2 reference matched: H=11.3674426742, df=4, p=0.0227305279; group counts 27/11/7/12/14. The result panel retains the tie-corrected asymptotic chi-square and non-median-test interpretation.
- GitHub Actions run [50623919954](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50623919954) passed **216/216 Node.js tests** and the complete Chromium browser smoke suite against production metadata, without a test-server override.
- Reconciled inventory: 86 methods, 197 rules, 159 questions, 222 scenarios; 49 routed, 37 unrouted, 27 verified executions, 22 routed-but-not-executable, and 59 not executable overall. Duplicate IDs and unresolved method/question references remain zero.
- Commits: production metadata/test promotion `600935bb7ef3c8bee0b826278b1be5a1908ea75f`; this progress/inventory reconciliation follows in a separate documentation commit.


### Step 163 — Audit the exact one-sample binomial API and add the guarded count adapter (2026-12-20)

- Confirmed the pinned rStats.js v1.43.0 public `tests.binomTest` export, its count overload, explicit p/alternative/confidence options, exact probability-ordering p-value, and Clopper–Pearson interval.
- Added the R 4.6.2 reference fixture (35/54, p₀=0.5, greater, 99% CI) and `prepareOneSampleBinomialInputs` / `executeOneSampleBinomialTest`. The adapter validates the selected event level, exactly two observed levels, independent/common-probability Bernoulli trials, missingness policy, p₀, alternative, confidence level, and returned API shape; all inferential calculations remain in rStats.js.
- Added unit coverage for event-level mapping, missingness, design confirmations, malformed API results, and the numerical reference fixture.
- Commits: adapter/audit `77e538415d3296c9e1ad232e794eab519b4854e1`; fixture metadata correction `e0031c7bfc359d874022cb2dcde44a67dc3c16e1`.

### Step 164 — Add dedicated one-sample proportion context and reset semantics (2026-12-20)

- Added `oneSampleProportion` to the study-context schema and profile synchronization, including selected outcome, missing count, and automatic no-missing state.
- Outcome/scale/estimand/comparison/dependence/reference changes and changed trial-model answers clear downstream binomial confirmations so stale assumptions cannot silently survive edits.
- Added tests for missingness synchronization, complete-case state, outcome changes, and dependence changes.
- Commits: context/schema `c61783eb276831302c9a5c360bd93fb64fd5313d`; reset test correction `8fd9459e20d2ae2deecaaef2354f128eab914fc3`.

### Step 165 — Add adaptive Bernoulli-model questions, rules, and counterexamples (2026-12-20)

- Added bilingual questions for common-probability independent trials, prespecified missingness handling, alternative hypothesis, and confidence level.
- Gated both exact and asymptotic one-sample proportion candidates on the confirmed Bernoulli model and valid missingness/alternative/confidence context. Added hard abstentions for dependent/heterogeneous trials, unprespecified missingness, and unresolved alternatives.
- Added reference-probability bounds and a hard abstention for p₀ outside [0,1]; the corresponding context reset and scenario checks are covered.
- Commits: route/questions `879d92d1252ce2aa503ef5228841d9b443d275e7`; bilingual/test correction `551a5328b8bf60e88627f7a3b22aea510516b0eb`; live-catalog question tests `0af57236f50bf81c75236522703bb3634dcd6fcb`; p₀/dependence guard `c3f90cd79da1ff59c01e7bc644dc277dcb9fe152`.

### Step 166 — Wire the browser execution dispatch and bilingual result panel (2026-12-20)

- Connected the Navigator run action to `tests.binomTest` through the guarded adapter and added a bilingual result panel for observed proportion, p₀, confidence interval, exact p-value, success/failure counts, and excluded trials.
- Commit: `2a453ccfcb13c7db7a0f1c9f9f8b13bac19266c6`; GitHub Actions run [50624990162](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50624990162) passed 227/227 Node.js tests and the full Chromium suite.

### Step 167 — Verify abstention and design-reset behavior in Chromium (2026-12-20)

- Added browser checks confirming that unprespecified missingness and dependent/heterogeneous trials suppress both recommendations and execution. Added a reference-probability bounds scenario and dependence-change reset test.
- GitHub Actions run [50625235830](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50625235830) passed 229/229 Node.js tests and the complete Chromium suite.
- Browser gate test commit: `01e5452d382577726bfd1db6db78211204d1fd93`.

### Step 168 — Promote and verify one-sample exact binomial execution against production metadata (2026-12-20)

- Promoted `one-sample-exact-binomial` to `implemented` / `implemented-and-verified` only after adding it to the explicit execution allowlist and removing all test-server metadata overrides.
- Added a production-catalog Chromium run using the R 4.6.2 fixture. It verifies 35 successes, 19 failures, 54 trials, observed proportion 0.64814814814814814, p₀=0.5, exact p=0.020111782047858445, and 99% Clopper–Pearson interval [0.48128285624065131, 1].
- GitHub Actions run [50625494148](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50625494148) passed **229/229 Node.js tests** and the complete Chromium browser suite, including missingness/dependence abstention checks.
- Reconciled inventory: 86 methods, 205 rules, 163 questions, 230 scenarios; 49 routed, 37 unrouted, 28 verified executions, 21 routed-but-not-executable, and 58 not executable overall. Duplicate IDs and unresolved method/question references remain zero.
- Commit: `ab1d38efe63c196c7555a66764a728f1d6782b32`; inventory reconciliation was recorded in `6ffaf2bf99f96bc046e8b97b9bf2ca0811c733da`.


### Step 169 — Derive null expected counts and gate the asymptotic proportion alternative (2026-12-20)

- Profile synchronization now derives n p₀ and n(1−p₀) from the complete trial count and the prespecified reference probability. Values outside p₀∈(0,1) clear the expected-count fields.
- Added a bilingual prespecification question for the continuity-corrected chi-square approximation. The route is offered only when both expected counts are at least 5 and all binary-trial, event, missingness, alternative, and confidence requirements are satisfied. The exact binomial method remains available when the approximation was not prespecified.
- Added counterexample scenarios and tests for sparse counts and non-prespecified asymptotic inference. The shared confidence-level wording now accurately covers both Clopper–Pearson and continuity-corrected Wilson intervals.
- Commits: route/context/question `604ce913f7712b5802c73454390b8b88a2d059f5`; floating-point assertion tolerance `9f5c9b4c3b413cce8f000c48fc9d564d24d004d8`.

### Step 170 — Audit and implement the one-sample continuity-corrected propTest adapter (2026-12-20)

- Verified the rStats.js v1.43.0 `propTest` one-sample count overload, Yates continuity correction, expected-count warning threshold, one-sided signed-root behavior, and continuity-corrected Wilson interval. Added the R 4.6.2 case-11 fixture and source audit.
- Added a guarded adapter that reuses the confirmed Bernoulli/event/missingness preparation, requires explicit asymptotic prespecification and both expected counts ≥5, passes p₀/alternative/confidence/correct explicitly, and rejects API warnings or malformed results.
- Commit: `ac07490193b3d3e056607cd8637e25c0ed730c16`.

### Step 171 — Integrate and browser-verify the asymptotic one-sample proportion execution (2026-12-20)

- Wired the Navigator run action to `tests.propTest` and added the bilingual result panel for X², df, p-value, observed proportion, expected/observed counts, excluded trials, and continuity-corrected Wilson interval.
- Promoted `one-sample-proportion-chi-square` to `implemented` / `implemented-and-verified` only after adding it to the explicit execution allowlist and a production-catalog browser test.
- Chromium matched the R 4.6.2 reference: X²=1.2382366514838381, df=1, p=0.86709441755184646, estimate=0.14705882352941177, 99% interval=[0.09243856304741678, 1]. The same run revalidated exact binomial execution and abstention gates.
- GitHub Actions run [50626315438](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50626315438) passed **233/233 Node.js tests** and the complete Chromium suite.
- Commit: `015d8b3c86e9cfd0810dbfa93ca5c1793e6d612b`.

### Step 173 — Reconcile the second one-sample proportion method and shared interval wording (2026-12-20)

- Updated the source audit, plan, progress, and routing coverage for the 29th verified execution. Corrected the shared confidence-level prompt/help so it distinguishes Clopper–Pearson exact intervals from continuity-corrected Wilson intervals.
- Current inventory: 86 methods, 206 rules, 164 questions, 232 scenarios; 49 routed, 37 unrouted, 29 verified executions, 20 routed-but-not-executable, and 57 not executable overall. Duplicate IDs and unresolved method/question references remain zero.


### Step 174 — Audit and add the guarded one-sample z-test adapter (2026-12-20)

- Verified the public rStats.js v1.43.0 `tests.zTest(x, { mu, sigmaX, alternative, confLevel })` export, its positive known-σ requirement, minimum n=3, one-sided interval behavior, and R 4.6.2 fixture case 0.
- Added the adapter requiring a confirmed continuous outcome, independent observations, externally known positive finite population SD, non-empty provenance/applicability rationale, reference mean, alternative, confidence level, and missingness policy. The fixture was normalized from the exact pinned source values; no guessed sample values remain.
- Commits: adapter/audit `c276f4d297c102bd820078beb1454b8bfd9ab63e`; source-fixture correction `41456a0e23711da983b93533d15d7076377db86b`; exact precision correction `14213d4097296bd1bcaa3eae1fdd8f54460f9f07`.

### Step 175 — Add known-SD provenance intake, t fallback, and reset semantics (2026-12-20)

- Added an initial known-population-SD provenance question before selecting a one-sample mean procedure. Explicit No enables the one-sample t-test; Yes requires numeric σ, external source, and confirmation before z-test eligibility.
- Added z-specific missingness, alternative, and confidence questions; abstentions for dependent observations, unprespecified missingness, and unsure alternatives; and a minimum-complete-sample-size guard. Updated t-test rules to remain available when known SD is explicitly declined.
- Changing the primary outcome, measurement scale, design, or estimand clears stale known-SD values/source/confirmation. Fixed `findColumn` so an absent selector cannot silently match a column whose name is also undefined.
- Commits: rule/context `6955b779c885ba92c88e3a6edef059998008e939`; selector/test correction `0b1a1323fced68dbed06d0c429e9f86d12744663`; t fallback condition `5368913b49c52b2e69e9086d8ddb2b57aee9a817`.

### Step 176 — Integrate and verify the one-sample z-test in the production Navigator (2026-12-20)

- Wired the run action to `tests.zTest` and added the bilingual result panel for sample mean, μ₀, known σ, z, p-value, confidence interval, sample count, and external source disclosure. The renderer handles one-sided infinite endpoints.
- Added a production-catalog Chromium flow that fills the external SD, confirmation, and source fields, then executes the z-test. The existing t-test browser flow now explicitly declines known σ and verifies fallback.
- Commit: `c261ac19d540b99351d077595f750ab1bbae245d`; the subsequent precision-aligned run [50628529294](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50628529294) passed 238/238 Node.js tests and Chromium.

### Step 177 — Validate one-sided interval bounds and complete the z-test scenario matrix (2026-12-20)

- Tightened CI validation so two-sided intervals must be finite, less alternatives must have only a −∞ lower endpoint, and greater alternatives must have only a +∞ upper endpoint. Added unit coverage for correct and malformed one-sided intervals.
- Reconciled z-test ask/abstain scenario references and added a hard abstention for fewer than three complete observations.
- GitHub Actions run [50628819954](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50628819954) passed **239/239 Node.js tests** and the complete Chromium suite.
- Commits: interval validation `346b9491458933e010d7280caa07c9b408b9dde9`; scenario matrix `ea8f96a8dc21085502d7933a228b0e5633871a4d`.
- Current inventory: 86 methods, 214 rules, 164 questions, 240 scenarios; 49 routed, 37 unrouted, 30 verified executions, 19 routed-but-not-executable, and 56 not executable overall. Duplicate IDs and unresolved method/question references are zero; 36 legacy scenario references across 31 unique IDs remain for a separate reconciliation pass.


### Step 178 — Add profile-first signed-rank estimand and intake gates (2026-12-20)

- Exposed `signed-rank-location-shift` for continuous and positive-continuous outcomes only; arbitrary ordinal codes no longer receive this estimand. Added the `oneSampleRank` context and schema, explicit symmetry/missingness/alternative/confidence questions, and abstentions for asymmetry, dependence, unprespecified missingness, unsure alternative, and fewer than two complete observations.
- Changing outcome, measurement scale, design, or estimand clears signed-rank state and symmetry confirmation; changing μ₀ clears only the symmetry confirmation. Added tests for context synchronization and stale-answer invalidation.
- Commits: intake/gates `05c01c3afd9d5961168ac3bcdae7e6a7f20d5cb3`; quantitative estimand exposure `1dca5beb4ab777b6eb900d310a05d90f750bcffc`.

### Step 179 — Audit and add the guarded one-sample wilcoxTest adapter (2026-12-20)

- Verified the public root `tests.wilcoxTest` export, exact/approximate behavior, ties/zeros handling, outcome-scale estimate/interval semantics, and R 4.6.2 fixture case 215. The adapter translates the outcome-scale estimate/interval by μ₀ for the location-shift result and reports signed-difference diagnostics.
- Added unit tests for exact V/p/interval, symmetry/dependence/estimand guards, malformed intervals, and separate zero/tied-magnitude diagnostics.
- Commits: adapter and audit `a848e358970dbe5551468e8b1077736b3b3bf6b0`; diagnostic edge-case test `68d91a45843ee6e4f088d7a6d4c43752efb43470`.

### Step 180 — Integrate and verify one-sample Wilcoxon in Chromium (2026-12-20)

- Wired the Navigator to `tests.wilcoxTest` and added the bilingual result panel for V, p, Hodges–Lehmann pseudomedian, location and shifted intervals, achieved confidence, sample/missing counts, signs, zeros, and tied absolute deviations.
- Production-catalog Chromium matched the R 4.6.2 case-215 exact reference. GitHub Actions run [50630417023](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50630417023) passed **243/243 Node.js tests** and the complete Chromium suite.
- Commits: UI integration `2c788167314541cf99fce2c0f698aa20775697fc`; browser assertion normalization `4dafbaddfc8df3c09e6eafd1d0a09cd9bab711c1`.
- Current inventory: 86 methods, 222 rules, 167 questions, 248 scenarios; 49 routed, 37 unrouted, 31 verified executions, 18 routed-but-not-executable, and 55 not executable overall. Duplicate IDs and unresolved method/question references are zero; 36 legacy scenario references across 31 unique IDs remain for a separate reconciliation pass.


### Step 181 — Integrate and verify Cochran's Q for related binary complete blocks (2026-12-20)

- Added a guarded `prepareCochranQInputs` / `executeCochranQ` adapter. It builds the blocks-by-conditions matrix from explicit block and condition identifiers; rejects duplicate block-condition cells, non-binary coding, unknown condition levels, and incomplete blocks unless a prespecified exclusion policy is supplied. It requires at least three conditions and two complete blocks, and refuses a matrix with no within-block discordance. Block ordering uses a Set to avoid quadratic duplicate checks.
- Wired the adapter and bilingual result panel to the production Navigator. The result reports Q, df, asymptotic p, complete/incomplete block counts, informative blocks, and condition-specific success proportions.
- Added explicit intake gates for binary measurement confirmation, success level, complete-block structure, independence between blocks, and omnibus primary comparison scope. A paired design alone no longer establishes independent blocks; no success level or comparison scope is inferred.
- Pinned the rStats.js v1.43.0 TSDoc example as a fixture. Chromium matched Q=3.5, df=2, p=0.17377394345044514, six complete blocks, and four informative blocks.
- GitHub Actions run [50636545075](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50636545075) passed **249/249 Node.js tests** and the complete Chromium suite.
- Commits: adapter `080cc1d2956c912d4f7dfaeb1db18994bf916784`; UI `fd06def20f7c6422e71a656dd3a73219d413d425`; explicit block independence `1cc30df60c1bc17d6ece15f6f0d50502b2de60c0`; routing/confirmation corrections `9b29534c26ef23fcdc9edb81ff5a0d7f2c892006`, `a89d14d1c97be01c1af535da119277ac6e77977a`, `91b18559c0c3642e2669529cb04af957940e8f2a`, `9b2273046bb9885c908b572248b5f9a2d31dbec8`; browser fixture/integration `236fe7ce60e8cf87bfff65e0dc6135552671b6ae`; metadata/test corrections `53e3e489309085f45686b566907e02e768630dbe`, `94bde565a6666322eae054e07d39f9a72f3817c0`; final adapter guard `7288fafb4f0ea238d0a807954663dd4af2b16c8a`.
- Current inventory: 86 methods, 225 rules, 169 questions, 252 scenarios; 49 routed, 37 unrouted, 32 verified executions, 17 routed-but-not-executable, and 54 not executable overall. Duplicate IDs and unresolved method/question references remain zero; 36 legacy scenario references across 31 unique IDs remain for separate reconciliation.



### Step 182 — Integrate and verify Friedman complete-block omnibus execution (2026-12-20)

- Added `prepareFriedmanInputs` / `executeFriedman` using the pinned rStats.js v1.43.0 `friedmanTest` export. The adapter uses explicit block and condition identifiers, requires complete blocks, validates the outcome scale, maps ordinal categories only after explicit order confirmation, rejects duplicates and incomplete data without a prespecified policy, and refuses matrices with no within-block variation.
- Added a bilingual result panel with chi-square, df, asymptotic p, complete/incomplete blocks, informative blocks, and within-block tie diagnostics. The interpretation explicitly distinguishes an omnibus rank test from pairwise follow-up and arbitrary-shape median testing.
- Generalized complete-block intake to require independent blocks and an explicit omnibus comparison scope for rank procedures; updated the ordinal-order gate and Quade/Friedman routing rules.
- Chromium matched the pinned TSDoc example: chi-square=0.4, df=2, p=0.8187307530779818, five complete blocks.
- GitHub Actions run [50638577522](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50638577522) passed **252/252 Node.js tests** and the complete Chromium suite.
- Commits: adapter/tests `74b3082745981241037ab7a05b0fc88977a50ad8`; UI/fixture `af5f42724c79eccef3cd29df613449e2d6f3ac1c`; shared Quade question-flow correction `9eb4a27a1948e92f38c4730212a06dfeeac2bb9d`; prompt correction `e4eddd5df7c4dfae390014b3933669aa49d7f44a`.

### Step 183 — Integrate and verify Quade weighted-rank complete-block execution (2026-12-20)

- Added `prepareQuadeInputs` / `executeQuade` using the pinned rStats.js v1.43.0 `quadeTest` export. It reuses explicit complete-block matrix construction, requires continuous interval-scale data, independent blocks, and confirmed additive block effects, and rejects ordinal outcomes.
- The adapter validates Quade F and the expected numerator/denominator degrees of freedom from the number of treatments and complete blocks.
- Added a bilingual result panel explaining the approximate F reference, additive block-effects assumption, and distinction from Friedman.
- Chromium matched the pinned TSDoc example: F=0.20634920634920637, df=(2,8), p=0.8177464498805584, five complete blocks.
- GitHub Actions run [50638945624](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50638945624) passed **254/254 Node.js tests** and the complete Chromium suite.
- Commits: adapter/tests `aadf4113cd6d39b9a52b6fe084691423cf92b0f7`; UI/fixture/metadata `091e7b6a083ac2c8b509473bacaccfd7c15c4fe5`.
- Current inventory: 86 methods, 227 rules, 169 questions, 254 scenarios; 49 routed, 37 unrouted, 34 verified executions, 15 routed-but-not-executable, and 52 not executable overall. Duplicate IDs and unresolved method/question references remain zero; 36 legacy scenario references across 31 unique IDs remain for separate reconciliation.

### Step 184 — Audit Dunnett many-to-one API contract (2026-12-21)
- Inspected the exact rStats.js v1.43.0 `dunnettTest` implementation, grouped-label normalization, and public `tests` export. Confirmed sorted-label control semantics, two-sided default, one-sided alternative support, pooled-variance multivariate-t inference, output matrix shape, missing-label/NaN handling, and zero-residual-df / zero-pooled-variance errors.
- Added `dunnett-many-to-one-audit.md` with the verified API contract, adapter constraints, treatment-versus-control scope, and explicit distinction between source-example values and an independent R reference.
- The method remains `needs-integration` / `not-integrated`; no execution claim or recommendation change was made. Before enabling it, an independent numerical reference, control-first adapter tests, and production-catalog Chromium verification are still required.
- Commit: audit `f4f39490687d3fe342ca6eb74740fdd61316008a`.
- Next: add an independent numerical reference and guarded control-first adapter; do not enable execution until the full browser verification passes.

### Step 185 — Add the guarded Dunnett control-first adapter and independent cross-check (2026-12-21)
- Added `prepareDunnettInputs` and `executeDunnett`. The adapter validates finite continuous outcomes, at least three independent groups with at least two observations each, prespecified complete-case handling, selected control, and explicit alternative. It encodes the selected control under a guaranteed first-sorting API label, preserving the user's treatment order, then maps the returned contrast labels back to the actual group names.
- All pooled variance, standard errors, t statistics, simultaneous multivariate-t probabilities, and p-values are delegated to the pinned public `dunnettTest` export. The adapter validates the one-column result matrices, contrast order, control label, and simultaneous-inference marker.
- Added adapter tests for a non-alphabetical selected control, treatment-order preservation, alternative forwarding, missingness, insufficient group count, and malformed results.
- Added an independent SciPy 1.17.0 fixture for the same three-group source example. The treatment-control t statistics agree to numerical precision; p-values are tolerance-compared at 1e-4 because the two libraries use different numerical integration implementations. This is not represented as an R oracle.
- Commits: adapter `07d1250059eca4574dd286f5948aa8550890a138`; tests `e4a0e249dd6af37c7d25f992a29c5341c845b68b`; independent fixture `7d7e35e0592816c9ea35f993d1b8b6df943d6b09`; audit update `edaf9358d85fbec76f31964abcfced41776022fa`.
- GitHub Actions run `50642185713` was queued for the adapter/test commit at the time of this log entry. Production UI wiring and a real pinned-bundle Chromium numerical check are still pending; Dunnett remains non-runnable.
- Next: inspect and add the production Navigator dispatch/result view, then verify the pinned rStats.js output and edge cases in CI before changing method execution metadata.

### Step 186 — Add the production Dunnett route and repair many-to-one intake order (2026-12-21)
- Added the Dunnett branch to the Navigator execution dispatcher and a bilingual result renderer showing treatment-minus-control statistics, simultaneous p-values, selected control, control-first group counts, contrast count, single-step marker, common-variance/independence assumptions, and limits (no treatment-treatment contrasts or confidence intervals).
- Added adaptive family-prespecification and alternative questions, method-specific abstentions for unprespecified families/unknown direction, and confirmed-scale guards. The family question is asked before control selection; the previous Nemenyi family/control/post-hoc dependency cycle was also removed.
- Added positive, family-not-prespecified, and alternative-unknown scenarios. Reconciled the coverage inventory to 236 rules, 173 questions, 263 scenarios, 36 executable methods, 13 routed-but-not-executable methods, and 50 not executable overall.
- Commits include UI/dispatch `0acfb874630bfad9d4c032b5bb6f71a8c0803c03`, family-order/rule fix `43ae3141b4f56f3cc80eef03fd7d21fc9526d5a4` and `42dcf957ad1bd21451b8de583672b024a40c8a5d`, plus scenario/test coverage `f8bf5bea67b4e5ae25ed3fba0c9e4d1a283193b4`, `4736a75afb9321b90c97a89b1de34ca2830f4168`, and `a977bae0e02d51c1fa5ef9b62f5876fec97eb122`.

### Step 187 — Promote Dunnett to verified production execution (2026-12-21)
- Updated the method record to `implemented` / `implemented-and-verified`, added the complete public API contract, and removed the temporary browser-test metadata override. The execution allowlist now includes Dunnett.
- Production-catalog Chromium verified the actual method metadata and pinned rStats.js v1.43.0 bundle. The browser run matched the TSDoc example and passed the independent SciPy 1.17.0 p-value cross-check (absolute tolerance 1e-4); the UI result and control-first order were verified.
- GitHub Actions run `50644184585` passed the Node.js suite and full Chromium smoke suite with no metadata override.
- Commits: metadata `ef994669a5902bbdd43adb1d8ed1d0e233196903`; removal of test override `91f199818e0226103803becfbfba518dc2033737`; execution allowlist `8d4046c1fbb43a09321e9c11b7e70d4f7a00ef43`.

### Step 188 — Add explicit clarification scenarios and refresh coverage audit (2026-12-21)
- Added scenarios for the missing family-prespecification and missing alternative clarification states, and tests that each scenario resolves to the intended adaptive question without prematurely recommending Dunnett.
- Recomputed catalog integrity: 86 methods, 236 rules, 173 questions, 263 scenarios; no duplicate IDs; no unresolved method or ask-question references; 36 legacy unresolved rule testCaseIds remain across 31 unique IDs.
- Updated `ROUTING-COVERAGE.md`: 36 implemented-and-verified methods, 13 routed-but-not-executable, 50 not executable overall. Added the Dunnett evidence and retained the explicit caveat that the independent SciPy fixture is not an R oracle.
- The follow-up Node.js tests and complete Chromium smoke suite both passed in GitHub Actions run `50644637426`; the latest scenario/catalog state is verified against production metadata.

### Step 189 — Audit Dunn many-to-one API and independent reference (2026-12-21)
- Selected the next routed-but-not-executable method, `dunn-many-to-one-after-kruskal`, from the rank-based many-to-one family.
- Verified the exact public `kwManyOneDunnTest` export in rStats.js v1.43.0, including sorted-label control semantics, `alternative` and `pAdjustMethod` options, tie correction/warning, pooled mean-rank z statistics, single-step simultaneous normal probabilities, result matrix shape, and no-CI limitation.
- Added `dunn-many-to-one-audit.md`, the pinned TSDoc fixture, and an independent SciPy 1.17.0 bivariate-normal reference. For the shared three-group example, z=(1.3416407865, 2.6832815730) and simultaneous p=(0.30272579742071715, 0.013938744281312318); independent SciPy agrees within 1e-10.
- Commits: audit `c71e219644a8f557ad09101ec25522a3c1d567e5`; pinned fixture `8ad2ebd80764effec273cc7c5fca70544553a4f8`; independent fixture `33c710b8c77253e34bcc109150e54190496729b5`.
- Next: build the ordinal/continuous-aware adapter using the existing Kruskal input validator, with selected-control-first synthetic labels and strict validation of the single-step result.

### Step 190 — Add Dunn prespecification and omnibus gates (2026-12-21)
- Added the rank-direction field and adaptive question, a method-specific family-prespecification ask/abstain pair, and an explicit Kruskal–Wallis omnibus-result question. Dunn is withheld if the family is not prespecified, the omnibus test was not run or did not reject, or the rank alternative is unresolved.
- Added scenarios for missing family, missing direction, missing omnibus result, non-rejected omnibus, and not-yet-run omnibus. Confirmed ordinal category order is required for ordinal outcomes.
- Commits: rank alternative schema/question/rules/scenarios `00e695b8701765616b7cdd21b7f4e2f72e65c5ef`, omnibus schema/question/rules/scenarios `71696b2491cc6198374c7f8e0f37901646e8688c`, `5dd89e6ffe42590243249db09505e1ca6ee60fad`, and `03e79e174bc579a399de7158e6a70a7b2e4f2089`.

### Step 191 — Implement guarded Dunn adapter and result UI (2026-12-21)
- Added `prepareDunnManyOneInputs` using the existing Kruskal input validator; it preserves confirmed ordinal coding, explicit missingness policy, group counts, and selected-control-first synthetic labels.
- Added `executeDunnManyOne`, which delegates all ranks, tie correction, z statistics, and simultaneous p-values to `kwManyOneDunnTest`, requests `single-step`, validates the returned matrices/labels/warnings, and enforces a rejected Kruskal–Wallis omnibus result.
- Added adapter tests for non-first control, ordinal order, alternative forwarding, single-step adjustment, tie warnings, missingness, invalid outputs, and omnibus gating. Added a bilingual result panel and a production-flow Playwright smoke test.
- Commits: adapter `71696b2491cc6198374c7f8e0f37901646e8688c`; adapter tests `5dd89e6ffe42590243249db09505e1ca6ee60fad`; UI `03e79e174bc579a399de7158e6a70a7b2e4f2089`; browser smoke `ab8783ffa2bab9b3dd81eb2bfa5a6b25c948fe1c`.

### Step 192 — Verify Dunn numerical and browser behavior (2026-12-21)
- Node.js and Chromium passed with the test server temporarily marking Dunn executable. The browser flow confirmed family → control → Dunn procedure → rejected Kruskal omnibus → rank alternative, then executed the pinned v1.43.0 bundle.
- The browser output matched the TSDoc example and the independent SciPy 1.17.0 reference; tie-warning and ordinal-order behavior are covered by adapter tests.
- GitHub Actions run `50645785105` passed; production metadata verification without a test override is the next check.

### Step 193 — Promote Dunn after production-metadata verification (2026-12-21)
- Promoted `dunn-many-to-one-after-kruskal` to `implemented-and-verified`, removed the temporary test-server metadata override, and added it to the executable-method allowlist.
- Production-catalog Chromium verified the enabled run button and actual v1.43.0 execution; Node.js and all browser smoke paths passed in GitHub Actions run `50646085695`. The browser output matched the pinned TSDoc and independent SciPy fixture.
- Updated the Dunn audit and routing coverage; the catalog now has 37 implemented-and-verified methods, 12 routed-but-not-executable methods, and 49 not executable overall.
- Commits: production method metadata `49e3efd810453640cd79ba5718ac16657f3e5223`; removed override `abba86a289803c530aa2bd2e100d7524726ae2d7`; runnable allowlist `d3e2f08611a823bfb63e9186f3b288ebf0fa223d`; production browser assertion `dc6c7b8193dfb7db1a04c276d4e67bdaf6d66ac4`.

### Step 194 — Audit Conover many-to-one API and independent reference (2026-12-21)
- Selected `conover-many-to-one-after-kruskal` as the next routed rank-based many-to-one method.
- Verified the v1.43.0 public `kwManyOneConoverTest` export, including control-first sorted-label semantics, pooled-rank residual t statistic, N−k degrees of freedom, exact simultaneous multivariate-t single-step p-values, alternative handling, tie warning, result matrix/parameter shape, and no-CI limitation.
- Added `conover-many-to-one-audit.md`, a pinned TSDoc fixture, and an independent SciPy 1.17.0 conditional-t integration fixture. The independent p-values agree with the source example within 1e-10.
- Commits: audit `1884433b2196d54a2f6eea765311a474d96928d5`; pinned fixture `7268bbb7fe45abbe83923aa880eb2d0ae7db4025`; independent fixture `2d94fd74245a872b40cd4661835782a748d40f41`.
- Next: reuse the confirmed rank-input/control-first adapter, add a Conover-specific result validator for multivariate-t output, and connect the existing many-to-one route.

### Step 195 — Add Conover prespecification and post-omnibus gates (2026-12-21)
- Reused the shared many-to-one rank-alternative and Kruskal–Wallis omnibus questions for both Dunn and Conover. Added Conover-specific family-prespecification, alternative, and omnibus ask/abstain rules.
- Added scenarios for missing family, missing direction, missing omnibus result, non-rejected/not-run omnibus, and non-first-sorting control. Updated the Conover method record's required context and pinned API contract.
- Catalog integrity after this step: 86 methods, 248 rules, 175 questions, 278 scenarios; no duplicate IDs; no unresolved method or ask-question references; 36 legacy unresolved scenario testCaseIds remain across 31 unique IDs.

### Step 196 — Implement Conover multivariate-t adapter and result panel (2026-12-21)
- Added `prepareConoverManyOneInputs` using the validated rank input path, with Conover-specific synthetic labels that force the explicitly selected control first.
- Added `executeConoverManyOne` to delegate pooled rank residual variance, t statistics, degrees of freedom, and single-step multivariate-t probabilities to `kwManyOneConoverTest`; validates distribution, df, matrices, labels, alternatives, warnings, and the rejected-omnibus gate.
- Added adapter tests for control-first alignment, alternative forwarding, single-step adjustment, df, tie warnings, malformed results, and omnibus gating. Added bilingual output showing t statistics, simultaneous p-values, df, multivariate-t reference, and method limitations.
- Commits: adapter `b8b25858ee98174459da1883d28c1b380fbb41b5`; browser flow `1ab12583168bb0c88c98a6354c863191e6a08532`; df validation `b8b25858ee98174459da1883d28c1b380fbb41b5`; result distribution label `3256b7d9933f13a48763e4fafa321846c9958cf5`.

### Step 197 — Verify Conover source example and independent reference (2026-12-21)
- Node.js tests passed. The first Chromium run reached the real Conover result and matched the t statistics, p-values, group counts, single-step adjustment, degrees of freedom, and multivariate-t reference; one browser assertion needed to match the UI's exact limitation wording.
- The corrected browser assertion is included in commit `2107f5d2be184fe18ae41a1c8329c95e3271afcb`; the full Chromium rerun `50647230606` is in progress.

### Step 198 — Promote Conover after production-metadata verification (2026-12-21)
- Promoted `conover-many-to-one-after-kruskal` to `implemented-and-verified`, removed the temporary test-server metadata override, and added it to the executable-method allowlist.
- Production-catalog Chromium verified the enabled run button and actual v1.43.0 execution; Node.js and all browser smoke paths passed in GitHub Actions run `50647489425`. The result matched the pinned TSDoc and independent SciPy conditional-t fixture, including the multivariate-t reference and df.
- Updated the Conover audit, method evidence, and routing coverage. The navigator now has 38 implemented-and-verified methods, 11 routed-but-not-executable methods, and 48 not executable overall.
- Commits: method metadata `96e7482fc14911b2936a0532a381e96a4dc27168`; removed override `510e8752909133c5bf3008c990f8725e68cdfbe0`; runnable allowlist `198f4f481feba6ec4a786d618747f43c6f567efa`; production verification run `50647489425`.

### Step 199 — Audit Steel many-to-one rank-sum API and independent reference (2026-12-21)
- Selected `steel-many-to-one-rank-sum` as the next routed rank-based method after Conover.
- Verified the v1.43.0 public `manyOneUTest` export: pair-specific Mann–Whitney U statistics, midranks, tie-corrected variance, signed z statistics, single-step simultaneous normal probabilities, sorted-label control semantics, and the absence of raw U values, tie warnings, and confidence intervals.
- Confirmed that this implementation is a normal approximation, not Steel's original exact critical-value-table procedure. Added an explicit distribution-shape interpretation question requirement to avoid treating stochastic superiority as a median shift when shapes differ.
- Added `steel-many-to-one-audit.md`, the pinned TSDoc fixture, and an independent SciPy 1.17.0 bivariate-normal reference. The independent p-value agrees within 1e-10.
- Commits: audit `7b39c57740c3b1e7f7ecd77cd9c2a6e4ebd41fc2`; pinned fixture `7ea0229aaa0963437880eb4ef5e13b1cf0c208d8`; independent fixture `efd3309334e76ba183328cceae2352310a531749`.
- Next: extend the shared rank-alternative question to Steel, add a nonblocking distribution-shape interpretation question, and build the pairwise-U adapter with selected-control-first encoding.


### Step 200 — Implement Steel many-to-one adapter and interpretation gates (2026-12-21)
- Added the guarded pairwise-U adapter using pinned rStats.js v1.43.0 `manyOneUTest`, selected-control-first synthetic labels, explicit rank direction, and distribution-shape interpretation.
- Added the Steel family/direction/shape questions, abstention scenarios, adapter tests, and bilingual result rendering. The output distinguishes the normal approximation from the original exact Steel critical-value-table method.
- Commits include adapter `55ab17a2`, tests `ff280973`, and UI `0036b08e`.

### Step 201 — Add Steel production-browser coverage and promote the method (2026-12-21)
- Added a real browser flow using the pinned rStats.js example and an independent SciPy 1.17.0 bivariate-normal reference. Promoted the catalog status and executable allowlist only after adapter and gate coverage were present.
- Corrected result wording and synchronized the shared rank-direction prompt used by Dunn, Conover, and Steel. The first browser attempt exposed a stale method-title selector and an overly tight z display tolerance; both were corrected.
- The final production Chromium flow verified the selected control, single-step p-values, distribution-shape interpretation, and enabled execution button. See run `50684598524`.

### Step 202 — Synchronize shared rank-post-hoc question text (2026-12-21)
- Updated the stale browser prompt strings for Dunn and Conover to the current shared rank-direction option. Node.js tests passed; Chromium then exposed the Steel method-title selector mismatch, which was fixed in the following step.
- Commits: prompt synchronization `10cb91ca`; browser selector and display-precision corrections `84ab23a1`, `a535b66b`, and `995353b3`.

### Step 203 — Audit Tamhane T2 all-pairs API (2026-12-21)
- Audited the pinned public `tests.tamhaneT2Test` export, T2 versus T2' degrees of freedom, lower-triangular result layout, Sidak adjustment, warning/result fields, and the absence of pair-specific df and simultaneous confidence intervals.
- Cross-checked the source repository's R 4.6.2 / PMCMRplus 1.9.12 oracle fixtures and behavior notes; added an independent SciPy numerical fixture and an audit of eligibility and missingness guardrails.
- Commit: audit `85db3406`; R-oracle evidence update `8f59b9bb`.

### Step 204 — Correct Steel production-browser title and display precision (2026-12-21)
- Matched the browser selector to the catalog's exact English title and separated five-significant-digit z display tolerance from six-significant-digit p-value tolerance.
- The production browser subsequently passed both Steel and the surrounding rank post-hoc flows.

### Step 205 — Add the validated Tamhane T2 adapter (2026-12-21)
- Added `prepareTamhaneT2Inputs` and `executeTamhaneT2`: explicit continuous-scale confirmation, independent groups, at least two complete observations per group, an unequal-variance model, and an explicitly prespecified all-pairs Tamhane T2 family.
- Delegates pairwise Welch–Satterthwaite inference and Sidak probabilities to `tamhaneT2Test(x, g, { welch: true })`; validates lower-triangle shape and maps synthetic API labels back to observed group labels.
- Added an independent SciPy 1.17.0 fixture and adapter tests, including malformed output and unsupported-design rejection.
- Commits: adapter `e74af0d0`, fixture `4f24a596`, adapter tests `30c23ecd`.

### Step 206 — Make Tamhane T2 prespecification reachable and testable (2026-12-21)
- Added dedicated questions for all-pairs family prespecification and Tamhane T2 procedure prespecification; restricted the earlier treatment-versus-control family question to many-to-one designs.
- Added ask/abstain rules and four scenarios covering missing or post-hoc family/method selection. Added decision-catalog tests and confirmed the continuous measurement type in the scenarios.
- Commits: questions `cf749ad4`, rules `fa514689`, scenarios `fbe41586`, decision tests `7713f6e6`.

### Step 207 — Wire Tamhane T2 UI and verify production execution (2026-12-21)
- Added the production run dispatch and bilingual result panel with all pairwise t statistics, Sidak-adjusted p-values, group sample sizes, and explicit API limitations. Promoted the method metadata and executable allowlist for production verification.
- Node.js suite: **284/284 passed**. Chromium production-browser flow: Steel and Tamhane both passed; Tamhane matched all three independent SciPy contrasts. GitHub Actions run `50684598524` completed successfully.
- Updated this routing inventory and the Tamhane audit. Recomputed snapshot: 86 methods, 257 rules, 178 questions, 289 scenarios, 49 routed methods, 40 implemented-and-verified, 9 routed but not executable, and 46 not executable overall.
- Commits: UI `87906cf1`, production metadata `d20d9956`, allowlist `155db443`, browser flow `6116b593`, final test cleanup `e8f11046`.


### Step 208 — Audit two-proportion risk-difference equivalence API (2026-12-21)
- Audited the pinned rStats.js v1.43.0 public `tests.binomDiffEquivalenceTest` export, its Miettinen–Nurminen default, the two one-sided score statistics/p-values, maximum TOST p-value, and dual (1-2\alpha) interval.
- Confirmed this is a binomial score-equivalence API without a direct R counterpart. The R `equivalence::tost` Welch test on 0/1 data is not a valid oracle for it. Added a separate restricted-MLE/SciPy 1.17.0 fixture and documented the distinction in `binomial-risk-difference-equivalence-audit.md`.

### Step 209 — Add binary-equivalence intake and safety gates (2026-12-21)
- Added event-category, Bernoulli-unit independence, reference-group, margin, and missingness questions. The margin is constrained to a positive symmetric absolute risk-difference value in (0,1), with a required rationale/source.
- Added dedicated ask rules for the binomial margin and missingness questions, separated the generic mean/ratio/location margin rule, and added abstentions for paired/repeated designs, dependent units, invalid margins, and unprespecified missing-row exclusion.
- Added positive and negative scenarios, including a paired-design abstention. The route uses explicit Bernoulli-unit confirmation rather than duplicating the generic design-dependence prompt.

### Step 210 — Implement and test the binomial score-equivalence adapter (2026-12-21)
- Added `prepareBinomDifferenceEquivalenceInputs` and `executeBinomDifferenceEquivalence`. The adapter uses the selected event level and reference-first group order, permits missing-row exclusion only under an explicit prespecified complete-case policy, fixes `method: "mn"`, and validates the full public result contract.
- Added independent numerical fixture `fixtures/binom-diff-equivalence-scipy-1.17.0.json` and tests for orientation, counts, TOST p-value, dual interval, missingness, unsupported designs, invalid margins, and malformed results.

### Step 211 — Wire and production-browser-verify two-proportion equivalence (2026-12-21)
- Added the production run dispatch and bilingual result panel. It shows group counts/proportions, p₁−p₂ order, margin and rationale, both z statistics and one-sided p-values, maximum TOST p-value, dual interval, and excluded rows.
- Production Chromium verified the actual pinned rStats.js v1.43.0 API against the independent fixture, including both score statistics, both p-values, group direction, margin provenance, and the equivalence decision. Latest GitHub Actions run `50687926690` passed Node.js tests and the complete Chromium smoke suite.
- The method is now marked `implemented-and-verified` and included in the executable allowlist.

### Step 212 — Reconcile routing coverage after the new implementation (2026-12-21)
- Recomputed all four catalog counts from the branch: **86 methods, 263 rules, 183 questions, 293 scenarios**. There are **49** methods connected to candidate-producing rules, **41** executable methods, **8** routed but not executable, and **45** not executable overall.
- Updated the executable/routed lists and added the audit/verification summary to `ROUTING-COVERAGE.md`.
- Next target: audit `t-tost-mean-equivalence` against its pinned public API and exact R-oracle coverage before choosing a bounded implementation scope.

### Step 213 — Verify the paired tTOST missing-pair policy (2026-12-21)
- Added an adapter regression test for the distinct `exclude-complete-pairs-prespecified` response introduced by the paired-design intake question.
- The test verifies that the default/no-missing declaration cannot silently discard incomplete pairs, that the prespecified policy passes only complete matched rows to rStats.js, and that excluded-pair and per-column missing counts are reported accurately.
- GitHub Actions run `50698205207` passed: **295/295 Node.js tests** and the complete Chromium browser-smoke suite. The test confirms incomplete pairs are excluded pairwise only after the explicit prespecified policy.

### Step 214 — Correct paired tTOST complete-pair routing (2026-12-21)
- Corrected the paired-design candidate rule to accept only `no-missing-values` or the distinct `exclude-complete-pairs-prespecified` policy; it no longer accepts the independent-sample complete-case policy.
- Updated the reference-value and equivalence-bound intake gates so the paired complete-pair policy can proceed to the required prespecified μ₀ and raw bounds.
- Added a paired-missingness decision scenario and a regression test proving that explicitly prespecified complete-pair exclusion remains recommendable without triggering the missingness abstention.
- Added an independent SciPy 1.17.0 reference fixture and production Chromium coverage for one-sample, independent Welch, and paired tTOST. Subsequent steps fixed the adaptive paired-missingness ask rule, null second-column state, and design-specific missing-policy retention.

### Step 215 — Complete tTOST production browser integration (2026-12-21)
- Fixed the auto-context so an unselected paired second column is absent (not `null`), allowing the required selection question to appear. Kept the stable null group-column marker so later paired answers survive context synchronization.
- Added the paired-specific adaptive missingness ask rule, separated it from the independent/one-sample complete-case question, and allowed the paired policy through both the μ₀ and bounds questions.
- Updated synchronization to retain `exclude-complete-pairs-prespecified` only for paired designs and reject the independent complete-case policy there; added decision-engine regression tests for the question path and policy retention.
- Production Chromium verified all three designs against rStats.js v1.43.0 and independent SciPy 1.17.0 references, including pairwise exclusion of an incomplete pair. Result: **297/297 Node.js tests passed; complete Chromium smoke suite passed** (GitHub Actions run [50702661572](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50702661572)).
- `t-tost-mean-equivalence` is marked `implemented-and-verified` and included in the executable catalog.

### Step 216 — Verify tTOST against the R 4.6.2 TOSTER oracle (2026-12-21)
- Added production Chromium cases for the μ₀=0 independent Welch and paired R-oracle fixtures. Both compare raw estimates/SEs, one-sided t statistics and p-values, dual 90% intervals, degrees of freedom, and standardized-effect labels/estimates.
- The nonzero-μ one-sample case remains cross-checked against the independent SciPy fixture because rStats.js intentionally subtracts μ from the effect whereas TOSTER's one-sample bounds are applied to the unshifted sample mean.
- GitHub Actions run [50703048034](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50703048034) passed **297/297 Node.js tests** and the full Chromium suite, including both R-oracle cases.

### Step 217 — Offer paired design from wide quantitative columns (2026-12-21)
- Fixed comparison-structure candidates: paired two-condition designs are now offered when the selected quantitative outcome has another usable quantitative measurement column, even when the dataset has no categorical grouping column or repeated-unit ID. Independent-group and complete-block options retain their group-level requirements.
- Removed synthetic grouping columns from both SciPy and R-oracle paired browser fixtures. This verifies the intended wide format (two numeric columns, one row per unit) directly.
- GitHub Actions run [50703338266](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50703338266) passed **298/298 Node.js tests** and the complete Chromium smoke suite. All three SciPy design cases and both μ₀=0 R 4.6.2 TOSTER cases passed.

### Step 218 — Tighten independent-proportions binary-role boundaries (2026-12-21)
- Audited the candidate and event-level helpers against the independent-proportions intake and execution contract. Fixed two omissions: Boolean-storage columns can now be selected as groups/outcomes, and explicitly nominal two-level columns are no longer accepted as binary outcomes. Event-level choices also re-check the current measurement role so stale nominal selections cannot continue.
- Added decision-engine regressions for Boolean candidates, selected-group exclusion, nominal-role rejection, and stale event-level state; added execution coverage for Boolean-to-category normalization and 2×2 count preparation.
- GitHub Actions run [50706792459](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50706792459) passed **302/302 Node.js tests** and the complete Chromium browser-smoke suite, including the existing tTOST, Steel, Tamhane, Quade, and legacy analysis flows.
- Commits: decision tests `18836953`, candidate fix `59bdc88c`, event tests `ec34e341`, event guard `55c0c01b`, candidate-test correction `24abb15d`, Boolean execution test `758ed085`.

### Step 219 — Record detailed Wilcoxon rank-sum API audit (2026-12-21)
- Rechecked the public `wilcoxTest(x, y, options)` array overload and `tests` entry at rStats.js v1.43.0, plus the R 4.6.2 versioned fixture for the unpaired rank-sum case.
- Recorded exact/normal mode selection, conditional exact handling with ties, optional Hodges–Lehmann estimate/interval, statistic name `W`, missing-value behavior, exact-computation guard, and the interpretation limits that prevent describing WMW as a generic median or relative-effect test.
- Added `wilcoxon-rank-sum-api-audit.md` in commit `91a0b70e`. This is an API audit only; the method remains non-runnable until the Navigator's estimand, group-order, alternative, and exact-mode questions and adapter tests are implemented.

### Step 220 — Add a guarded Wilcoxon rank-sum execution adapter (2026-12-21)
- Added `prepareWilcoxonRankSumInputs` and `executeWilcoxonRankSum` in `navigator/method-execution.js`. The adapter aligns two independent samples, requires explicit first-group order, confirmed independence, a confirmed continuous/ordinal scale, an explicit rank/distributional versus common-shape location-shift target, a prespecified alternative, and an explicit missing-data policy when needed.
- Ordinal outcomes are converted only using the confirmed observed category order and are restricted to distributional inference; an arbitrary ordinal rank code cannot produce a Hodges–Lehmann interval. Mixed-type labels that stringify identically are rejected. The returned W statistic is checked against the sample-size bounds; p-values and intervals remain delegated to rStats.js.
- Added adapter tests for orientation, ordinal coding, missingness, ties, interval gating, unsupported designs, ambiguous labels, and malformed API results. Initial CI exposed a mutable-counter defect; it was corrected. The later test run passed 310 tests and the existing browser smoke suite before subsequent target/question work began.
- The method remains `adapter-added-not-routed`; it is not yet runnable from the UI.

### Step 221 — Add scale-aware rank-sum target options and adaptive question/rule gates (2026-12-21)
- Added a target-perspective option source: quantitative outcomes can choose distributional or common-shape location-shift interpretation; ordinal outcomes can choose distributional interpretation only, with an explicit unsure option.
- Added context synchronization for outcome/group changes, group-level order, and missingness. No-missing datasets are recognized without an unnecessary question; missing data require prespecified complete-case handling.
- Added five adaptive questions for target interpretation, first-group order, alternative direction, missing-data policy, and confidence level. Reused the existing shared study-dependence intake rather than duplicating its independence question. Added corresponding ask/prefer/abstain rules, including an ordinal-order confirmation gate and abstention for unresolved design/target/direction choices.
- Added question-flow tests. Iterative CI checks exposed and corrected the non-runnable adapter expectation, required research-question and shared-dependence intake steps, and concurrent ordinal-model recommendation behavior. The production browser test now exercises the exact pinned R fixture.

### Step 222 — Complete Wilcoxon rank-sum Navigator execution (2026-12-21)
- Connected `wilcoxon-rank-sum-two-independent-groups` to the production method runner and bilingual result panel. The adapter uses the pinned `tests.wilcoxTest` export; no inferential statistic is calculated in Studio.
- Added a versioned R 4.6.2 fixture from rStats.js v1.43.0 `test/fixtures/wilcoxTest.json` case 1350. Chromium exercised the full intake, shared independence confirmation, explicit first-group order, two-sided alternative, common-shape location-shift interpretation, confidence level, actual exact test, W statistic, p-value, Hodges–Lehmann estimate, achieved interval, and group/missingness diagnostics.
- Verified against the R fixture: exact W=35, p=0.2544122544122544, location-shift estimate=0.305, confidence interval approximately [-0.15, 0.76], achieved confidence level approximately 0.96004.
- Added six decision scenarios (distributional, location shift, ordinal-only, unconfirmed ordinal order, ordinal location-shift abstention, and uncertain independence), adapter/decision-engine/catalog tests, and the browser execution test.
- GitHub Actions run [50710110872](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50710110872) passed **318/318 Node.js tests** and the complete Chromium smoke suite, including the new Wilcoxon rank-sum production execution.
- Marked the method `implemented-and-verified`. This completes the Wilcoxon rank-sum route; Brunner–Munzel remains a distinct, unimplemented relative-effect method.
- Added explicit infinite-value diagnostics: the distributional path reports retained infinities, while a Hodges–Lehmann interval is withheld unless quantitative outcomes are finite. The result also separates rows excluded for missing group versus missing outcome.
- Recomputed `ROUTING-COVERAGE.md`: 86 methods, 285 rules, 201 questions, 309 scenarios, 61 candidate-producing rules, 50 routed methods, 44 implemented-and-verified methods, 6 routed but not executable, and 36 not yet routed.

### Step 223 — Complete Brunner–Munzel relative-effect Navigator route (2026-12-21)
- Audited the pinned rStats.js v1.43.0 public root export `brunnerMunzelTest(x, y, { alternative, confLevel })` and R 4.6.2 fixture cases 153, 157, 161, 163, 166, and 168. Confirmed the estimand `θ=P(X<Y)+0.5P(X=Y)`, API alternative direction, Satterthwaite df, two-sided untruncated interval, minimum sample sizes, and zero-placement-variance behavior.
- Added `prepareBrunnerMunzelInputs` and `executeBrunnerMunzel`. The adapter only validates roles, maps a user-confirmed ordinal order, aligns complete cases under an explicit prespecified policy, and forwards samples/options to rStats.js; it performs no inferential calculations.
- Added adaptive X/Y orientation, alternative, missing-data, and confidence questions. Added relative-effect estimand options for continuous, positive-continuous, and ordinal outcomes. Shared design intake confirms independent units; dependent or unclear designs abstain. The route is distinct from WMW and does not reinterpret θ=0.5 as equality of full distributions.
- Added bilingual result output for θ, interval, statistic, Satterthwaite df, p-value, group counts, missingness, ties, and explicit non-finite inference warnings. The approximate interval is not clipped to [0,1].
- Added six R 4.6.2 oracle cases, four decision scenarios, adapter and question-flow tests, and full Chromium tests for the two-sided result, both one-sided directions, ties, and complete separation / zero variance.
- GitHub Actions run [50716822282](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50716822282) passed **326/326 Node.js tests** and the complete production-catalog Chromium smoke suite.
- Recomputed routing coverage: 86 methods, 292 rules, 205 questions, 312 scenarios; 51 methods routed (59.3%), 45 implemented-and-verified, 6 routed but not executable, and 35 not yet routed.
- Next rank-based candidate: `paired-wilcoxon-signed-rank`, which has a verified public paired-array API overload but still needs a separate paired-measurement intake and production execution route.

### Step 224 — Complete paired Wilcoxon signed-rank Navigator route (2026-12-21)
- Audited the pinned rStats.js v1.43.0 paired array overload `wilcoxTest(x, y, { paired: true, mu, alternative, exact, correct, confInt, confLevel })` and R 4.6.2 fixture cases 1196, 1198, 1200, 1167, 1238, 1244, and 1217. Confirmed first-minus-second orientation, V statistic, pseudomedian and interval on the original difference scale, nonzero null reference, exact/approximate selection, achieved confidence, and infinite one-sided bounds.
- Added a separate `compare-paired-location-shifts` purpose for wide-format data with one same-unit pair per row. The intake confirms first/second columns, genuine pairing, compatible quantitative scales and units, independent pairs, pseudomedian/location-shift target, symmetry assumption, non-causal interpretation, missing-pair policy, null reference, alternative, and confidence level.
- Added `preparePairedWilcoxonInputs` and `executePairedWilcoxon`. The adapter aligns complete pairs only under a prespecified policy, reports centered-difference/tie diagnostics, and delegates all inferential calculations to rStats.js.
- Added bilingual production result output for raw pseudomedian/interval and shift relative to μ₀, V, p, achieved confidence, complete/excluded pairs, missingness, signs, zeros, and tied absolute deviations. Infinite exact one-sided interval bounds are preserved.
- Added seven R oracle cases, five decision scenarios, seven adaptive ask rules, adapter/decision-engine/catalog tests, and Chromium execution tests for exact two-sided, both one-sided alternatives, nonzero-null/tied data, and the normal-approximation branch.
- GitHub Actions run [50719272515](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50719272515) passed **336/336 Node.js tests** and the complete production Chromium smoke suite.
- Recomputed routing coverage: 86 methods, 301 rules, 219 questions, 317 scenarios; 52 methods routed (60.5%), 46 implemented-and-verified, 6 routed but not executable, and 34 not yet routed.
- Next rank-based candidates: all-pairs Dunn, Conover, Nemenyi, and DSCF post-hoc procedures; each must preserve the prespecified family and multiplicity adjustment.


## Resume checkpoint — 2026-12-21

- Re-fetched the dedicated branch and confirmed all work remains on feature/statistical-method-navigator. The branch head at the start of this continuation was ee979a47d47cd3eaab811cab1a9205058d195fe2; the latest commit fixed invalidation of Dunn-specific answers when the shared comparison scope changes.
- Audited the current Dunn all-pairs implementation across the method catalog, decision rules/questions, adapter, result renderer, R 4.6.2 fixtures, and tests. The adapter and production dispatch are present; the route requires an explicitly prespecified all-pairs family and Kruskal–Wallis gate, independent groups, pooled mean-rank target, valid missingness policy, Holm/Bonferroni adjustment, and alpha. The adapter delegates all inferential calculations to the pinned rStats.js v1.43.0 APIs.
- Recomputed the current catalog snapshot directly from the four versioned JSON catalogs: 86 methods, 308 rules, 224 questions, 323 scenarios, 64 candidate-producing rules, 53 methods connected to candidate-producing rules, 46 implemented-and-verified methods, 7 routed but not executable, and 33 not yet routed. Rule actions: 59 prefer, 5 include, 156 abstain, 85 ask, 2 warn, and 1 label-exploratory.
- Updated ROUTING-COVERAGE.md to reflect those counts and explicitly record Dunn all-pairs as adapter-added but not yet executable. Its Node.js adapter tests cover both rejected and non-rejected omnibus gates, five-group ten-contrast output, group-label mapping, Holm/Bonferroni, tie warnings, and invalid inputs.
- The last confirmed CI run before this continuation was run 50721541320 on ee979a47d47cd3eaab811cab1a9205058d195fe2; both the Node.js test step and the existing Chromium browser-smoke step succeeded. The existing browser smoke does not yet exercise Dunn all-pairs, so the method remains non-runnable and is not counted among verified execution methods.
- Next: add a production-catalog Chromium flow for Dunn all-pairs using a fixture whose Kruskal–Wallis gate is rejected, verify the full question path and all rendered R-oracle contrasts, then promote its execution status only after that test passes. Continue with all-pairs Conover/Nemenyi/DSCF only after their exact APIs and design/estimand boundaries are separately audited.
- No changes to main, no merge, and no deployment.


### Continuation update — Dunn all-pairs intake test (2026-12-21)
- Added a decision-catalog test that walks the actual adaptive question sequence from the loaded three-group profile through analysis purpose, outcome scale, independent-group design, all-pairs scope, pooled mean-rank target, family/gate prespecification, Holm adjustment, and alpha. It asserts that all required context is retained and the method remains non-runnable until production-browser verification.
- Reconciled catalog totals in ROUTING-COVERAGE.md from the live branch JSON: 86 methods, 308 rules, 224 questions, 323 scenarios, 53 routed methods, 46 verified executable methods, 7 routed-but-not-executable methods.
- The test addition is committed on the dedicated branch. It has not yet been executed in CI; therefore no execution-status promotion was made. The latest confirmed successful CI remains run 50721541320 at ee979a47d47cd3eaab811cab1a9205058d195fe2.


### Step 225 — Complete Dunn all-pairs rank comparison after Kruskal–Wallis (2026-12-21)

- Added a production-catalog Chromium flow using the five-group R 4.6.2 fixture (source case 29). The flow answers the actual adaptive intake, requires an explicit pooled mean-rank target, prespecified all-pairs family and Kruskal–Wallis gate, Holm adjustment, and alpha, then invokes the real production run button.
- Verified the computed omnibus result (H=16.3218028142, df=4, p=0.0026163977), all ten lower-triangle contrasts, group-label mapping, Holm-adjusted p-values, and the tie-correction warning. All rendered statistics and adjusted p-values match the R 4.6.2 oracle within the browser display tolerance.
- The initial browser assertion expected title-case “Holm” while the renderer correctly displays the API's lowercase “holm”; corrected the assertion to match the actual method label. No production calculation change was needed.
- GitHub Actions run [50723946354](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50723946354) passed **343/343 Node.js tests** and the complete Chromium smoke suite, including the Dunn all-pairs production execution.
- Promoted `dunn-all-pairs-after-kruskal` to `implemented` / `implemented-and-verified`. Recomputed routing coverage: **86 methods, 308 rules, 224 questions, 323 scenarios; 53 methods connected to candidate-producing rules; 47 implemented-and-verified; 6 routed but not executable; 33 not yet routed**.
- Next rank-based post-hoc candidates remain all-pairs Conover, Nemenyi, and DSCF. Their distinct estimands, multiplicity options, tie behavior, and source-backed fixtures must be audited before routing or execution.


### Step 226 — Verify Dunn omnibus non-rejection in production Chromium (2026-12-21)

- Added a second full production-catalog browser flow using the three-group R 4.6.2 fixture (source case 1), where Kruskal–Wallis H=4.995 and p=0.0822905 exceeds the prespecified α=0.05.
- Confirmed the prespecified Dunn method remains available to run, but the actual computed omnibus gate returns the withheld-result panel and no pairwise rows. This verifies that the browser UI does not expose un-gated post-hoc contrasts.
- GitHub Actions run [50724281528](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50724281528) passed **343/343 Node.js tests** and the complete Chromium smoke suite, including both the rejected and non-rejected Dunn omnibus branches.
- Dunn all-pairs execution is fully verified for both omnibus outcomes; the next source-backed all-pairs work is Conover, Nemenyi, and DSCF.


### Step 227 — Audit the Nemenyi all-pairs API and reference data (2026-12-21)

- Verified the pinned rStats.js v1.43.0 `kwAllPairsNemenyiTest` public export and exact `dist` choices from `src/htest/conoverNemenyi.ts` and `src/entries/tests.ts`.
- Distinguished the default Tukey studentized-range approximation (single-step, no tie correction, warning on ties) from the Chisquare approximation (Sachs tie factor, k−1 df, tie-corrected warning). Both return lower-triangular all-pairs matrices and no median-difference interval.
- Added a source audit and an InsectSprays fixture. The Tukey p-values are the R 4.6.2 / PMCMRplus 1.9.12 oracle values already checked by rStats.js Guide 6; Chisquare values are explicitly labelled as an independent SciPy 1.17.0 formula cross-check, not an R oracle.
- Next: add a prespecified post-hoc procedure selector so Dunn and Nemenyi cannot both be presented as independently selected confirmatory analyses, then wire and verify Nemenyi's two approximation paths.


### Step 228 — Complete Nemenyi all-pairs rank comparison after Kruskal–Wallis (2026-12-21)

- Added a prespecified rank-based all-pairs procedure selector so Dunn and Nemenyi are mutually exclusive confirmatory procedures. The selector answer resets both methods' downstream answers when changed; the shared all-pairs scope resets the procedure choice.
- Integrated the pinned rStats.js v1.43.0 `kwAllPairsNemenyiTest` API with a separate Kruskal–Wallis gate, lower-triangle validation, group-label remapping, and bilingual intake/result routing.
- Implemented both public approximation paths: Tukey studentized range (no tie correction; warning retained) and Chisquare (Sachs tie correction; warning retained). No extra p-adjustment is applied; the API's single-step familywise p-values are displayed.
- Added adapter tests for both approximations, the non-rejected omnibus gate, invalid options, and result contracts. Added a production Chromium flow for both approximations using the six-group InsectSprays dataset.
- Tukey p-values matched the R 4.6.2 / PMCMRplus Guide 6 oracle; Chisquare statistics and p-values matched the independent Sachs-factor / SciPy 1.17.0 cross-check. Both browser paths rendered all 15 contrasts with correct group mapping and tie warnings.
- GitHub Actions run [50726496859](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50726496859) passed **347/347 Node.js tests** and the complete Chromium smoke suite.
- Recomputed coverage: **86 methods, 317 rules, 230 questions, 329 scenarios; 65 candidate-producing rules; 54 methods connected; 48 implemented-and-verified; 6 routed but not executable; 32 not yet routed**.
- Next: source-audit and integrate all-pairs Conover, then DSCF. Preserve their distinct variance/estimand behavior and only add procedures to the selector after their own browser and reference checks pass.


### Step 229 — Audit the Conover all-pairs API and R reference fixture (2026-12-21)

- Verified the pinned rStats.js v1.43.0 `kwAllPairsConoverTest` source contract: single-step returns signed q statistics with [k, N−k] parameters; Holm returns signed t statistics with [N−k] parameters. Both preserve lower-triangle group mapping and the tie-quantile warning.
- Built an InsectSprays fixture using the R 4.6.2 / PMCMRplus 1.9.12 p-value matrices from the pinned rStats.js Guide 6 regression fixture. The signed t/q statistic matrices are independently reconstructed from the documented within-rank residual-variance formula.
- The Navigator will expose only prespecified single-step and Holm options initially; broader p.adjust options are deferred until separately audited. The Conover estimand remains distinct from Dunn's pooled-rank normal approximation and Nemenyi's studentized-range/chi-square mean-rank procedure.
- Next: add Conover to the mutually exclusive rank-all-pairs procedure selector, then integrate both supported p-adjustment paths and verify all 15 contrasts in Chromium against the R oracle.


### Step 230 — Complete Conover all-pairs rank comparison after Kruskal–Wallis (2026-12-21)

- Added Conover to the mutually exclusive prespecified rank-all-pairs procedure selector. Its target confirmation is distinct from Dunn's pooled-rank normal target and Nemenyi's Tukey/Chisquare approximations: Conover uses mean-rank differences scaled by within-rank residual variance.
- Integrated the pinned rStats.js v1.43.0 `kwAllPairsConoverTest` API with the separate Kruskal–Wallis gate, signed lower-triangle validation, parameter/df validation, group-label mapping, and tie-warning preservation.
- Implemented the two supported prespecified p-value paths: single-step studentized-range q statistics and Holm-adjusted two-sided t statistics. Broader p.adjust options remain deferred.
- Added adapter tests for both paths, omnibus withholding, invalid targets/options, and API result shape. Added production Chromium flows for both paths using the six-group InsectSprays reference dataset.
- Both browser flows rendered all 15 signed contrasts, correct group labels, tie warnings, and p-values matching the R 4.6.2 / PMCMRplus Guide 6 fixture.
- GitHub Actions run [50727832657](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50727832657) passed **351/351 Node.js tests** and the complete Chromium smoke suite.
- Recomputed coverage: **86 methods, 324 rules, 235 questions, 335 scenarios; 66 candidate-producing rules; 55 methods connected; 49 implemented-and-verified; 6 routed but not executable; 31 not yet routed**.
- Next: audit and integrate DSCF all-pairs, whose pairwise Mann–Whitney statistic and simultaneous calibration differ from pooled mean-rank procedures.


### Step 231 — Audit DSCF all-pairs API and R reference data (2026-12-21)

- Verified the pinned rStats.js v1.43.0 `dscfAllPairsTest(x, g)` public API and exact source formula: pair-specific Mann–Whitney U statistics, pair-specific tie-corrected variance, and single-step studentized-range p-values. The statistic is never positive; the API has no adjustment option and emits no tie warning.
- Confirmed the method's required context does not include a Kruskal–Wallis gate or alpha. The Navigator will not impose either question on DSCF, unlike Dunn/Nemenyi/Conover; it will still require independent groups, a prespecified all-pairs family, confirmed outcome ordering, and explicit method prespecification.
- Added a five-group, ten-contrast fixture from source case 28 of the pinned rStats.js `mcompPMCMR.json`; p-values use its R 4.6.2 / PMCMRplus 1.9.12 reference matrix.
- Next: add DSCF to the mutually exclusive rank-all-pairs selector and implement its no-gate single-step execution path.


### Step 232 — Complete DSCF all-pairs rank comparison (2026-12-21)

- Added DSCF to the mutually exclusive prespecified rank-all-pairs procedure selector. Its intake confirms the pairwise Mann–Whitney distribution target, all-pairs family, method prespecification, independent units, outcome scale/order, and missingness policy.
- Preserved the source contract: `dscfAllPairsTest(x, g)` uses pair-specific ranks and tie-corrected variance, returning single-step studentized-range familywise p-values. The adapter validates the non-positive statistic matrix, p-value matrix, lower-triangle group mapping, method label, and single-step adjustment.
- Deliberately did not impose a Kruskal–Wallis gate or alpha question: these are not part of the pinned DSCF API or its method-record required context. This differs intentionally from the Dunn/Nemenyi/Conover routes.
- Added a five-group, ten-contrast production Chromium flow using source case 28 from the pinned PMCMRplus fixture. The result matched the R 4.6.2 statistic/p-value oracle and preserved the API's no-warning behavior for pairwise tie correction.
- GitHub Actions run [50729707185](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50729707185) passed **355/355 Node.js tests** and the complete Chromium smoke suite.
- Recomputed coverage: **86 methods, 329 rules, 238 questions, 341 scenarios; 67 candidate-producing rules; 56 methods connected; 50 implemented-and-verified; 6 routed but not executable; 30 not yet routed**.
- Next: audit remaining routed-but-not-executable methods and review overall navigator coverage for design gaps, then continue with any supported method families not yet connected.


### Step 233 — Audit log-scale ratio-equivalence API (2026-12-21)

- Audited the pinned rStats.js v1.43.0 `logTOST(x, y, options)` implementation, TSDoc, and public `/tests` export. Confirmed the geometric-mean-ratio estimand, independent Welch/Student and paired-log-ratio branches, reciprocal or explicit positive ratio bounds, one-sided alpha / dual-interval relation, positive-only inputs, NaN deletion, and explicit absence of a one-sample form.
- Added `log-tost-ratio-equivalence-audit.md` with the exact result contract, design/intake safeguards, failure behavior, and reference/browser validation gates. The default 0.8–1.25 margin is explicitly prohibited as an unconfirmed silent default.
- Method status remains non-runnable. Next: build independent reference fixtures for both designs before adding the adapter and production flow.


### Step 234 — Add logTOST reference fixture (2026-12-21)

- Extracted 14 valid `log_TOST` oracle cases from the pinned rStats.js v1.43.0 `tosterExtra.json` fixture (R 4.6.2 / TOSTER reference), retaining original inputs and source-case identifiers.
- Covered independent Welch and pooled-variance tests, paired log-ratio tests, default and asymmetric ratio margins, non-unit null ratios, and alpha 0.01/0.10. Stored the complete t/SE/df/p-value triplets, log and ratio estimates/intervals, bounds, confidence level, method, and warnings in `fixtures/log-tost-rstats-1.43.0.json`.
- This is a source-derived reference fixture, not yet a Studio execution test. Next: inspect the current navigator runner/adapter and add guarded logTOST execution without changing the method's non-runnable status until Chromium verification passes.


### Step 235 — Add guarded logTOST adapter and unit tests (2026-12-21)

- Added `executeLogTOSTRatioEquivalence` to the production method adapter module. It accepts only confirmed positive ratio-scale outcomes, an explicit geometric-mean-ratio estimand, prespecified positive bounds strictly bracketing 1 with a recorded source, a supported alpha, and either explicitly independent groups or one same-unit pair per row.
- The adapter delegates all inferential calculations to the pinned `tests.logTOST` export; it validates the complete result contract, preserves first/second sample orientation, reports complete/excluded observations, and refuses zero/negative values, one-sample/clustered designs, unconfirmed margins, and malformed API results.
- Added unit tests for independent Welch and paired paths, option forwarding, complete-pair exclusion, and key refusal boundaries. GitHub Actions run 50731116836 has passed the Node.js test step; the Chromium smoke step is still running. No method execution status was promoted.
- Next: wire the adapter into the actual Navigator dispatch/result renderer and add the missing adaptive ratio-equivalence intake before production-browser verification.


### Step 236 — Audit Poisson count/rate regression API (2026-12-21)

- Audited the pinned rStats.js v1.43.0 `glm` formula API, Poisson family/link contract, formula and column/vector offset handling, result/summary fields, residual diagnostics, NA-action behavior, and convergence warnings against source and Analysis guide 13.
- Added `poisson-count-regression-api-audit.md` with count-vs-score and count-vs-rate boundaries, offset interpretation, dependence/missingness gates, overdispersion caveats, and exact validation requirements. Explicitly prohibited automatic Poisson/quasi-Poisson/negative-binomial switching based on a single pretest.
- Method remains non-runnable. Next: source-derived Poisson and unequal-exposure reference fixtures, then guarded adapter and production intake.


### Step 237 — Add Poisson count/rate regression reference fixtures (2026-12-21)

- Added `fixtures/poisson-glm-rstats-1.43.0.json` with three source-derived R 4.6.2 cases: the 146-observation Quine count model without an offset, a 60-observation Poisson regression with a log-exposure offset and predictors, and the corresponding intercept-only offset model.
- Preserved exact source formula, family/offset settings, data columns, coefficients, fitted means, deviance/null deviance, residual df, AIC, and available dispersion/convergence references. This explicitly covers count and rate estimands without manufacturing a new oracle.
- Method remains non-runnable. Next: add count-profile-aware input preparation and a guarded Poisson GLM adapter, with the API owning all model fitting and inference.


### Step 238 — Add guarded Poisson count/rate adapter and unit tests (2026-12-21)

- Added `preparePoissonCountInputs` and `executePoissonCountRegression`. Intake now explicitly distinguishes event counts from scores, expected counts from rates, requires independent units and a prespecified Poisson model, checks nonnegative integer outcomes and positive exposure, and aligns all model columns under an explicit complete-case policy.
- The adapter builds a formula with a log-exposure offset only for an explicitly selected event-rate target, and delegates fitting, coefficient inference, and Pearson residuals to pinned rStats.js `glm`, `glmSummary`, and `glmResiduals`. It refuses non-converged or malformed fits and reports dispersion only as a diagnostic, never as an automatic model-selection switch.
- Added unit tests for no-offset and offset formulas, rate-ratio interpretation, delegation, and key refusal boundaries. CI has not yet reported a run for this commit; method remains non-runnable pending automated and browser validation.
- Next: add adaptive question intake and real Navigator dispatch/rendering for both audited methods; retain non-runnable status until Chromium tests exercise the actual catalog and controls.


### Step 239 — Add ratio-equivalence adaptive intake and guarded recommendation gates (2026-12-21)

- Added a synchronized `logTostRatio` context derived from the loaded profile and selected design. It tracks the second paired column, observed group levels, missingness counts, and only retains answers while the selected outcome/design/columns remain unchanged; explicit refusal/uncertainty about missing-data exclusion is preserved.
- Added design-specific intake for Group 1 orientation, paired-column selection, one-pair-per-row confirmation, independent pairs, same-construct compatibility, missingness, and alpha. Reused the existing generic study-dependence and prespecified equivalence-margin questions instead of duplicating them.
- Tightened the ratio TOST recommendation rule: explicit ratio scale, positive lower/upper bounds that strictly straddle 1, alpha, missingness policy, source/rationale, and design-specific independence/pairing confirmations are required. The default 0.8–1.25 is not inferred.
- Added decision-engine tests for profile synchronization, refusal retention, and live group-option resolution. Method remains non-runnable until the browser flow passes.

### Step 240 — Wire ratio TOST into Navigator execution and result display (2026-12-21)

- Connected the guarded adapter to the real Navigator run dispatch using the pinned `tests.logTOST` export and the synchronized study context.
- Added a bilingual result panel that labels the geometric-mean ratio orientation (first / second), displays the ratio interval, bounds and their source, both one-sided t statistics/p-values, sample sizes, exclusions, alpha-derived confidence level, and equivalence decision. The result explicitly distinguishes this estimand from arithmetic mean difference.
- Added a Chromium smoke scenario driven by the R 4.6.2 reference fixture, including the actual question flow and run button. It is authored but not yet executed; no implementation status has been promoted because the latest commits have no reported Actions run.


### Step 241 — Strengthen Poisson adapter validation and reference coverage (2026-12-21)

- Added strict validation that the formula GLM actually retained the requested log-exposure offset on the same complete-case rows, that Poisson dispersion is fixed at 1 with z-based inference, and that residual degrees of freedom are positive. Aliased/non-finite coefficients and non-converged fits remain non-results.
- Added complete-case alignment tests across count outcome, predictors, and exposure. The adapter reports Pearson chi-square/df only as a diagnostic and never auto-switches to quasi-Poisson or negative-binomial.
- The three R 4.6.2 reference fixtures are registered. The Poisson adapter is not yet connected to a recommendation/question flow or production result renderer; it remains non-runnable.
- Validation note: the earlier workflow run 50731116836 completed successfully for the logTOST adapter/unit-test commit, including Chromium smoke. Subsequent commits currently have no GitHub Actions runs or commit statuses reported, so the newly added tests and browser flow have not yet been executed. Do not promote either new method to runnable until CI can verify them.


### Step 242 — Audit Wilcoxon location-equivalence TOST and add R oracle fixtures (2026-12-21)

- Audited the pinned `tests.wilcoxTOST` implementation and public export: one-sample, independent, and paired forms; required symmetric/asymmetric bounds; reference shift `mu`; normal approximation with continuity correction; NaN/complete-pair handling; Hodges–Lehmann interval; and rank-biserial / odds / log-odds / concordance effect sizes.
- Documented the critical interpretation limits: independent samples require a defensible common-shape location-shift interpretation; one-sample/paired interpretations require symmetry; this is not an exact Wilcoxon test and not a mean-equivalence test.
- Added six R 4.6.2 TOSTER oracle cases (independent, paired, one-sample, nonzero `mu`, and alpha 0.10) to `fixtures/wilcox-tost-rstats-1.43.0.json` and wrote `wilcox-tost-location-equivalence-api-audit.md` with the result contract and validation gates.
- Method remains non-runnable; next is to inspect multinomial and ordinal regression APIs and their data requirements.


### Step 243 — Audit ordinal cumulative-link regression and add R oracle fixture (2026-12-21)

- Audited `regression.clm` and its cumulative-link core: ordered factor response, explicit level order, five supported links, four threshold structures, proportional-odds default, nominal/scale extensions, convergence diagnostics, profile/Wald intervals, LR diagnostics, and predicted category probabilities.
- Added the 72-row ordinal::wine R 4.6.2 fixture `fixtures/ordinal-clm-rstats-1.43.0.json` with coefficient/summary tables, log-likelihood/AIC, nominal/scale tests, profile intervals, and predicted probabilities.
- Added `ordinal-cumulative-link-regression-api-audit.md` with the requirement to confirm order from the instrument/protocol, avoid numeric-code means, route clustered ratings away from ordinary CLM, and treat nominal/scale tests as diagnostics rather than automatic selection gates.
- Method remains non-runnable; next: audit multinomial regression and Cox survival regression APIs.


### Step 244 — Audit multinomial logistic regression and add R oracle fixture (2026-12-21)

- Audited the pinned `regression.multinom` API: baseline-category logits, first response level as reference, category-specific coefficient/odds-ratio orientation, case weights, factor levels/contrasts, L2 decay, NA action, convergence, and the explicit lack of offset support.
- Added `fixtures/multinomial-regression-rstats-1.43.0.json` with the 150-row, three-category R/nnet fixture, coefficient/SE matrices, deviance/log-likelihood/AIC, and predicted probabilities/classes for new data.
- Added `multinomial-logistic-regression-api-audit.md` with safeguards for nominal-vs-ordinal-vs-binary routing, reference-category selection, sparse categories, repeated/clustered data, penalized inference, and causal interpretation.
- Method remains non-runnable; next: audit Cox proportional hazards and inspect whether the two remaining model routes can be implemented safely from the current context model.


### Step 245 — Audit Cox proportional-hazards regression and add R oracle fixtures (2026-12-21)

- Audited the pinned `tests.coxph` formula/matrix APIs, right-censored and start-stop responses, event coding, Efron/Breslow ties, strata, cluster/robust variance, weights, time transforms, convergence controls, and `coxZph` proportional-hazards diagnostics.
- Added `fixtures/coxph-rstats-1.43.0.json` with a 60-row matrix-interface reference and a 227-subject lung formula reference (164 events), including coefficient, HR, confidence-interval, likelihood, and test values.
- Added `cox-proportional-hazards-regression-api-audit.md` with event/censoring, competing-risk, time-origin, independent-subject, time-varying-covariate, PH-assumption, and hazard-ratio interpretation safeguards.
- Method remains non-runnable. Next: review the current catalog/rule coverage for the four audited methods and decide which can be integrated without inventing missing study-context data.


### Step 246 — Diagnose and fix first post-audit CI failure (2026-12-21)

- GitHub Actions run 50732817414 executed 366 Node tests: 365 passed and one failed only because the Poisson complete-case test expected a shorter error-message substring than the adapter actually throws. The implementation behavior was correct; the assertion was too narrow.
- Corrected the assertion to match the full, accurate message `prespecified complete-case exclusion policy`. All preceding logTOST and Poisson adapter tests passed in that run. Awaiting the rerun for the corrected test commit; no method status was promoted.


### Step 247 — Correct the Poisson test assertion and normalize reference fixtures (2026-12-21)

- Fixed the sole failing assertion from Actions run 50732817414 (365/366 tests passed): the expected regex now matches the adapter's full prespecified complete-case exclusion error. The corrected commit has not yet received a new Actions run.
- Adjusted the ratio TOST browser smoke to respect the current non-runnable gate: it verifies the live recommendation/question path and only attempts execution if a run control is later legitimately enabled. It no longer treats a deliberately withheld method as a browser failure.
- Removed explicit null values for default Wilcoxon effect-size options in the oracle fixture and preserved matrix dimensions/dimnames for multinomial predicted probabilities and coefficient matrices.
- Revalidated all modified JSON: 247 questions, no duplicate IDs, no broken ask-rule references, no null default SES values, and intact multinomial 4×3 prediction dimensions.


### Step 248 — Restore browser smoke helper and pass full Navigator CI (2026-12-21)

- The first browser run after adding the ratio-equivalence flow exposed a bad fixture path; the next run exposed a wrong scale-option label. Both were corrected. That run also exposed an accidental replacement of the existing mean-TOST scale selector with `locator('undefined')`; restored its original `scale` selector.
- GitHub Actions run 50734012318 is now fully green: all 366 Node tests passed and the complete Chromium browser-smoke suite passed.
- The new log-scale ratio TOST browser scenario reached the real catalog/question flow and verified that the method is correctly recommended only after its prespecified ratio bounds and design confirmations, while its Run button remains intentionally absent because full reference/production execution validation is not yet complete.
- This validates the adapter unit tests and recommendation gate, not an end-to-end logTOST inference run. The method remains non-runnable.


### Step 249 — Promote log-scale ratio TOST after production browser oracle verification (2026-12-21)

- Promoted `log-tost-ratio-equivalence` to `implemented` / `implemented-and-verified` only after the existing production Chromium scenario executed the pinned `tests.logTOST` export against the R 4.6.2 TOSTER `r-oracle-0` fixture.
- The browser check passed: independent Welch samples, explicitly prespecified ratio limits and rationale, first/second geometric-mean ratio orientation, lower/upper one-sided t statistics and p-values, maximum TOST p-value, and the dual (1-2\alpha) confidence interval all matched the recorded oracle within tolerance.
- Updated the decision-catalog integration allowlist to expect this method as runnable after the verified metadata gate.
- GitHub Actions run 50752641049 passed: all 366 Node tests and the complete Chromium browser-smoke suite succeeded. Browser log explicitly reports: `Log-scale ratio TOST browser execution passed`.
- Paired logTOST and its adapter validations remain covered at the unit-test level; the production browser oracle currently covers the independent Welch route. The method supports both only with explicit pairing confirmations; a paired production scenario remains a useful follow-up.


### Step 250 — Verify both independent and paired log-scale ratio TOST routes in Chromium (2026-12-21)

- Added a second production browser scenario using the R 4.6.2 TOSTER `r-oracle-4` paired-sample fixture, complementing the already passing independent Welch `r-oracle-0` case.
- The paired flow explicitly confirms the second measurement column, one genuine same-unit pair per row, independence between pairs, compatible positive constructs, paired dependence, and the verified same-unit relationship. For wide data, it correctly uses the catalog's “Not sure” response for an absent explicit unit-ID column rather than fabricating an ID.
- After correcting the smoke flow to include the Navigator's generic paired-dependence and same-unit linkage questions, both independent and paired production executions passed against their R oracle values, including ratio estimate/CI, both one-sided t/p results, maximum TOST p-value, and ratio orientation.
- GitHub Actions run 50754672720 passed: all 366 Node tests and the complete Chromium suite succeeded. Browser log explicitly reports both `Log-scale ratio TOST browser execution passed` and `Log-scale ratio TOST paired browser execution passed`.
- Updated the method knowledge verification evidence to document both supported designs. The method remains implemented-and-verified.


### Step 251 — Integrate and verify Poisson count and rate regression end to end (2026-12-21)

- Added an explicit count-model intake path: potential nonnegative-integer outcomes are surfaced only as candidates, then the user must confirm a genuine event count (not a score/code), select expected-count or event-rate target, select one or more prespecified predictors, and confirm Poisson mean-variance prespecification. Independent observational units are explicitly confirmed; clustered/repeated count data are not routed to this model.
- Event-rate target requires a strictly positive exposure denominator and passes a log-exposure offset to rStats.js. Missing rows are excluded only when complete-case exclusion is explicitly prespecified; no-missing data are detected and handled without an unnecessary prompt.
- Added predictor/exposure candidate filtering, role synchronization, two guarded recommendation rules (with and without offset), and intake-schema support for multi-select predictor fields.
- Integrated the pinned `glm`, `glmSummary`, and `glmResiduals` APIs with coefficient/rate-ratio display, model fit diagnostics, Pearson dispersion, and an explicit overdispersion caution. Formula-safe aliases support source columns with spaces while preserving original labels.
- Production Chromium tests passed for both the R 4.6.2 quine count model (coefficients, deviance, AIC, Pearson chi-square and dispersion) and an R 4.6.2 exposure-offset rate model (positive exposure selection, log-offset routing, coefficients, deviance and AIC).
- GitHub Actions run 50759216304 passed: 369/369 Node tests and the full Chromium browser-smoke suite. The logs confirm both `Poisson count-regression browser execution passed` and `Poisson rate-regression browser execution passed`.
- Poisson count/rate regression is now registered as implemented-and-verified. Overdispersion does not automatically switch the model; the diagnostic is shown and alternative variance models remain a separate, prespecified decision.


### Step 252 — Implement and harden the multinomial regression execution adapter (2026-12-21)

- Added `prepareMultinomialInputs` and `executeMultinomialRegression` for the pinned rStats.js v1.43.0 public exports: `multinom`, `multinomSummary`, `multinomConfint`, and `multinomPredict`.
- Uses formula-safe aliases, explicit response reference category, explicit reference-first levels for categorical predictors, zero decay, and prespecified complete-case exclusion only. It preserves the original dataset and reports source-row mapping and complete-case category counts.
- Fails closed for ordered outcomes, unconfirmed independence, causal targets, missing reference levels, incomplete factor levels, constant continuous predictors, outcome/factor levels lost after exclusion, insufficient expanded parameter count, non-convergence, separation/rank warnings, malformed coefficient/SE/interval matrices, and invalid fitted probabilities.
- Added unit coverage for preparation, typed factor levels, missingness, parameter-count guards, output validation, and failure cases.

### Step 253 — Integrate and verify the multinomial Navigator route end to end (2026-12-21)

- Added nominal-outcome purpose discovery and profile-backed predictor/reference options. The intake explicitly confirms whether category order is meaningful, selected predictors, analysis target, independent observational units, reference category, categorical predictor levels, and missing-data policy.
- Kept the default `categoryOrderConfirmed=false` distinct from an explicit user assessment via `meaningfulCategoryOrder`; this prevents an unanswered field from being mistaken for a confirmed unordered outcome.
- Added schema, recommendation gates, and hard-stop explanations for ordered outcomes, fewer than three categories, dependent observations, unsupported causal targets, unconfirmed reference/factor levels, and unprespecified missingness.
- Integrated the Run action and result display: category counts, category-specific coefficients, standard errors, Wald z/p values, odds ratios and confidence intervals, log-likelihood, deviance, AIC, McFadden pseudo-R², and in-sample fitted category probabilities. The UI explicitly warns about sparse categories, multiplicity, pseudo-R² interpretation, and causal limitations.
- Verified the three-category baseline-category logit against the bundled R 4.6.2 / nnet reference fixture. The production Chromium run matched coefficients, standard errors, category counts (43/49/58), log-likelihood (-139.279), deviance (278.559), AIC (298.559), and fitted probabilities.
- Promoted `multinomial-logistic-regression` to `implemented` / `implemented-and-verified`. GitHub Actions run **50796229996** passed: **390/390 Node tests** and the complete Chromium browser-smoke suite. The browser log explicitly reports `Multinomial Navigator end-to-end execution passed`.

**Next integration target:** Cox proportional-hazards regression, using the already audited `coxph`/`coxZph` API and the R 4.6.2 survival fixtures. Start with right-censored single-event data; keep start-stop, time-dependent covariates, and clustered frailty outside the first supported route.


### Step 254 — Confirm final multinomial regression verification and record handoff (2026-12-21)

- Final CI run **50796229996** passed after the Navigator flow, coefficient-label mapping, category-count display, and R fixture checks were integrated.
- Confirmed the end-to-end result panel includes all ten category-specific coefficient rows, standard errors, odds ratios, Wald intervals, and fitted probability rows; browser smoke checks the reference fixture values and the readable factor-term labels.
- Recorded the completed adapter, decision gates, evidence, and validation outcome in the method catalog and this progress log. The next queued method is Cox proportional-hazards regression.


### Step 255 — Integrate and verify the guarded Cox proportional-hazards route (2026-12-22)

- Added the production adapter for pinned rStats.js v1.43.0 `tests.coxph` and `tests.coxZph`. The route uses explicit time/event columns, event/censor levels, time origin/unit, tie method, baseline predictors, reference-first categorical levels, and missingness policy.
- Expanded the R 4.6.2 fixture bundle with a 137-observation veteran dataset and reference `cox.zph` term/global results. The existing 60-row matrix and 227-observation lung formula oracles remain in place.
- Fixed profile-driven time candidate discovery for positive continuous/integer follow-up; kept small-integer coded factors explicitly unknown until they are represented/confirmed as categorical.
- Removed the broad legacy Cox rule that could recommend an executable model from time/event role bindings alone. The only runnable path now requires the complete survival intake.
- Added explicit abstention gates for clustered/repeated subjects and prespecified stratified baseline hazards, plus competing-risk, causal-target, and time-varying-covariate safeguards. The initial route assumes independent subjects and one common baseline hazard.
- Added browser smoke flows for the lung Cox model, clustered-clinic rejection, and direct veteran `coxZph` oracle comparison. The result panel displays hazard ratios, confidence intervals, event/censor counts, and PH diagnostics.
- GitHub Actions run **50843890845** passed **402/402 Node tests** and the full Chromium smoke suite. Browser logs confirm the Cox execution, clustered-subject guard, and veteran PH diagnostic match.
- Updated the Cox API audit, method coverage register, and validation checklist. `cox-proportional-hazards-regression` is now `implemented` / `implemented-and-verified` for the bounded Studio route.



### Step 256 — Audit Kaplan–Meier and log-rank APIs (2026-12-22)

- Audited rStats.js v1.43.0 root exports `survfit` / `survdiff` and plot-entry exports `survPlotData` / `survTableData` directly from source, types, guide, and executable tests.
- Confirmed the critical coding distinction: the formula `Surv` parser accepts 0/1, 1/2, and logical coding, while the matrix estimator and log-rank interfaces require 0/1. The planned adapter will explicitly map the user-selected event/censor values and reuse one complete-case row set for both procedures.
- Added the R 4.6.2 228-observation lung reference fixture with survival steps, pointwise confidence limits, risk/event/censor counts, medians, and log-rank statistic/p-value.
- Documented single-curve vs grouped comparison, non-reached median behavior, no-RMST default, censoring/independence/competing-risk gates, and unsupported adjusted/stratified/clustered/start-stop designs.
- Audit file: `kaplan-meier-survival-estimation-api-audit.md`; fixture: `fixtures/kaplan-meier-rstats-1.43.0.json`. Implementation remains pending until the actual browser adapter and R oracle checks pass.

### Step 257 — Complete Kaplan–Meier/log-rank adapter oracle verification (2026-12-22)

- Reconciled the existing production adapter and R 4.6.2 fixture test; corrected the browser oracle assertions to index the fixture's flattened group-major arrays rather than treating them as nested arrays.
- Chromium executed the pinned rStats.js v1.43.0 root and plot APIs against the 228-observation lung fixture. It matched risk/event/censor counts, survival estimates, pointwise log-scale confidence limits at 0/180/365/730 days, group sizes, medians, and log-rank chi-square/df/p-value.
- Commit: `5b443c19eaf965b835eae3148c5ed4610289b299`. GitHub Actions run [50906325156](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50906325156) passed 413/413 Node.js tests and the complete Chromium smoke suite.

### Step 258 — Harden confirmed Kaplan–Meier group and column mapping (2026-12-22)

- The adapter now requires the confirmed comparison group levels to match the complete-case data exactly. It abstains if a confirmed group disappears after exclusions, an unconfirmed category appears, or group levels are duplicated.
- Follow-up time, event status, and comparison group columns must be distinct. A group column selected in a descriptive-only context is ignored rather than affecting missingness or curve estimation.
- Added regression tests for stale/extra/missing group levels and overlapping column roles.
- Commit: `ab108a1b009d7c395896805f877bd11055d50ff3`. GitHub Actions run [50906684634](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50906684634) passed 413/413 Node.js tests and the complete Chromium smoke suite.

### Step 259 — Validate Kaplan–Meier public-API edge scenarios (2026-12-22)

- Added production-browser execution checks for a descriptive single curve with no log-rank call, a three-group log-rank comparison with df=2 and user-confirmed group order, and a group with zero events whose median remains not reached.
- Commit: `593548c9bb105b951e1a1b1a45b6341a700bd53e`. GitHub Actions run [50906886683](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50906886683) passed 413/413 Node.js tests and the complete Chromium smoke suite.

### Step 260 — Reconcile stale rule-to-scenario references (2026-12-22)

- The audit found 90 dangling `testCaseIds` references across 80 unique IDs in 89 rules: 86 rules had only stale IDs and three had both valid and stale IDs.
- Removed only references absent from the versioned scenario catalog; preserved all 340 valid references. The resulting catalog has 249 rules with at least one linked scenario and 123 rules with no linked scenario; those untested rules remain an explicit coverage gap.
- Added a catalog-integrity assertion so future dangling `testCaseIds` references fail the Node test suite.

### Step 261 — Close bidirectional scenario-catalog references (2026-12-22)

- Extended catalog integrity tests to validate scenario `expectedIncluded` / `expectedNotIncluded` method IDs, `expectedAbstentions` rule IDs, and `expectedQuestions` question IDs in addition to rule `testCaseIds`.
- The current 343-scenario catalog has no dangling references in either direction; the 123 rules without scenario links remain a separately documented linkage gap, not a claim that no direct unit tests exist.

### Step 262 — Add explicit Kaplan–Meier abstention scenarios (2026-12-22)

- Added 19 targeted scenario fixtures for unconfirmed time origin/event/censoring, all-censored data, invalid event/design selections, competing risks, dependent/recurrent/time-varying data, weights, strata, adjustment, causal targets, and incomplete group-comparison context.
- Linked each fixture to its exact abstention rule and added a test that verifies the rule fires and Kaplan–Meier is not recommended in each scenario.
- The scenario catalog now contains 362 cases; 268 of 372 rules have scenario links, while 104 remain unlinked.

### Step 263 — Add Cox and multinomial abstention scenario coverage (2026-12-22)

- Added 10 Cox scenarios for unconfirmed time origin/event/censoring, dependent subjects, non-baseline covariates, competing risks, causal targets, invalid event coding, unprespecified missingness, and required strata.
- Added 8 multinomial scenarios for clustered/dependent observations, missingness, ordered outcomes, unconfirmed independence/reference/predictor levels, fewer than three categories, and causal targets.
- Linked each scenario to its exact hard-constraint rule and added tests asserting that the corresponding model is not recommended.
- Scenario catalog count: 380; rules with at least one scenario link: 286; rules without a scenario link: 86.

### Step 264 — Correct Cox abstention fixture context nesting (2026-12-22)

- Pre-test rule evaluation found the first Cox scenario draft wrote altered fields at the study-context root instead of under `studyContext.coxph`; corrected all ten Cox fixtures to mutate the exact nested object read by the rules.
- No rule conditions were weakened. The next CI run validates the corrected fixtures against the real decision engine.

### Step 265 — Reconcile scenario expectations with the decision engine (2026-12-22)

- Corrected 21 scenario mismatches without weakening rule conditions: added explicit measurement-type confirmation, supplied the missing Welch/ANOVA/TOST parameters, corrected Quade versus Friedman and the Nemenyi/Conover/DSCF method IDs, and marked not-yet-routable GEE/GLMM/Tukey/Games–Howell/mixed-model cases as unavailable rather than falsely recommended.
- Added a dedicated clustered-binary estimand question (population-average vs subject-specific) and an ask rule so the engine requests this distinction before any model-family choice.
- Added a generic decision-engine regression test for all 190 study-context scenarios; pre-commit simulation found zero mismatches across declared inclusions, exclusions, abstentions, and questions.
- Current counts: 373 rules, 279 questions, 380 scenarios; 287 rules have scenario links and 86 do not.

### Step 266 — Route Tukey and Games–Howell all-pairs mean comparisons (2026-12-22)

- Audited the pinned rStats.js v1.43.0 public exports `tukeyTest(x, g)` and `gamesHowellTest(x, g)` in `src/htest/multipleComparisons.ts`; added `mean-all-pairs-api-audit.md` with input/result contracts and inferential distinctions.
- Added separate candidate rules for Tukey's pooled common-variance procedure and Games–Howell's pair-specific Welch/Satterthwaite procedure. Hard abstentions prevent variance mismatch, unprespecified comparison families, and using an all-pairs method for omnibus/many-to-one/selected-contrast targets.
- Added three boundary scenarios: unprespecified family, unresolved common-variance assumption, and many-to-one scope (which correctly routes to Dunnett instead). Updated the two positive all-pairs scenarios.
- Generic scenario regression now covers 193 contexts with zero pre-commit mismatches. The two newly routed methods remain explicitly `not-integrated` and are not executable until adapters and independent numerical verification are complete.
- Current counts: 379 rules, 279 questions, 383 scenarios; 59 methods connected, 2 routed but not executable, and 27 not yet connected.

### Step 267 — Scope mean all-pairs abstentions to their design family (2026-12-22)

- The first CI run found that broad comparison-scope-only abstentions leaked into complete-block Friedman/Quade contexts. Narrowed all four mean all-pairs abstention rules to confirmed continuous mean-difference outcomes with at least three independent groups.
- This preserves the Tukey/Games–Howell boundary while ensuring rank-based blocked procedures are not affected by unrelated mean-comparison safeguards.

### Step 269 — Promote verified Tukey and Games–Howell methods (2026-12-22)

- Promoted both method records to `implemented` / `implemented-and-verified` after eight R 4.6.2 / PMCMRplus oracle cases, 429/429 Node tests, and the eight-case Chromium browser oracle all passed.
- The adapters preserve the public lower-triangular matrices and group labels; Games–Howell simultaneous studentized-range p-values are explicitly distinguished from unadjusted marginal p-values.
- Current coverage: 59 executable methods, zero routed-but-not-executable methods, and 27 documented methods not yet connected to candidate rules.



### Step 270 — Harden categorical-association variable selection and production intake (2026-12-22)

- Changing either selected categorical variable now clears the previous design, sampling-framework, role, category-level, and paired-measurement answers; affected question IDs are reopened so the user cannot carry an old decision into a new variable pair.
- Synchronization now rejects a duplicate second variable, a removed column, or a column that is no longer a usable nominal/binary variable. It retains the valid first variable and asks for a new, distinct second variable.
- Added regression tests for first/second variable changes, duplicate and stale column selections, downstream answer clearing, and question re-opening.
- Added production-catalog intake tests: an independent 2×3 table routes to Pearson; an independent 2×2 table explicitly asks for its sampling framework; an unknown framework abstains rather than silently selecting Fisher or Boschloo.
- GitHub Actions run [50933990237](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50933990237) passed **432/432 Node tests** and the full Chromium browser-smoke suite. Existing categorical-association browser checks also passed for Fisher/Boschloo sampling-framework routing, general Pearson tables, paired-binary McNemar routing, and abstention when the 2×2 framework is unknown.
- Commits: `8847b88` (engine hardening), `d9762ad` (selection regression tests), and `90ed672` (production question-catalog intake test).



### Step 271 — Reset categorical-association downstream answers on design-branch changes (2026-12-22)

- Changing the confirmed dependence structure now invalidates both the independent-sampling and paired-measurement branches, including their framework, role, event/reference level, pairing, baseline/follow-up, and target answers.
- Changing the 2×2 sampling framework clears Boschloo-only group/outcome/event/reference/alternative selections. Changing paired-record confirmation, binary category alignment, multicategory alignment, baseline, or Boschloo role/event/reference selections clears the dependent downstream answers and reopens the corresponding questions.
- Added regression coverage for dependence/framework changes, paired-record and category-alignment changes, baseline changes, Boschloo role/event/reference changes, and paired multicategory alignment.
- GitHub Actions run [50934636518](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50934636518) passed **434/434 Node tests** and the complete Chromium browser-smoke suite, including paired/unpaired ROC, categorical association, and the existing statistical execution checks.
- Commits: `69fd27f` (branch reset logic), `2a68eba` and `b6cfabc` (regression tests), `5c51a51` (multicategory alignment reset), `31aed38` and `841150b` (multicategory regression fixture/tests).



### Step 272 — Add explicit scenario coverage for paired-binary McNemar abstentions (2026-12-22)

- Added four study-context scenarios for paired binary category-label mismatch, category-meaning uncertainty, unknown baseline/follow-up order, and unknown positive/success level.
- Each scenario explicitly blocks both McNemar implementations and asserts the corresponding hard-abstention rule. The four rules now reference their scenario IDs through `testCaseIds`.
- Expanded the catalog-wide study-context expectation gate from 193 to 197 cases and updated the verified scenario inventory from 383 to **387**.
- GitHub Actions run [50935183153](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50935183153) passed **434/434 Node tests** and the complete Chromium browser-smoke suite; categorical-association and paired/unpaired ROC browser checks passed.
- Commits: `1011bad` (four scenario fixtures), `1903a8e` (rule-to-scenario links), `7d44867` (catalog-wide expectation count), and `c4e3523` (routing inventory update).



### Step 273 — Add hard-abstention scenario coverage for ROC analysis and ROC comparison (2026-12-22)

- Added 18 study-context scenarios: five for continuous-marker ROC (unknown direction, dependent/clustered subjects, unknown case level, unprespecified missingness, and undefined reference standard) and 13 for two-curve comparison (mixed design, unknown direction/case, missingness, incompatible directions, undefined reference, cohort overlap, and unsupported whole-curve/fixed-point/partial-AUC targets).
- Every scenario blocks the unsupported ROC method and asserts its corresponding hard-abstention rule. The shared missing-policy rule links to both paired and unpaired missingness scenarios.
- Expanded the verified scenario inventory from 387 to **405** and the catalog-wide study-context expectation gate from 197 to **215**.
- GitHub Actions run [50935762621](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50935762621) passed **434/434 Node tests** and the full Chromium browser-smoke suite, including continuous-marker ROC and paired/unpaired DeLong comparison checks. The subsequent test-case-link correction in `ef507db` also passed the Node test step.
- Commits: `d904e41` (18 scenarios, rule links, and coverage count) and `ef507db` (link both missingness scenarios).



### Step 274 — Cover hard abstentions for Welch, paired means, and mean equivalence (2026-12-22)

- Added seven Welch two-independent-means hard-stop scenarios: nonquantitative scale, paired/repeated/clustered units, other estimand, causal intent, nonzero/uncertain null, unknown alternative, and missingness without a prespecified policy.
- Added scenarios for unconfirmed primary-outcome measurement type and unconfirmed first paired-mean scale. Promoted the existing mean-equivalence procedure-not-prespecified scenario into the catalog-wide expectation gate, and added a bootstrap-TOST settings-unconfirmed case.
- Linked all 11 expectation cases to their corresponding hard-abstention rules. The verified inventory is now **415 scenarios**, including **226** study-context expectation cases.
- GitHub Actions run [50936631600](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50936631600) passed **434/434 Node tests** and the full Chromium browser-smoke suite; the Welch two-independent-means browser execution and ROC regression checks passed.
- Commit: `9ae0d30` (scenario fixtures, hard-rule links, expectation count, and routing inventory).



### Step 275 — Cover hard abstentions for two-rater agreement and bivariate correlation (2026-12-22)

- Added six agreement scenarios covering mismatched units, category-label mismatch, unconfirmed category meaning, unknown measurement scale, unconfirmed ordinal order, and unspecified ordinal weighting.
- Added six correlation scenarios covering dependent pairs, adjusted-correlation requests, unconfirmed ordinal order, linear targets with ordinal inputs, non-monotonic targets, and nominal-scale inputs.
- Each case asserts the relevant hard-abstention rule and blocks the applicable Cohen kappa or Pearson/Spearman/Kendall methods. Existing high-level scenario links were preserved and supplemented with the new study-context case IDs.
- The verified inventory is now **427 scenarios**, including **238** study-context expectation cases.
- GitHub Actions run [50937208704](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50937208704) passed **434/434 Node tests** and the complete Chromium browser-smoke suite, including the Cohen kappa browser execution.
- Commit: `01ed97e` (12 agreement/correlation scenarios, rule links, expectation count, and routing inventory).



### Step 276 — Cover independent-proportions and paired multicategory association abstentions (2026-12-22)

- Added four independent-proportions scenarios for dependent units, unsupported exact framework, non-risk-difference estimand, and pairwise multi-group requests where only omnibus inference is supported.
- Added five paired multicategory scenarios for category-set mismatch, unconfirmed category meaning, unknown baseline/follow-up, uncertain marginal-homogeneity-versus-symmetry target, and unconfirmed row-level pairing.
- Each scenario asserts its hard-abstention rule and blocks the relevant proportions, Stuart–Maxwell, or Bowker method. Existing rule-to-scenario links were preserved and extended.
- The verified inventory is now **436 scenarios**, including **247** study-context expectation cases.
- GitHub Actions run [50937942921](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50937942921) passed **434/434 Node tests** and the complete Chromium browser-smoke suite, including Cohen kappa, Welch, Cochran's Q, paired/unpaired ROC, and the existing categorical execution checks.
- Commit: `7933308` (nine independent-proportions/paired-multicategory scenarios, rule links, expectation count, and routing inventory).



### Step 277 — Cover diagnostic-accuracy and one-sample test hard abstentions (2026-12-22)

- Added six diagnostic-accuracy scenarios for dependent/clustered subjects, partial or differential reference verification, unknown sampling framework, missingness without a prespecified policy, missing reference-standard description, and unknown positive category.
- Added three one-sample binomial scenarios for the Bernoulli trial model, missingness policy, and alternative hypothesis; four known-population-SD z scenarios for dependence, missingness, alternative, and insufficient complete observations; and five one-sample Wilcoxon scenarios for symmetry, dependence, missingness, alternative, and minimum sample size.
- All 18 cases assert the relevant hard-abstention rule and block the affected method(s). Existing rule-to-scenario links were preserved and extended.
- The verified inventory is now **454 scenarios**, including **265** study-context expectation cases.
- GitHub Actions run [50938581913](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50938581913) passed **434/434 Node tests** and the complete Chromium browser-smoke suite. Browser checks passed for exact one-sample binomial, one-sample Wilcoxon, ICC, Cronbach alpha, and binary diagnostic accuracy under sample, target, and suppressed prevalence display modes.
- Commit: `fc63e80` (18 diagnostic/one-sample scenarios, rule links, expectation count, and routing inventory).



### Step 278 — Cover Bland–Altman, Cronbach alpha, and ICC hard abstentions (2026-12-22)

- Added five method-comparison scenarios for non-equivalent quantities, unpaired/unknown designs, unavailable acceptable-difference margins, nonconstant error structure, and repeated pairs outside the basic method.
- Added six internal-consistency scenarios for uncertain item selection, incomplete items, dependent respondents, undefined scale, unjustified numeric spacing, and pending reverse coding.
- Added six ICC scenarios for uncertain rating selection, incomplete subject-by-rater matrix, invalid row structure, nonquantitative scores, unsupported model form, and unknown unit of analysis/confidence.
- Each case asserts the corresponding hard-abstention rule and blocks Bland–Altman, Cronbach alpha, or ICC as appropriate. Existing rule links were preserved and extended.
- The verified inventory is now **471 scenarios**, including **282** study-context expectation cases.
- GitHub Actions run [50939195036](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50939195036) passed **434/434 Node tests** and the full Chromium browser-smoke suite, including ICC, Cronbach alpha, and Cohen kappa execution checks.
- Commit: `e1504e9` (17 method-comparison/reliability scenarios, rule links, expectation count, and routing inventory).



### Step 279 — Cover post-hoc gates, planning misuse, and remaining hard-abstention rules (2026-12-22)

- Added ten study-context scenarios for completed-study observed-power misuse, Dunnett common-variance assumptions, unsupported many-to-one DSCF, Quade ordinal/nonadditive block conditions, Nemenyi after a non-rejected Friedman omnibus, unprespecified many-to-one family, and invalid Dunn/Nemenyi/Conover all-pairs adjustments/distribution settings.
- Linked each scenario to its hard-abstention rule and blocked the relevant Dunnett, DSCF, Quade, Nemenyi, Dunn, or Conover method where applicable.
- The verified inventory is now **481 scenarios**, including **292** study-context expectation cases.
- Final hard-abstention coverage audit: **185/185 hard-abstention rules** are covered by either an explicit scenario expectation (**169 rules**) or a direct engine test (**16 rules**); **zero hard-abstention rules remain without test coverage**.
- GitHub Actions run [50939734850](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50939734850) passed **434/434 Node tests** and the complete Chromium browser-smoke suite, including Quade, Dunnett, Friedman–Nemenyi, Dunn, Conover, and DSCF execution checks.
- Commit: `bbdd9d6` (ten post-hoc/planning scenarios, rule links, expectation count, and routing inventory).



### Step 280 — Prepare application-agent handoff package (2026-12-22)

- Audited the current integration surface, method execution gates, catalog counts, and outstanding validation checklist.
- Added `APP-AGENT-HANDOFF.md` with the exact module/API contracts, dataset shape, answer-state lifecycle, recommendation/runnable gate, 27 deliberately unrouted methods, statistical safeguards, and app-integration acceptance checklist.
- Reconciled stale current-status statements in the implementation baseline, decision-engine spec, method register, routing coverage, and validation checklist.
- Handoff baseline: 86 methods (59 implemented-and-verified, 27 not-integrated), 379 rules, 72 candidate-producing rules, 185 hard abstentions, 481 scenarios, 292 context expectations, 434/434 Node tests, and passing Chromium smoke.
- Production UI integration and the remaining manual accessibility/numerical validation tasks are explicitly assigned to the app-building agent; the foundation itself remains on `feature/statistical-method-navigator`.

### Step 281 — Audit modern regression, causal-workflow, and missing-data capabilities (2026-12-22)

- Re-inspected the pinned rStats.js v1.43.0 public `regression`, `causal`, and descriptive missing-value exports and their TypeScript declarations; verified `rlm` (M/MM), `rq`, `glmnet`/`cvGlmnet`, `weightit`, `match`, balance summaries, and complete-case/`naAction` behavior.
- Added three source-checked method-knowledge records: `robust-m-estimation-regression`, `quantile-regression`, and `elastic-net-regularized-regression`. All are explicitly `needs-integration` / `not-integrated`, with no candidate-producing rule.
- Documented why propensity weighting/matching are not yet complete treatment-effect analyses in this branch: current APIs construct weights/matched indices and balance summaries but do not provide the complete outcome-effect estimator and design-valid uncertainty workflow.
- Confirmed the inspected v1.43.0 repository tree has no imputation-specific API paths; `completeCases`, `naOmit`, and `naAction` are omission/row-handling tools, not multiple imputation. Added explicit safeguards against presenting them as MI or inferring MCAR/MAR/MNAR from profile summaries.
- Added `MODERN-REGRESSION-CAUSAL-MISSINGNESS-AUDIT.md`, updated `METHOD-COVERAGE-REGISTER.md`, and expanded the app-agent handoff. Method inventory is now 89; 59 remain connected to verified executable routes and 30 are deliberately unrouted/non-executable. Decision rules (379), questions (279), and scenarios (481) are unchanged.
- Added a regression test ensuring the three new knowledge records remain non-runnable and unrouted until integration and validation are complete.
- GitHub Actions run [50945343515](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50945343515) completed successfully: **436/436 Node tests passed** and Chromium browser smoke passed (profile/render, answer progression, language re-render, CSV and cell-edit refresh, stale-answer reset, restart, and no-upload audit).


### Step 282 — Route 2×2 multinomial categorical association without conflating exact-test frameworks (2026-12-22)

- Added an explicit 2×2 sampling-framework choice for a single multinomial sample with fixed total N and neither margin fixed by design.
- Added a narrowly scoped Pearson chi-square preference rule; Fisher remains conditional on both margins, while Boschloo remains for independent binomial samples with group sizes fixed by design.
- Added a bilingual intake explanation, a positive 2×2 multinomial scenario, and regression assertions that prevent Pearson from being inferred when the framework is missing.
- The catalog now contains 380 rules, 73 candidate-producing rules, and 482 scenarios (293 study-context expectation cases). Existing paired, clustered, and unknown-framework abstentions are unchanged.
- Validation pending on the branch CI run triggered by this commit.


## 2026-12-22 — Step 283: Upgrade the Navigator dependency baseline to rStats.js 1.47.0

- Confirmed the public rStats.js v1.47.0 release/tag and reviewed the v1.44.0–v1.47.0 changelog and current public declarations.
- Updated this feature branch's exact dependency pin from 1.43.0 to 1.47.0.
- Recorded the 16 v1.44.0 planning exports: 13 TrialSize procedures, two WebPower procedures, and the randomized phase-II `selectionDesign`.
- Identified v1.46.0 `levels`/`dataUsage` and v1.47.0 `report`/warning/formatting changes as compatibility work rather than new inferential methods.
- Paused app-agent handoff until per-method compatibility, planning-method knowledge/routing, and full Node/Chromium validation are complete. Historical 1.43.0 evidence labels are not falsely upgraded.
- Validation pending on the new 1.47.0 dependency.


## 2026-12-22 — Step 284: Add source-checked knowledge for v1.44 planning methods

- Added eight grouped method-knowledge records covering all 16 new v1.44 public planning exports, verified against the v1.47.0 declarations and TSDoc.
- Kept all eight records `needs-integration`, non-runnable, and absent from candidate-producing rules. This avoids confusing planning calculations with observed-data inference or exact with approximate procedures.
- Added a regression contract asserting the exact export groups, v1.47.0 evidence version, and no-routing/no-execution gates.
- Updated handoff and coverage counts: 97 knowledge records; 38 not yet integrated/routed; the previous 59 routed methods are unchanged.
- Dedicated planning intake, scenario design, and browser adapters remain the next work.


## 2026-12-22 — Step 285: Add guarded prospective-planning intake and routes

- Added a dedicated `plan-study-design` research purpose independent of whether a completed dataset is loaded.
- Added intake questions for planning method family, target hypothesis/effect, design confirmation, prospective assumption provenance, and availability of method-specific inputs.
- Added eight guarded `prefer` rules and eight prespecified scenarios for the v1.44 TrialSize, WebPower and phase-II selection families.
- Rules reject unconfirmed designs, unavailable inputs, and post-hoc observed target effects. Recommendations remain explicitly non-runnable because all eight method records are still `needs-integration`.
- Catalog totals: 97 method records, 388 rules (81 candidate-producing), 282 questions, 490 scenarios (301 study-context expectations). Routed methods: 67; integrated-and-verified methods remain 59.
- Node/Chromium validation pending on the branch.


## 2026-12-22 — Step 286: Implement and verify the v1.47 prospective-planning calculation adapters

- Added `executeStudyPlanningMethod` in `navigator/method-execution.js` for all eight grouped planning families, delegating calculations to the public `@numero-uno-jpn/rstats/tests` exports.
- Added confirmation/provenance gates in the adapter itself so direct calls cannot bypass the prospective-planning intake or use target-study observed effects as planning assumptions.
- Preserved API-specific argument order and target semantics for equality, equivalence, non-inferiority and superiority; added an explicit signed-margin confirmation gate for directional targets.
- Removed an invalid generic sign restriction for the exponential-survival margin, which is defined on the API's `lambda2 - lambda1` scale.
- Updated the Navigator GitHub Actions install command from rStats.js 1.43.0 to 1.47.0 after CI exposed that the workflow had retained its old hard-coded package pin.
- Added tests that execute the actual v1.47.0 public package and compare results against the API's TSDoc reference values for all eight families and the key equivalence/directional variants.
- Node tests passed on commit `c8c2b2f0`; Chromium validation on the latest adapter/routing changes is pending.
- The app handoff remains paused: adapters are available, but method records remain non-runnable until the app agent wires and validates the planning UI.


## 2026-12-22 — Step 287: Tighten planning target selection and directional-margin safety

- Added method-family-specific target choices so the intake cannot offer an ANOVA interaction target for a survival design or a best-arm selection target for a two-mean calculation.
- An unsure method-family answer now terminates the planning branch instead of prompting for an unrelated target.
- Added explicit signed-margin confirmation for non-inferiority/superiority planning routes; equality and equivalence routes do not require a directional margin.
- Added regression tests for dynamic target filtering and the signed-margin gate.
- The latest Node test run on commit `4eb7d1c5` passed against the pinned rStats.js 1.47.0 dependency. Chromium browser smoke validation is still running.


## 2026-12-22 — Step 288: Align the browser harness with the actual rStats.js 1.47.0 runtime

- Found that the Node workflow had been upgraded to 1.47.0 while `index.html` still imported five CDN entry points at 1.43.0. Earlier browser passes therefore did not validate the upgraded runtime.
- Updated all five CDN imports and 56 result-version labels in `index.html` to 1.47.0.
- Confirmed the corresponding v1.47.0 distribution and entry files exist in the release.
- Latest Node suite passed (446/446) against the 1.47.0 dependency. The first full Chromium run against the actual 1.47.0 browser imports passed on commit `65503660`; all 59 existing integrated methods passed the browser smoke suite.


## 2026-12-22 — Step 289: Complete the rStats.js 1.47.0 compatibility gate and prepare app handoff

- Updated all five browser CDN imports and 56 displayed version labels from rStats.js 1.43.0 to 1.47.0; verified the published 1.47.0 distribution files exist.
- GitHub Actions run 1851 (commit `65503660c7f632342d9c256051e1954a472d05ff`) passed: 446/446 Node tests and the full Chromium browser smoke suite.
- The browser run now exercises the 59 already-integrated methods against the actual v1.47.0 browser package, rather than the stale 1.43.0 CDN build.
- All 16 new v1.44 planning exports are catalogued, have guarded recommendation routes, and are exercised through actual v1.47.0 calculation adapters with reference-value tests.
- Updated the app-agent handoff to READY. The eight new planning methods intentionally remain non-runnable until the app agent implements the planning forms and wires the tested adapters into the production UI.
- Remaining follow-up items (not blockers for this handoff): expose v1.46 `levels`/`dataUsage` metadata consistently in the UI and integrate v1.47 `report()` / translated warning presentation. The 30 other documented methods remain intentionally unrouted.

## 2026-12-22 — Step 290: Audit priority model APIs and add a guarded generic meta-analysis route

- Re-fetched the exact rStats.js v1.47.0 package manifest and public tests, mixed, and regression entry declarations plus implementation sources for lm, glm, lmer, glmer, GEE, and the selected meta-analysis functions.
- Corrected 14 method records to their real v1.47.0 package subpaths and pinned per-method source URLs/version metadata. The global catalog snapshot remains 1.43.0 because the other 83 records have not been audited in this pass.
- Added numeric-column candidate resolution for generic study-level effect estimates and standard errors. Numeric profile signals are candidate-generation only; users must explicitly assign the scientific roles.
- Added meta-analysis context schema, five bilingual intake questions, and guarded metagen preference/abstention rules. The route requires at least two studies, aligned target and outcome, harmonized effect scale and direction, independent study estimates, one effect per study, and duplicate-cohort review.
- Added three scenarios: eligible generic effect/SE pooling, multiple/dependent effects abstention, and incompatible effect-scale abstention. The method remains needs-integration / not-integrated and therefore cannot be run.
- Updated the handoff counts to 97 methods, 391 rules (82 candidate-producing), 287 questions, 493 scenarios (304 study-context expectations), and 68 methods connected to candidate rules. The 59 integrated methods are unchanged.
- Commits: API metadata 4ab6dd0; API audit note bdb3885; API contract regression test ea8c5ef; meta-analysis schema 4579f77; meta-analysis intake 150ceff; numeric column candidate engine 65cef1d; candidate unit test 9ad4b57; guarded rules 569aafb; scenarios 0c1099d; catalog tests 8b3199e, 64fbd89; handoff baf8c35.
- JSON files parse successfully. Full Node/Chromium rerun is still pending; the prior 446/446 and browser baseline predates this increment.

## 2026-12-22 — Step 291: Add guarded regression, mixed-model, and GEE decision routes

- Added explicit regression model context and intake for prespecified predictors, functional form, collinearity, missingness, and the binary logistic event level/separation review.
- Added candidate-only ordinary multiple linear regression and binary logistic routes. Dependent observations and post-hoc predictor selection trigger hard method-specific abstention.
- Added distinct conditional versus population-average model-target questions. Gaussian LMM requires confirmed grouping IDs and a justified random-effects structure; Gaussian GEE requires independent cluster IDs, cluster-count/small-sample review, and justified working correlation.
- Added binomial and Poisson GLMM candidates with explicit event-level confirmation or a validated exposure-offset/equal-exposure decision. Gaussian-only GEE is enabled in this increment; binary/count GEE remains withheld.
- Added an AR(1) GEE hard abstention unless within-cluster order is explicitly confirmed.
- Added seven scenarios covering linear/logistic regression, clustered/post-hoc abstention, LMM, GEE, binomial/Poisson GLMM, and AR(1) order abstention. All six new method families remain needs-integration / not-integrated and non-runnable.
- Current catalog totals: 97 methods; 402 rules (88 candidate-producing; 192 hard abstentions); 303 questions; 504 scenarios (315 study-context expectations); 73 methods connected to candidate-producing rules; 59 integrated-and-verified methods unchanged.
- Key commits: regression schema dff68f5; regression intake 0ebd5d9; regression rules 64dad86; regression scenarios eec91f8; regression tests b294c7f; mixed/GEE schema 5a04ff5; mixed/GEE intake dde9bb7 and 19d8565; LMM/GEE rules 3d608c3; LMM/GEE scenarios 9a5b4d1; GLMM offset schema c45d587; GLMM intake 53a1090 and 38b4f06; GLMM rules 54b7769; GLMM scenarios de48cde; GLMM tests 00c9348; GEE AR1 order question 5edfe3e, rule 3db9260, scenario 8e4849f, test f71cfd8; handoff b57ff9b.
- All changed JSON catalogs parse successfully. Node/Chromium execution remains pending; no passing CI result is claimed for these latest changes.

## 2026-12-22 — Step 292: Complete guarded primary and secondary meta-analysis decision coverage

- Extended the meta-analysis schema and intake with type-specific column mapping for continuous two-group, binary two-group, single-proportion, correlation, single-arm incidence-rate, and two-arm incidence-rate inputs. Every selected numeric column remains a user-confirmed role; the profile does not infer study-level semantics.
- Added explicit effect-measure/transformation questions and method-specific safeguards: same-construct confirmation for continuous outcomes, zero/all-event and pooling-method review for binary/proportion data, correlation type/adjustment harmonization, person-time unit confirmation, and positive-scale confirmation for ratio-of-means.
- Added shared study-comparability, independence, one-effect-per-study, duplicate-cohort, input-column, pooling-target, between-study variance, and random-effects interval confirmations. Generic metagen now also requires an explicit effect-scale label and the shared pooling assumptions.
- Added guarded candidate rules for metacont, metabin, metaprop/metapropGlmm, metacor, metarate, and metainc. All remain non-runnable pending adapters and independent numerical/browser validation.
- Added separate guarded secondary routes for metareg, metabias, and trimfill. Meta-regression requires prespecified study-level moderators and ecological-limit acknowledgement; funnel asymmetry requires at least ten studies and explicit low-power/interpretation acknowledgement; trim-and-fill is sensitivity-only. Few-study meta-regression and funnel tests hard-abstain.
- Added six primary meta-analysis scenarios and five secondary-method scenarios. Updated generic meta scenarios to cover the strengthened pooling contract. The scenario evaluator now reports zero mismatches across 326 study-context scenarios; all new meta-analysis question paths and scenario context values match the expanded schema.
- Current catalog totals: 97 methods; 414 rules (97 candidate-producing; 195 hard-abstention rules with 179 scenario-backed and 16 direct-engine coverage); 328 questions; 515 scenarios (326 study-context expectations); 81 methods connected to candidate-producing rules. The 59 previously integrated methods are unchanged.
- Key commits: meta summary role schema a4921e0; numeric candidate source b38658a; typed meta intake 090f235; specialized safeguards c6e3da4; not-applicable tau option a74f262 / 27deb38; typed pooling rules ca3e23f; primary scenarios fd1c574; ROM positive-scale schema/question 4bdb4b1 / f857648; typed rule tightening 1f87caa; secondary context schema 3003643 / b8c8422; secondary intake 87cf437; secondary rules accec2c; secondary scenarios 27e466c; catalog tests 94d39dc and c9ee1e5; primary-pooling abstention scenarios f43055c; handoff 8da1554 / 98ba914.
- JSON syntax, method/rule/question references, new meta-analysis question paths, and new meta-analysis scenario context values pass structural checks. Full Node and Chromium test execution remains pending; no CI pass is claimed for these latest changes.

## 2026-12-22 — Step 293: Tighten meta-analysis estimands and secondary-method safeguards

- Re-inspected the v1.47.0 implementation contracts for metacont, metabin, metaprop/metapropGlmm, metacor, metarate, and metainc, including exact effect-measure options, zero-event behavior, ratio-of-means positivity, and person-time requirements.
- Tightened the continuous meta-analysis route so ROM requires an explicit positive-scale confirmation. Tightened single-proportion routing so inverse-variance and random-intercept GLMM choices require the appropriate variance-estimator handling.
- Added primary-pooling method mapping and separate questions for meta-regression, funnel asymmetry, and trim-and-fill. Secondary procedures now require a compatible primary pooling method and shared study-comparability, independence, scale, input, and pooling-target confirmations.
- Added meta-regression candidate rules only for prespecified study-level moderators with ecological-limit acknowledgement and at least ten studies; funnel asymmetry requires at least ten studies and explicit low-power caveats; trim-and-fill is sensitivity-only. Fewer than ten studies hard-abstain for meta-regression and funnel asymmetry.
- Added five secondary-method scenarios and updated generic pooling abstention expectations. The full scenario evaluator now reports zero mismatches across all 326 study-context scenarios. No unknown method/rule/question references; all newly added meta-analysis question paths and meta-analysis scenario contexts pass schema-structure checks.
- Final current totals: 97 methods; 414 rules (97 candidate-producing; 195 hard abstentions, 179 scenario-backed and 16 direct); 328 questions; 515 scenarios (326 study-context expectations); 81 methods connected to candidate-producing rules. Fourteen priority method records now have guarded candidates; all remain non-runnable.
- Additional commits: meta secondary context b8c8422 / 3003643; meta secondary intake 87cf437; secondary rules accec2c / 2aaecb9; secondary scenarios 27e466c; primary meta rules ca3e23f / 1f87caa; ROM safety schema/question 4bdb4b1 / f857648; updated abstention scenarios f43055c; tests c9ee1e5; handoff reconciliation d137ddd; plan refresh c2971bd.
- Full Node and Chromium execution remains pending. The scenario evaluator and structural checks are not a substitute for the repository's actual automated test suite.

## 2026-12-22 — Step 294: Fix regression-intake overreach and close missing scenario references

- Corrected the regression-dependent abstention rules so they apply only when the declared estimand is a regression effect; this prevents unrelated paired/repeated-measures procedures (for example rank-based group comparisons) from receiving regression abstentions.
- Restricted regression and clustered-model intake questions to regression-effect estimands, preventing the predictor-selection wizard from appearing in unrelated analysis workflows.
- Corrected the v1.47.0 per-method version assertion and replaced a malformed source-URL regular expression with a literal path check.
- Added explicit scenarios for repeated binary logistic data, overlapping cohorts, and unvalidated meta-analysis input columns. Every rule testCaseId now resolves to a scenario ID.
- Current scenario totals: 518 catalog scenarios, 329 study-context expectation cases. Method/rule/question references and scenario expectation checks have been revalidated.
- CI on commit f4055ce passed the Node navigator suite and Chromium browser smoke. Three scenario additions and the corresponding scenario-count assertion were committed after that run; a final run on the newest test-file commit is still required.
- Follow-up documentation commits: handoff count update 8da1a2f; expansion-plan count update f780af9.

## 2026-12-22 — Step 295: Prepare the app-agent adapter contract and confirm CI green

- Added PRIORITY-METHOD-ADAPTER-CONTRACTS.md with the exact v1.47.0 package imports and confirmed call signatures for lm, glm, lmer, glmer, geeglm, all six primary meta-analysis data contracts, metareg, metabias and trimfill.
- Documented formula/data adapter requirements, safe generated column aliases, explicit logistic event coding, conditional versus marginal model targets, GEE cluster/order/robust-SE settings, effect-scale and zero-event choices, positive person-time and ROM constraints, meta-regression moderator row alignment, Harbord/Peters count requirements, and trim-and-fill's three-study minimum.
- Documented result preservation requirements: complete fit objects, coefficient/variance structures, warnings, dropped-row/study data usage, and method-specific convergence/singularity checks. The app agent must not reduce fits to coefficient arrays or recompute statistical quantities outside rStats.js.
- Linked the adapter contract from APP-AGENT-HANDOFF.md. All 14 priority candidates remain needs-integration / not-integrated; Run must remain disabled until each adapter passes numerical and browser validation.
- GitHub Actions run 50959711861 on commit 4758d096 completed successfully: Node navigator tests passed and Chromium browser smoke passed. This run includes the final 518 scenario / 329 study-context expectation assertions. Documentation-only follow-up commits 832a82f and 9518f43 do not change executable code.
- Current totals remain 97 methods; 414 rules (97 candidate-producing, 195 hard abstentions); 328 questions; 518 scenarios (329 study-context expectation cases); 81 methods connected to candidate-producing rules; 59 previously integrated-and-verified methods unchanged.

## 2026-12-22 — Step 296: Finalize app-agent first-pass handoff

- Added a concrete first-pass integration checklist to APP-AGENT-HANDOFF.md with the exact foundation file map and UI responsibilities: load the catalogs/schema/rules together, render conditional composite intake and dynamic column candidates, display rationales/abstentions, and keep all 14 new method candidates non-runnable.
- Explicitly prohibited Run integration in the first pass, statistical calculations in UI code, and silent inference of event coding, cluster/study identity, independence, effect direction/scale, or missing-data policy.
- Split follow-on execution work into method-specific adapters, independent numerical fixtures, warning/data-usage preservation, invalid-input checks, and browser execution tests. Existing 59 integrated methods are outside this rewrite.
- The foundation is ready to hand off for recommendation/intake UI integration. All 14 priority routes remain needs-integration / not-integrated. CI remains green on the code-bearing commit 4758d096 (Node and Chromium both passed); the later changes are documentation-only.

## 2026-12-22 — Steps 297–299: Tighten binary-outcome and AR(1) adapter validation

- Binary logistic regression now verifies that the declared outcome levels are exactly the two distinct non-missing levels observed in the bound outcome column, and that the selected event level is one of them. Constant outcomes, duplicate declarations, and declarations containing unobserved levels are rejected before calling rStats.js.
- Binomial GLMM applies the same observed-level contract; it no longer accepts a two-element declaration that does not match the actual response data.
- AR(1) GEE now requires numeric finite wave values whether supplied as a vector or a confirmed DataFrame alias. Duplicate cluster/wave positions are rejected because their within-cluster temporal order is ambiguous.
- Added negative regression tests for invalid logistic/GLMM level declarations and AR(1) duplicate/non-numeric wave values. Updated older logistic/GLMM test fixtures to contain actual binary outcomes rather than continuous placeholder values.
- Commits: logistic guard `6c98291`; logistic tests `1b2f1e8`; GLMM guard `95e94e5`; GLMM tests `01fe9c3`; AR(1) guard `0fed041`; AR(1) tests `3faa770`; fixture corrections `ea2ef80`, `7d2d107`.
- GitHub Actions on `7d2d107` passed the complete Node.js navigator test step; Chromium browser smoke is still running at the time of this entry. Earlier failures on intermediate commits were caused by legacy fixtures that did not meet the newly enforced observed-binary-level contract; those fixtures have since been corrected. Do not treat the intermediate failures as passing runs.

## 2026-12-22 — Step 300: Require exact GLMM grouping-term identity

- Replaced the GLMM grouping-term substring check with the same token-boundary-aware grouping-alias matcher used by the LMM adapter. This prevents a declared grouping column such as `cluster` from being considered present merely because the formula uses a different alias such as `clusterExtra`.
- Added a regression test with both aliases present in the DataFrame and confirmed that a random-effects term using the wrong alias is rejected.
- Commits: implementation `a4b678f`; regression test `9866650`.
- The preceding `7d2d107` workflow passed Node tests and reached Chromium browser smoke; its browser step had not completed when this entry was written. The new Step 300 commits require a fresh full workflow before validation can be claimed.

## 2026-12-22 — Steps 301–302: Preserve missing continuous studies and align browser package pin

- Fixed the continuous meta-analysis adapter so explicitly prespecified missing-study rows represented by NaN are allowed through denominator/sample-size checks and can be omitted by rStats.js. Added both a stubbed adapter test and an actual rStats.js 1.47.0 integration test asserting retained/omitted study IDs and dataUsage counts.
- Audited the browser smoke harness after finding that its CDN import still loaded rStats.js 1.43.0 despite the application and Node workflow having moved to 1.47.0. Updated the browser import and runtime-version assertions to 1.47.0; kept the historical 1.43.0 fixture filenames unchanged because they identify the source reference fixtures.
- Commits: continuous missing-row validation `fd5a23a`; unit test `03c7aae`; actual-package integration test `7702357`; browser harness package pin `e469755`.
- GitHub Actions on `7702357` passed the complete Node test step and entered Chromium smoke. The first 1.47.0 browser-harness run reached the UI smoke suite but failed because one catalog display assertion was incorrectly mass-updated from the record’s actual audited API version 1.43.0 to 1.47.0. Restored that single catalog assertion while keeping the actual CDN runtime import pinned to 1.47.0; correction commit `7db1eb0`. The corrected harness still requires a fresh full Node/Chromium run; no browser pass is claimed yet.


## 2026-12-22 — Steps 303–307: Strict model diagnostics, meta-analysis row identity, and expanded browser verification

- Strengthened model input validation: continuous model outcomes must be finite numeric values with at least two observed rows; Poisson GLMM outcomes must be non-negative integer counts; non-finite numeric values are rejected in input columns.
- Tightened model-result contracts against the pinned rStats.js 1.47.0 declarations: required fit warning arrays, convergence flags for logistic/GEE, singularity and messages for LMM/GLMM, and complete/consistent fit-summary omission maps. LMM/GLMM convergence status is not exposed by rStats.js 1.47.0, so the adapter now emits an explicit automatic-review reason rather than implying that convergence was checked.
- Tightened meta-analysis study accounting: omission maps must contain unique, in-range row indices and exactly match nInput - nUsed; meta-regression now requires complete primary-study usage metadata and an exact match between supplied included-study IDs and the primary omission map; Harbord/Peters abstain if primary omissions would misalign their binary counts.
- Found and guarded a trim-and-fill failure path: when all included study standard errors are identical, the package's internal asymmetry regression is rank-deficient. The adapter now abstains with an explanatory error before calling the package.
- Added independent exact numerical oracles for binomial and Poisson GLMM intercepts and exact linear meta-regression; added actual-package meta-regression with a prespecified omitted study, and actual LMM/GEE missing-row tests.
- Added small-cluster inference warnings based on the effective retained cluster count: below 50 for GEE and below 40 for GLMM. The adapter does not claim to apply small-sample corrections. Added tests confirming that clusters fully lost to missing outcomes are excluded from this count.
- Added a Chromium smoke test that calls all 14 catalog methods across 17 execution branches using rStats.js 1.47.0, including GLMM families, single-proportion GLMM, both incidence-rate forms, GEE AR(1), and secondary meta-analysis methods. The full Node test step passed through commit 356beb3f; the new browser test is still being validated and no current-branch browser pass is claimed yet.
- Key commits: strict outcome domains 087c68e; meta-regression exact study mapping a1a9d3b; model diagnostics and convergence visibility 988b439 / 67f982b; GLMM exact numerical oracle 9663fe0; actual meta-regression omission test 90ef9cb; browser adapter suite 14ea29c / 0b87b57; effective cluster accounting da722fc / 44205c1; trim-and-fill precision guard 72e9279 / 37d1210; documentation refresh 094c3fc.


## 2026-12-22 — Step 308: Make Poisson exposure semantics explicit and cover both offset routes in Chromium

- The Poisson GLMM offset contract now requires an explicit `offsetScale: "log-exposure"`; raw person-time/exposure values must be logged before passing them to rStats.js. Offset aliases must be numeric finite columns, and the explicit-offset and equal-exposure routes are mutually exclusive.
- Added negative tests for categorical offset aliases, unconfirmed/raw offset scale, and contradictory equal-exposure plus offset settings. The actual-package Poisson GLMM offset integration fixture confirms log-exposure semantics.
- Expanded the Chromium adapter smoke suite to 18 execution branches, adding an exact Poisson GLMM log-offset oracle alongside the equal-exposure route. The full Node step passed on the branch after the log-offset change; the new Chromium run is in progress.
- Commits: numeric offset alias `cafad12`; log-exposure semantics `0c99ec5`; tests `7bd4b10` / `bafaa7f`; browser offset oracle `91de1fb`; mutually exclusive exposure modes `db7ef8b` / `101a107`; contract documentation `68fd848`.


## 2026-12-22 — Step 309: Grant adapter-level integration approval

- The 18-branch Chromium smoke suite passed on commit 91de1fb5, covering all 14 catalog methods and the additional GLMM/meta-analysis execution subroutes against rStats.js 1.47.0.
- The Node suite passed after adding the explicit log-exposure scale requirement, numeric offset-alias validation, and the prohibition on combining an explicit offset with equal-exposure confirmation.
- Updated the app-agent handoff and adapter contract: adapter-level execution is approved for app integration. The 14 catalog methods remain non-runnable until the app-building agent completes production Run wiring, post-fit review controls, and app-level QA. No catalog status was prematurely changed.
- Current branch tip after documentation updates: c2eb8cf; the full workflow for the docs-only follow-up is being checked. The last successful complete 18-branch browser run is 91de1fb5.
