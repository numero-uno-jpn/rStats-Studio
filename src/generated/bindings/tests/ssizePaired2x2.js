// rStats.js ssizePaired2x2 (rstats-ui metadata: tests-4.json).
export default {
  fn: 'ssizePaired2x2', area: 'tests', category: 'compare',
  title: { en: "Sample size for McNemar's test (from the discordant probabilities)", ja: "McNemar 検定の標本サイズ (不一致の確率から)" },
  terms: { en: ["McNemar test", "paired binary", "sample size", "discordant pairs", "power"], ja: ["McNemar検定", "対応二値", "標本サイズ", "不一致ペア", "検出力"] },
  overloads: [{ id: 'sig-01', example: { values: { pb: 0.2, pc: 0.1, power: 0.8 } }}],
};
