# Import data fidelity and reader settings

Updated: 2026-12-14  
Audited engine: rStats.js 1.44.7 (the app now pins 1.52.2; the audit was not repeated)

## Reader option routing

The import preview accepts a JSON object with format-specific sections. Each section is passed to the corresponding rStats.js reader; the Excel sheet selector writes into the same options object.

```json
{
  "delimited": {
    "sep": ";",
    "encoding": "UTF-8",
    "rowNames": 1
  },
  "xlsx": {
    "sheet": "Data",
    "dates": "iso"
  },
  "statistical": {
    "dates": "iso",
    "userNa": false
  }
}
```

Supported extensions and reader routes:

| Extension | rStats.js reader | Option section |
|---|---|---|
| CSV | `readCsv` | `delimited` |
| CSV2 | `readCsv2` | `delimited` |
| TSV / TAB | `readDelim` | `delimited` |
| TXT | `readTable` | `delimited` |
| XLSX | `readXlsx` | `xlsx` |
| SAS7BDAT | `readSas` | `statistical` |
| XPT | `readXpt` | `statistical` |
| SAV / ZSAV | `readSav` | `statistical` |
| POR | `readPor` | `statistical` |
| DTA | `readDta` | `statistical` |

The complete reader option surface is available through advanced JSON. The common options do not yet all have dedicated GUI controls. CSV and TSV export can optionally include preserved source row names as a leading column; the default export remains unchanged.

## Provenance model

- `dataset.importMetadata` stores source filename/format, encoding, sheet, effective reader options, original row names, factor levels, file label and reader/normalization warnings.
- `variable.source` stores original variable metadata such as source type, label, format and value labels. The original missing-tag vector is retained as `originalMissingTags`.
- `row.__sourceRowName` stores the original row name on its current row.
- `row.__importMeta[variableId]` stores row-specific source annotations such as tagged-missing code, user-missing original value and a non-finite numeric token.

Row metadata is associated by stable row ID and variable ID, not by current row/column position. Worksheet sort/move operations preserve it. Editing the annotated cell clears only that cell's annotation; editing another cell does not. New rows do not inherit annotations; deleted rows are removed. Deleting a variable or changing its data type clears its cell annotations.

Analysis input snapshots include source row names and only the per-cell import metadata for variables used by that analysis. Project serialization retains the complete import metadata.

## Missing-value and temporal semantics

- SPSS SAV/ZSAV/POR readers are called internally with `userNa:true` so Studio can inspect user-missing codes. With the user-facing default `userNa:false`, those values become null in the analysis dataset while the original code is retained in row metadata. With `userNa:true`, the code remains in the data and is marked as user-missing.
- Stata tagged missing values are normalized to null while the tag is retained per row.
- Non-finite numeric values are normalized to null because the Studio dataset validator requires finite numeric cells; the original token is retained per row and a warning is shown.
- Empty text values remain `""`, distinct from null. CSV serialization quotes empty strings to preserve that distinction.
- Date/datetime/time variables retain their source type and format metadata. ISO mode represents them as text with ordinal role; numeric date mode represents numeric reader values as continuous numeric data. Native date/time cell types are not yet implemented.

## Verification

- Unit tests cover all reader routing paths, SPSS user-missing behavior, tagged missing metadata, non-finite numeric handling, temporal mode, empty strings, worksheet row metadata synchronization, analysis snapshots and project serialization.
- Playwright covers semicolon-delimited import settings, invalid-option recovery, source row names, and local project save.
- Latest validated code head: `fb401714ee83f012b2d4bf56d4c6d9f3ad7b33c7`; 308 Node tests and 113 Playwright tests passed; production build and Pages deployment passed.

## Remaining work

1. Add real binary fixtures for SAV, ZSAV, POR, DTA, SAS7BDAT, XPT and XLSX to validate reader output and metadata end-to-end.
2. Expose value labels, tagged missing values and source row names in an accessible provenance inspector and decide how edits affect labels.
3. Add native date/time presentation and verify numeric date conversions against rStats.js reader metadata.
4. [x] Add an optional row-name export path for CSV/TSV and verify quoted row-name round trips, including commas and absent names. Value-label and missing-code round trips remain open.
5. Add dedicated GUI controls for high-frequency reader options while retaining advanced JSON for the complete rStats.js option surface.


## Source row-name export checkpoint

- CSV and TSV serializers accept `{ includeRowNames: true }` and emit a leading, empty-header column containing each row's preserved `__sourceRowName`. Rows without a source name emit an empty field. The default remains backward-compatible and omits the extra column.
- The data toolbar exposes a localized checkbox only when imported source row names exist. Both CSV and TSV exports use the same selection.
- Unit coverage verifies commas/quoting, missing row names, both delimiters, and default output compatibility. Native date/time cells, visible value-label/missing-tag inspector, binary reader fixtures and format-specific settings remain outstanding.


## Provenance inspector checkpoint

- The variable inspector now exposes source variable name/type/format, value-label metadata, distinct original tagged-missing codes, cell-level import annotations (including user-missing and non-finite source values), and a bounded preview of original row names.
- The panel is available in all eight locales and caps row/cell detail lists to avoid rendering an unbounded metadata payload. It is a read-only provenance view; it does not recode data or perform statistical calculations.
- Playwright import coverage now checks the provenance panel and CSV/TSV exports with source row names. CI for the current head is pending.
- Binary-format fixture validation, native temporal cell presentation, high-frequency reader controls, and labelled/missing round-trip remain open.


## Validation follow-up

- The first CSV/TSV row-name unit test exposed that row-name fields were not passed through the delimiter escaping function. The serializer now applies the same quoting/escaping rules to row names as to ordinary cells (fix commit `ca046d5`).
- Earlier run `49315155752` failed only the newly added row-name round-trip test (308/309 passed); its paired PR run `49315166306` failed at the same test. Subsequent runs were cancelled when newer commits superseded them. The corrected latest head still requires a complete CI run; no validation claim is made.


## Common reader controls

- The import preview now provides eight-locale controls for delimited reader separator, encoding and row-name column, plus ISO/numeric date handling for XLSX/statistical readers and SPSS user-missing retention.
- These controls are synchronized bidirectionally with the advanced JSON options. JSON remains the lossless escape hatch for the complete pinned rStats.js reader option surface; the controls only edit their own keys and preserve unrelated options.
- A Playwright assertion checks JSON-to-control hydration and control-to-JSON synchronization for the delimiter and row-name column. Latest-head CI must still confirm the interaction.


## XLSX fixture checkpoint

- Added a compact XLSX workbook fixture (stored as base64 text under `tests/fixtures/reader/clinical.xlsx.base64` to keep the repository text-only). It contains a clinical worksheet with identifiers, group, numeric values, and Excel date-formatted cells.
- Added a browser test that imports the fixture, switches the reader date mode from ISO to numeric, and verifies the saved project preserves numeric date values and effective reader options.
- The fixture ZIP was independently opened with openpyxl; its date cells resolve to 2024-01-02 through 2024-01-04. The browser/rStats.js integration test remains unverified until CI runs.


## Latest row-name semantics correction

- Missing source row names are emitted as unquoted missing fields; an explicitly empty source row name remains a quoted empty string. This preserves the distinction between absent and explicit-empty row names during round trips.
- Latest changes include the row-name escape correction, source-provenance inspector, common reader controls, and XLSX date-mode fixture. The latest commit's Actions checks are not visible yet, so the browser behavior remains unverified.


## Label edit semantics

- Source value labels remain immutable provenance metadata. Editing a worksheet cell does not silently rewrite the original code-to-label mapping; the inspector explicitly identifies it as source metadata. A future recoding workflow must be explicit and use the pinned rStats.js transformation API rather than mutating labels in Studio.
- CSV/TSV unit tests now distinguish a missing source row name from an explicitly empty source row name.
