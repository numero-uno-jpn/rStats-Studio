# Third-party notices

rStats Studio 0.3.0 and later are licensed under the PolyForm Noncommercial License 1.0.0 (see [LICENSE](LICENSE)); versions up to and including 0.2.0 were released under the MIT License. The application includes or loads the following third-party software, which keeps its own licenses.

| Component | Pinned version | License | License/source |
|---|---:|---|---|
| Vue | 3.5.47 | MIT | https://github.com/vuejs/core/blob/main/LICENSE |
| Vite | 8.4.2 | MIT | https://github.com/vitejs/vite/blob/main/LICENSE |
| @vitejs/plugin-vue | 6.1.1 | MIT | https://github.com/vitejs/vite |
| Tailwind CSS (tailwindcss, @tailwindcss/vite; build time) | 4.3.5 | MIT | https://github.com/tailwindlabs/tailwindcss/blob/main/LICENSE |
| Colour themes adapted from Wasren (same author) | — | Used with the author's permission | src/styles/theme.css |
| Jspreadsheet CE | 5.0.4 | MIT | https://github.com/jspreadsheet/ce/blob/master/LICENSE |
| @jspreadsheet/formula (used by Jspreadsheet CE) | 2.0.2 | MIT (stated in the header of its source file) | https://github.com/jspreadsheet/formula |
| jSuites | 5.12.0 | MIT | https://github.com/jsuites/jsuites/blob/master/LICENSE |
| Material Icons | 1.13.14 | Apache-2.0 | https://github.com/marella/material-icons/blob/main/LICENSE |
| Font Awesome Free (free-solid-svg-icons) | 7.3.1 | Icons CC BY 4.0, code MIT | https://fontawesome.com/license/free |
| Font Awesome SVG core (fontawesome-svg-core) | 7.3.1 | MIT | https://fontawesome.com/license/free |
| @fortawesome/vue-fontawesome | 3.3.3 | MIT | https://github.com/FortAwesome/vue-fontawesome |
| Floating UI (@floating-ui/dom) | 1.8.0 | MIT | https://github.com/floating-ui/floating-ui |
| Firebase (@firebase/app; loaded only for someone who signs in) | 0.16.8 | Apache-2.0 | https://github.com/firebase/firebase-js-sdk/blob/main/LICENSE |
| Firebase Authentication (@firebase/auth) | 1.13.13 | Apache-2.0 | https://github.com/firebase/firebase-js-sdk/blob/main/LICENSE |
| Observable Plot | 0.6.19 | ISC | https://github.com/observablehq/plot |
| d3-chord | 3.0.2 | ISC | https://github.com/d3/d3-chord |
| d3-hierarchy | 3.1.3 | ISC | https://github.com/d3/d3-hierarchy |
| d3-shape | 3.2.1 | ISC | https://github.com/d3/d3-shape |
| d3-sankey | 0.12.3 | BSD-3-Clause | https://github.com/d3/d3-sankey |
| js-yaml (its command line uses argparse 3.0.5, PSF-2.0, which is not in the application) | 5.6.1 | MIT | https://github.com/nodeca/js-yaml |
| rStats.js | 1.52.3 | MIT | https://github.com/numero-uno-jpn/rStats.js/blob/main/LICENSE |
| rStats.js bibliography (`docs/references`, copied to `src/data/references/`) | v1.52.3 | MIT | https://github.com/numero-uno-jpn/rStats.js/blob/v1.52.3/LICENSE |
| rstats-ui (@numero-uno-jpn/rstats-ui) | 0.7.0 | MIT | LICENSE in the npm package |

## Jspreadsheet edition boundary

The application uses the MIT-licensed Jspreadsheet Community Edition core package directly. It does not use Jspreadsheet Pro, a Pro key, or a Pro-only API.

The separately published `@jspreadsheet-ce/vue` wrapper is not a runtime dependency. Its npm package metadata does not currently declare a license, so this project avoids assuming that the core package's license metadata automatically covers a separately published wrapper.

## Distribution

The full license texts of the third-party software, including the notices of the code ported into rStats.js, are shipped with the application as `third-party-licenses.txt` (linked from Settings > About). The build generates it from the installed packages (`scripts/third-party-licenses.js`). The Material Icons font files are bundled locally and remain subject to Apache-2.0. rStats.js is bundled into the application, except its data file readers (`/io`), which are loaded as a pinned ESM module from jsDelivr at runtime; dataset inputs are not transmitted to the CDN.

## Build and formula-engine note

The Jspreadsheet CE 5.0.4 distribution triggers a Vite direct-eval warning during production bundling. The worksheet explicitly sets `secureFormulas: true` while retaining formula parsing for spreadsheet usability. This is a dependency-level warning, not a claim that arbitrary formula execution is risk-free; review the upstream implementation and formula behavior before a production release.


## Observable Plot

- Package: `@observablehq/plot` 0.6.19
- License: ISC
- Repository: https://github.com/observablehq/plot
- Purpose: browser-side statistical chart rendering in rStats Studio. The application loads Plot lazily from its own runtime dependency. Statistical plot data and model calculations remain the responsibility of rStats.js where applicable.
