# Statistical validation — Friedman and Quade complete-block procedures

Date: 2026-12-20  
Branch: `feature/statistical-method-navigator`

## Scope and status

This note validates the navigator's **method suitability rules** and independently recomputes a published numerical example. It does not claim that either method is executable in rStats Studio: both method records remain `needs-integration`.

## Source-checked suitability distinction

Both methods require an unreplicated complete-block design: one observation per treatment in each block, with independent blocks. The treatment/condition and block roles must be confirmed; row order is not evidence of pairing. R's documentation describes both procedures for unreplicated complete-block data and states the block-adjusted location null. See the R manuals for [Friedman](https://stat.ethz.ch/CRAN/doc/manuals/r-release/fullrefman.pdf#page=1538) and [Quade](https://web.mit.edu/~r/current/lib/R/library/stats/html/quade.test.html).

The methods are **not interchangeable with respect to measurement scale**:

- Friedman ranks observations within each block. Ordinal outcomes are suitable when their ordering is meaningful; equal category spacing is not required.
- Quade also computes each block's range from the original response values and ranks those ranges to weight within-block treatment ranks. NIST explicitly states that Quade requires at least interval-scale data so that block ranges are meaningful, whereas Friedman requires only ordinal-scale data. [NIST Quade reference](https://www.itl.nist.gov/div898/software/dataplot/refman1/auxillar/quade.htm).

Therefore:
- Quade is routed only for confirmed `continuous` or `positive-continuous` outcomes, and only when complete blocks, independent blocks, and a substantively defensible additive block-effects assumption are confirmed.
- A purely ordinal outcome is not eligible for Quade, even if the user says the block effects are additive. If no procedure was prespecified, Friedman is the eligible rank-based complete-block method. If Quade was prespecified but either its interval-scale requirement or additive-block assumption is not met, do not silently substitute Friedman: ask for an explicit plan amendment to Friedman or abstain for review.
- Procedure prespecification and additive-block confirmation must never be inferred from observed p-values or from the observed block ranges.

## Independent numerical reference calculation

The following 7-block × 5-treatment matrix is the Conover example reproduced in the R `quade.test` documentation and NIST's Quade reference:

| Block | A | B | C | D | E |
|---:|---:|---:|---:|---:|---:|
| 1 | 5 | 4 | 7 | 10 | 12 |
| 2 | 1 | 3 | 1 | 0 | 2 |
| 3 | 16 | 12 | 22 | 22 | 35 |
| 4 | 5 | 4 | 3 | 5 | 4 |
| 5 | 10 | 9 | 7 | 13 | 10 |
| 6 | 19 | 18 | 28 | 37 | 58 |
| 7 | 10 | 7 | 6 | 8 | 7 |

For Quade, let (R_{ij}) be the midrank of treatment (j) within block (i), (Q_i) the midrank of the original-data range in block (i), and (S_{ij}=Q_i(R_{ij}-(k+1)/2)). Then (A_2=\sum_{i,j}S_{ij}^2), (B=\frac{1}{b}\sum_j(\sum_iS_{ij})^2), and (F=\frac{(b-1)B}{A_2-B}), with degrees of freedom ((k-1,(b-1)(k-1))).

An independent calculation using average ranks for ties gives:

| Quantity | Recomputed value |
|---|---:|
| Blocks (b) | 7 |
| Treatments (k) | 5 |
| A2 | 1366.500000 |
| B | 532.357143 |
| Quade F | 3.829251584 |
| Degrees of freedom | (4, 24) |
| Upper-tail p-value | 0.01518902 |

NIST reports `F=3.82925`, `A2=1366.50000`, `B=532.35714`, and `p=0.01518` for this same example. The independent calculation agrees to the displayed precision (the last p-value digits reflect rounding/reporting). This checks the weighted-rank construction and F-statistic arithmetic, including tied observations and tied block ranges.

For comparison, independently ranking each row and applying the Friedman tie correction to the same matrix gives (chi^2=8.328358209), (df=4), and (p=0.08026409). The different p-values do not license selecting the smaller one: the methods have different assumptions and weighting structures, and the procedure must be chosen on design and prespecification grounds.

## rStats.js implementation inspection

The exact pinned rStats.js v1.43.0 source was inspected:
- `src/htest/rankTests.ts`: `friedmanTest` ranks within rows and applies tie correction; `quadeTest` ranks within-block responses and original-data block ranges, constructs weighted ranks, and computes the Quade F statistic.
- `src/entries/tests.ts`: both functions are exported from the tests entry.
- Both methods remain marked `needs-integration` in this Studio catalog. Source inspection and an independent formula calculation do not substitute for running the actual browser bundle.
- The pinned Quade implementation intentionally recalculates the statistic and degrees of freedom using retained complete blocks after dropping incomplete matrix rows. The rStats.js v1.43.0 differences-from-R register documents that R 4.5.2 `quade.test` retains the original block count in parts of the statistic/df after dropping an incomplete block (D0280); rStats.js avoids that denominator inconsistency. Formula input still requires every block-treatment combination exactly once.

## Changes made from this audit

- Quade's outcome types are now limited to `continuous` and `positive-continuous`.
- Quade preference, alternative-inclusion, and additive-effects question rules now require an interval-scale outcome.
- The Friedman rule suppresses Friedman for a prespecified Quade procedure only when the outcome scale is also eligible for Quade. Thus an ordinal outcome keeps Friedman even if Quade was requested and additivity was confirmed.
- The procedure-preference question is not asked for ordinal-only outcomes, because Quade is not an eligible choice there.
- Added regression scenarios and Node tests for ordinal outcome + prespecified Quade and interval-scale outcome + prespecified Quade with additivity rejected → abstain, ask for explicit plan amendment, and release Friedman only after the user explicitly chooses to revise the plan.

## Remaining validation

- Run the updated Node and Chromium CI checks after these rule/catalog changes.
- Verify actual rStats.js v1.43.0 browser outputs against the same published example when method integration is implemented.
- Add broader edge-case/simulation checks for ties, constant block ranges, incomplete blocks, duplicate block-treatment cells, and minimum dimensions; explicitly test the rStats.js complete-block denominator behavior on incomplete matrix input.
