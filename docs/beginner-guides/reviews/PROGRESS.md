# Translation review progress

- Repository: `numero-uno-jpn/rStats-Studio`
- Branch: `work/beginner-guides-data`
- Review manual: `docs/beginner-guides/TRANSLATION_REVIEW_MANUAL.md`
- Scope: 7 target locales × 168 concepts = 1,176 concept-locale entries.
- Review unit: one concept in one locale, with all eight fields and every array item checked against English.
- Translation JSON files are not to be changed during this review; review records are committed here.

## Baseline structural check

All eight locale JSON files were retrieved from the assigned branch. Each contains 168 entries with unique IDs and the expected eight fields: `title`, `summary`, `question`, `whenToUse`, `assumptions`, `interpretation`, `cautions`, and `alternatives`. This is a structural check only and does not count as linguistic/statistical review.

## Content-review coverage

| Locale | Fully reviewed | Findings | Blocked / not reviewed |
|---|---:|---:|---:|
| Japanese (`ja`) | 168 / 168 | 36 | 0 |
| Simplified Chinese (`zh-CN`) | 140 / 168 | 49 | 28 |
| Korean (`ko`) | 0 / 168 | 0 | 168 |
| Spanish (`es`) | 0 / 168 | 0 | 168 |
| German (`de`) | 0 / 168 | 0 | 168 |
| French (`fr`) | 0 / 168 | 0 | 168 |
| Brazilian Portuguese (`pt-BR`) | 0 / 168 | 0 | 168 |
| **Total** | **308 / 1,176** | **85** | **868** |

Japanese (`ja`): all 168 concepts are fully reviewed. 132 have no issue and 36 concepts have findings, comprising 37 findings (0 critical, 9 major, 28 minor; 0 suggestions). The full review and proposed replacements are in `docs/beginner-guides/reviews/ja.md`. The earlier report's stale opening coverage table and “not yet reviewed” note were corrected.

## Review inputs and commits

- English source SHA: `d643a4e517591338b8a4fea1e0e93d694e15e228`
- Japanese locale SHA: `4a976bbce63dd48786ba4cce49cce96054ff92cd`
- Concepts SHA: `1fdd822ae4baf47fadff3d8d38bb3d069ce860b7`
- Manual path correction commit: `e047155f1f45e9dcadd3bfbdb44a747548fce65a`
- Japanese review completion commit: `afb0919bf0ecd7d7b40779c2dfe9b7640c6e6c4d`

## Next step

Proceed to Simplified Chinese (`zh-CN`), reviewing all 168 concepts independently. Update its locale report and this file when the locale review is complete.


## Latest checkpoint — Simplified Chinese

- Report: `docs/beginner-guides/reviews/zh-CN.md`
- Coverage: 14 / 168 fully reviewed; 12 without issue; 2 with findings; 154 not yet reviewed.
- Findings: 1 Major, 1 Minor.
- English source SHA: `d643a4e517591338b8a4fea1e0e93d694e15e228`
- Simplified Chinese SHA: `9304352ff9a1ac955ef734dbc9ff84ae5e46fabe`
- Review report commit: `6df7f942545a5643ce9e65ceb7c5c107c10a6bc2`
- Next: continue Simplified Chinese from the next unreviewed concept ID; do not count partial inspection.


- Simplified Chinese checkpoint: 28 / 168 fully reviewed; 26 no issue; 2 concepts with findings (1 Major, 1 Minor); 140 unreviewed.
- Updated report: `docs/beginner-guides/reviews/zh-CN.md`
- Latest report commit: `5a498b444294b25ac6e9006bcf634e151cc379e5`


- Simplified Chinese checkpoint: 42 / 168 fully reviewed; 30 no issue; 12 concepts with findings (1 Critical, 28 Major; 29 field-level findings); 126 unreviewed.
- Updated report: `docs/beginner-guides/reviews/zh-CN.md`
- Latest report commit: `1a38202682886680e696654b2d3977eb05638f8d`


- Simplified Chinese checkpoint: 56 / 168 fully reviewed; 44 no issue; 12 concepts with findings (1 Critical, 28 Major; 29 field-level findings); 112 unreviewed.
- Updated report: `docs/beginner-guides/reviews/zh-CN.md`
- Latest report commit: `9582055169999bc89592e7b27d920f53a5583851`


- Simplified Chinese checkpoint: 70 / 168 fully reviewed; 57 no issue; 13 concepts with findings (1 Critical, 29 Major; 30 field-level findings); 98 unreviewed.
- Updated report: `docs/beginner-guides/reviews/zh-CN.md`
- Latest report commit: `e05d228be75b0cd1f525bbc6e605f9ba38da5638`


- Simplified Chinese checkpoint: 84 / 168 fully reviewed; 66 no issue; 18 concepts with findings; 84 unreviewed.
- Simplified Chinese field-level findings: 47 (2 Critical, 43 Major, 2 Minor; 0 Suggestions).
- Updated report: `docs/beginner-guides/reviews/zh-CN.md`
- Latest report commit: `8aef6fb2e19d9e683a0142aabbdef5ab43670553`


- Simplified Chinese checkpoint: 98 / 168 fully reviewed; 66 no issue; 32 concepts with findings; 70 unreviewed.
- Simplified Chinese field-level findings: 65 (2 Critical, 61 Major, 2 Minor; 0 Suggestions).
- Updated report: `docs/beginner-guides/reviews/zh-CN.md`
- Latest report commit: `ef29d8fbf9ca8ac742c92b0dcee22f4f5478fd27`


- Simplified Chinese checkpoint: 112 / 168 fully reviewed; 66 no issue; 46 concepts with findings; 56 unreviewed.
- Simplified Chinese field-level findings: 79 (2 Critical, 75 Major, 2 Minor; 0 Suggestions).
- Updated report: `docs/beginner-guides/reviews/zh-CN.md`
- Latest report commit: `c6b42216930869b16f067348be6312b953247e2d`


- Simplified Chinese checkpoint: 126 / 168 fully reviewed; 77 no issue; 49 concepts with findings; 42 unreviewed.
- Simplified Chinese field-level findings: 83 (2 Critical, 66 Major, 2 Minor; 0 Suggestions).
- Updated report: `docs/beginner-guides/reviews/zh-CN.md`
- Latest report commit: `9d90e7224e6e1f62185a2b3b3e33d80237e3d222`


- Simplified Chinese checkpoint: 140 / 168 fully reviewed; 91 no issue; 49 concepts with findings; 28 unreviewed.
- Simplified Chinese field-level findings: 83 (2 Critical, 66 Major, 2 Minor; 0 Suggestions).
- Updated report: `docs/beginner-guides/reviews/zh-CN.md`
- Latest report commit: `2b425f792d4906e9053c9f7aeca0222955b0c5a9`
