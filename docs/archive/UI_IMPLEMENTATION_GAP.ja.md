# UI specification implementation gap — 2026-12-13

Reference: `docs/UI_SPECIFICATION.ja.md` (876 lines), current branch `work/vue3-dashboard-foundation`.

## Baseline inspected

- `src/App.vue` is a large single-file Vue 3 application. It already uses a three-column CSS grid (navigation / main / inspector), but the inspector is only rendered for Data and Variables. Analysis pages therefore do not yet use the third pane as a Research Notebook.
- Analysis results are appended to `analysisHistory`, but the list is truncated to 20 records. The sidebar list is a history launcher, not an editable document. `openHistory` restores the displayed result only; it does not restore the saved options into the analysis controls.
- Analysis records contain an ID, section, label, dataset revision, timestamp, options, and result. They do not yet contain user-editable title/comment/caption content, stable notebook order semantics, or block operations.
- Dataset edits increment one global `dataset.revision`. The displayed result is marked stale whenever its revision differs. There is no per-analysis dependency graph or selective re-execution.
- `saveLocal` stores only the dataset in localStorage. There is no self-contained project archive, schema migration, integrity manifest, or IndexedDB persistence for project data.
- `ChartBuilder.vue` exists, but chart configuration/output is not yet represented as a first-class Notebook block.
- The application already has responsive CSS, an analysis catalogue, native rStats.js formatted output, and broad analysis coverage. Preserve these rather than replacing the application wholesale.

## Priority-ordered implementation plan

### P0 — inventory and compatibility
- Keep this gap document and update `PROGRESS.md` / `HANDOFF.md` at each checkpoint.
- Preserve MIT, Vue 3, local-only processing, eight locales, the existing API Workbench, and all current analyses.
- Avoid a large rewrite of `App.vue`; extract focused components/services as they become necessary.

### P1 — Notebook editing foundation
- Use the existing third pane on analysis pages for a persistent ordered Notebook.
- Give analysis blocks stable IDs, editable titles and comments, and duplicate/delete/reorder operations.
- Persist Notebook content alongside the current local project; remove the arbitrary 20-item history cap.
- Keep user content separate from engine result objects so re-runs cannot erase notes.
- Next increments: restore full analysis options on selection; edit old blocks in place; add block-level execution status and robust stale/error handling.

### P2 — data and analysis dependencies
- Introduce explicit dataset, variable metadata, and analysis-specification revisions.
- Record column/row/metadata dependencies at execution time; conservatively mark unknown dependencies as dataset-wide.
- Re-run only affected blocks; guard async results by execution ID and captured revisions.
- Add transaction-based data edit history and Undo/Redo without rewinding revision numbers.

### P3 — chart and report workflow
- Promote charts to independent Notebook blocks with separate visual settings and captions.
- Add Notebook outline/search and print/PDF output; preserve comments and ordering.

### P4 — project persistence
- Move project persistence from localStorage-only to IndexedDB.
- Define a versioned, self-contained `.rstatsstudio` archive with manifest and integrity checks.
- Save source data, canonical data, metadata, notebook, analyses, results, engine versions, and display settings; support safe migrations and re-execution comparisons.

### P5 — acceptance and quality
- Implement the full 14-step scenario in `UI_SPECIFICATION.ja.md`.
- Test all eight locales, keyboard navigation, narrow screens, persistence after reload, selective recomputation, Undo/Redo, and PDF quality.
- Do not call any phase complete until its automated tests and CI are green.

## Immediate next slice

Implement P1's Notebook shell using the existing analysis inspector column: editable block title/comment, stable ordered list, duplicate/delete/reorder, and persistence. This is intentionally a foundation, not a claim that full specification compliance is complete.


## 2026-12-13 implementation checkpoint — P2 foundation

Implemented the first dependency-aware invalidation slice:

- `src/services/analysis-dependencies.js` records stable column IDs for the currently proven descriptive-statistics and t-test inputs. Unknown/dynamic/formula analyses and incomplete dependency information are dataset-wide by default.
- Worksheet diffs use stable `__rowId` values and variable IDs. Missing/duplicate row IDs fail closed. Metadata diffs detect column addition/removal, rename, type, role, and other variable metadata changes.
- Affected Notebook blocks are marked stale while preserving the last successful result. Unaffected blocks remain current even when the dataset revision advances.
- Data edits, variable metadata edits, column reorder, and import now use centralized revision-aware invalidation. The stale marker reflects explicit dependency status.
- Unit tests cover the dependency model and invalidation behavior.

Still not implemented: automatic selective background reruns, complete dependency capture for the other analysis families, visible running/error/latest lifecycle, data-edit Undo/Redo, and persisted edit audit history. These remain required; this checkpoint is not phase completion.

Next: implement background recalculation through an execution path that does not borrow/mutate the visible option controls, captures immutable options + dataset snapshots, and reuses the existing execution/revision guard. Dataset-wide fallback must remain for all unproven analysis sections.


## 2026-12-13 — dependency tracking and visible stale states

- Dependency capture is implemented for explicit-input analysis families (descriptives, frequencies, t-tests, ANOVA/rank tests, correlation/regression, meta-analysis families, network meta-analysis, survival, and selected time-series/forecast workflows). Formula-driven or otherwise unproven analyses remain dataset-wide.
- Stable row-ID and column-ID diffs detect cell edits, row additions/deletions/reordering, variable metadata changes, and schema changes. Missing identifiers fail closed.
- Affected Notebook blocks are marked stale; unaffected blocks remain current. The last successful result remains visible with a stale warning. Per-block stale/running/error/latest labels are localized in all eight languages, and interrupted reruns do not leave blocks stuck in running state.
- Affected block IDs and a coalescing queue helper are available, but automatic background recalculation is not yet connected. It must run against immutable dataset/options snapshots and never mutate visible controls.
- Data-edit Undo/Redo and a complete audit trail remain unimplemented. This is a foundation, not P1/P2 completion.


## 2026-12-13 — automatic recalculation and data history

- Automatic selective recalculation is now connected. The executor uses cloned saved Notebook options and an immutable dataset snapshot; it never changes the visible analysis section or controls. A coalescing queue runs affected blocks sequentially.
- Unrelated edits do not invalidate a known dependency set. If the dataset changes during a background run, the run is accepted only while the block remains running (unaffected); relevant edits mark it stale and queue a fresh run. Dataset replacement cancels pending background work and leaves old blocks stale rather than applying old options to a new dataset.
- Per-block stale/running/error/latest states and last-successful-result retention are implemented. Interrupted runs and page reloads normalize running states safely.
- Worksheet data changes support bounded (30 transition) Undo/Redo via toolbar and keyboard shortcuts. Undo/redo use normal dataset revision and dependency invalidation. The history is session-local.
- Remaining gaps: persisted undo history, a visible data-change audit log, full dependency inference for formula-driven/unknown analyses, and further E2E validation of queue races and failures. Do not mark the whole product complete.


## 2026-12-13 — fixed/live results and undo transaction grouping

- Notebook blocks can be fixed to preserve a result across dataset edits; fixed blocks are not automatically invalidated. Returning to live mode detects a newer revision and recalculates only when the original dataset identity still matches.
- Results record both `inputRevision` and `resultRevision`, while retaining the legacy `revision` field.
- Worksheet Undo/Redo is bounded to 30 transitions and coalesces rapid worksheet changes within 400 ms. It is session-local; persisted audit history remains outstanding.
- Latest CI run 49045534270 must finish Playwright and Pages deployment before this checkpoint is considered fully green.


## 2026-12-13 — local data-change history panel

- Added a worksheet change-history panel with timestamps and summaries (changed row/column/metadata counts, schema/order changes, dataset replacement) in all eight locales. It lists undoable and redoable changes and does not copy cell values into the summary.
- The history is still session-local and bounded to 30 undo transitions. A persistent, detailed before/after audit log is not complete.
- The latest head requires a fresh full CI run, including Playwright and Pages deploy.


- The local history panel now identifies changed variable names and rename pairs, not just counts; transaction summaries merge unique identifiers. Cell values are intentionally excluded. Latest CI run on the previous head had not completed.


## Update — 2026-12-13: multivariate workflows

The current branch now has dedicated PCA and hierarchical-clustering analysis pages, superseding the earlier baseline statement that multivariate results had no specialist view. Both workflows save their options, engine results, plot data, locale, and selected input dependencies in the Research Notebook. PCA uses prcomp() + biplotData(); clustering uses dist() + hclust() + cutree() + dendrogramData(). Observable Plot only renders engine-provided coordinates. All eight UI locales are covered. Remaining dedicated multivariate work includes MANOVA, LDA, correspondence analysis, MDS, k-means, and silhouette workflows. Node tests and production build passed on HEAD 3b7e99f4; Playwright/Pages were still running.


## Validation update — 2026-12-13

PCA and hierarchical clustering now have dedicated result views. Hierarchical clustering includes a dendrogram, cluster membership table, and optional silhouette-width chart. All statistical calculations are delegated to rStats.js. The lazy multivariate API import issue and the control-chart positive-integer sample-size validation issue found by E2E were corrected. Push and PR workflows passed Node tests, production build, and full Playwright smoke tests on code HEAD a8637aff.


## K-means update — 2026-12-13

K-means now has a dedicated workflow with center count, algorithm, maximum iterations, nstart and reproducible seed controls. The seed is persisted and replayed by Notebook. Cluster scatter plots use engine-returned assignments and centers; silhouette widths are computed by rStats.js and only visualized by Studio. Full Push and PR Playwright workflows passed on code HEAD f4447889.
