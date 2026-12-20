# Translation Quality Review Manual

## 1. Purpose and scope

This manual defines an independent quality review for the beginner-oriented statistical-method guides. Review the seven translations against the English source:

- English source: `docs/beginner-guides/data/locales/en.json`
- Japanese: `docs/beginner-guides/data/locales/ja.json`
- Simplified Chinese: `docs/beginner-guides/data/locales/zh-CN.json`
- Korean: `docs/beginner-guides/data/locales/ko.json`
- Spanish: `docs/beginner-guides/data/locales/es.json`
- German: `docs/beginner-guides/data/locales/de.json`
- French: `docs/beginner-guides/data/locales/fr.json`
- Brazilian Portuguese: `docs/beginner-guides/data/locales/pt-BR.json`

The expected scope is 168 concepts per locale. The principal fields are `title`, `summary`, `question`, `whenToUse`, `assumptions`, `interpretation`, `cautions`, and `alternatives`.

Read these supporting files before reviewing:
- `docs/beginner-guides/data/concepts.json` — concept identifiers, data contracts, export associations, source references and review metadata.
- `TERMINOLOGY.md` and `TRANSLATION_GLOSSARY.md` — preferred terminology and style.
- `INVENTORY.md` and `EXPORT_AUDIT.json` — method/export context where relevant.

Always fetch the actual files from the requested branch. Do not rely on previous chat summaries or prior agents' claims.

## 2. Independence, repository changes and commits

This is an independent quality review, not an instruction to leave all repository files untouched. Do not modify the translation data files (`docs/beginner-guides/data/locales/*.json`) as part of the review unless the repository owner separately asks for translation fixes. However, the reviewer MUST maintain the review record in the repository, including coverage, findings, proposed replacements and completion status. The reviewer MUST correct this manual if its instructions conflict with the repository owner's explicit directions.

Save review records under `docs/beginner-guides/reviews/`. Use one report per locale and a concise overall progress/summary report. Reports must be durable, readable Markdown and include exact reviewed IDs, findings and unreviewed/blocked IDs. Do not claim completion based on partial inspection.

Commit each completed work step to the assigned branch. A step is complete only when its report/manual change has been saved and committed successfully. After each commit, report the step and commit SHA in one concise line, then continue to the next step without waiting for another prompt. Do not commit translation-data changes unless explicitly authorized.

Review each locale independently. Do not assume that a problem found in one language exists in another. Do not invent defects to make the report look useful. Correct translations should be marked as correct, not rewritten merely to express personal preference.

## 3. Required review for every concept

For every one of the 168 IDs in the assigned locale, compare the translation directly with the matching English entry. Review every field listed in §1, including every item in each array. Do not count an entry as reviewed after checking only its title or summary.

Check the following:

### Meaning and completeness
- Preserve the source meaning, scope, qualifications, caveats and level of certainty.
- Identify omissions, additions, mistranslations and misleading paraphrases.
- Preserve numbers, mathematical notation, symbols, units, conditions and default behavior.
- Keep API names, function names, option names, identifiers and code tokens unchanged unless the source explicitly localizes them.
- Natural, idiomatic translation is preferred over word-for-word translation, provided the statistical meaning is unchanged.

### Statistical correctness
Pay particular attention to distinctions that are easy to corrupt in translation:
- null versus alternative hypotheses; one-sided versus two-sided tests;
- independent, paired and repeated observations;
- population versus sample; mean, median, proportion and rate;
- odds ratio, risk ratio, rate ratio and risk difference;
- standard deviation versus standard error;
- confidence interval versus prediction interval;
- fixed/common effects versus random effects; marginal versus conditional effects;
- censoring versus truncation;
- association versus causation;
- multiple comparisons versus multiple testing;
- assumptions, eligibility conditions, estimands, defaults and exceptions.

Check the statistical statement against the English source and, where necessary, the cited authoritative documentation or references in the concept record. Do not use an implementation detail as evidence unless the cited source supports it. If the English source itself appears wrong or ambiguous, report it separately as a possible source issue; do not silently “correct” the translation to a different claim.

### Readability and locale quality
- Use standard academic/statistical terminology in the target locale.
- Avoid calques, English word order, ambiguous wording and unnecessary English residue.
- Explain specialist terms sufficiently for beginners without making the text verbose.
- Keep terminology consistent within the locale and follow the glossary unless a documented method-specific distinction requires otherwise.
- Respect regional usage: Simplified Chinese; Brazilian Portuguese (not European Portuguese); and the standard written/academic conventions of the other target locales.

## 4. Severity

Classify each finding:

- **Critical** — reverses or materially changes a statistical claim and could lead to an incorrect analysis or interpretation.
- **Major** — omits or mistranslates an important assumption, condition, exception, estimand or interpretation.
- **Minor** — meaning remains substantially correct, but terminology, grammar, clarity or consistency needs improvement.
- **Suggestion** — optional stylistic improvement; no substantive error.

Keep possible English-source defects in a separate category. State when specialist or native-speaker confirmation is needed rather than guessing.

## 5. Evidence and correction format

Every finding must be actionable and traceable. Include:

1. Locale
2. Concept ID
3. Field name (and array item index, where applicable)
4. Severity
5. Existing target-language text (quote only the relevant sentence or phrase)
6. Recommended complete replacement text in the target language
7. Explanation of the exact problem and why the replacement is better
8. Whether the issue is semantic/statistical, omission, terminology, grammar, readability, or consistency
9. Evidence/reference used, if the finding depends on a technical claim

Do not provide a vague instruction such as “improve wording”. Give a complete proposed replacement. If no reliable correction can be proposed, mark it “needs expert/native-speaker review” and explain why.

## 6. Coverage and progress control

Maintain a per-ID checklist or table for all 168 concepts. Record each ID as one of:
- `reviewed — no issue`
- `reviewed — findings`
- `blocked — reason`

An ID is complete only after all eight fields and all array elements have been examined. Report the exact number reviewed, with IDs for any blocked or unreviewed entries. Never extrapolate from a sample to the full locale.

If reviewing all seven translations, finish and report one locale at a time, then proceed to the next. Do not let one locale's findings stand in for another locale's review.

## 7. Saved reports and final report

Persist each completed locale review in `docs/beginner-guides/reviews/<locale>.md`. Maintain `docs/beginner-guides/reviews/PROGRESS.md` with the branch, source/locale file SHAs, step history, exact coverage counts, report paths and commit SHAs. Update and commit the progress report at each completed step. The report must distinguish fully reviewed IDs from partially inspected IDs; only fully reviewed IDs count toward the 168.

For each locale, report:

| Measure | Result |
|---|---|
| Concepts reviewed | n / 168 |
| Concepts with no issue | n |
| Concepts with findings | n |
| Blocked / not reviewed | n (list IDs) |
| Critical / Major / Minor / Suggestion | counts |
| Possible English-source issues | count and IDs |
| Glossary inconsistencies | count |
| Overall assessment | concise conclusion |

Then provide:
- The complete ID-ordered findings with proposed replacements.
- A separate list of possible source issues.
- Any recurring terminology or style issues.
- Areas requiring a native speaker or statistical specialist.
- A clear statement of what was not checked.

A locale must not be called “passed” if any concept is unreviewed or blocked. Commit each completed locale report and the final consolidated report to the assigned branch. Structural JSON validation is useful but does not substitute for linguistic or statistical review. Likewise, a translation that reads naturally is not necessarily statistically correct.

## 8. Review priorities

Prioritize correctness over stylistic preference. In particular, scrutinize hypothesis tests, effect sizes and intervals, regression/GLM, mixed models, survival analysis, meta-analysis, causal inference, mediation, time series and multiple comparisons. These are priorities, not a reduced scope: all 168 concepts remain in scope.

The objective is an honest, evidence-based quality assessment: identify real errors, explicitly affirm sound translations, and distinguish translation defects from source-content concerns.
