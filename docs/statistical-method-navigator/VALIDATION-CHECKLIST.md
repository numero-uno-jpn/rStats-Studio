# Navigator validation checklist

This checklist is for `feature/statistical-method-navigator`. All checks must be run against this branch, not against a temporary work branch or the deployed `main` site. It separates source-level checks from checks requiring a real browser. A checked box means the named check was actually executed; source inspection alone is not a pass.

## Automated Node checks

Run from the repository root with Node 22 or later:

```sh
node --test navigator/dataset-profile.test.mjs navigator/decision-engine.test.mjs navigator/decision-catalog.test.mjs
```

Record the Node version, command, exit code, test count, and failures. Do not describe isolated assertion-shim execution as a Node test-runner pass.

## Browser smoke test

Use the feature branch served from the repository root. Do not use the deployed `main` site as evidence for feature-branch behavior.

- [x] Initial sample loads and the Navigator profile is populated.
- [x] Controlled CSV fixture: row/column counts, score valid/missing/unique counts, and mean match the visible source data before and after edit.
- [x] CSV import refreshes the profile.
- [x] Browser request audit: CSV import generated no non-GET/HEAD/OPTIONS requests and the unique local-only sentinel appeared in no request URL or body.
- [x] Editing a cell refreshes the profile and clears stale answers whose meaning depended on the old dataset.
- [x] Language-only switching preserves answers and the current question.
- [x] First research-purpose question is filtered using the loaded profile; column options show storage type, inferred measurement type, valid count, and observed levels.
- [x] Small-integer numeric codes remain provisionally unclassified; the UI offers unknown/continuous/nominal/ordinal interpretations and requires explicit scale confirmation.
- [x] Ordinal category order is entered by the user, checked against every observed level, and globally abstains when invalid, negative, or unsure.
- [x] Binary event/success level is explicitly chosen from observed values; the browser test selects 0 as success rather than assuming 1.
- [x] Pairing and repeated-unit identity are explicitly confirmed in the complete-block browser flow.
- [x] Dynamic options are restricted to eligible observed columns/levels (outcome, group, paired-unit ID, and binary event levels checked in Chromium).
- [x] Focused browser checks: Not sure at Quade plan, ordinal order, and binary event level; Back to plan revision; Restart to initial purpose; no stale Quade/Friedman or unsupported method cards.\n- [ ] Exercise Not sure/skip, Back, and Restart across every question type and all decision paths.
- [x] Focused exact-binomial recommendation card shows estimand, rationale, eligibility, assumptions, cautions, verified references, and implementation status.\n- [ ] Audit all method cards for completeness and accuracy of these fields.
- [x] Focused method marked needs-integration is labeled not yet integrated and exposes no Run/execute button.\n- [ ] Audit every method's implementation status and ensure no unsupported method is runnable.
- [x] Global hard-constraint cases (ordinal order unconfirmed and incompatible Quade plan) produce explicit abstention without method recommendations.
- [x] Quade/Friedman flow asks about prespecification and additive block effects; incompatible plans require explicit amendment and do not trigger automatic substitution.\n- [ ] Verify observed p-values never influence question routing or procedure choice using adversarial p-value fixtures.
- [x] Existing non-Navigator worksheets render results without UI errors: Descriptives, T-Tests, ANOVA, Nonparametric, Correlation, Regression, and Frequencies.
- [ ] Verify numerical correctness and edge-case behavior of existing worksheet analyses (separate from Navigator QA).
- [x] Initial Navigator controls have visible associated labels and fit without horizontal page overflow at 320, 390, 768, and 1440 CSS-pixel widths.
- [x] Focused keyboard smoke: skip link, Navigator activation, answer selection, Continue submission, visible focus indicator, and polite live-region presence.
- [ ] Complete keyboard-only coverage of every workflow, focus-order audit, screen-reader testing, and color-contrast certification.

## Dataset edit and answer reset regression

- [x] Editing a cell refreshes the Navigator's dataset profile.
- [x] Editing a cell clears prior Navigator answers and returns to the first intake question.
- [x] Restart after an answered intake question returns to the initial purpose question.
- [x] Exact profile values checked for the controlled fixture: score 10/20/30 gives valid=3, missing=0, unique=3, mean=20; after edit to 100/20/30, mean=50.

## Focused Quade plan-revision regression

- [x] Ordinal outcome with Quade prespecified: the UI records the existing plan, asks for explicit amendment, preserves abstention after an unsure answer, and releases Friedman only after an explicit amendment.
- [x] Interval-scale outcome with Quade prespecified but additive block effects rejected: the UI preserves abstention after an unsure answer and releases Friedman only after an explicit amendment.
- [x] The same explanatory message is not duplicated when an ask and abstention match.

## Static-hosting path checks

- [x] Serve the repository root at `/` and confirm all catalog JSON requests resolve (browser smoke run 50560975428).
- [x] Serve the repository under `/rStats-Studio/` and confirm relative module/catalog paths still resolve (browser smoke run 50561220874).
- [x] Simulate a failed question-catalog fetch; verify a recoverable error is shown without a question/shortlist, then remove the failure and use Retry to recover.

## Statistical validation boundary

- [x] Source-check Quade's interval-scale requirement against NIST and R documentation; keep Friedman available for ordinal-only outcomes and prevent Quade routing on those outcomes.
- [x] Independently recompute the published NIST/Conover Quade example using midranks and compare the F statistic / p-value with the published reference. This validates the formula arithmetic, not the rStats.js executable implementation.

- [x] Pinned public export and source-path presence verified for all 86 catalog methods at rStats.js v1.43.0; 59 methods are marked implemented-and-verified for bounded routes, while 27 documented methods remain without candidate-producing rules.
- [x] Pinned API/argument contract is accessible from the recommendation card.
- [x] Exact argument-contract and parameter-semantics audits are recorded for each of the 59 methods currently enabled; remaining methods are not enabled until their contracts are audited.
- [ ] Compare representative outputs against independent reference values, including edge cases and missing-data behavior.
- [x] Suitability (preferred/candidate), public API availability (verified export/version), and Studio execution status are displayed and gated separately.
- [x] Statistical correctness is explicitly kept separate from catalog/schema and browser-render checks; method-specific independent numerical validation is recorded, while exhaustive simulations and cross-method edge coverage remain open.

## Rule-to-scenario reference integrity (2026-12-22)

- [x] Every rule `testCaseIds` entry resolves to a unique scenario in `decision-scenarios.v0.json`.
- [x] Removed 90 stale references across 80 IDs; retained 340 valid references.
- [x] Current hard-abstention audit (2026-12-22): all 185 hard-abstention rules have test coverage; 169 have explicit scenario expectations and 16 are directly exercised by engine tests.
- [x] Current rule/scenario integrity audit (2026-12-22): 484 valid scenario references across 326 rules; zero unresolved references.
- [ ] Add scenario links for the remaining 53 rules without `testCaseIds`, prioritizing non-hard routing and warning rules; do not treat an empty reference list as validation.

## Kaplan–Meier and log-rank bounded route (2026-12-22)

- [x] Execute the pinned rStats.js v1.43.0 public `survfit`, `survdiff`, `survPlotData`, and `survTableData` APIs through the adapter in Chromium.
- [x] Compare the 228-observation lung fixture against R 4.6.2 at 0, 180, 365, and 730 days: survival, pointwise confidence limits, risk/event/censor counts, group sizes, medians, and log-rank statistic/df/p-value.
- [x] Verify 0/1, 1/2, and logical event/censor coding, explicit event mapping, common complete-case row identity, and prespecified missingness handling.
- [x] Verify actual-API descriptive mode (no log-rank), three-group comparison (df=2 and confirmed group order), and a group with no events (median not reached).
- [x] Reject no-event/all-censored input, invalid follow-up times, extra status levels, overlapping column roles, duplicate or stale group levels, and unsupported dependent/competing-risk/recurrent/weighted/stratified/adjusted/start-stop designs.
- [x] Exercise all 19 Kaplan–Meier abstention rules with scenario fixtures and assert that none recommends the bounded method.
- [x] Exercise all 10 Cox and 8 multinomial abstention rules with targeted scenario fixtures and assert that the unsupported method is not recommended.
- [x] Compare declared recommendation, abstention, and question expectations against the actual decision engine for all 190 study-context scenarios.
- [x] GitHub Actions runs [50906325156](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50906325156), [50906684634](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50906684634), and [50906886683](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50906886683) passed 413/413 Node.js tests and the complete Chromium smoke suite.
- Limitation: the browser tests validate actual package/plot-helper outputs, not final chart rendering or the full end-user UI walkthrough. Those application integration and presentation checks belong to the app-building agent.

## Execution record

Dated records below capture the environment, exact commands/actions, outcomes, and relevant commit SHAs for completed checks.


## Execution record

### Node.js automated tests — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `70505cc8e4c52f4b3725dbac117da0564066e71e`
- Environment: GitHub Actions, Ubuntu 26.04, Node.js v22.24.0, npm 10.9.9
- Command: `npm test` (runs `node --test navigator/*.test.mjs`)
- Result: exit code 0; 25 tests passed; 0 failed; 0 skipped.
- Workflow run: [50557805836](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50557805836)
- Scope: dataset-profile, decision-engine, and decision-catalog Node tests. This does not mark any browser, hosting, accessibility, or statistical-reference item as passed.


### Chromium browser smoke — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `f745126f05ee8b2d835349cdec8fc6960ccb2f34`
- Environment: GitHub Actions, Ubuntu 26.04, Node.js 22, Playwright Chromium headless.
- Workflow run: [50558541733](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50558541733) — success.
- Executed: initial sample profile (24 rows, 5 columns); Navigator catalog/first question render; first answer advances to next question; English → Japanese → English preserves the active question after answering; CSV import of 3 rows × 2 columns refreshes the displayed profile.
- The test caught and drove a fix for three collection selectors using the single-element `$()` helper instead of `$$()`. The empty inline validation message is not treated as an error.
- Not covered by this smoke: exact numeric summary agreement, zero-network-upload audit, cell-edit reset, Back/Restart, retry after forced catalog-fetch failure, responsive layout/accessibility, or legacy worksheets. These remain unchecked.


### Statistical reference review — 2026-12-20
- Source review: NIST Quade reference explicitly requires at least interval-scale data because original-data block ranges are ranked; NIST distinguishes Friedman as requiring only ordinal-scale data. R documentation confirms both procedures' unreplicated complete-block design and block-adjusted location target.
- Independently recomputed the published 7 × 5 Quade example: (A_2=1366.500000), (B=532.357143), (F=3.829251584), (df=(4,24)), (p=0.01518902). NIST reports (F=3.82925), (p=0.01518). Friedman on the same matrix with tie correction: (chi^2=8.328358209), (df=4), (p=0.08026409).
- Corrected catalog/rules and added ordinal-outcome regression coverage. Node/Chromium CI run [50559555728](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50559555728): 31/31 Node tests passed; browser smoke passed. The suite includes guards for incomplete blocks and for preventing silent Friedman substitution when prespecified Quade is ineligible due to ordinal measurement or rejected additive block effects.
- Actual rStats.js browser bundle output has not yet been compared because the methods remain `needs-integration`. Broad simulations, missing-data edge cases, and runtime execution remain pending; the general executable-method checklist items remain unchecked.


### Latest Node/Chromium regression run — 2026-12-20
- Tested commit: `3a03eb04d1cb457d2b6d722e4aab33f23e4a769c`
- Workflow: [50558983718](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50558983718) — success.
- Node.js 22.24.0: 28 tests passed, 0 failed.
- Chromium smoke: passed (initial profile/catalog/question, answer progression, language-state preservation, CSV profile refresh).
- Added regression guard: a confirmed incomplete-block design receives neither Friedman nor Quade as a complete-block method.


### Quade plan-revision safety gate — 2026-12-20
- Added bilingual question `quade-ordinal-plan-revision-confirmation`: an ordinal outcome cannot use Quade; if Quade was prespecified, the navigator asks before amending the plan to Friedman.
- Until the user explicitly selects Friedman, the navigator abstains rather than silently substituting. Selecting Quade or unsure keeps the abstention active.
- Regression tests: no silent substitution; explicit plan-revision question; Friedman recommendation released only after explicit amendment. The continuous-scale additivity scenario remains separate.
- CI run [50559256596](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50559256596): 29 Node tests passed, 0 failed; Chromium smoke passed.
- Catalog integrity: 86 methods, 56 rules, 26 questions, 133 scenarios; no duplicate IDs or unresolved references.


### Quade additive-assumption plan-revision gate — 2026-12-20
- Added a separate question for the case where Quade was prespecified but additive block effects were explicitly rejected.
- The navigator abstains and suppresses Friedman until the user explicitly amends the plan to Friedman; retaining Quade or choosing unsure keeps the pause.
- Regression tests: abstention, follow-up question, and release of Friedman only after explicit amendment.
- CI run [50559740818](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50559740818): 32 Node tests passed, 0 failed; Chromium smoke passed. The additivity-failure abstention remains active after an unsure answer.
- Current catalog integrity: 86 methods, 58 rules, 27 questions, 133 scenarios; no duplicate IDs or unresolved references.


### Unsure-answer abstention regression — 2026-12-20
- Updated the Quade additivity-failure ask/abstain rules so both `quade` and `unsure` preserve the pause; only an explicit `friedman` answer releases Friedman.
- Added a regression test for the unsure response.
- CI run [50559740818](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50559740818): 32 tests passed, 0 failed; Chromium smoke passed.

### Quade plan-revision browser regression — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `5dc36e8d7574391a05112737f53bc6bcbad985aa`
- Environment: GitHub Actions, Ubuntu 26.04, Node.js 22.24.0, Playwright Chromium headless.
- Workflow run: [50560834661](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50560834661) — success.
- Node suite: 33 passed, 0 failed, 0 skipped.
- Browser: existing smoke passed; both focused Quade plan-revision paths passed against the actual Navigator UI. The fixture uses four complete blocks and three conditions in long format.
- Scope limitation: this verifies question routing, abstention, Back, and explicit plan amendment. It does not execute Quade or Friedman statistical calculations, and does not complete the general browser, hosting, accessibility, or local-network-audit checklist.

### Dataset edit and answer reset browser regression — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `13fdf18e56263465cdd31f6abe097f528b97c13f`
- Workflow run: [50560975428](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50560975428) — success.
- Node suite: 33 passed, 0 failed, 0 skipped.
- Chromium verified CSV profile refresh, score-cell edit profile refresh, clearing stale Navigator answers, and Restart to the first question. The existing Quade ordinal and non-additive plan-revision paths also passed.
- Not verified by this test: network egress / upload absence, exact numerical profile-value agreement, or all dataset-edit edge cases.

### CSV browser request audit — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `d6c79b8ca1663cda09e7f4480af9e3c02a46fe80`
- Workflow run: [50561107361](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50561107361) — success.
- Node suite: 33 passed, 0 failed, 0 skipped.
- Chromium monitored page requests during CSV import and subsequent Navigator use. No non-GET/HEAD/OPTIONS requests occurred; the unique sentinel placed in a CSV data cell was absent from all request URLs and bodies.
- Limitation: this is a focused browser request audit, not a formal audit of every possible browser/network channel or future code path.

### GitHub Pages repository-subpath validation — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `49c4554cc85c314bd537e08b21798301e7355486`
- Workflow run: [50561220874](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50561220874) — success.
- Chromium served the app under `/rStats-Studio/`; the initial Navigator question appeared, so relative JavaScript modules and all three catalog JSON resources loaded. The full smoke sequence, including CSV import and both Quade plan-revision cases, passed.
- Root-path smoke had already passed on commit `13fdf18e56263465cdd31f6abe097f528b97c13f` in run [50560975428](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50560975428).
- Not tested: simulated catalog-load failure and successful Retry recovery.

### Catalog failure and Retry recovery — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `244e137694c115bcea3e59882ccf954fc7f766aa`
- Workflow run: [50561363665](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50561363665) — success.
- Chromium intercepted and aborted the question-catalog JSON request. The UI showed a recoverable error and did not render a question form. After removing the route failure, the Retry control loaded the catalog and restored the first question.
- The same run passed the existing root/subpath, CSV import/edit/reset, request-audit, and Quade plan-revision smoke cases.

### Responsive layout and initial-control labels — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `6b4e95a08aff320a75a3ed58d3d56b4cb517b03a`
- Workflow run: [50561578168](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50561578168) — success.
- Node suite: 33 passed, 0 failed, 0 skipped.
- Chromium tested 320, 390, 768, and 1440 CSS-pixel widths. No horizontal page overflow; the initial question control remained within the viewport and had a visible associated label.
- A narrow-screen overflow in the three-column distribution rows was fixed by stacking those rows and reducing mobile padding.
- Not covered: full keyboard-only operation, focus sequence, assistive-technology announcements, or contrast certification.

### Focused keyboard interaction regression — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `f38b4b0c1bd8a2acdd779c77c206c9868b3fb899`
- Workflow run: [50561748634](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50561748634) — success.
- Node suite: 33 passed, 0 failed, 0 skipped.
- Chromium keyboard smoke verified skip-link focus and activation, main-content focus, Enter activation of Navigator, ArrowDown answer selection, Tab to Continue, Enter submission, visible focus styling, and a polite live region on the question flow.
- Not covered: every branch of the questionnaire, all worksheets, screen-reader behavior, or full WCAG conformance.

### Existing worksheet browser regression — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `3c220a3112d0bdd7a4557cff2f361ca76a527d8a`
- Workflow run: [50561852859](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50561852859) — success.
- Node suite: 33 passed, 0 failed, 0 skipped.
- Chromium opened and ran all seven existing analysis worksheets with the sample dataset. Every worksheet produced non-empty output and no UI error.
- Limitation: rendering smoke only; no independent numerical validation or exhaustive edge-case comparison was performed.

### Exact profile statistic assertions — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `c8cb2e843b53593ace892acddd699ef65ec086fc`
- Workflow run: [50561963048](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50561963048) — success.
- Node suite: 33 passed, 0 failed, 0 skipped.
- Chromium asserted the imported score column's valid/missing/unique counts and mean exactly (3 / 0 / 3 / 20), then asserted mean 50 after changing the first score from 10 to 100.
- Scope: exact checks cover the controlled three-row fixture; they do not establish correctness of every profile statistic for all storage types or missing-data patterns.

### Ordinal category-order gate regression — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `da9346176f51de7d752028057ac7b4e1b7e492ca`
- Workflow run: [50562707925](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50562707925) — success.
- Node suite: 34 passed, 0 failed, 0 skipped.
- Chromium completed a valid ordinal category-order entry before the Quade plan-revision flow. A separate run chose Not sure for category order, completed the remaining design questions, and verified the final state globally abstained without ordinal method cards.
- Unit tests verify exact matching of every observed level, preserve the user-entered order rather than first-seen order, reject incomplete lists, and globally abstain for invalid or unsure answers.
- The Quade ordinal and non-additive hard-stop rules now suppress all recommendations until an explicit plan amendment.

### Profile-driven question option filtering — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `477e1f3cbc35f08b1f19b60d704875bf6253be0e`
- Workflow run: [50562839161](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50562839161) — success.
- Node suite: 34 passed, 0 failed, 0 skipped.
- Chromium verified the ambiguous small-integer score column is shown as unknown with n/level counts, measurement-scale choices include unknown/continuous/nominal/ordinal, group options exclude the selected outcome and unit ID, and paired-unit options include the observed repeated subject identifier with a verification cue.
- Remaining gap in this area: the binary event/success level question has not yet been exercised end-to-end.

### One-sample binary event-level browser regression — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `631710ddc579db0213ef13cf44f655b9aa51e107`
- Workflow run: [50563081464](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50563081464) — success.
- Node suite: 36 passed, 0 failed, 0 skipped.
- Chromium completed a one-sample binary proportion flow: binary outcome, one-sample reference structure, proportion estimand, independent-unit confirmation, p0 = 0.5, and explicit event-level selection from observed values 0 and 1. Selecting 0 released the exact one-sample binomial recommendation.
- The study-design dependence question now also applies to one-sample designs, so independent units are not silently assumed.

### Binary event-level uncertainty regression — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `5476bb110cf1ffdbe3d654285fdef6b9ea718b43`
- Workflow run: [50563200934](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50563200934) — success.
- Chromium selected Not sure at the event/success-level question after completing the one-sample design and reference-value questions.
- No one-sample proportion method was recommended while the event level remained unresolved.

### Recommendation-card transparency and execution gating — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `e7b9521e669e42633e745a789ab851d01d28b96f`
- Workflow run: [50563445395](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50563445395) — success.
- Node suite: 36 passed, 0 failed, 0 skipped.
- Chromium verified that the exact-binomial card exposes estimand, rationale, eligibility, assumptions, cautions, verified source references, and its needs-integration status, with no executable button.
- This focused card test does not yet audit all method records or validate the statistical API output.

### Profile-driven first question and storage/measurement option labels — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `6be61daade4a5334ec5fd19b3488290504cac31c`
- Workflow run: [50563707589](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50563707589) — success.
- Node suite: 36 passed, 0 failed, 0 skipped.
- Chromium verified that purpose options respond to the loaded dataset's available numeric/binary/group columns. Column selectors now display storage type, inferred measurement type, valid n, and level count; tested outcome, group, unit ID, and event-level lists.

### Public API and Studio execution-status audit — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Metadata tested: 86 method records, pinned to rStats.js v1.43.0.
- Public source tree: 45 unique pinned source paths; all exist in the tagged repository tree.
- Public entrypoints: all declared method export symbol(s) were found in the corresponding public entry module and package export map.
- Studio status: all 86 methods are `not-integrated`; zero are runnable.
- Node workflow: [50564185773](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50564185773) — 37 passed, 0 failed.
- Browser workflow: [50564157514](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50564157514) — success; verified separate API/Studio status display and no execution button.
- Not covered: complete argument-contract review, numerical correctness, or edge-case equivalence.

### Expandable API contract card — 2026-12-20
- Branch: `feature/statistical-method-navigator`
- Tested commit: `06a3ae949244db8fe94f50f454d7b2b50ba21c10`
- Workflow run: [50564412974](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50564412974) — success.
- Node suite: 37 passed, 0 failed, 0 skipped.
- Chromium expanded the exact-binomial card's Public API / argument contract and verified the pinned `binomTest(successes, trials, { p: p0 })` contract and reference probability parameter are visible.
- This does not replace a complete argument/default/alias/edge-case audit.



### Cox proportional-hazards regression — R oracle and production-browser verification (2026-12-22)

- Branch: `feature/statistical-method-navigator`
- Tested code commit: `cf923a3a05961ba11c7afea35da197d187a2506f`
- Workflow run: [50843890845](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50843890845) — success.
- Node suite: **402 passed, 0 failed, 0 skipped**.
- Chromium matched the R 4.6.2 227-observation lung Cox fixture for the production Navigator route, including explicit time/event selection, event/censor coding, tie handling, baseline predictors, categorical reference levels, hazard ratios, confidence intervals, and PH diagnostic rendering.
- Chromium independently matched the R 4.6.2 veteran fixture's term/global Schoenfeld tests (chi-square, df, and p-values).
- A separate clustered-clinic flow verified that the ordinary Cox recommendation and Run action are withheld when subjects are not independent. A separate decision-rule test verifies abstention when stratified baseline hazards are prespecified.
- The method is `implemented` / `implemented-and-verified` only for the documented right-censored, single-event, baseline-covariate, independent-subject, common-baseline-hazard route. Start-stop/time-varying, recurrent-event, cluster-robust/frailty, stratified, competing-risk, and causal variants remain out of scope.

## Tukey and Games–Howell candidate routing (2026-12-22)

- [x] Route Tukey only for prespecified all-pairs independent mean comparisons with a defensible common-variance model.
- [x] Route Games–Howell only for prespecified all-pairs independent mean comparisons when a common-variance model is not defensible.
- [x] Abstain on variance mismatch, unprespecified all-pairs family, and non-all-pairs comparison scope.
- [x] Promote both methods to `implemented-and-verified` after guarded adapters, eight R 4.6.2 / PMCMRplus oracle cases, 429/429 Node tests, and Chromium execution tests passed.

- [x] Record CI run `50914335761` as the successful end-to-end validation for both all-pairs mean adapters.
