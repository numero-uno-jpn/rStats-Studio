// rStats.js coords (rstats-ui metadata: tests.json).
export default {
  fn: 'coords',
  area: 'tests',
  category: 'compare',
  title: { en: 'ROC curve coordinates', ja: 'ROC 曲線の座標' },
  terms: {
    en: ['ROC', 'coordinates', 'threshold', 'sensitivity', 'specificity', 'Youden index'],
    ja: ['ROC曲線', '座標', '閾値', '感度', '特異度', 'Youden指数'],
  },
  overloads: [
    {
      id: 'sig-01',
      models: { curve: ['roc'] },
      example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { curve: 'roc' } },
    }
  ],
};
