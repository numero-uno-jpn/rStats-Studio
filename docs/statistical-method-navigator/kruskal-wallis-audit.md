# Kruskal–Wallis independent-groups test — source audit

Audit date: 2026-12-20  
Pinned implementation: rStats.js v1.43.0  
Method record: `kruskal-wallis-independent-groups`

## Verified public API

- The public tests entry exports `kruskalTest`; the root entry re-exports the public tests API.
- The direct grouped-sample overload is `kruskalTest(groups)`, where `groups` is an array of numeric samples. The implementation also supports `kruskalTest(x, g)` and the formula form `kruskalTest("outcome ~ group", data, { naAction })`.
- For grouped samples, the implementation pools observations, assigns average ranks for ties, applies the tie correction, computes the Kruskal–Wallis H statistic, and obtains an asymptotic chi-square p-value with k−1 degrees of freedom.
- The grouped-sample path removes NaN observations within groups but rejects empty groups. The adapter will explicitly prepare complete rows under the user's declared missingness policy instead of relying on implicit API omission.
- The API does not provide an exact or permutation p-value option. Small/sparse group sizes can make the asymptotic chi-square approximation unreliable; the result must be labeled asymptotic.
- The API accepts numeric samples. For a scientifically confirmed ordinal outcome stored as labels, the adapter may map observed labels to increasing integer codes only after the Navigator has validated the user's explicit category order. This preserves ordering and ties; it does not imply equal intervals. Continuous outcomes must already be finite numeric values.
- At least one complete observation per group is accepted by the implementation. The Navigator requires at least three groups for this method and reports per-group counts; sparse groups are cautioned, not silently excluded.

Primary sources:
- [rStats.js v1.43.0 rankTests implementation and TSDoc](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/rankTests.ts)
- [rStats.js public tests entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts)
- [R stats kruskal.test documentation](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/kruskal.test.html)
- [Kruskal and Wallis (1952)](https://doi.org/10.1080/01621459.1952.10483441)
- [R-generated reference fixture](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/kruskalTest.json)
- Local extracted fixture: `fixtures/kruskal-wallis-rstats-1.43.0.json`

## Statistical contract and design limits

- The omnibus null concerns identical group distributions. Under a defensible common-shape location-shift model, rejection may be interpreted as evidence of location differences; with arbitrary shape/spread differences it is not generally a test of equal medians.
- The outcome must be at least ordinal with scientifically justified ordering, or continuous. For ordinal labels, the exact order must be confirmed against all observed levels before rank coding.
- Groups must represent independent observational units. Paired, repeated, matched, clustered, and nested data are outside this route.
- The Navigator requires three or more groups and at least one complete observation per group. It reports each group's n; sparse groups are flagged as a limitation of the asymptotic reference rather than hidden.
- Missing outcome/group rows may be excluded only under an explicit prespecified complete-case policy. No imputation or zero replacement is permitted.
- The API uses the asymptotic chi-square reference with k−1 df and tie correction. It has no exact/permutation fallback in the public entry.
- A significant omnibus result does not identify which pairs differ. Post-hoc methods require a separately prespecified comparison family and multiplicity procedure.
- Do not choose Kruskal–Wallis as an automatic fallback after a normality test. If the scientific target is a difference in means, retain a mean-based route such as Welch or classical one-way ANOVA as justified by the design/model.

## Pinned numerical reference

The local fixture extracts case index 2 from rStats.js v1.43.0 `test/fixtures/kruskalTest.json`, generated against R 4.6.2. It contains five independent groups with counts 27, 11, 7, 12, and 14 and includes tied observations.

R 4.6.2 reference:

- H = 11.367442674201655
- df = 4
- asymptotic p = 0.022730527861344517
- group counts = 27 / 11 / 7 / 12 / 14

The fixture is specifically retained because ties exercise the tie-correction path, not just the no-ties rank calculation.

## Navigator integration requirements

- Reuse the existing profile-first multi-group intake: outcome, group column and levels, independent-unit confirmation, rank/distributional estimand, and omnibus-only comparison scope.
- Require `measurementTypeConfirmed === true`. For ordinal outcomes, require `categoryOrderConfirmed === true` and a validated `orderedLevels` array that covers every observed category exactly once.
- Require no missing values or an explicit prespecified complete-case policy. Abstain if missingness is present and the policy was not prespecified.
- Convert confirmed ordinal labels to increasing numeric rank codes; reject unrecognized labels, duplicate/missing order levels, non-finite continuous values, and empty selected groups.
- Delegate H, tie correction, df, and p-value to the public `tests.kruskalTest(groups)` export. Do not reproduce rank or tie-correction calculations in Studio.
- Display H, df, asymptotic p-value, number of groups, total complete/excluded counts, and per-group n. Warn when any group is sparse. State that the result is distributional/rank-based, not automatically a median test, and is omnibus only.

The public API contract and R 4.6.2 tied-data reference fixture are confirmed. The guarded adapter, bilingual result panel, and full profile-first Chromium flow have now passed against the production method catalog (without a test-server metadata override). The browser check verifies H=11.3674426742, df=4, p=0.0227305279, group counts 27/11/7/12/14, and the asymptotic/distributional interpretation. The method is promoted to implemented-and-verified; the CI run for this promotion is recorded in PROGRESS.md and ROUTING-COVERAGE.md.
