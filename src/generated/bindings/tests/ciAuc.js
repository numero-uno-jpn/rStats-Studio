// rStats.js ciAuc (rstats-ui metadata: tests.json).
export default {
  fn: 'ciAuc',
  area: 'tests',
  category: 'compare',
  title: { en: 'ROC AUC confidence interval', ja: 'ROC AUC の信頼区間' },
  terms: {
    en: ['ROC', 'AUC', 'confidence interval', 'DeLong', 'bootstrap'],
    ja: ['ROC', 'AUC', '信頼区間', 'DeLong法', 'ブートストラップ'],
  },
  overloads: [
    {
      id: 'sig-01',
      models: { curve: ['roc'] },
      example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { curve: 'roc' } },
    }
  ],
};
