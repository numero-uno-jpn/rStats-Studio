# API option Union audit — rStats.js 1.44.0

Status: in progress  
Working branch: `work/vue3-dashboard-foundation`  
Baseline: GitHub Actions push run [48965112048](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/48965112048), 2026-12-12  
Scope: 104 unique method/option-key fields represented by 58 remaining JSON union declaration types.

## Audit rules

A union is promoted only when the exact declaration (including imported aliases and nested array element types) proves that the GUI can preserve every accepted runtime value. Optional omission remains distinct from explicit `null`, `false`, zero, empty string, and empty array. Mixed tuples, heterogeneous arrays, matrix/data-frame alternatives, callback alternatives, and opaque object unions remain raw JSON unless a lossless editor is implemented and tested. Raw JSON remains available for every option.

## Baseline inventory

Counts are unique declaration-type occurrences reported by the generator; examples are representative option fields, not an exhaustive list of the 104 fields.

| # | Declaration type | Fields | Representative fields | Initial disposition |
|---:|---|---:|---|---|
| 1 | `EffectSize | null` | 10 | `pwrTTest.d`, `pwrT2nTest.d`, `pwr2pTest.h`, `pwr2p2nTest.h`, `pwrPTest.h`, `pwrNormTest.d` | Numeric or named effect-size preset, plus null; nullable number/string editor with suggestions |
| 2 | `readonly (number | null)[] | Float64Array | string` | 8 | `glm.weights`, `glm.offset`, `survfit.weights`, `coxph.weights`, `survreg.weights` | JSON: nullable numeric elements and alternate vector/string representations |
| 3 | `number | readonly (number | null)[]` | 5 | `rmaMv.sigma2`, `rmaMv.tau2`, `rmaMv.rho`, `rmaMv.gamma2`, `rmaMv.phi` | JSON: scalar or nullable-element vector |
| 4 | `number | string | readonly string[] | null` | 5 | `readTable.rowNames`, `readCsv.rowNames`, `readCsv2.rowNames`, `readDelim.rowNames`, `readDelim2.rowNames` | JSON: mixed scalar and vector types |
| 5 | `string | number | readonly (string | number)[]` | 4 | `confintLmer.parm`, `confintGlmer.parm`, `polrConfint.parm`, `clmConfint.parm` | JSON: heterogeneous array |
| 6 | `number | readonly (string | number)[]` | 4 | `refGrid.covKeep`, `emmeans.covKeep`, `emtrends.covKeep`, `jointTests.covKeep` | JSON: scalar number or heterogeneous array |
| 7 | `readonly (number | string)[] | number | string` | 4 | `contrast.exclude`, `contrast.include`, `pairs.exclude`, `pairs.include` | JSON: heterogeneous vector and scalar union |
| 8 | `readonly number[] | readonly (readonly number[])[]` | 3 | `rmst2.covariates`, `predictRmaMv.newmods`, `powerFree1wayTest.prob` | JSON: vector/matrix distinction |
| 9 | `MatrixInput | readonly number[] | string | ModeratorMatrix` | 3 | `rma.mods`, `rmaGlmm.mods`, `rmaMv.mods` | JSON: matrix, vector, formula/string, structured object |
| 10 | `GlmFamilyName | GlmFamilySpec` | 2 | `glm.family`, `geeglm.family` | JSON pending structural audit; family-name vs family-spec object |
| 11 | `string | { lower?: string; upper?: string }` | 2 | `step.scope`, `stepAIC.scope` | JSON: string/formula-like scope vs object |
| 12 | `boolean | readonly string[]` | 2 | `etaSquared.generalized`, `readXlsx.colNames` | Candidate lossless boolean/string-array editor |
| 13 | `readonly number[] | number | "Sturges" | "Scott" | "FD" | "Freedman-Diaconis"` | 2 | `hist.breaks`, `histPlotData.breaks` | JSON for now: numeric vector or numeric/string scalar choice; can consider explicit branch editor |
| 14 | `DensityKernel | string` | 2 | `density.kernel`, `densityPlotData.kernel` | Open string editor with declared kernel suggestions |
| 15 | `string | false | null` | 2 | `glmerPredict.reForm`, `lmerPredict.reForm` | Candidate lossless nullable string/false editor |
| 16 | `readonly [number, number] | readonly number[]` | 2 | `bs.boundaryKnots`, `ns.boundaryKnots` | JSON: fixed tuple vs vector |
| 17 | `ContrastMethod | readonly ContrastMethod[]` | 2 | `contrast.interaction`, `pairs.interaction` | Candidate string-or-string-array with resolved literal suggestions |
| 18 | `boolean | readonly [boolean, boolean]` | 2 | `emmSummary.infer`, `emmConfint.infer` | JSON: boolean or fixed tuple |
| 19 | `boolean | 0 | 1 | 2 | 3` | 1 | `wilcoxTest.correct` | JSON until boolean/numeric-literal branch control is proven useful |
| 20 | `MatrixInput | Sample | DataFrame` | 1 | `glmPredict.newdata` | JSON: matrix/vector/data-frame union |
| 21 | `readonly number[] | ((res: number[], hat: number[], df: number) => readonly number[])` | 1 | `vcovHC.omega` | JSON: vector or callback |
| 22 | `readonly ClusterLabel[] | Float64Array | Int32Array | readonly (readonly ClusterLabel[] | Float64Array | Int32Array)[]` | 1 | `vcovCL.cluster` | JSON: cluster labels or matrix-like nested input |
| 23 | `number | string | readonly number[] | readonly string[]` | 1 | `coefci.parm` | JSON: mixed scalar/vector union |
| 24 | `GlmAnovaTest | false` | 1 | `glmAnova.test` | JSON pending alias resolution; possible enum/false union |
| 25 | `AovEzEffectSize | readonly AovEzEffectSize[]` | 1 | `aovEz.es` | Candidate string-or-string-array with resolved literal suggestions |
| 26 | `readonly (GroupLabel | null)[] | string` | 1 | `survfit.id` | JSON: nullable label vector or string |
| 27 | `"none" | "common" | "individual" | number` | 1 | `survfit.rmean` | JSON pending mixed number/literal select |
| 28 | `TimeTransform | readonly TimeTransform[]` | 1 | `coxph.tt` | JSON: callback or callback array |
| 29 | `boolean | readonly GroupLabel[]` | 1 | `coxphResiduals.collapse` | JSON: GroupLabel is number or string; heterogeneous array |
| 30 | `MatrixInput | readonly number[]` | 1 | `predictRma.newmods` | JSON: matrix/vector distinction |
| 31 | `RmaCorrectionTo | readonly RmaCorrectionTo[]` | 1 | `rmaMh.to` | Candidate string-or-string-array with resolved literal suggestions |
| 32 | `boolean | readonly boolean[]` | 1 | `rmaMh.drop00` | Candidate boolean-or-boolean-array editor |
| 33 | `RmaMvStruct | readonly RmaMvStruct[]` | 1 | `rmaMv.struct` | Candidate string-or-string-array with resolved literal suggestions |
| 34 | `"none" | "cor" | "cor0" | "cov0" | 0 | 1 | 2 | 3 | boolean` | 1 | `rmaMv.Rscale` | JSON: string/numeric/boolean mixed union |
| 35 | `"residual" | "contain" | readonly number[]` | 1 | `rmaMv.dfs` | JSON: string literal or numeric vector |
| 36 | `readonly (string | number)[] | string | number` | 1 | `addmargins.margin` | JSON: heterogeneous vector and scalar union |
| 37 | `"mean" | "median" | number` | 1 | `meanAD.center` | JSON pending mixed number/literal select |
| 38 | `readonly string[] | ((name: string) => boolean)` | 1 | `pivotLonger.cols` | JSON: string vector or callback |
| 39 | `readonly (readonly number[])[] | readonly (readonly (readonly number[])[])[]` | 1 | `mqcc.newdata` | JSON: matrix or 3D array |
| 40 | `number | readonly [number, number]` | 1 | `approx.rule` | JSON: scalar or fixed tuple |
| 41 | `LmerAnovaType | 1 | 2 | 3` | 1 | `lmerAnova.type` | JSON pending alias/numeric-literal union |
| 42 | `readonly [number, number] | false` | 1 | `coxme.sparse` | JSON: tuple or false |
| 43 | `"ls" | "lts" | Sample` | 1 | `rlm.init` | JSON: literal choice or numeric sample vector |
| 44 | `number | Sample` | 1 | `rq.tau` | Candidate number-or-numeric-array after alias resolution |
| 45 | `string | GeeId` | 1 | `geeglm.id` | JSON pending alias resolution; label may be numeric/string |
| 46 | `readonly (readonly number[])[] | Sample` | 1 | `geeglm.zcor` | JSON: matrix or vector |
| 47 | `string | readonly [string, string]` | 1 | `btm.outcome` | JSON: string or fixed tuple |
| 48 | `"moment" | string` | 1 | `lda.method` | Open string editor with suggestion |
| 49 | `"plug-in" | string` | 1 | `ldaPredict.method` | Open string editor with suggestion |
| 50 | `DistMethod | string` | 1 | `dist.method` | Open string editor with declared suggestions |
| 51 | `HclustMethod | string` | 1 | `hclust.method` | Open string editor with declared suggestions |
| 52 | `"Hartigan-Wong" | "Lloyd" | "Forgy" | "MacQueen" | string` | 1 | `kmeans.algorithm` | Open string editor with literal suggestions |
| 53 | `boolean | Sample` | 1 | `covWt.center` | JSON: boolean or numeric vector |
| 54 | `ArimaSeasonal | readonly [number, number, number]` | 1 | `arima.seasonal` | JSON: object or tuple |
| 55 | `number | "periodic"` | 1 | `stl.sWindow` | Candidate number-or-string editor |
| 56 | `"mean-plus-minus" | readonly number[]` | 1 | `simSlopes.modxValues` | JSON: literal or numeric vector |
| 57 | `"common" | "random" | number` | 1 | `funnelPlotData.reference` | JSON pending mixed number/literal select |
| 58 | `XlsxColType | readonly XlsxColType[]` | 1 | `readXlsx.colTypes` | Candidate string-or-string-array with resolved literal suggestions |

## Initial findings

The inventory itself proves there are no declared inline discriminated object unions among these 58 types. The highest-value safe candidates to implement first are:
- `ContrastMethod | readonly ContrastMethod[]`
- `AovEzEffectSize | readonly AovEzEffectSize[]`
- `RmaCorrectionTo | readonly RmaCorrectionTo[]`
- `RmaMvStruct | readonly RmaMvStruct[]`
- `XlsxColType | readonly XlsxColType[]`
- `DensityKernel | string`
- `boolean | readonly string[]`
- `boolean | readonly boolean[]`
- `string | false | null`
- `number | Sample` only after proving the alias is exactly a homogeneous numeric vector.

The generated declaration audit should be rerun after each promotion. Keep all unresolved types on JSON. Record each promotion with the declaration path and exact alias definition, plus schema and GUI test coverage.

## CI correction discovered during this audit

The latest branch head before this audit was `21d1547491586eb8ba0422a22f7b1fbc97d24e7c`. Its push workflow `48966657136` failed Node test 41 in `test/rstats-api-catalogue.test.js`: `emmeans/contrast.interaction` was expected to be `stringOrArray` but was generated as `json`. This is a real regression and must be fixed before expanding the editor set.


## Implementation checkpoint 1 — safe primitive/alias unions (2026-12-12)

Source changes are committed on the work branch. This is not yet marked CI-verified.

Promoted or repaired in the generator/UI:
- Closed string-alias scalar-or-array options: `ContrastMethod | readonly ContrastMethod[]`, `AovEzEffectSize | readonly AovEzEffectSize[]`, `RmaCorrectionTo | readonly RmaCorrectionTo[]`, `RmaMvStruct | readonly RmaMvStruct[]`, and `XlsxColType | readonly XlsxColType[]`. The array editor preserves the string item type; declaration values become suggestions.
- Open string alias: `DensityKernel | string` remains unrestricted text with the declared kernel values as suggestions.
- `boolean | readonly string[]` and `boolean | readonly boolean[]` now have separate typed union editors; boolean-array items use boolean controls rather than text coercion.
- `string | false | null` now has explicit string/false/null branches.
- Numeric scalar plus string-literal unions (for example `number | "periodic"`, `number | "none" | "common" | "individual"`) use the number-or-string editor, retaining the literal suggestions.
- `number | Sample` and `boolean | Sample` are promoted only after following the imported `Sample` alias and proving it is `readonly number[] | Float64Array`; the GUI emits ordinary numeric arrays, which are valid members of that vector contract.

Validation added:
- Unit classification assertions for each new union kind.
- Generated metadata assertions for the alias-backed controls and imported aliases.
- A real rStats.js execution test for `pwrTTest({ n: 20, d: "small" })`.
- Playwright coverage for string-array and boolean-array option editing and JSON serialization.
- The earlier latest-head CI regression (`emmeans/contrast.interaction` expected `stringOrArray`, actual `json`) was traced to the alias-array resolver path; the generator now resolves aliases through the import-following resolver and also fills suggestions after classification.

Remaining audit:
- Keep heterogeneous arrays, nullable array elements, tuples, matrix/data-frame alternatives, callbacks, and opaque object unions on JSON.
- Continue auditing mixed number/string/boolean literal unions and remaining alias-backed unions individually. Do not broaden a control merely because one branch looks familiar.

Current source checkpoint: `6c8b9613f86b6c11bc95d63c54ef4562135167e0` (generator alias-suggestion fix). Recheck Actions for the latest branch head before marking this checkpoint verified.


## Implementation checkpoint 2 — scalar/vector and literal-only unions (2026-12-12)

A second conservative batch extends the same declaration-driven approach:

- `number | readonly number[] | "Sturges" | "Scott" | "FD" | "Freedman-Diaconis"` now has a three-branch `numberStringOrArray` editor. The numeric-array branch keeps numeric items; the string branch is free text with the declared histogram-rule suggestions.
- String-literal choices combined with numeric vectors now use `stringOrArray` with `itemKind: number` when the declaration is exactly a closed set of string literals plus `readonly number[]`. This covers `rmaMv.dfs` and `simSlopes.modxValues`.
- `"ls" | "lts" | Sample` is represented as string-or-numeric-array only after following `Sample` and confirming its exact numeric-vector alias. The GUI emits numeric arrays.
- `LmerAnovaType | 1 | 2 | 3` and `GlmAnovaTest | false` now become mixed-type selects only after resolving every alias to a closed string-literal set. Values remain numbers, strings, and booleans as declared.
- `boolean | 0 | 1 | 2 | 3` is represented by a select with both boolean values and the four numeric literals; the select's value mapping retains the original primitive type.
- Number-or-string unions with string-literal choices (for example `number | "periodic"`, `number | "none" | "common" | "individual"`) keep the numeric branch unrestricted and show the declared string choices as suggestions.
- `DistMethod | string` and `HclustMethod | string` remain unrestricted text fields with declaration-derived suggestions. Custom strings are not restricted to the known literals.

Tests added:
- Unit classifications for numeric/string/vector union shapes.
- Metadata assertions for histogram breaks, plot histogram breaks, meta-analysis dfs, simple-slopes moderator values, robust-regression initialization, mixed-model ANOVA type, GLM ANOVA test, distance/hierarchical-clustering method aliases, and number-or-string suggestions.
- Playwright coverage for switching between number, string, and numeric-array branches, and for numeric/boolean mixed literal selects.

The following remain deliberately JSON because the declared value shape is heterogeneous or structurally distinct:
- `GeeId` is an array of `number | string | boolean`; a homogeneous vector editor would lose valid values.
- `GroupLabel` arrays may mix numbers and strings.
- `MatrixInput`, `DataFrame`, `ModeratorMatrix`, vector, and matrix alternatives remain JSON.
- `GlmFamilyName | GlmFamilySpec` mixes a closed family name and a structured family specification; no branch editor is introduced without a lossless schema for the object.
- `TimeTransform` and other callback unions remain JSON.
- Tuples, nullable-element arrays, nested matrices, and heterogeneous arrays remain JSON.

CI for the final head containing this checkpoint is pending. Exact post-generator union counts will be added only after the full current-head workflow passes.


## Implementation checkpoint 3 — tuple/vector subset simplification (2026-12-12)

- Audited `readonly [number, number] | readonly number[]` for `bs.boundaryKnots` and `ns.boundaryKnots`.
- The fixed two-number tuple is a subset of `readonly number[]`; the union therefore accepts exactly the same runtime values as a numeric vector. Both options are now exposed as ordinary numeric-array editors with numeric item controls. This does not broaden the declared accepted value set.
- Added classifier and generated-metadata tests for both spline APIs.
- Current-head CI is pending. The previous head passed push Node tests, production build, browser suite, and Pages deployment; the PR browser suite was still running when this third batch began.
