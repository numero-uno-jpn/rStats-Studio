// rStats.js smoothRoc (rstats-ui metadata: tests-4.json).
export default {
  fn: 'smoothRoc', area: 'tests', category: 'relationships',
  title: { en: "Smoothed ROC curve", ja: "平滑化 ROC 曲線" },
  terms: { en: ["smoothed ROC", "binormal smoothing", "kernel density", "AUC", "sensitivity specificity"], ja: ["平滑化ROC", "二正規平滑化", "カーネル密度", "AUC", "感度・特異度"] },
  overloads: [{ id: 'sig-01', more: ['options.n'], models: { curve: ['roc'] }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { curve: 'roc' } }}],
};
