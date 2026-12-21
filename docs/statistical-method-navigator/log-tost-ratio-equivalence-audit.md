# Log-scale TOST for ratio equivalence — API audit

Audit date: 2026-12-21  
Studio branch: `feature/statistical-method-navigator`  
Pinned implementation: `@numero-uno-jpn/rstats@1.43.0`

## Scope and source evidence

The candidate is `log-tost-ratio-equivalence`. The pinned public API is `logTOST(x, y, options)`, exported from the `@numero-uno-jpn/rstats/tests` entry. The implementation is in [`src/htest/tostExtra.ts`](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/tostExtra.ts), and the public export is listed in [`src/entries/tests.ts`](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts).

This audit reads the public TypeScript implementation, option/result TSDoc, and export table. It does not infer compatibility from the current root bundle; the Studio adapter must import the pinned `/tests` subpath.

## Statistical target

The procedure applies two-sample t-based TOST to `log(x)` and `log(y)`. The reported ratio is the ratio of geometric means, `exp(mean(log(x)) - mean(log(y)))`. For paired data, the estimate is based on paired log differences, equivalent to the geometric mean of within-pair ratios.

This is multiplicative equivalence, not arithmetic-mean equivalence. It is not a one-sample procedure. The default ratio bounds are 0.8–1.25, induced by `eqb: 1.25`; this default must never silently become the user's scientific margin.

## Verified API contract

- Signature: `logTOST(x, y, options = {})`; both samples are required.
- `eqb`: either one positive finite number `e`, giving reciprocal bounds `min(e, 1/e)` and `max(e, 1/e)`, or two positive finite bounds `[low, high]` in either order.
- `alpha`: each one-sided test's alpha, strictly between 0 and 0.5; the dual interval confidence level is `1 - 2 * alpha`. Default 0.05.
- `paired`: default false. When true, rows are paired by position and incomplete pairs are removed together.
- `varEqual`: for independent samples, true selects pooled-variance Student inference on logs; default false selects Welch. It is irrelevant to the paired branch.
- `hypothesis`: `EQU` (default) or `MET`. This Navigator route is specifically equivalence; MET must not be offered under this method ID.
- `null`: positive finite ratio for the separate two-sided reference test; default 1. It does not alter the bounds, estimate, or dual interval.
- Inputs must be numeric arrays. Zero, negative, and infinite values are errors; NaN values are dropped. Paired NaNs remove the whole pair; independent samples drop missing values separately.
- One-sample input is explicitly rejected. A missing `y` throws.
- The implementation rejects too-small or essentially constant samples through the underlying tTOST path. The adapter must preserve those errors as a non-result, not fabricate statistics.

## Result contract to validate

The result contains:
- `tTest`, `lower`, `upper`: each with t, SE, df, and p-value.
- `pValue`: for EQU, the larger of the two one-sided bound p-values.
- `bounds.ratio` and `bounds.log`.
- `log.estimate`, `log.se`, `log.confInt`; and exponentiated `ratio.estimate`, `ratio.confInt`.
- `null`, `confLevel`, `method`, `hypothesis`, and `warnings`.

The result panel must distinguish the ratio confidence interval from the log-scale interval and must state the ratio orientation (first sample / second sample). Equivalence is supported only when the complete 1−2α ratio interval lies within the prespecified positive ratio bounds (equivalently, both one-sided tests reject at alpha).

## Design and intake requirements

The route must require:
1. A positive continuous ratio-scale outcome; all selected values strictly positive.
2. Two distinct conditions/groups and a scientifically justified geometric-mean-ratio estimand.
3. Confirmed independent groups or genuine same-unit pairing; row order alone is not evidence of pairing.
4. Explicit ratio lower/upper bounds and rationale, recorded before inspecting outcome results.
5. Explicit alpha/confidence level and, for independent samples, a justified variance option. Welch should be the default unless a pooled log-variance model is prespecified and justified.
6. Explicit missing-data handling consistent with the API's NaN deletion; no silent imputation.
7. A clear non-causal interpretation unless the design supports causal claims.

For paired data, report complete pairs and excluded pairs. For independent data, report each sample's complete and excluded counts separately. Never coerce zero/negative values to missing or add arbitrary constants before logging.

## Validation required before executable status

- Add an independent reference fixture with both independent Welch and paired cases. Include at least one non-default asymmetric ratio margin, non-unit null, and missing observations; compare estimate, SE, df, all three t tests, p-values, ratio interval, and bounds.
- Include boundary/error tests for missing y, one-sample rejection, zero/negative/infinite values, invalid bounds, invalid alpha, and constant/insufficient samples.
- Add adaptive intake tests that prove the ratio estimand, margin, pairing, and missingness are not inferred from profile summaries.
- Add production Chromium flows for independent and paired designs using the actual catalog and real run button. Verify rendered results against the fixture and confirm that arithmetic-mean TOST is not simultaneously misrepresented as the same estimand.
- Keep the method `not-integrated` / non-runnable until those gates pass.

## Source links

- [rStats.js v1.43.0 implementation and TSDoc](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/tostExtra.ts)
- [rStats.js v1.43.0 public tests entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts)
- [Schuirmann (1987)](https://doi.org/10.1007/BF01068419)
- [FDA (2001), Statistical Approaches to Establishing Bioequivalence](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/statistical-approaches-establishing-bioequivalence)
