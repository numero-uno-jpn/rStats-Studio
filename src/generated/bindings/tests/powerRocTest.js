// rStats.js powerRocTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'powerRocTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Power and sample size for ROC AUC tests", ja: "ROC AUC 検定の検出力と標本サイズ" },
  terms: { en: ["ROC AUC", "power analysis", "sample size", "Obuchowski", "paired ROC curves", "unpaired ROC curves"], ja: ["ROC AUC", "検出力分析", "標本サイズ", "Obuchowski", "対応ROC曲線", "非対応ROC曲線"] },
  overloads: [
    { id: 'sig-01', solves: [['options.ncases', 'options.ncontrols'], ['options.power'], ['options.auc']], label: { en: 'Enter design parameters', ja: 'デザインのパラメータを入力' }  , example: { values: { 'options.auc': 0.75, 'options.ncontrols': 120, 'options.ncases': 80, 'options.sigLevel': 0.05 } }},
    { id: 'sig-02', label: { en: 'One observed ROC curve', ja: '観測 ROC 曲線 1 本' }, models: { curve: ['roc'] }  , example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { curve: 'roc' } }},
    { id: 'sig-03', label: { en: 'Compare two observed ROC curves', ja: '観測 ROC 曲線 2 本を比較' }, models: { roc1: ['roc'], roc2: ['roc'] }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { roc1: 'roc', roc2: { fn: 'roc', columns: { response: 'Diagnosis', predictor: 'texture1' } } } } },
  ],
};
