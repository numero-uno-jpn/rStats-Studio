// rStats.js qwilcox (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qwilcox', area: 'distributions', category: 'describe',
  title: { en: "Wilcoxon rank-sum statistic quantile", ja: "Wilcoxon順位和統計量の分位点" },
  terms: { en: ["Wilcoxon rank-sum","Mann-Whitney U","quantile function","sample sizes","nonparametric test"], ja: ["Wilcoxon順位和","Mann-WhitneyのU","分位点関数","標本サイズ","ノンパラメトリック検定"] },
  overloads: [{ id: 'sig-01', example: { values: { p: [0.05, 0.25, 0.5, 0.75, 0.95], m: 4, n: 5 } } }],
};
