// rStats.js seContrast (rstats-ui metadata: regression-1.json).
export default {
  fn: 'seContrast',
  area: 'regression',
  category: 'models',
  title: { en: "Standard error of a contrast", ja: "対比の標準誤差" },
  terms: { en: ["contrast standard error", "hat matrix", "linear model", "ANOVA", "contrast vectors"], ja: ["対比の標準誤差", "ハット行列", "線形モデル", "分散分析", "対比ベクトル"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm', 'aov'] }, columns: { contrast: 'matrix' }, columnKinds: { contrast: { kind: 'contrasts' } }, example: { data: { dataset: 'mediation-regression-demo' }, models: { fit: 'lm' }, columns: { contrast: ['contrast_intercept', 'contrast_bill_length', 'contrast_flipper', 'contrast_species_chinstrap', 'contrast_species_gentoo'] } } }],
};
