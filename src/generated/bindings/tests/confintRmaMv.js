// rStats.js confintRmaMv (rstats-ui metadata: tests.json).
export default {
  fn: 'confintRmaMv',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: 'Multivariate meta-analysis confidence intervals', ja: '多変量メタ分析の信頼区間' },
  terms: {
    en: ['multivariate meta-analysis', 'profile likelihood', 'variance components', 'confidence interval'],
    ja: ['多変量メタアナリシス', 'プロファイル尤度', '分散成分', '信頼区間'],
  },
  overloads: [
    {
      id: 'sig-01',
      models: { fit: ['rmaMv'] },
      example: { data: { dataset: 'meta-analysis-variance-data' }, models: { fit: 'rmaMv' } },
    }
  ],
};
