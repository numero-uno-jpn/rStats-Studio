# rStats.js I/O and output capability audit

Audit date: 2026-12-12  
Audited engine: rStats.js 1.44.7 (the app now pins 1.52.2; the audit was not repeated)

Evidence: upstream `package.json`, `src/entries/io.ts`, `src/io/delim.ts`, `src/io/readxl.ts`, `src/io/haven.ts`, `src/entries/format.ts`, `src/format/index.ts`, `docs/guide/12-printing-results.md`, and README capability tables. This is an API-level inventory; each integration still needs application fixtures and browser tests.

## Data import API

The package exposes a separate `@numero-uno-jpn/rstats/io` entry point. These APIs are not part of the main `/dist/rstats.js` bundle and should be lazy-loaded only when importing a file.

| Input | Public function | File extensions / semantics | Important returned metadata |
|---|---|---|---|
| Comma-separated text | `readCsv` | CSV, header, comma separator, quoted fields | column arrays, inferred column types, factor levels, row names, row count, encoding, warnings |
| Semicolon / decimal comma | `readCsv2` | CSV2 convention | same as readTable |
| Tab-separated text | `readDelim` | TSV | same as readTable |
| Tab / decimal comma | `readDelim2` | TSV2 convention | same as readTable |
| General delimited / whitespace text | `readTable` | R read.table semantics; configurable separator, quote, decimal, header, row names, NA strings, column classes, encoding, strictness, etc. | same as readTable |
| Excel | `readXlsx`, `excelSheets` | .xlsx; sheet, A1 range, column names/types, NA values, skip, row limit, date handling | column arrays, types, row count, selected sheet, warnings; workbook sheet names |
| SAS | `readSas` | .sas7bdat | column arrays, labels, formats, value labels, missing tags, file label, encoding, warnings |
| SAS transport | `readXpt` | .xpt V5/V8 | same haven metadata |
| SPSS | `readSav` | .sav and .zsav | labels, formats, value labels, user-missing values (optional), file label, warnings |
| SPSS portable | `readPor` | .por | haven metadata |
| Stata | `readDta` | .dta, Stata 4–19 per upstream README | labels, formats, value labels, tagged missing values, file label, encoding, warnings |
| Label conversion helper | `asFactor` | converts selected labelled columns to factor labels/values/both | converted column arrays and factor levels |

All file readers accept file bytes (ArrayBuffer or typed array); delimited readers also accept text. The upstream README describes browser and Node support, synchronous parsing, and Japanese encodings including UTF-8, Shift_JIS/CP932, and EUC-JP detection for delimited text.

### Important integration constraints

- rStats.js provides **readers**, not file writers/exporters, in the `/io` entry. The app must keep its own export implementation or add a separately reviewed writer library. Do not claim that rStats.js exports XLSX, SAS, SPSS, or Stata.
- rStats readers return **column-oriented** data frames. The Studio adapter must convert these into its row-oriented canonical dataset.
- Preserve variable labels, storage type, formats, value labels, tagged/user-missing metadata, row names, sheet name, encoding, and warnings in import metadata wherever the app model can represent them. Do not silently discard unsupported metadata.
- Preserve original numeric category codes where possible; show value labels as display metadata rather than irreversibly replacing source values during import.
- Excel `.xlsx` only is verified; do not imply legacy `.xls` support.
- Delimited text has configurable parsing semantics. Offer an import settings step for ambiguous `.txt` and semicolon-delimited files rather than guessing without showing the user.
- Import preview should expose row/column count, variable types, missingness, warnings, encoding, sheet, and a sample of values before replacing the active dataset.

## Readable and concise statistical output

The package exposes `@numero-uno-jpn/rstats/format` separately:

- `format(result, options)`: returns readable text; supports `as: "text" | "markdown"`, locale, significant digits, `full`, and `explain`.
- `toBlocks(result, options)`: returns language-neutral structured blocks (title, line, fields, table, list, note) for a native UI renderer.
- `resolveText`: resolves localized labels/terms/messages for a block renderer.
- `print`: console output only; not appropriate for the browser UI.

The default `full: false` intentionally omits long vectors and nested internal objects; `full: true` expands them. This is the verified concise-by-default behavior. For Studio, use `format` directly for the primary result UI. Generate output with each rStats.js locale object and preserve the returned text, including its headings, terminology, tables, and spacing. The native formatter is a central showcase feature, not merely a fallback. `toBlocks` remains available for a future optional interactive view, but must not replace native output as the default. Do not parse formatted text to recover numerical values; calculations and exports must use result properties.

## Charting evidence

The rStats.js README documents its `/plot` entry point as producing plot-ready rows for Observable Plot and Plotly.js. Examples of exported plot-data functions include histogram, density, boxplot, QQ, ECDF, regression diagnostics, coefficient, prediction-band, ACF, forecast, dendrogram, biplot, survival, forest, funnel, Bland–Altman, and control-chart data.

The rStats.js package manifest has `@observablehq/plot@0.6.19` as a development dependency, not an application runtime dependency. Studio must declare its own exact runtime dependency before importing Plot. The Plot API can render charts; the rStats.js `/plot` functions supply statistical plot data where applicable. Keep these responsibilities separate.

## Decision

Phase A establishes that rStats.js supports a much broader import surface than the current CSV-only app. The next implementation unit is a lazy-loaded `rstats/io` adapter covering all readers above, with source metadata preserved and format-specific preview warnings. Export remains a distinct workstream. The output layer should display `format` output natively and keep result objects separate for data operations. Never treat formatted text as machine-readable.


## Multivariate workflow integration — 2026-12-13

| Workflow | rStats.js computation | Plot data | Studio state |
|---|---|---|---|
| Principal component analysis | prcomp() | biplotData() | Dedicated GUI, all primary PCA/biplot options, 8 locales, Notebook persistence, tests and E2E added |
| Hierarchical clustering | dist(), hclust(), cutree() | dendrogramData() | Dedicated GUI, distance/linkage/cut options, observation labels, cluster assignment table, 8 locales, Notebook persistence, tests and E2E added |
| MANOVA / LDA / correspondence / MDS / k-means | APIs exist in the multivariate entry point | Some have plot-data support or can be displayed as tables | API Workbench access only; dedicated workflows remain future work |

Statistical calculations and coordinates are never reimplemented in Studio. The current Push CI has passed Node tests and production build; browser tests and Pages deployment remain pending at this note's creation time.


## Validation update — 2026-12-13

| Workflow | Engine-owned calculations | Visualization | Validation |
|---|---|---|---|
| PCA | prcomp() | biplotData() | Notebook replay and plot E2E passed |
| Hierarchical clustering | dist(), hclust(), cutree(), silhouette() | dendrogramData() plus silhouette-width bars from returned values | Notebook persistence and plot E2E passed |

The silhouette bar chart does not calculate silhouette values; it only visualizes the engine output. Push CI passed including Pages artifact upload, and PR CI passed including Playwright.


## K-means workflow — 2026-12-13

| Workflow | rStats.js computation | Visualization | Validation |
|---|---|---|---|
| K-means | kmeans(), dist(), silhouette(), setSeed() | Cluster scatter with engine centroids; silhouette-width bars | Saved seed and exact cluster/center replay E2E passed |

The Studio does not implement the clustering objective, distance, random-number generator, or silhouette statistic.
