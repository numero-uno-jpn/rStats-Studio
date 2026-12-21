# tTOST mean-equivalence API audit

Date: 2026-12-21

## Public API and source evidence

Pinned target: rStats.js v1.43.0, public export `tests.tTOST`, implemented in `src/htest/tTOST.ts` and exported by `src/entries/tests.ts`.

The API supports three data designs:

- One sample: effect = mean(x) − μ.
- Two independent samples: effect = mean(x) − mean(y) − μ; Welch is the default, with an optional pooled-variance path.
- Paired samples: effect = mean(x − y) − μ; incomplete pairs are removed by the library.

The equivalence bounds apply to the effect after subtracting μ. The public API accepts either a positive symmetric `eqb` margin or two finite lower/upper bounds. It validates finite bounds and their order. Studio routes only a strict interval containing zero (lower < 0 < upper); API-supported bounds that exclude zero are deliberately withheld because they do not represent the conventional equivalence region.

## Fixed Studio contract

The Navigator exposes equivalence only, not minimal-effect testing:

- `hypothesis: "EQU"`
- `eqboundType: "raw"`
- `alpha: 0.05`
- `varEqual: false` for independent samples (Welch)
- `biasCorrection: true` (Hedges' g)
- `smdCi: "nct"`
- `rmCorrection: false`
- `paired: true` only for the paired design

The reference value μ must be explicitly confirmed and prespecified. The equivalence bounds and their rationale/source must also be explicit and prespecified. The route does not infer bounds from observed SDs, observed effects, or nonsignificant ordinary t tests.

One-sample and independent-group missing rows are removed only under the explicit `exclude-complete-cases-prespecified` policy. Paired incomplete rows are removed only under the distinct `exclude-complete-pairs-prespecified` policy. The adapter prepares complete numeric samples/pairs before calling rStats.js; the public API's implicit NaN dropping is not used as the Navigator's missing-data policy.

## Result contract and interpretation

The API returns the ordinary two-sided t-test row, lower- and upper-bound one-sided t tests, the maximum TOST p-value, raw effect/SE/interval, standardized effect/SE/interval, bounds, confidence level, method name, hypothesis, and warnings.

For equivalence, both one-sided tests must reject; the reported TOST p-value is the larger one-sided p-value. With alpha .05 the dual interval is 90%. A nonsignificant ordinary t test is not evidence of equivalence. Studio displays the raw interval against the prespecified bounds and uses the exact standardized-effect label returned by the API.

## R oracle

The upstream `test/fixtures/tTOST.json` is generated from `TOSTER::t_TOST` and includes 64 cases. The compact Studio fixture `fixtures/t-tost-mean-equivalence-r-oracle.json` retains:
- case 0: independent Welch samples, raw symmetric bounds, equivalence not established;
- case 33: paired samples, raw symmetric bounds, equivalence supported;
- case 47: one-sample, nonzero μ, raw symmetric bounds, equivalence not established.

The source documents intentional differences from TOSTER: μ is subtracted throughout the effect, interval, and standardized difference; the one-sample t/z standardized intervals are 1−2α rather than TOSTER's 1−α; and TOSTER notes are represented as warnings. Consequently, the R-oracle p-values and one-sided t statistics for case 47 (nonzero μ) are not used as expected values for rStats.js: the Studio instead cross-checks this nonzero-μ case against independent SciPy 1.17.0 calculations. The R browser parity checks use cases 0 and 33 (μ=0), where the tested effect definitions coincide.

## Safety and scope

- Do not infer the equivalence margin from the current data or from an ordinary null-hypothesis test.
- Do not use `hypothesis: "MET"`, standardized-effect bounds, pooled-variance selection, or alternate SMD interval methods in this Studio route.
- Do not treat paired rows as independent samples.
- Do not run with fewer than two complete observations in any required sample/pair, nonfinite values, zero/invalid variance, invalid bounds, or unprespecified missingness.
- Do not interpret a large ordinary t-test p-value as evidence of equivalence.

## Studio integration (2026-12-21)

- Adapter: `navigator/method-execution.js::executeTTOSTMeanEquivalence`.
- Production dispatch and bilingual result panel: `index.html`. The panel identifies the effect as mean effect minus μ₀, reports its SE and dual 90% interval, TOST maximum p-value, degrees of freedom, both one-sided statistics/p-values, both bounds and their source, μ₀ and its source, sample sizes, exclusions, and the API's actual standardized-effect label.
- The paired route is discoverable from two usable quantitative columns in wide format; it does not require a synthetic categorical group column. Its missingness rule accepts only `no-missing-values` or `exclude-complete-pairs-prespecified`; its μ₀ and bounds questions remain reachable after that policy is confirmed.
- Independent SciPy 1.17.0 raw-statistic fixtures are in `docs/statistical-method-navigator/fixtures/t-tost-mean-equivalence-scipy-1.17.0.json`. The pre-existing compact R oracle is at `fixtures/t-tost-mean-equivalence-r-oracle.json` and retains the one-sample, Welch, and paired source cases from TOSTER.
- Production Chromium passed all three designs against independent SciPy 1.17.0 references, including paired incomplete-row exclusion, and passed the μ₀=0 independent-Welch and paired R 4.6.2 TOSTER oracle cases. The final combined run [50703338266](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50703338266) passed **298/298 Node.js tests** and the complete browser suite, with the paired wide-format route requiring only two quantitative columns.
