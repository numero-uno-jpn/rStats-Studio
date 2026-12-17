// rStats.js wilcoxTest (rstats-ui metadata: tests.json).
export default {
  fn: 'wilcoxTest',
  area: 'tests',
  category: 'compare',
  title: { en: 'Wilcoxon test', ja: 'ウィルコクソン検定' },
  terms: {
    en: ['Wilcoxon', 'Mann-Whitney', 'signed rank', 'rank sum', 'paired samples'],
    ja: ['ウィルコクソン検定', 'マン・ホイットニー検定', '符号付順位', '順位和', '対応のある標本'],
  },
  overloads: [
    {
      id: 'sig-02',
      label: { en: 'Formula', ja: '式' },
      formula: {
        path: 'formula',
        template: '{response} ~ {group}',
        slots: {
          response: { role: 'response', label: { en: 'Outcome', ja: '結果の列' } },
          group: { role: 'group', label: { en: 'Group', ja: '群の列' } },
        },
      },
    },
  ],
};
