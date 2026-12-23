// rStats.js tTest (rstats-ui metadata: tests.json). Sample binding for docs/rstats-ui/CHATGPT_BRIEF.md.
export default {
  fn: 'tTest',
  area: 'tests',
  category: 'compare',
  title: { en: "t-test (all options)", ja: "t 検定 (全オプション)" },
  terms: {
    en: ['t test', 'two groups', 'mean difference', 'welch', 'student', 'one sample', 'paired'],
    ja: ['t検定', '2群', '平均の差', 'ウェルチ', '1標本', '対応のある'],
  },
  overloads: [
    {
      id: 'sig-02',
      label: { en: 'Two groups (outcome by group)', ja: '2 群 (結果の列を群の列で分ける)' },
      formula: {
        path: 'formula',
        template: '{response} ~ {group}',
        slots: {
          response: { role: 'response', label: { en: 'Outcome', ja: '結果の列' } },
          group: { role: 'group', label: { en: 'Group', ja: '群の列' } },
        },
      },
      example: { data: { sample: 'palmer-penguins' }, slots: { response: 'body_mass_g', group: 'sex' }, levels: { sex: ['female', 'male'] } },
    },
    {
      id: 'sig-01',
      label: { en: 'One sample or two columns (paired)', ja: '1 標本、または 2 つの列 (対応あり)' },
      columns: { x: 'values', y: 'values' },
      example: { label: { en: 'One sample: is the mean bill length 44 mm?', ja: '1 標本: くちばしの長さの平均は 44 mm か' }, data: { sample: 'palmer-penguins' }, columns: { x: 'bill_length_mm' }, values: { 'options.mu': 44 } },
    },
  ],
};
