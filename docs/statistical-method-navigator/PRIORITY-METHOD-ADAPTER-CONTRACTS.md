# Priority method adapter contracts — rStats.js 1.47.0

**Reviewed:** 2026-12-22  
**Target branch:** `feature/statistical-method-navigator`  
**Purpose:** handoff contract for the app-building agent. This document specifies confirmed package entry points and call shapes; it does not authorize Run or claim numerical/browser validation.

## 1. Confirmed package imports

The rStats.js v1.47.0 `package.json` export map explicitly publishes these subpaths to runtime and declaration files:

- `@numero-uno-jpn/rstats/tests` → `dist/entries/tests.js` and `dist/entries/tests.d.ts`
- `@numero-uno-jpn/rstats/mixed` → `dist/entries/mixed.js` and `dist/entries/mixed.d.ts`
- `@numero-uno-jpn/rstats/regression` → `dist/entries/regression.js` and `dist/entries/regression.d.ts`

Use the following imports; do not import internal source modules:

```ts
import {
  lm, glm,
  metagen, metacont, metabin, metaprop, metapropGlmm,
  metacor, metarate, metainc, metareg, metabias, trimfill
} from "@numero-uno-jpn/rstats/tests";

import { lmer, glmer } from "@numero-uno-jpn/rstats/mixed";
import { geeglm } from "@numero-uno-jpn/rstats/regression";
```

Source evidence: rStats.js tag `v1.47.0`, package manifest blob `aa338056fab157b79b08ca4d6d004e597b80fcc3`; entry files and model files are indexed in [PRIORITY-METHOD-EXPANSION-API-AUDIT.md](./PRIORITY-METHOD-EXPANSION-API-AUDIT.md).

## 2. Regression and clustered-model calls

All formula-based fits accept a formula string and a DataFrame. The Navigator should preserve a stable mapping from column IDs to safe generated aliases; do not concatenate raw user-supplied column names into formula syntax. Preserve the original labels separately for display.

| Navigator method | Confirmed call shape | Required adapter behavior |
|---|---|---|
| Multiple linear regression | `lm(formula: string, data: DataFrame, options?: LmFormulaOptions): LmFormulaResult` | Use a quantitative response; preserve factor levels/contrasts; retain `rows`, `warnings`, `coefNames`, `termLabels`, `coefTable`, `rSquared`, `adjRSquared`, residual diagnostics and formula metadata. |
| Binary logistic regression | `glm(formula: string, data: DataFrame, options?: GlmFormulaOptions): GlmFormulaResult` | Set `family: "binomial"`; explicitly order the response levels as failure then event/success; preserve contrasts and levels. Surface warnings, convergence, aliased coefficients, row usage, and separation/instability diagnostics. |
| Linear mixed model | `lmer(formula: string, data: DataFrame, options?: LmerOptions): LmerResult` | Encode the random-effects structure in the formula; expose `REML` choice, fixed effects, variance components, random effects, convergence/singularity diagnostics and dropped-row usage. |
| Generalized linear mixed model | `glmer(formula: string, data: DataFrame, options?: GlmerOptions): GlmerResult` | Use only the confirmed binomial/Poisson candidate routes; set family and event coding explicitly. Poisson exposure must be represented by a validated offset or confirmed equal exposure. Surface `nAGQ`, warnings and convergence. |
| Gaussian GEE | `geeglm(formula: string, data: DataFrame, options: GeeOptions): GeeResult` | `id` is mandatory. Map cluster IDs; use `waves` for confirmed within-cluster order; set `family`, `corstr`, and robust `"std.err": "san.se"` explicitly. Preserve robust/model-based covariance, convergence, working-correlation parameters, warnings and data usage. |

Important option facts confirmed from source:

- `glm`: `family` may be `"binomial"`; `levels` defines response/factor order; `offset` and `weights` may be supplied as arrays or column names in formula form.
- `glmer`: families include `"binomial"` and `"poisson"`; `nAGQ` defaults to 1. Values above 1 require a single scalar random-effects term and a binomial or Poisson family.
- `geeglm`: requires `id`; `waves` represents within-cluster order; working correlations include independence, exchangeable, AR(1), unstructured, user-defined and fixed. AR(1) must not be used without meaningful within-cluster ordering.
- GEE robust sandwich inference depends on independent cluster count, not row count. The current Navigator deliberately requires a user review of small-cluster risk; there is no universal safe cutoff.

## 3. Primary meta-analysis calls

Every study-level array must be row-aligned and have the same study order. Supply `studlab` when labels are available. Do not calculate effect estimates or standard errors in Navigator code; call the corresponding rStats.js function.

| Navigator method | Confirmed call shape | Input constraints / important options |
|---|---|---|
| Generic effect/SE | `metagen(TE: number[], seTE: number[], options?: MetagenOptions): MetaResult` | TE and SE must be aligned study-level inputs on one declared effect scale. `sm` is a display/back-transformation label; it does not change the calculations. |
| Continuous two-group | `metacont(n1, m1, sd1, n2, m2, sd2, options?: MetaContOptions): MetaResult` | Options `sm`: `"MD"`, `"SMD"`, `"ROM"`. Sample sizes must be positive; SDs finite/non-negative. Zero SD gives no weight. ROM requires positive, meaningful means. |
| Binary two-group | `metabin(e1, n1, e2, n2, options?: MetabinOptions): MetaResult` | `sm`: RR/OR/RD; `method`: MH/Inverse/Peto (Peto is OR only); `methodIncr`: only0/all/if0all; `incr`, `allstudies`, `MHexact`, `QCochrane`. Counts must satisfy 0 ≤ events ≤ total and totals > 0. |
| Single proportion | `metaprop(event, n, options): MetaResult` or `metapropGlmm(event, n, options): MetapropGlmmResult` | Inverse-variance transformations: PLOGIT/PFT/PAS/PRAW/PLN; boundary correction uses `incr`. GLMM is a distinct random-intercept logistic model and does not accept `methodTau` or `methodTauCi`. Event counts must be between 0 and n. |
| Correlation | `metacor(cor, n, options): MetaResult` | `sm`: ZCOR (default) or COR. For ZCOR, n must exceed 3 and correlations ±1 are invalid; for COR, n must exceed 1. Correlation type and adjustment status must be harmonized across studies. |
| Single incidence rate | `metarate(event, time, options): MetaResult` | `sm`: IRLN/IR/IRS/IRFT; `incr` controls correction for zero counts in IRLN/IR. Person-time must be strictly positive; event counts non-negative. |
| Two-group incidence rate | `metainc(e1, t1, e2, t2, options): MetaResult` | `sm`: IRR/IRD; `method`: MH/Inverse; `incr` defaults to 0.5 for zero events. Both person-times must be positive; events non-negative. |

Common options in `MetaCommonOptions` include:

- `methodTau` (default REML), `methodRandomCi` (classic or Hartung–Knapp), `methodTauCi` (QP/J/BJ).
- Separate interval levels: `level`, `levelMa`, `levelPredict`, `levelHetstat`.
- `studlab` for study labels.

Do not silently rely on defaults for inferential choices. The current intake asks users to confirm the pooling target, tau estimator and random-effects interval method. For `metapropGlmm`, tau-estimator settings are not applicable and must not be passed.

## 4. Secondary meta-analysis calls

| Navigator method | Confirmed call shape | Requirements |
|---|---|---|
| Study-level meta-regression | `metareg(m: MetaResult, mods: number[][]): RmaResult` | `mods` must have exactly one row per study in `m`. Missing moderators are omitted and reported in warnings/data usage. This is study-level association and is vulnerable to ecological fallacy; it is not an individual-level or causal model. |
| Funnel asymmetry | `metabias(m: MetaResult, options?: MetabiasOptions): MetabiasResult` | Methods: Egger/Begg/Thompson/Harbord/Peters. Harbord and Peters require `counts: { e1, n1, e2, n2 }`. Current Navigator requires at least ten studies and explicit low-power/interpretation acknowledgement. |
| Trim-and-fill | `trimfill(m: MetaResult, options?: TrimfillOptions): TrimfillResult` | `side`: left/right (omitted means data-derived); `maxiter` defaults to 100. Fewer than three studies with weight is an error. Report only as sensitivity analysis; it does not identify the true missing studies or correct publication bias. |

## 5. Result, warning, and data-usage contract

- Meta pooling functions return a `MetaResult` (or `MetapropGlmmResult`) containing study-level `TE` and `seTE`, usable study count `k`, common/random pooled estimates and intervals, heterogeneity statistics, `warnings`, and data-usage metadata.
- Do not discard `warnings`, dropped-study reasons, or `dataUsage`. In v1.47.0, missing count inputs in `metabin` and several other meta procedures are omitted from pooling and reflected in data-usage reporting rather than necessarily throwing.
- Model fits must retain the complete fit object for downstream summaries, intervals, predictions, diagnostics and refits. A coefficient-only projection is insufficient.
- A successful function call is not proof of a valid model. Check convergence, singularity, estimability, zero/aliased coefficients, warnings, effective sample/study counts, and the method-specific design assumptions.

## 6. Handoff gates

All 14 priority methods currently have guarded candidate rules, but remain `needs-integration` / `not-integrated`. The app-building agent may integrate the intake and candidate presentation, but must keep Run disabled until each method independently passes:

1. Installed-package import and browser-bundle availability check.
2. Data adapter with explicit column-role validation and no hand-written statistical calculations.
3. Independent numerical reference fixtures for representative, boundary and missing-data cases.
4. Warning/data-usage preservation and clear diagnostics.
5. Browser execution tests for success, invalid inputs, missing data, and abstention.
6. A method-specific update of the method catalog status to integrated/runnable only after all gates pass.

The 14 candidate routes are not one shared implementation. Each method needs its own adapter and validation checklist.
