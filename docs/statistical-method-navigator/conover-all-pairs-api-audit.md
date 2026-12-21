# Conover all-pairs post-hoc API audit

Updated: 2026-12-21  
Pinned implementation: rStats.js v1.43.0  
Reference data: R 4.6.2, PMCMRplus 1.9.12, InsectSprays

## Target and design

Conover's one-way all-pairs procedure compares group mean ranks using a pooled within-rank residual variance. It is not Dunn's pooled-rank normal approximation and is not a raw-scale mean or median-difference procedure. It requires independent groups and a scientifically meaningful outcome ordering.

The Navigator must ask the user to identify Conover as the prespecified post-hoc procedure, confirm the all-pairs family, confirm independent observational units, and specify the Kruskal–Wallis omnibus gate and alpha before presenting confirmatory pairwise results. The public Conover API itself does not calculate the omnibus test; the app must calculate it separately and withhold contrasts when the prespecified gate is not rejected.

## Verified public API

- Public export: `kwAllPairsConoverTest` from the pinned rStats.js `tests` entry.
- Signature: `kwAllPairsConoverTest(x, g, { pAdjustMethod })`; the default is `"single-step"`.
- `pAdjustMethod: "single-step"` returns q = √2·t with a studentized-range reference distribution using k means and N−k residual degrees of freedom. The reported `dist` is `"q"` and `parameter` is [k, N−k].
- Other supported p-adjustment choices use signed t statistics, two-sided t probabilities on N−k df, and the selected p-adjustment procedure. The reported `dist` is `"t"` and `parameter` is [N−k]. The Navigator exposes only prespecified single-step and Holm choices initially; broader p.adjust choices can be added after separate UX/audit review.
- The result uses lower-triangular `statistic` and `pValue` matrices, with `rowNames` for groups 2..k and `colNames` for groups 1..k−1.
- The source emits `"Ties are present. Quantiles were corrected for ties."` when ties are present.
- The method's statistic is signed: positive values indicate the row group's mean rank exceeds the column group's mean rank. Preserve that direction in the result table.

## R 4.6.2 oracle

The fixture `fixtures/conover-all-pairs-guide06-rstats-1.43.0.json` uses the InsectSprays example from rStats.js Analysis Guide 6. The pinned guide test compares the single-step and Holm p-value matrices with R 4.6.2 / PMCMRplus 1.9.12. The statistic matrices are reconstructed independently from the public source formula:
- group mean ranks (R_i);
- within-group rank residual sum of squares (SS_W);
- (s_W^2 = SS_W/(N-k));
- (t_{ij} = (R_i-R_j)/\sqrt{s_W^2(1/n_i+1/n_j)});
- single-step (q_{ij}=\sqrt{2}t_{ij}).

## Navigator constraints

- Three or more independent groups; paired, repeated, clustered, or nested observations abstain.
- Continuous or ordinal outcomes are eligible only after scientific measurement-scale confirmation; ordinal outcomes additionally require a complete confirmed category order.
- The target is a Conover mean-rank contrast using within-rank residual variance, not a median or raw-scale mean difference.
- Conover must be selected as the prespecified post-hoc procedure; the all-pairs family and Kruskal–Wallis gate must be prespecified independently of observed p-values.
- Missing outcome/group rows are omitted only under a prespecified complete-case policy.
- The p-adjustment method (single-step or Holm) must be explicitly prespecified. Do not compare adjustments and retain the most favourable result.
- Ties are handled by the API's quantile correction; retain its warning.

## Sources

- rStats.js v1.43.0 source and TSDoc: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/conoverNemenyi.ts
- Public export: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts
- R 4.6.2 guide fixture: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/guide06.json
- Guide regression test: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/guide06.test.ts
- Analysis guide: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/docs/guide/06-posthoc-agreement-diagnosis.md
- Conover, W. J. (1999). Practical Nonparametric Statistics (3rd ed.). Wiley.
