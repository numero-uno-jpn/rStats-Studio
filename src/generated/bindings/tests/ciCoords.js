// rStats.js ciCoords (rstats-ui metadata: tests.json).
export default {
  fn: 'ciCoords',
  area: 'tests',
  category: 'compare',
  title: { en: 'ROC coordinates confidence intervals', ja: 'ROC 座標の信頼区間' },
  terms: {
    en: ['ROC', 'threshold', 'sensitivity', 'specificity', 'bootstrap confidence interval'],
    ja: ['ROC曲線', '閾値', '感度', '特異度', 'ブートストラップ信頼区間'],
  },
  overloads: [
    {
      id: 'sig-01',
      models: { curve: ['roc'] },
      example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { curve: 'roc' }, values: { x: 'best' } },
    }
  ],
};
