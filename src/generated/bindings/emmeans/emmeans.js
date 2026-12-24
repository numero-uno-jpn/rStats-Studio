// rStats.js emmeans (rstats-ui metadata: emmeans.json). Sample binding for docs/rstats-ui/CHATGPT_BRIEF.md.
export default {
  fn: 'emmeans',
  area: 'emmeans',
  category: 'models',
  title: { en: 'Estimated marginal means', ja: '推定周辺平均' },
  terms: {
    en: ['emmeans', 'marginal means', 'least squares means', 'adjusted means', 'post hoc'],
    ja: ['推定周辺平均', '調整平均', '最小二乗平均', '多重比較'],
  },
  fits: true,
  overloads: [
    {
      id: 'sig-03', more: ['options.df', 'options.sigma'],
      label: { en: 'Means of a fitted model', ja: '当てはめたモデルの平均' },
      models: { object: ['lm', 'aov', 'glm', 'manova', 'lmer', 'glmer', 'clm', 'clmm', 'polr', 'coxph', 'coxme', 'emmprep', 'refGrid', 'emmeans', 'emtrends', 'contrast', 'pairs', 'regrid'] },
      columns: { specs: 'names', 'options.by': 'names', 'options.nuisance': 'names' }, columnKinds: { specs: { kind: 'terms' }, 'options.by': { kind: 'terms' }, 'options.nuisance': { kind: 'terms' } },
      hidden: ['options.at', 'options.multLevs', 'options.counterfactuals', 'options.nesting'],
      example: { label: { en: 'Mean body mass by species, from linear model', ja: '線形モデルから種ごとの体重の平均' }, data: { sample: 'palmer-penguins' }, models: { object: 'lm' }, columns: { specs: ['species'] } },
    },
  ],
};
