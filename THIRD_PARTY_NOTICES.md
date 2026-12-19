# Third-party notices

rStats Studio is licensed under the MIT License. The application includes or loads the following third-party software.

| Component | Pinned version | License | License/source |
|---|---:|---|---|
| Vue | 3.5.47 | MIT | https://github.com/vuejs/core/blob/main/LICENSE |
| Vite | 8.4.2 | MIT | https://github.com/vitejs/vite/blob/main/LICENSE |
| @vitejs/plugin-vue | 6.1.1 | MIT | https://github.com/vitejs/vite |
| Tailwind CSS (tailwindcss, @tailwindcss/vite; build time) | 4.3.5 | MIT | https://github.com/tailwindlabs/tailwindcss/blob/main/LICENSE |
| Colour themes adapted from Wasren (same author) | — | Used with the author's permission | src/styles/theme.css |
| Jspreadsheet CE | 5.0.4 | MIT | https://github.com/jspreadsheet/ce/blob/master/LICENSE |
| jSuites | 5.12.0 | MIT | https://github.com/jsuites/jsuites/blob/master/LICENSE |
| Material Icons | 1.13.14 | Apache-2.0 | https://github.com/marella/material-icons/blob/main/LICENSE |
| rStats.js | 1.44.7 | MIT | https://github.com/numero-uno-jpn/rStats.js/blob/main/LICENSE |

## Jspreadsheet edition boundary

The application uses the MIT-licensed Jspreadsheet Community Edition core package directly. It does not use Jspreadsheet Pro, a Pro key, or a Pro-only API.

The separately published `@jspreadsheet-ce/vue` wrapper is not a runtime dependency. Its npm package metadata does not currently declare a license, so this project avoids assuming that the core package's license metadata automatically covers a separately published wrapper.

## Distribution

The Jspreadsheet CE and jSuites license notices are available in their upstream repositories. The Material Icons font files are bundled locally and remain subject to Apache-2.0. rStats.js is loaded as a pinned ESM bundle from jsDelivr at runtime; its dataset inputs are not transmitted to the CDN.

## Build and formula-engine note

The Jspreadsheet CE 5.0.4 distribution triggers a Vite direct-eval warning during production bundling. The worksheet explicitly sets `secureFormulas: true` while retaining formula parsing for spreadsheet usability. This is a dependency-level warning, not a claim that arbitrary formula execution is risk-free; review the upstream implementation and formula behavior before a production release.


## Observable Plot

- Package: `@observablehq/plot` 0.6.19
- License: ISC
- Repository: https://github.com/observablehq/plot
- Purpose: browser-side statistical chart rendering in rStats Studio. The application loads Plot lazily from its own runtime dependency. Statistical plot data and model calculations remain the responsibility of rStats.js where applicable.
