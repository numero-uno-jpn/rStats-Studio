// rStats.js ranktest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'ranktest', area: 'tests', category: 'meta-analysis',
  title: { en: "Rank test for funnel plot asymmetry", ja: "ファンネルプロット非対称性の順位検定" },
  terms: { en: ["Begg Mazumdar", "rank test", "funnel plot", "publication bias", "Kendall tau"], ja: ["Begg–Mazumdar", "順位検定", "ファンネルプロット", "出版バイアス", "Kendallのτ"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Study estimates', ja: '研究ごとの効果量' }, columns: { x: 'values', 'options.vi': 'values', 'options.sei': 'values' }, example: { data: { dataset: 'meta-analysis-variance-data' }, columns: { x: 'yi', 'options.vi': 'vi' } } },
    { id: 'sig-01', key: 'fit', label: { en: 'Fitted meta-analysis', ja: '当てはめ済みメタ解析' }, models: { x: ['rma'] }, example: { data: { dataset: 'meta-analysis-variance-data' }, models: { x: 'rma' } } },
  ],
};
