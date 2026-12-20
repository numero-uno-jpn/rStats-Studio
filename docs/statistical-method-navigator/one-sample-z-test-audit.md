# One-sample z-test with known population SD — source audit

Audit date: 2026-12-20  
Pinned implementation: rStats.js v1.43.0  
Method record: `one-sample-z-test-known-sigma`

## Verified public API

- The root `tests` entry exports `zTest` from `src/htest/aov.ts`.
- The one-sample form is `zTest(x, { mu, sigmaX, alternative, confLevel })`.
- `sigmaX` is mandatory and must be positive and finite; `mu` is the prespecified reference mean. The Studio passes both explicitly.
- At least three non-missing observations are required. The API filters NaN values, so the Studio applies its own explicit missingness policy before delegation.
- The statistic is z=(sample mean−μ₀)/(σ/√n); p-values use the standard normal distribution. Two-sided and one-sided confidence intervals are supported; one-sided intervals have an infinite open endpoint.
- The result returns the z statistic, p-value, confidence interval, confidence level, sample mean, null mean, alternative, and warnings.

## Statistical contract and design limits

- The population SD must be genuinely known from external evidence applicable to the target population/process. A sample SD calculated from the uploaded data is not sufficient.
- Independent observations and a continuous outcome are required. For small samples, a normal sampling distribution (e.g. normal population) is needed; otherwise the z approximation relies on a sufficiently large sample.
- The one-sample route requires at least three complete observations and a prespecified alternative/confidence level. Missing values are excluded only when complete-case handling was prespecified.
- The adapter refuses an unconfirmed, undocumented, zero, negative, or non-finite population SD and does not silently substitute the sample SD.

## Pinned numerical reference

The local fixture extracts case index 0 from rStats.js v1.43.0 `test/fixtures/zTest.json`, generated against R 4.6.2.

- x=[−0.73733779825444712, 1.5702198322447523, 0.21225813942229632, 0.080707408914331424, −0.31768740236409515, −1.195250421954055, 0.44974834701877126, 0.2020281816598862, −1.7990766722692364, −0.26365421126620286], n=10.
- μ₀=0; externally known σ=1; alternative=two-sided; confidence level=0.95.
- z=−0.5685916260598888; p=0.569633308985211.
- Sample mean=−0.1798044596847999; 95% interval=[−0.7995994919893612, 0.4399905726197614].

## Primary sources

- [rStats.js v1.43.0 zTest implementation and TSDoc](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/aov.ts)
- [rStats.js v1.43.0 public tests entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts)
- [rStats.js v1.43.0 R 4.6.2 reference fixture](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/zTest.json)

The production-catalog profile-first Chromium flow passed without a test-server metadata override. The pinned rStats.js v1.43.0 fixture case 0, sourced from R 4.6.2, matched: n=10, μ₀=0, externally known σ=1, two-sided 95% CI; z=−0.5685916260598888, p=0.569633308985211, sample mean=−0.17980445968479991, interval=[−0.7995994919893612, 0.43999057261976143]. The browser verified the initial known-SD provenance question, the No→one-sample-t fallback, and the Yes→z-test execution. GitHub Actions run [50628819954](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50628819954) passed 239/239 Node.js tests and the complete Chromium suite. The method is now implemented and verified.
