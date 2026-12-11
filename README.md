# rStats Studio

A modern, browser-based statistical workbench powered by [rStats.js](https://github.com/numero-uno-jpn/rStats.js).

**Live app:** https://numero-uno-jpn.github.io/rStats-Studio/

## Current prototype

- Editable data grid with a built-in clinical study example
- CSV import
- Descriptive statistics
- Independent-samples Welch and Student t-tests
- One-way ANOVA and rank-based tests
- Pearson correlation
- Simple linear regression
- Frequency tables
- English, Japanese, Simplified Chinese and Korean UI locales
- Browser-only analysis; imported data is not uploaded to an application server

## Technology

The prototype is a static HTML application with native browser JavaScript modules. It imports the pinned @numero-uno-jpn/rstats@1.43.0 browser bundle from jsDelivr. There is no build step or application backend.

## Development

Serve the repository root over HTTP (for example, with python -m http.server) and open the local address. Opening index.html directly as a file may block ES module imports.

## Deployment

Pushes to main deploy the repository root to GitHub Pages using the workflow in .github/workflows/pages.yml. Enable GitHub Pages once in repository Settings → Pages and select GitHub Actions as the source; the workflow cannot enable Pages through the repository's restricted Actions token.

## Scope and limitations

This is an early prototype, not yet a validated clinical or research analysis environment. Check each analysis against the rStats.js API and independent reference values before relying on it. Current CSV import is intentionally lightweight; Excel, SPSS, Stata and SAS import, missing-data controls, project persistence, and richer plots are future work.

## License

MIT. See LICENSE.
