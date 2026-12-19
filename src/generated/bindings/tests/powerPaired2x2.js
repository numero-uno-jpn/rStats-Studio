// rStats.js powerPaired2x2 (rstats-ui metadata: tests-3.json).
export default {
  fn: 'powerPaired2x2',
  area: 'tests',
  category: 'compare',
  title: { en: "Power of McNemar's test for paired binary outcomes", ja: "対応二値アウトカムの McNemar 検定の検出力" },
  terms: { en: ["McNemar test", "paired binary", "power", "discordant pairs", "sample size"], ja: ["McNemar検定", "対応二値", "検出力", "不一致ペア", "標本サイズ"] },
  overloads: [{ id: 'sig-01'  , example: { values: { pb: 0.2, pc: 0.1, npairs: 100 } }}],
};
