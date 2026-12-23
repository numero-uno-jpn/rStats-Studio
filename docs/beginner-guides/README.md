# Data format (schema 0.1.0)

**Used by rStats Studio since 2026-12-23.** The data files (`concepts.json`, `locales/`) are in `src/data/beginner-guides/`;
this folder keeps the schemas, the checker and the records of how they were made.

- After a change of `exports` in `concepts.json`: `node scripts/beginner-guide-index.mjs`. After any change: `node docs/beginner-guides/validate.mjs`
- On 2026-12-23 the English was rewritten for readers who fill in a form (no function names or code, no repetition; claims
  about the software checked against rStats.js 1.47.0), and the seven translations were made anew from it. `reviews/`,
  `PROGRESS.md` and `WORK_LOG.md` describe the texts before that
- Every list has the same number of items in every language

The dataset is split into language-neutral method metadata and locale-specific explanatory text.

- `concepts.json`: an array of concept records, each with schemaVersion, stable ID, rStats.js exports, structured data contract, evidence references and review status.
- `locales/en.json`: reviewed English source explanations.
- `locales/ja.json`: completed Japanese translation (168/168 concepts).
- `locales/zh-CN.json`: completed Simplified Chinese translation (168/168 concepts).
- `locales/ko.json`: completed Korean translation (168/168 concepts).
- `locales/es.json`: completed Spanish translation (168/168 concepts).
- `locales/de.json`: completed German translation (168/168 concepts).
- `locales/fr.json`: completed French translation (168/168 concepts).
- `locales/pt-BR.json`: completed Brazilian Portuguese translation (168/168 concepts).
- `schema/concept.schema.json`: JSON Schema for language-neutral metadata.
- `schema/locale.schema.json`: JSON Schema for translated text.
- `TERMINOLOGY.md`: Japanese terminology guide.
- `TRANSLATION_GLOSSARY.md`: preferred French and Brazilian Portuguese statistical terminology.

## Why the split exists

Data requirements and statistical definitions should not drift across translations. The concept record therefore
owns the observational unit, outcome/predictor measurement types, dependence structure, design constraints, source
references and review state. Locale records own only text. This also means a translation cannot silently change a
data type, model assumption encoded in metadata, or export mapping.

## Authoring rules

1. IDs are semantic and permanent; never derive them from a screen, selector, or function name.
2. One concept may map to multiple exports and overloads. Add a separate concept when the null hypothesis, estimand,
   data layout, or interpretation materially differs.
3. Do not treat every numeric variable as interchangeable: distinguish continuous/discrete quantitative, nominal,
   ordinal, binary, count, time-to-event, temporal, multivariate and study-effect data.
4. Record the observational unit and dependence structure. Rows are not automatically independent.
5. Use `none` only when a field genuinely does not apply; do not omit an unknown data requirement. Mark uncertainty
   in the review note rather than guessing.
6. Keep prose concise and composable. The summary answers what the method does; the question states the target
   question; assumptions state conditions that affect validity; interpretation explains estimates and uncertainty;
   cautions prevent common errors; alternatives explain when a nearby method answers a different question.
7. Do not define p-values as the probability that the null is true. Do not equate failure to reject with equivalence.
8. Cite source paths and section names for verification; references are evidence, not text to copy.

## Pilot

The English pilot intentionally spans independent and paired samples, categorical counts, regression, survival,
meta-analysis, and study planning. It is a schema and instructional-quality pilot, not yet the complete method set.
The 923-export checklist is in `EXPORT_AUDIT.json`; area-level scope decisions are documented in `API_COVERAGE.md`.

## Review state

`draft` means authored but not checked; `needs_statistical_review` flags a substantive issue to resolve;
`reviewed` means the statistical content and data contract have been checked; `excluded` is reserved for inventory
rows deliberately omitted with a reason in the work log.

## Cross-file validation

JSON Schema validates the shape of an individual concept or locale record. A complete dataset also needs cross-file
checks that JSON Schema alone cannot express:

- concept IDs and locale entry IDs are unique;
- every English entry matches exactly one concept and vice versa;
- every `related` ID resolves to an inventory concept;
- every export name exists in the rStats.js public catalogue;
- every method export has at least one valid concept ID;
- every locale has exactly the same concept IDs and required text fields as English;
- data measurement and dependence values use the controlled vocabularies in the schema.

The English, Japanese, Simplified Chinese, Korean, Spanish, German, French and Brazilian Portuguese datasets have passed an in-session structural/cross-file check for JSON parsing, 168 unique IDs, exact locale ID/field parity, non-empty required text, valid related IDs and export coverage. The repeatable dependency-free checker is provided at `validate.mjs`; run it from the repository root with `node docs/beginner-guides/validate.mjs`. It validates English plus the seven completed companion locales (Japanese, Simplified Chinese, Korean, Spanish, German, French and Brazilian Portuguese), as well as language-neutral cross-file invariants. All seven companion locales are included in the validator. It is not a general Draft 2020-12 JSON Schema engine.
