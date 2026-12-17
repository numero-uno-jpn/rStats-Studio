// rStats.js cuminc (rstats-ui metadata: tests-1.json).
export default {
  fn: 'cuminc',
  area: 'tests',
  category: 'survival',
  title: { en: 'Cumulative incidence', ja: '累積発生関数' },
  terms: {
    en: ['cumulative incidence', 'competing risks', 'Gray test', 'Aalen-Johansen', 'event probability'],
    ja: ['累積発生', '競合リスク', 'グレイ検定', 'アーレン・ヨハンセン', 'イベント確率'],
  },
  fits: true,
  overloads: [
    {
      id: 'sig-01',
      columns: {
        time: 'values',
        status: 'values',
        'options.group': 'values',
        'options.strata': 'values',
      },
    },
  ],
};
