// rStats.js ranktest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'ranktest',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: "Rank test for funnel plot asymmetry", ja: "ファンネルプロット非対称性の順位検定" },
  terms: { en: ["Begg Mazumdar", "rank test", "funnel plot", "publication bias", "Kendall tau"], ja: ["Begg–Mazumdar", "順位検定", "ファンネルプロット", "出版バイアス", "Kendallのτ"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', 'options.vi': 'values' }, hidden: ['options.sei'] }],
};
