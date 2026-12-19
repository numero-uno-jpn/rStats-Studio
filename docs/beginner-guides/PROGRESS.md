# Beginner guides data — work log

## 2026-12-20 — Step 1: establish isolated work branch

- Target: `chatgpt/beginner-guides-data`.
- Work branch: `work/beginner-guides-data`, created from the target branch.
- No commits or file changes were made to the target branch.

## 2026-12-20 — Step 2: verify source baseline

- Read `docs/beginner-guides/PLAN.md` on the target branch.
- Read the current `rStats.js` `README.md`, `docs/guide/README.md`, `docs/r-functions.md` and `ROADMAP.md`.
- The guide index lists 16 chapters (01–16). The README's prose summary says 15 chapters, but its numbered index and test references establish 16; the inventory will use the explicit 16-chapter index.
- The README function inventory spans the main entry point and the `/mixed`, `/regression`, `/multivariate`, `/timeseries`, `/smoothing`, `/causal`, `/plot`, `/emmeans`, `/io`, `/format` and `/locales` entry points. It is broader than the guide chapters and broader than the Studio prototype.
- The rStats.js README states that the software is MIT licensed, but its sample datasets have separate licenses and provenance. Any examples or data used in the beginner explanations must therefore be original or separately cleared.
- Next: extract and classify user-facing procedures from the complete function inventory, cross-reference the 16 guide chapters, and document support-function exclusions rather than treating every export as an analysis.
