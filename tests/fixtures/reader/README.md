# Reader fixtures

These binary fixtures are copied unchanged from the public demo samples shipped with [numero-uno-jpn/rStats.js](https://github.com/numero-uno-jpn/rStats.js), under that repository's MIT license.

Copyright (c) 2026 numero-uno-jpn.

Source revision: `02ee630b15466973c336437bdde12b79e2bcffa9` (2026-12-14).

| Local fixture | Upstream source | Format |
|---|---|---|
| `survey.sav` | `demo/samples/survey.sav` | SAV |
| `survey.zsav` | `demo/samples/survey.zsav` | ZSAV |
| `survey.por` | `demo/samples/survey.por` | POR |
| `survey.dta` | `demo/samples/survey.dta` | DTA |
| `survey.sas7bdat` | `demo/samples/survey.sas7bdat` | SAS7BDAT |
| `survey.xpt` | `demo/samples/survey.xpt` | XPT |

The fixtures are used only to verify the Studio import UI and metadata preservation. Statistical parsing and decoding remain the responsibility of the pinned rStats.js 1.44.0 reader APIs. The XLSX fixture `clinical.xlsx.base64` is maintained separately as a focused date-mode fixture.

`dates.xlsx.base64` and `dates1904.xlsx.base64` (the date system from 1904) were made for rStats Studio with openpyxl: dates and times among text and numbers, and lengths of time beyond 24 hours (`tests/xlsx-dates.test.js`).
