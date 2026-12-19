// rStats.js wilcoxTest (rstats-ui metadata: tests.json).
export default {
  fn: 'wilcoxTest', area: 'tests', category: 'compare',
  title: { en: 'Wilcoxon test', ja: 'ウィルコクソン検定' },
  terms: { en: ['Wilcoxon', 'Mann-Whitney', 'signed rank', 'rank sum', 'paired samples'], ja: ['ウィルコクソン検定', 'マン・ホイットニー検定', '符号付順位', '順位和', '対応のある標本'] },
  overloads: [
    { id: 'sig-02', label: { en: 'Two groups (outcome by group)', ja: '2 群 (結果の列を群の列で分ける)' }, formula: { path: 'formula', template: '{response} ~ {group}', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '結果の列' } }, group: { role: 'group', label: { en: 'Group', ja: '群の列' } } } }, example: { data: { sample: 'palmer-penguins' }, slots: { response: 'body_mass_g', group: 'sex' }, levels: { sex: ['female', 'male'] } } },
    { id: 'sig-01', label: { en: 'Two paired samples', ja: '対応のある 2 標本' }, columns: { x: 'values', y: 'values' }, example: { data: { dataset: 'paired-measurements' }, columns: { x: 'method_a', y: 'method_b' }, values: { 'options.paired': true } } },
  ],
};
