// rStats.js psignrank (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'psignrank', area: 'distributions', category: 'describe',
  title: { en: "Wilcoxon signed-rank statistic function", ja: "Wilcoxon符号付順位統計量の累積分布関数" },
  terms: { en: ["Wilcoxon signed-rank","cumulative distribution","rank statistic","sample size","nonparametric test"], ja: ["Wilcoxon符号付順位","累積分布関数","順位統計量","標本サイズ","ノンパラメトリック検定"] },
  overloads: [{ id: 'sig-01', example: { values: { q: [0, 1, 3, 6, 10, 15, 21], n: 6 } } }],
};
