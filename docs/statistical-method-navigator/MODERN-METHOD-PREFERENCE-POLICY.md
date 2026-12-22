# Modern method preference policy

**Status:** implemented in the decision catalogs; regression contract added  
**Source article:** https://www.emuyn.net/stats/lecture/古典的手法からモダン統計へ  
**Scope:** method recommendation and explanation, not a blanket prohibition of historically established procedures.

## 1. Governing principle

Prefer the method whose estimand, sampling model, and assumptions match the confirmed research question and design. Do not promote a method merely because it is familiar, conventional, called “nonparametric,” produces a smaller p-value, or is described as exact.

This is not a rule to replace every classical method mechanically. A method remains eligible when its inferential framework is justified. When the required design or estimand is unknown, ask or abstain rather than silently substitute another procedure.

## 2. Required preference behavior

| Classical/default misuse to avoid | Preferred Navigator behavior | Important qualification |
|---|---|---|
| Pooled-variance Student two-sample t as the routine independent two-group mean test | Prefer Welch's two-sample t-test | This applies to the independent two-group mean-difference estimand. It does not ban the one-sample Student t-test, paired t-test, or every pooled-variance model in contexts where its assumptions are explicitly justified. |
| Selecting Student vs Welch after Shapiro-Wilk, Levene, or Bartlett pretests | Do not create a pretest gate; use Welch as the default independent two-group mean route | Distribution/variance diagnostics prompt inspection and sensitivity analysis; they do not mechanically switch the estimand or test. |
| Mann–Whitney/Wilcoxon rank-sum as a universal “nonparametric t-test” or generic median test | Explain its distributional/location-shift interpretation and offer Brunner–Munzel when the prespecified target is the relative effect θ = P(X<Y) + 0.5P(X=Y) under potentially unequal shapes | Brunner–Munzel is not a median-difference test and is not valid for paired/repeated data. The two methods answer different questions; do not auto-switch from a normality test. |
| Fisher's exact test as the universal answer to every sparse 2×2 table | Ask about sampling scheme and inferential framework. Prefer Pearson's chi-square test for one multinomial sample with fixed total N and neither margin fixed by design; prefer Boschloo's unconditional exact test for two independent binomial samples with group sizes fixed by design; retain Fisher for a justified conditional-on-both-margins/conditional-odds-ratio framework | Do not choose any of these methods from cell counts alone. Paired binary data require a paired method such as McNemar, not an independent-table procedure. Pearson's asymptotic approximation still requires diagnostics; the framework choice does not guarantee approximation quality. |
| Stepwise p-value variable selection as the default regression workflow | Do not recommend automatic stepwise selection. Require a scientifically justified, prespecified predictor strategy; discuss shrinkage/regularization only when the intended prediction/estimation target and a verified implementation are available | Do not silently replace stepwise with LASSO or another procedure that is not currently verified/runnable in the Navigator. Preserve the distinction between explanatory inference and prediction. |

## 3. Existing implementation mapping

The policy is represented by versioned catalog records and scenario fixtures rather than UI-only copy:

- welch-independent-two-group-mean and welch-independent-means-prefer prefer welch-two-independent-means for the confirmed independent two-group mean-difference route.
- The Welch method record explicitly rejects pooled Student t as the default and rejects Shapiro/Levene/Bartlett pretest gates.
- wilcoxon-rank-sum-two-independent-groups describes its limits and links to brunner-munzel-relative-effect only for the distinct relative-effect target.
- categorical-association-pearson-2x2-multinomial selects Pearson only for a confirmed independent 2×2 table from one multinomial sample with fixed total N and neither margin fixed by design. categorical-association-boschloo-independent-binomial selects Boschloo only after the independent-binomial sampling framework and variable roles are confirmed. categorical-association-fisher-conditional-2x2 selects Fisher only after conditional-on-both-margins inference is explicitly selected.
- Regression method records warn against stepwise p-value selection. Stepwise selection is not a runnable method in the method catalog.

The regression contract in navigator/decision-catalog.test.mjs protects these preferences and their key alternative routes.

## 4. Non-negotiable safeguards

1. Never choose a method by comparing observed p-values, effect sizes, or significance.
2. Never infer independence, pairing, sampling scheme, event level, or estimand from column shape or cell counts.
3. Do not treat normality or equal-variance pretests as gates between methods.
4. Keep estimand distinctions visible: mean difference, distributional/location shift, relative effect, conditional odds ratio, and unconditional proportion difference are not interchangeable.
5. If a required fact is unknown, ask one targeted question or abstain. Do not silently fall back to a familiar test.
6. Separate statistical suitability, public API availability, and verified Studio execution status.
7. Keep exploratory analyses possible, but label them honestly and preserve the analysis decision history.

## 5. Evidence and source limits

The EMUYN lecture introduces Student t, Mann–Whitney U, Fisher exact, and stepwise selection as commonly used classical procedures whose routine use deserves reconsideration. It cites, among others, Ioannidis (2005), Brunner & Munzel (2000), Tibshirani (1996), Friedman, Hastie & Tibshirani (2010), Liang & Zeger (1986), and Bates et al. (2015).

The article is a high-level motivation, not a complete technical specification for every branch above. The precise eligibility conditions and estimand distinctions must continue to be supported by each method's audit, primary methodological references, pinned rStats.js API evidence, and executable scenarios. Do not add a rule solely because a method is mentioned in the article.

## 6. Change-control

Any future change to these preferences must update, together:
- the relevant method knowledge record;
- the decision rule(s) and question(s), if the route changes;
- at least one positive and one negative/abstention scenario where applicable;
- regression tests and handoff documentation.

A preference is not complete merely because it appears in prose. It must be demonstrated by a deterministic rule and a regression test.
