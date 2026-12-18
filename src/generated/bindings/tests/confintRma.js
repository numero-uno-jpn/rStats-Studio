// rStats.js confintRma (rstats-ui metadata: tests.json).
export default {
  fn: 'confintRma',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: 'Meta-analysis heterogeneity confidence intervals', ja: 'メタ分析の異質性の信頼区間' },
  terms: {
    en: ['meta-analysis', 'heterogeneity', 'tau squared', 'confidence interval', 'metafor'],
    ja: ['メタアナリシス', '異質性', 'tau二乗', '信頼区間', 'metafor'],
  },
  overloads: [
    {
      id: 'sig-01',
      models: { object: ['rma'] },
      example: { data: { dataset: 'meta-analysis-variance-data' }, models: { object: 'rma' } },
    }
  ],
};
