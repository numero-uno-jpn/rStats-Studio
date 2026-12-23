// rStats.js mcnemarSampleSize (rstats-ui metadata: tests-2.json).
export default {
  fn: 'mcnemarSampleSize',
  area: 'tests',
  category: 'compare',
  title: { en: "Sample size for McNemar's test (from the ratio of discordant pairs)", ja: "McNemar 検定の標本サイズ (不一致の比から)" },
  terms: { en: ["McNemar test", "sample size", "paired proportions", "discordant pairs", "power"], ja: ["McNemar検定", "標本サイズ", "対応比率", "不一致ペア", "検出力"] },
  overloads: [{ id: 'sig-01', example: { values: { alpha: 0.05, beta: 0.2, psai: 1.5, paid: 0.2 } } }],
};
