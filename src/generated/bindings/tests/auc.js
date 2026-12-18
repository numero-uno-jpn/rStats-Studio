// rStats.js auc (rstats-ui metadata: tests.json).
export default {
  fn: 'auc',
  area: 'tests',
  category: 'compare',
  title: { en: 'Area under the ROC curve', ja: 'ROC 曲線下面積' },
  terms: {
    en: ['AUC', 'ROC', 'area under curve', 'partial AUC', 'diagnostic accuracy'],
    ja: ['AUC', 'ROC曲線', '曲線下面積', '部分 AUC', '診断精度'],
  },
  overloads: [
    {
      id: 'sig-01',
      models: { curve: ['roc'] },
      example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { curve: 'roc' } },
    }
  ],
};
