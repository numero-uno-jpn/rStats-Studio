# Two-proportion risk-difference equivalence API audit

Date: 2026-12-21  
Pinned dependency: `@numero-uno-jpn/rstats@1.43.0`  
Public entry: `tests.binomDiffEquivalenceTest`

## Verified public API contract

Source: [`src/htest/equivalence.ts` at v1.43.0](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/equivalence.ts)

- Signature: `binomDiffEquivalenceTest(x1, n1, x2, n2, options)`; each pair is an integer success count and a positive integer trial denominator, with (0\le x_i\le n_i).
- The estimand is the absolute risk difference (p_1-p_2), where group 1 is the explicitly selected reference/first group and the event level is explicitly selected.
- A positive symmetric equivalence margin (epsilon) is required in ((0,1)). Equivalence means (-epsilon < p_1-p_2 < epsilon). It is not a ratio or odds-ratio equivalence test.
- `alpha` defaults to 0.05 and must be in ((0,0.5)). The returned dual interval has confidence level (1-2\alpha) (90% at the default).
- `method: "mn"` is the Miettinen–Nurminen score method and the default; `"mee"` selects Farrington–Manning and `"wald"` selects the observed-proportion Wald variance. The Studio route fixes `"mn"` and does not data-select among methods.
- The two one-sided statistics are (z(-\epsilon)) and (z(+\epsilon)). Their p-values are respectively the upper and lower standard-normal tails; the TOST p-value is their maximum. Equivalence is established only when both are below alpha. The confidence interval is the dual interval from the same score method.
- Result fields are `method`, `estimate`, `margin`, `alpha`, `statistic`, `statisticName`, `pValues`, `pValue`, `result`, `confInt`, `confLevel`, and `warnings`.
- This is a source-implemented score-equivalence test, not a direct R function. The upstream repository validates the constrained-variance score calculations against the published specification and independent restricted-MLE calculations. The separate R `equivalence::tost` fixture is a Welch t-test on 0/1 data and is not an oracle for this binomial score test.

## Independent numerical reference

The independent fixture uses (x_1=80,n_1=100,x_2=78,n_2=100), margin (\epsilon=0.2), alpha 0.05, and Miettinen–Nurminen variance. A separate restricted-MLE solve and standard-normal tails give:

| Quantity | Reference |
|---|---:|
| Risk difference (p_1-p_2) | 0.02 |
| (z(-\epsilon)) | 3.7227741168006823 |
| (z(+\epsilon)) | -3.068928659483817 |
| Lower-bound one-sided p | 0.000098522897823873 |
| Upper-bound one-sided p | 0.0010741394260614882 |
| TOST p (maximum) | 0.0010741394260614882 |
| Dual 90% interval | [-0.075576975336075, 0.11553638647685888] |
| Decision | rejected (equivalence supported within ±0.2) |

This reference is calculated independently from the published constrained-score equations; it is not an R oracle. The fixture should be compared with the pinned public API within explicit numeric tolerances.

## Navigator eligibility and guardrails

- Require two independent groups and independent Bernoulli trials; each unit contributes one binary outcome to one group only.
- Require a confirmed binary outcome, explicit event/success level, and explicit first/reference group. Preserve (p_1-p_2) orientation and display it.
- Require a scientifically justified, prespecified, symmetric absolute risk-difference margin in ((0,1)), with its source. Do not derive it from observed rates, p-values, or the sample size.
- The margin scale must be proportion/risk difference. Paired binary outcomes, clustered trials, repeated events, risk-ratio or odds-ratio equivalence, and non-inferiority are outside this route.
- Missing rows are not failures. Exclude incomplete outcome/group rows only under an explicit prespecified complete-case policy; otherwise abstain. Report excluded rows and each group's denominator.
- Use `"mn"` (Miettinen–Nurminen) as the fixed default. Do not switch to Farrington–Manning or Wald after inspecting results.
- Show the two one-sided z statistics and p-values, their maximum, the dual (1-2\alpha) interval, margin, group event counts/denominators, and the equivalence decision. A non-significant ordinary difference test is not evidence of equivalence.

## Not covered

No paired-proportion equivalence, risk-ratio equivalence, odds-ratio equivalence, or non-inferiority claim is implemented by this audit.
