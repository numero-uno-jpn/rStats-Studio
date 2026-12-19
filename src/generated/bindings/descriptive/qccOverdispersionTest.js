// rStats.js qccOverdispersionTest (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'qccOverdispersionTest', area: 'descriptive', category: 'quality',
  title: { en: "Overdispersion test for binomial or Poisson counts", ja: "二項・Poisson 度数の過分散検定" },
  terms: { en: ["overdispersion", "binomial counts", "Poisson counts", "chi-square test", "quality control"], ja: ["過分散", "二項度数", "Poisson度数", "カイ二乗検定", "品質管理"] },
  overloads: [{ id: 'sig-01', example: { values: { x: [5, 8, 6, 9, 7, 5], 'options.size': [20, 20, 20, 20, 20, 20], 'options.type': 'binomial' } }}],
};
