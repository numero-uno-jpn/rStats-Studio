# rStats Studio

A statistics app for researchers that runs entirely in the browser: from the data to the analysis, the tables and the report, in eight languages. The calculations are done by [rStats.js](https://github.com/numero-uno-jpn/rStats.js).

**Live application:** https://rstats-studio.emuyn.net/

## Coverage

The common analyses have their own screens; the other methods of rStats.js have forms generated from its definitions. Catalogue inclusion does not imply that every method-specific workflow has passed statistical validation.

- [Development plan](DEVELOPMENT_PLAN.md)
- [rStats.js 1.52.1 public API inventory](docs/RSTATS_API_INVENTORY.md)
- [Formula and API-call language](docs/FORMULA_LANGUAGE.md)
- [Progress log](PROGRESS.md)



## The screen

- Left: the data, as a spreadsheet, with the menu for reshaping it.
- Centre: the overview of the data, charts, Table 1 and the analyses with their results.
- Right: the analysis log, from which the report is made.

The worksheet uses **Jspreadsheet CE 5.0.4**, the MIT-licensed Community Edition. The application integrates the vanilla CE API directly from a Vue lifecycle component. It deliberately does not depend on the separately published `@jspreadsheet-ce/vue` wrapper because its npm package metadata does not declare a license. The upstream CE core license must not be conflated with the wrapper's separate license status.

## Technology

- Vue 3.5.47
- Vite 8.4.2
- Jspreadsheet CE 5.0.4 (MIT)
- jSuites 5.12.0 (MIT source license)
- Material Icons 1.13.14 (Apache-2.0; self-hosted)
- rStats.js 1.52.1 (MIT)
- rstats-ui 0.6.1 (MIT)
- Observable Plot 0.6.19 (ISC)
- SVG.js 3.2.12 (MIT)
- Static files on Cloudflare Pages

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

Production assets are generated in `dist/`. They are published on Cloudflare Pages by the CI ([docs/DEPLOYMENT.ja.md](docs/DEPLOYMENT.ja.md)).

## Data handling

The core application is static and processes the working dataset in the browser. There is no application API or server-side dataset storage. The pinned rStats.js 1.52.1 package is imported through its ESM subpath entry points and bundled by Vite into lazy-loaded application chunks, the `/io` file readers included. Statistical execution is local to the browser; dataset rows and results are not sent to a remote analysis service. Local project saving is explicit and uses browser localStorage; it is not a backup. Do not enter identifiable patient information into the demonstration application.

Data import is being expanded through the pinned rStats.js 1.52.1 `/io` readers: CSV/CSV2, TSV/TSV2, general delimited text, XLSX, SAS7BDAT, XPT, SPSS SAV/ZSAV/POR, and Stata DTA, besides JSON and YAML. A table can have up to 5,000 columns. Imported files are reviewed in a preview before replacing the active dataset; source warnings and available file/variable metadata are retained. The data can be saved as CSV, TSV, JSON or YAML. Type inference and metadata mapping are under active development. Variables can be renamed, reordered, deleted, and assigned explicit data types and measurement levels. An in-session analysis history records dataset revision and options, and results can be copied or downloaded as JSON. A canonical schema validator checks row identities, variable metadata, and cell types before analysis or local save.

## Checking the results

The calculations are those of rStats.js, whose results are tested against R. In this repository, GitHub Actions runs about 1,590 Node tests, about 550 Playwright browser tests and a production build. That does not guarantee that every result is free of errors: for a paper or an important decision, check the results with other statistical software too; the app can show the same analysis as R code. The app is not a medical device, and is not meant for deciding the diagnosis or treatment of individual patients.

## License

Free for noncommercial use. Commercial use, such as work for a company or a business of one's own, needs a license from EMUYN LLC: US$10 per person and year plus tax, bought in the app (at the bottom of "Analysis log"). For several people at once, write to <emuyn.llc@emuyn.net>.

The terms are those of the [PolyForm Noncommercial License 1.0.0](LICENSE), for rStats Studio 0.3.0 and later. Versions up to and including 0.2.0 were released under the MIT License.

The third-party software keeps its own licenses: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The statistics engine rStats.js and rstats-ui remain MIT.