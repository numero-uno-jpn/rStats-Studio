// rStats.js moodTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'moodTest', area: 'tests', category: 'compare',
  title: { en: "Mood's two-sample test of scale", ja: "Mood の 2 標本尺度検定" },
  terms: { en: ["Mood test", "two-sample scale", "dispersion", "scale difference", "nonparametric"], ja: ["Mood検定", "2標本尺度", "散らばり", "尺度差", "ノンパラメトリック"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Two samples', ja: '2 標本' }, columns: { x: 'values', y: 'values' }, example: { data: { dataset: 'matched-binary-tests' }, columns: { x: 'sample_a', y: 'sample_b' } } },
    { id: 'sig-02', label: { en: 'Outcome by group', ja: '群別の測定値' }, formula: { path: 'formula', template: '{response} ~ {group}', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '測定値' } }, group: { role: 'group', label: { en: 'Group', ja: '群' } } } }, example: { data: { sample: 'palmer-penguins' }, slots: { response: 'body_mass_g', group: 'sex' }, levels: { sex: ['female', 'male'] } } },
  ],
};
