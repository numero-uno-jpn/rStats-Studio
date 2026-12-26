// rStats.js covRoc (rstats-ui metadata: tests.json).
export default {
  fn: 'covRoc',
  area: 'tests',
  category: 'relationships',
  title: { en: 'Covariance of paired ROC areas', ja: '対応のある ROC 曲線下面積の共分散' },
  terms: {
    en: ['ROC', 'covariance', 'paired curves', 'DeLong', 'Obuchowski'],
    ja: ['ROC曲線', '共分散', '対応のある曲線', 'DeLong法', 'Obuchowski法'],
  },
  overloads: [
    {
      id: 'sig-01',
      models: { roc1: ['roc'], roc2: ['roc'] },
      example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { roc1: 'roc', roc2: { fn: 'roc', columns: { response: 'Diagnosis', predictor: 'texture1' } } } },
    }
  ],
};
