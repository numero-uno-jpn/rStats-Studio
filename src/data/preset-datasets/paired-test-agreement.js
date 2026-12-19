// A small table made for the examples of rStats Studio (docs/presets/PRESETS_BRIEF.md): data only.
export default {
  id: 'paired-test-agreement',
  name: { en: 'Paired test results (2 × 2 counts)', ja: '対応のある検査結果 (2 × 2 の度数)' },
  description: {
    en: '100 patients tested before and after a treatment. Each row is the result before; the columns count the results after.',
    ja: '治療の前後で 100 人を検査した結果。行が治療前の結果、列が治療後の結果の人数。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Written by hand: 30 positive both times, 12 positive only before, 5 positive only after, 53 negative both times.',
  checked: 'The counts add up to 100. McNemar test on [[30, 12], [5, 53]]: the discordant pairs are 12 and 5, so the change is in the expected direction but small.',
  variables: [
    { name: 'before', type: 'text', role: 'nominal' },
    { name: 'after_positive', type: 'integer', role: 'continuous' },
    { name: 'after_negative', type: 'integer', role: 'continuous' },
  ],
  rows: [
    ['positive', 30, 12],
    ['negative', 5, 53],
  ],
};
