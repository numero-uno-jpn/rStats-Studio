// rStats.js pwilcox (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'pwilcox', area: 'distributions', category: 'describe',
  title: { en: "Wilcoxon rank-sum statistic function", ja: "Wilcoxon順位和統計量の累積分布関数" },
  terms: { en: ["Wilcoxon rank-sum","Mann-Whitney U","cumulative distribution","sample sizes","nonparametric test"], ja: ["Wilcoxon順位和","Mann-WhitneyのU","累積分布関数","標本サイズ","ノンパラメトリック検定"] },
  overloads: [{ id: 'sig-01', example: { values: { q: [0, 2, 5, 10, 15, 20], m: 4, n: 5 } } }],
};
