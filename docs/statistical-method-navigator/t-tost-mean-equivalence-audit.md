# tTOST mean-equivalence API audit

Date: 2026-12-21

## Public API and source evidence

Pinned target: rStats.js v1.43.0, public export `tests.tTOST`, implemented in `src/htest/tTOST.ts` and exported by `src/entries/tests.ts`.

The API supports three data designs:

- One sample: effect = mean(x) − μ.
- Two independent samples: effect = mean(x) − mean(y) − μ; Welch is the default, with an optional pooled-variance path.
- Paired samples: effect = mean(x − y) − μ; incomplete pairs are removed by the library.

The equivalence bounds apply to the effect after subtracting μ. The public API accepts either a positive symmetric `eqb` margin or two finite lower/upper bounds. It validates finite bounds and their order. Studio will route only a strict interval containing zero (lower < 0 < upper); API-supported bounds that exclude zero are deliberately withheld because they do not represent the conventional equivalence region.

## Fixed Studio contract

The Navigator will expose equivalence only, not minimal-effect testing:

- `hypothesis: "EQU"`
- `eqboundType: "raw"`
- `alpha: 0.05`
- `varEqual: false` for independent samples (Welch)
- `biasCorrection: true` (Hedges' g)
- `smdCi: "nct"`
- `rmCorrection: false`
- `paired: true` only for the paired design

The reference value μ must be explicitly confirmed and prespecified. The equivalence bounds and their rationale/source must also be explicit and prespecified. The route will not infer bounds from observed SDs, observed effects, or nonsignificant ordinary t tests.

Missing rows/pairs will be removed only under an explicit prespecified complete-case policy. The adapter will prepare complete numeric samples before calling rStats.js; the public API's implicit NaN dropping will not be used as the Navigator's missing-data policy.

## Result contract and interpretation

The API returns the ordinary two-sided t-test row, lower- and upper-bound one-sided t tests, the maximum TOST p-value, raw effect/SE/interval, standardized effect/SE/interval, bounds, confidence level, method name, hypothesis, and warnings.

For equivalence, both one-sided tests must reject; the reported TOST p-value is the larger one-sided p-value. With alpha .05 the dual interval is 90%. A nonsignificant ordinary t test is not evidence of equivalence. Studio will display the raw interval against the prespecified bounds and show Hedges' g as a secondary standardized summary.

## R oracle

The upstream `test/fixtures/tTOST.json` is generated from `TOSTER::t_TOST` and includes 64 cases. The compact Studio fixture `fixtures/t-tost-mean-equivalence-r-oracle.json` retains:
- case 0: independent Welch samples, raw symmetric bounds, equivalence not established;
- case 33: paired samples, raw symmetric bounds, equivalence supported;
- case 47: one-sample, nonzero μ, raw symmetric bounds, equivalence not established.

The source documents intentional differences from TOSTER: μ is subtracted throughout the effect, interval, and standardized difference; the one-sample t/z standardized intervals are 1−2α rather than TOSTER's 1−α; and TOSTER notes are represented as warnings. For the nonzero-μ one-sample case, the raw interval is the interval of mean(x)−μ, not TOSTER's raw mean interval; the R oracle is used for the matching TOST statistics, estimate, SE, and standardized effect, while the shifted raw interval is checked independently.

## Safety and scope

- Do not infer the equivalence margin from the current data or from an ordinary null-hypothesis test.
- Do not use `hypothesis: "MET"`, standardized-effect bounds, pooled-variance selection, or alternate SMD interval methods in this Studio route.
- Do not treat paired rows as independent samples.
- Do not run with fewer than two complete observations in any required sample/pair, nonfinite values, zero/invalid variance, invalid bounds, or unprespecified missingness.
- Do not interpret a large ordinary t-test p-value as evidence of equivalence.
