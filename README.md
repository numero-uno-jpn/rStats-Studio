# rStats Studio

A browser-based statistical workbench powered by [rStats.js](https://github.com/numero-uno-jpn/rStats.js).

**Live application:** https://numero-uno-jpn.github.io/rStats-Studio/

## Current development direction

The application is being migrated from a single-file prototype to Vue 3 + Vite. The target interface is a three-pane research dashboard:

- Left: project navigation and analysis catalogue.
- Center: spreadsheet workspace or analysis results.
- Right: variable inspector and contextual options.

The worksheet uses **Jspreadsheet CE 5.0.4**, the MIT-licensed Community Edition. The application integrates the vanilla CE API directly from a Vue lifecycle component. It deliberately does not depend on the separately published `@jspreadsheet-ce/vue` wrapper because its npm package metadata does not declare a license. The upstream CE core license must not be conflated with the wrapper's separate license status.

## Technology

- Vue 3.5.47
- Vite 8.4.2
- Jspreadsheet CE 5.0.4 (MIT)
- jSuites 5.12.0 (MIT source license)
- Material Icons 1.13.14 (Apache-2.0; self-hosted)
- rStats.js 1.44.0 (MIT)
- GitHub Pages static deployment

## Languages

The UI locale catalogue aligns with rStats.js: English, Japanese, Simplified Chinese, Korean, Spanish, German, French, and Brazilian Portuguese. Jspreadsheet/jSuites menu strings are also translated for these locales; its icon font is bundled locally rather than fetched from a third-party font server.

The rStats.js `/locales` module localizes statistical `format`/`print` output; it does not automatically translate the Studio interface. UI translations therefore remain in the application catalogue.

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

The core application is static and processes the working dataset in the browser. There is no application API or server-side dataset storage. The pinned rStats.js 1.44.0 ESM bundles are loaded from jsDelivr when statistical analysis is requested; dataset rows and results are not sent with those library requests. Local project saving is explicit and uses browser localStorage; it is not a backup. Do not enter identifiable patient information into the demonstration application.

CSV import supports a review preview, quoted fields, escaped quotes, multiline values, comma/semicolon/tab delimiters, and UTF-8. Type inference is conservative around identifier-like column names and leading-zero values. Variables can be renamed, reordered, deleted, and assigned explicit data types and measurement levels. An in-session analysis history records dataset revision and options, and results can be copied or downloaded as JSON. A canonical schema validator checks row identities, variable metadata, and cell types before analysis or local save.

## Statistical validation status

The current work branch includes descriptive statistics, independent Student/Welch t-tests, one-way ANOVA, Wilcoxon rank-sum and Kruskal–Wallis tests, Pearson correlation, simple linear regression, and frequency tables. Hand-checkable numerical fixtures cover the main statistical adapters. GitHub Actions currently passes 25 Node tests, 3 Playwright browser smoke tests, and a Vite production build. Deeper browser interaction coverage, broader edge-case review, and independent clinical/research validation are still required before production use. No statistical result should be used for clinical decision-making without appropriate independent validation.

## License

MIT. See [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for dependency attributions and license references.