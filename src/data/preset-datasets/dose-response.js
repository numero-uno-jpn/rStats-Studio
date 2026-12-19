// Synthetic dose-response observations for ordered nonparametric comparisons.
export default {
  id: 'dose-response',
  name: { en: 'Ordered dose-response groups', ja: '順序付き用量反応群' },
  description: {
    en: 'Thirty-two independent observations across four ordered dose groups, with increasing response distributions.',
    ja: '4 つの順序付き用量群に各 8 件、合計 32 件の独立観測を持つ合成データ。用量とともに応答が増加する。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'All observations were written by hand to illustrate a control and three increasing dose groups; no real experiment or treatment is represented.',
  checked: 'Exactly 8 observations per dose (0, 1, 2, 3); response values are finite; group means increase strictly across the four doses; no missing values.',
  variables: [
    { name: 'dose', type: 'integer', role: 'ordinal', levels: [0, 1, 2, 3] },
    { name: 'response', type: 'number', role: 'continuous' },
  ],
  rows: [
    [0, 8.1], [0, 9.0], [0, 8.7], [0, 9.4], [0, 8.5], [0, 9.2], [0, 8.8], [0, 9.1],
    [1, 9.3], [1, 10.0], [1, 9.7], [1, 10.4], [1, 9.5], [1, 10.2], [1, 9.8], [1, 10.1],
    [2, 10.5], [2, 11.2], [2, 10.9], [2, 11.6], [2, 10.7], [2, 11.4], [2, 11.0], [2, 11.3],
    [3, 11.7], [3, 12.4], [3, 12.1], [3, 12.8], [3, 11.9], [3, 12.6], [3, 12.2], [3, 12.5],
  ],
};
