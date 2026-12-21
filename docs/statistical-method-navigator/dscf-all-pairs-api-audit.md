# Dwass–Steel–Critchlow–Fligner (DSCF) all-pairs API audit

Updated: 2026-12-21  
Pinned implementation: rStats.js v1.43.0  
Reference: R 4.6.2 / PMCMRplus 1.9.12

## Target and design

DSCF performs pair-specific Mann–Whitney rank comparisons for every pair of independent groups and calibrates the entire family using the studentized-range distribution. Unlike Dunn, Nemenyi, and Conover, it ranks each pair separately rather than comparing mean ranks from one common pooled rank layout. It is a distribution/rank comparison, not a generic median-difference test.

The pinned method record requires at least three independent groups, a meaningful outcome ordering, an all-pairs family, and confirmation that DSCF was specified before examining pairwise results. It does not require an omnibus-gate answer in its required context. The API directly computes the pairwise simultaneous family and does not accept a Kruskal–Wallis result or alpha parameter. The Navigator therefore must not invent a Kruskal–Wallis gate for this route.

## Verified public API

- Public export: `dscfAllPairsTest` from the pinned rStats.js `tests` entry.
- Signature: `dscfAllPairsTest(x, g)`; there are no options and no p-adjustment choice.
- For each pair, the API ranks only the two groups, computes the smaller Mann–Whitney U, and returns
  (q_{ij}=\sqrt{2}\,(U_{\min}-n_i n_j/2)/\sqrt{\operatorname{Var}(U)}).
- The variance includes the pair-specific tie correction. The statistic is never positive.
- The p-value is the upper tail of the studentized-range distribution with k means and infinite df. The family adjustment is always `single-step`.
- The result uses lower-triangular `statistic` and `pValue` matrices, with row names for groups 2..k and column names for groups 1..k−1.
- The source does not emit a tie warning; ties are incorporated in the pairwise variance calculation. Do not invent a warning that the API does not return.
- No omnibus statistic, alpha, or separate adjustment method is returned.

## R 4.6.2 oracle

The fixture `fixtures/dscf-all-pairs-mcompPMCMR-rstats-1.43.0.json` uses source case 28 from rStats.js v1.43.0 `test/fixtures/mcompPMCMR.json`: five independent groups, ten pairwise contrasts, and tied observations. The statistic matrix is the pinned API result; the p-value matrix is the independent R reference matrix in the same fixture, generated against PMCMRplus 1.9.12.

## Navigator constraints

- Three or more independent groups; paired, repeated, clustered, or nested observations abstain.
- Continuous or ordinal outcomes are eligible only after scientific measurement-scale confirmation; ordinal outcomes require a confirmed order.
- The intended estimand is pairwise Mann–Whitney distribution/rank comparison, not a pooled mean-rank contrast, raw-scale mean difference, or median difference.
- The user must select DSCF as the prespecified procedure and confirm the complete all-pairs family before pairwise results are shown.
- Missing outcome/group rows are omitted only under an explicit complete-case policy in the Navigator.
- There is no p-adjustment selector: the API always returns single-step studentized-range familywise p-values.
- Do not add a Kruskal–Wallis gate or alpha question to this route unless the analysis plan separately requires it; neither is part of the pinned DSCF API contract or required context in the method record.

## Sources

- rStats.js v1.43.0 source and TSDoc: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/multipleComparisons.ts
- Public export: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts
- R reference fixture: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/mcompPMCMR.json
- Test suite: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/mcompPMCMR.test.ts
- Critchlow, D. E., & Fligner, M. A. (1991). On distribution-free multiple comparisons in the one-way analysis of variance. *Communications in Statistics—Theory and Methods*, 20(1), 127–139.
- Steel, R. G. D. (1960). A Rank Sum Test for Comparing All Pairs of Treatments. *Technometrics*, 2(2), 197–207.
