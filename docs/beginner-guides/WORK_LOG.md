# Beginner-guides data work log

## 2026-12-20 — Step 1: establish scope and preliminary method inventory

- Branch: `chatgpt/beginner-guides-data` (based on `main`).
- Read the existing project plan at `docs/beginner-guides/PLAN.md`.
- Read rStats.js `README.md` public-function inventory and `docs/guide/README.md`.
- Confirmed the guide index has 16 chapters, including the additional level/event-order chapter, and that README documents many method families exposed through the main package and subpath bundles.
- Created `INVENTORY.md` as a broad preliminary concept map. It distinguishes user-facing procedures from supporting exports and records the data/design distinctions that must be preserved.
- This is deliberately marked preliminary: README/guide index alone cannot verify all option-level behavior or prove exhaustiveness. No statistical explanations or translations have been authored yet.
- Next: inspect the full Analysis guide chapters and relevant API/source documentation; refine the inventory, split concepts where estimands/data contracts differ, and record any exclusions or newly discovered methods.

## 2026-12-20 — Step 2: review all Analysis guide chapters

- Read the full text of chapters 1–11 and 13–16 of the English Analysis guide; chapter 12 was also reviewed to confirm that it documents output formatting rather than a statistical procedure.
- Updated the inventory with findings on estimated marginal means, ordinal models, survival/event coding, meta-analysis dependence, rank-test post-hoc families, agreement vs correlation, ROC direction, matrix data contracts, time-series structure, smoothing distinctions, study-design-specific power, and cross-cutting missingness/level rules.
- Kept advanced numerical optimization and formatting/data utilities outside the core beginner-method dataset unless a concrete statistical model justifies inclusion.
- The inventory remains preliminary pending API-reference verification and a function-to-concept reconciliation. In particular, the guide is illustrative and does not cover every public export.
- Next: design a versioned machine-readable schema with language-neutral method metadata separated from locale text; create representative pilot records before scaling the inventory into full explanations.
