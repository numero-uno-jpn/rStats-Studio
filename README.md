# rStats Studio

> **Beta.** Results are still being validated, and features may change.

A browser-based statistical workbench powered by [rStats.js](https://github.com/numero-uno-jpn/rStats.js).

**Live application:** https://numero-uno-jpn.github.io/rStats-Studio/

## Full API showcase

The target is a complete workspace for the public rStats.js API, not only a collection of common statistical dialogs. The current development branch adds an API Workbench with guided positional inputs, curated option controls, a typed key/value options editor, and a restricted Formula/API-call language with safe numerical callbacks. Catalogue inclusion does not imply that every method-specific workflow has passed statistical validation.

- [Development plan](DEVELOPMENT_PLAN.md)
- [rStats.js 1.44.7 public API inventory](docs/RSTATS_API_INVENTORY.md)
- [Formula and API-call language](docs/FORMULA_LANGUAGE.md)
- [Progress log](PROGRESS.md)



## Current development direction

The application is being migrated from a single-file prototype to Vue 3 + Vite. The target interface is a three-pane research dashboard:

- Left: project navigation and a hierarchical, searchable analysis catalogue grouped by research task.
- Center: spreadsheet workspace or analysis results.
- Right: variable inspector and contextual options.

The worksheet uses **Jspreadsheet CE 5.0.4**, the MIT-licensed Community Edition. The application integrates the vanilla CE API directly from a Vue lifecycle component. It deliberately does not depend on the separately published `@jspreadsheet-ce/vue` wrapper because its npm package metadata does not declare a license. The upstream CE core license must not be conflated with the wrapper's separate license status.

## Technology

- Vue 3.5.47
- Vite 8.4.2
- Jspreadsheet CE 5.0.4 (MIT)
- jSuites 5.12.0 (MIT source license)
- Material Icons 1.13.14 (Apache-2.0; self-hosted)
- rStats.js 1.47.0 (MIT)
- rstats-ui 0.3.0 (MIT)
- Observable Plot 0.6.19 (ISC)
- GitHub Pages static deployment

## Languages

The UI locale catalogue aligns with rStats.js: English, Japanese, Simplified Chinese, Korean, Spanish, German, French, and Brazilian Portuguese. Jspreadsheet/jSuites menu strings are also translated for these locales; its icon font is bundled locally rather than fetched from a third-party font server.

The rStats.js `/locales` module localizes statistical `format`/`print` output; it does not automatically translate the Studio interface. UI translations therefore remain in the application catalogue. Statistical results are displayed using rStats.js `format()` output directly for the selected locale. The Studio intentionally preserves the library's native wording, structure, and statistical terminology rather than replacing it with an application-owned result renderer.

## Development

Requires Node.js 22.12 or later.

```sh
npm install
npm run dev
npm test
npm run build
npm run preview
```

Production assets are generated in `dist/`. Vite is configured with the GitHub Pages repository base path `/rStats-Studio/`.

## Data handling

The core application is static and processes the working dataset in the browser. There is no application API or server-side dataset storage. The pinned rStats.js 1.47.0 package is imported through its ESM subpath entry points and bundled by Vite into lazy-loaded application chunks; only its `/io` file readers are loaded from jsDelivr when needed. Statistical execution is local to the browser; dataset rows and results are not sent to a remote analysis service. Local project saving is explicit and uses browser localStorage; it is not a backup. Do not enter identifiable patient information into the demonstration application.

Data import is being expanded through the pinned rStats.js 1.47.0 `/io` readers: CSV/CSV2, TSV/TSV2, general delimited text, XLSX, SAS7BDAT, XPT, SPSS SAV/ZSAV/POR, and Stata DTA. Imported files are reviewed in a preview before replacing the active dataset; source warnings and available file/variable metadata are retained. The current application export remains CSV only because rStats.js provides readers, not file writers. Type inference and metadata mapping are under active development. Variables can be renamed, reordered, deleted, and assigned explicit data types and measurement levels. An in-session analysis history records dataset revision and options, and results can be copied or downloaded as JSON. A canonical schema validator checks row identities, variable metadata, and cell types before analysis or local save.

## Statistical validation status

The current work branch includes descriptive statistics, independent Student/Welch t-tests, one-way ANOVA, Wilcoxon rank-sum and Kruskal–Wallis tests, Pearson correlation, simple linear regression, and frequency tables. Hand-checkable numerical fixtures cover the main statistical adapters. GitHub Actions currently passes 25 Node tests, 3 Playwright browser smoke tests, and a Vite production build. Deeper browser interaction coverage, broader edge-case review, and independent clinical/research validation are still required before production use. No statistical result should be used for clinical decision-making without appropriate independent validation.

## License

rStats Studio 0.3.0 and later: [PolyForm Noncommercial License 1.0.0](LICENSE). Free for personal use and for noncommercial organizations (education, research, public bodies, charities). Use by or for a company needs a commercial license from EMUYN LLC (<emuyn.llc@emuyn.net>). Versions up to and including 0.2.0 were released under the MIT License.

The third-party software keeps its own licenses: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The statistics engine rStats.js and rstats-ui remain MIT.