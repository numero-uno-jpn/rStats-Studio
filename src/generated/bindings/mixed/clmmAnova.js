// rStats.js clmmAnova (rstats-ui metadata: mixed-1.json).
export default {
  fn: 'clmmAnova',
  area: 'mixed',
  category: 'models',
  title: { en: "Likelihood-ratio tests between cumulative link mixed models", ja: "累積リンク混合モデル間の尤度比検定" },
  terms: { en: ["ordinal mixed model", "likelihood ratio", "nested models", "model comparison", "clmm"], ja: ["順序混合モデル", "尤度比", "入れ子モデル", "モデル比較", "clmm"] },
  overloads: [{ id: 'sig-01', models: { fits: { kinds: ['clmm', 'clm'], multiple: true } }, example: { data: { dataset: 'ordinal-longitudinal' }, models: { fits: ['clmm', 'clm'] } } }],
};
