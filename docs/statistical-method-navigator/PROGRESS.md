# Work log — statistical method navigator

All work in this log is on `feature/statistical-method-navigator`, based on `main`. No changes are made to `main`.

## 2026-12-20

### Step 0 — Dedicated branch and initial plan
- Created `feature/statistical-method-navigator` from `main`.
- Added `PLAN.md` describing goals, initial scope, phases, and acceptance criteria.
- Commit: `13ceafdec06f6b16e12488e8e5474268ec62f368`.

### Step 1 — Confirmed data-aware premise and anti-HARKing constraints
- Revised the plan: the dataset is loaded before navigation begins; a computed profile is available at entry, but ambiguous semantic roles must be confirmed by the user.
- Separated computed dataset facts, user-confirmed study context, and curated method knowledge.
- Added explicit guardrails against significance-seeking, post-hoc hypothesis laundering, automatic subgroup/cut-point/model fishing, and pretest-gated method switching.
- Set a reproducibility requirement for every recommendation.
- Commit: `f8ef3179aa703ae2c7ea6b923cb4e75a750adaef`.

### Step 2 — Initial literature and product landscape
- Surveyed existing statistical method choosers and novice-facing assistants: Statistical Decision Tree, stat4med, Smart Data Analysis V2, Statsplorer, ChooseMyStat, and university test choosers.
- Added a source register with design implications and open questions in `RESEARCH-LANDSCAPE.md`.
- Recorded the distinction between question-guided selectors and tools that actually inspect user-uploaded data.
- Commit: `956e3906eac970fdfe6ce2981c403835b6a66402`.

### Step 3 — Direct inspection of a major comparator and an HCI paper
- Inspected the Statistical Decision Tree repository's README, `app.js`, `assumptions-details.js`, `data/examples/README.md`, and `apa-reporting.js`.
- Confirmed its graph-based architecture, example-data catalogue, assumption explanations, search-to-path reconstruction, and reporting scaffolds.
- Identified a methodological pattern not to copy: the current two-independent-group path uses a normality/variance-homogeneity question to choose between Student's t-test and Mann–Whitney; the one-sample route also uses a normality gate.
- Inspected the Statsplorer paper and project page. Recorded its useful visualization/context and over-testing tracking ideas, and its historical assumption-pretest limitation.
- Commit: `317a4821e74568eceab0dedcf9bb2f152579fc52`.

### Step 4 — rStats.js source baseline and version risk
- Inspected the 16-chapter English and Japanese analysis-guide indexes, public README API inventory, package exports, formula guide, plotting guide, and entry files for tests/regression/mixed models.
- Verified that rStats.js main is 1.46.0, while the current Studio page is pinned to 1.43.0. Newer capabilities cannot be marked executable until version and exact bundle compatibility are verified.
- Confirmed root entry exports are deliberately narrower than all subpath exports; e.g. regression and mixed model APIs live in dedicated entry points. This matters for the eventual browser integration.
- Relevant source URLs:
  - https://github.com/numero-uno-jpn/rStats.js/blob/main/README.md
  - https://github.com/numero-uno-jpn/rStats.js/blob/main/docs/guide/README.md
  - https://github.com/numero-uno-jpn/rStats.js/blob/main/docs/ja/guide/README.md
  - https://github.com/numero-uno-jpn/rStats.js/blob/main/package.json
  - https://github.com/numero-uno-jpn/rStats.js/blob/main/src/entries/tests.ts
  - https://github.com/numero-uno-jpn/rStats.js/blob/main/src/entries/regression.ts
  - https://github.com/numero-uno-jpn/rStats.js/blob/main/src/entries/mixed.ts

### Step 5 — Current state and next work
- Research register and plan are committed and remotely fetched back for verification in this branch.
- No navigator UI or decision rules have been implemented yet; that is intentional. The knowledge model and evidence matrix must come first.
- Next: inspect remaining comparator implementations and primary sources; then define the structured method-knowledge schema and data-profile schema; then populate a small, rigorously sourced pilot set (starting with common mean comparisons) and test the rule engine against counterexamples before building UI.
