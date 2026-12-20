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
- [ ] Profile row/column counts, missingness, unique counts, and numeric summaries match the visible source data.
- [ ] CSV import refreshes the profile without uploading rows.
- [ ] Editing a cell refreshes the profile and clears stale answers whose meaning depended on the old dataset.
- [x] Language-only switching preserves answers and the current question.
- [ ] The first question is appropriate to the loaded profile; columns are offered with observed measurement/storage information.
- [ ] Ambiguous numeric codes, ordinal order, event level, pairing, and unit identifiers require confirmation rather than being silently inferred.
- [ ] Dynamic options are restricted to eligible observed columns/levels.
- [ ] Not sure/skip, Back, and Restart work and do not leave stale recommendations.
- [ ] Recommendations show estimand, reasons, assumptions, cautions, evidence, and implementation status.
- [ ] Unsupported or non-integrated methods are never presented as executable.
- [ ] A hard constraint produces a clear abstention rather than a forced recommendation.
- [ ] Quade/Friedman questions ask about prespecification and additive block effects; observed p-values do not select the procedure.
- [ ] Existing non-Navigator worksheets still work.
- [ ] Keyboard navigation, focus visibility, labels, and narrow viewport layout are usable.

## Static-hosting path checks

- [ ] Serve the repository root at `/` and confirm all catalog JSON requests resolve.
- [ ] Serve the repository under a non-root path and confirm relative module/catalog paths still resolve.
- [ ] Simulate a failed catalog fetch and confirm the UI reports a recoverable error rather than showing an empty or misleading shortlist; use the Retry control to recover after the resource becomes available.

## Statistical validation boundary

- [ ] For each runnable method, verify the exact pinned rStats.js export and argument contract.
- [ ] Compare representative outputs against independent reference values, including edge cases and missing-data behavior.
- [ ] Confirm that suitability, public API availability, and Studio execution status remain distinct.
- [ ] Do not infer statistical correctness from catalog/schema tests or a successful browser render.

## Execution record

No checks are marked passed in this document at creation time. Append dated records with environment, exact commands/actions, outcomes, and relevant commit SHA after actual execution.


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
