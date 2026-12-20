# Japanese translation review

- Source: `docs/beginner-guides/data/locales/en.json`
- Target: `docs/beginner-guides/data/locales/ja.json`
- Scope: 168 concepts; all eight fields and all array items per concept.
- Source blob SHA: `d643a4e517591338b8a4fea1e0e93d694e15e228`
- Target blob SHA: `4a976bbce63dd48786ba4cce49cce96054ff92cd`

## Coverage

| Status | Count |
|---|---:|
| Reviewed — no issue | 1 |
| Reviewed — findings | 0 |
| Blocked / not reviewed | 167 |
| **Total** | **168** |

## Reviewed concepts

### `test.t_test.independent`

**Status:** reviewed — no issue.

All eight fields were compared with the English source, including every array element. The translation preserves the independent-groups design, Welch default, pooled-variance Student option, group-order-dependent contrast `mean(x) − mean(y)`, one-/two-sided alternatives, confidence-interval interpretation, p-value meaning, missing-data behavior and cautions. Japanese terminology and phrasing are clear and appropriate for the intended audience.

No correction proposed.

## Findings

None in the concepts fully reviewed so far.

## Not yet reviewed

All IDs other than `test.t_test.independent` remain unreviewed. No locale-wide quality conclusion is made.

### `test.t_test.paired`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation correctly preserves the within-pair difference estimand and its x − y order, matching requirements, t-model assumption on differences (not separate raw samples), missing-pair exclusion, one-sided interval behavior, and the formula/API distinction. Wording is natural and statistically faithful.

No correction proposed.

### `test.contingency.independence`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The Japanese text preserves the distinction between Pearson's chi-square approximation, Fisher's fixed-margin exact test and Boschloo's unconditional exact test; the 2×2 restriction; expected-count warning and Yates-correction scope; the interpretation limits of an overall association; and the implementation-specific `square` two-sided method label. No statistical or linguistic correction is needed.
