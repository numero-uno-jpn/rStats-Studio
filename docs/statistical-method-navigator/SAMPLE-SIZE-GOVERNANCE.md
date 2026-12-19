# Sample-size and power governance

The navigator must distinguish three different questions:

1. **Prospective power/sample-size planning** for a future study.
2. **Precision planning** for estimating a mean or proportion within a target margin of error.
3. **Uncertainty in the current dataset**, expressed through confidence intervals, standard errors, and detectable ranges.

These are not interchangeable.

## 1. No post-hoc observed power

Do not calculate or display “observed power” using the effect estimate and p-value from the same completed study. It is largely a transformation of the observed p-value and adds no useful evidence about the result.

For a completed dataset, show:
- effect estimate and confidence interval;
- compatibility with the prespecified smallest effect of interest;
- precision / interval width;
- limitations from design, missingness, multiplicity, and model assumptions.

If the user wants to plan a future study based on the current dataset, ask whether the data are a pilot and whether the nuisance parameter (e.g., SD, baseline event probability, discordant-pair rate) is transportable. Do not automatically use the observed effect as the target effect.

## 2. Prespecify the target effect

Ask for the smallest effect that would be scientifically, clinically, or operationally meaningful. Do not infer it from the observed effect, observed p-value, or whichever value produces a convenient sample size.

For uncertain nuisance parameters, show sensitivity scenarios:
- several plausible SDs;
- plausible baseline event probabilities;
- plausible within-pair correlations / discordant probabilities;
- plausible allocation ratios and attrition.

Do not use Cohen's small/medium/large labels as substitutes for subject-matter justification.

## 3. Match the calculation to the planned test

- powerTTest(type: "paired") uses the SD of paired differences and is appropriate for a paired t design.
- powerTTest(type: "two.sample") and powerAnovaTest describe classical equal-variance t/ANOVA designs; they are not exact power calculations for Welch's t or Welch's one-way test. Do not silently use them for the navigator's Welch defaults.
- powerPropTest is an approximate two-independent-proportion calculation with equal group sizes; it is not for paired binary outcomes or sparse exact tests.
- powerPaired2x2 / ssizePaired2x2 use discordant-pair probabilities for exact McNemar planning.
- pwrRTest uses Fisher's z for Pearson correlation; it is not a power calculation for Spearman or Kendall.
- epiSssimpleestc / epiSssimpleestb are precision-based sample-size calculations for a mean/proportion, not hypothesis-test power.

If the pinned API does not support a power calculation for the selected method (e.g. exact Welch power), state that limitation. Do not substitute a superficially similar test without disclosure.

## 4. Completed study versus future study

When the dataset is already collected:
- do not offer post-hoc power as a quality label;
- do not imply a non-significant result means low power;
- do not imply a significant result proves adequate design;
- do not use sample-size calculations to retroactively justify the observed analysis.

For future planning:
- preserve the current data as pilot information only when the user confirms that role;
- record which nuisance estimates came from the pilot;
- separate the target effect from the pilot's observed effect;
- save assumptions and scenario choices in the analysis decision log.

## 5. References

- Hoenig, J. M., & Heisey, D. M. (2001). The Abuse of Power: The Pervasive Fallacy of Power Calculations for Data Analysis. The American Statistician, 55(1), 19–24. https://doi.org/10.1198/000313001300339897
- Lakens, D. (2022). Sample Size Justification. Collabra: Psychology, 8(1), 33267. https://doi.org/10.1525/collabra.33267
- Cohen, J. (1988). Statistical Power Analysis for the Behavioral Sciences (2nd ed.). Routledge.
