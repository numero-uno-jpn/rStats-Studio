// rStats.js qsignrank (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qsignrank', area: 'distributions', category: 'describe',
  title: { en: "Wilcoxon signed-rank statistic quantile", ja: "Wilcoxon符号付順位統計量の分位点" },
  terms: { en: ["Wilcoxon signed-rank","quantile function","rank statistic","sample size","nonparametric test"], ja: ["Wilcoxon符号付順位","分位点関数","順位統計量","標本サイズ","ノンパラメトリック検定"] },
  overloads: [{ id: 'sig-01', example: { values: { p: [0.05, 0.25, 0.5, 0.75, 0.95], n: 6 } } }],
};
