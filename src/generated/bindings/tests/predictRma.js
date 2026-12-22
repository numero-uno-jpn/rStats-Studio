// rStats.js predictRma (rstats-ui metadata: tests-3.json).
export default {
  fn: 'predictRma', area: 'tests', category: 'meta-analysis',
  title: { en: "Predictions from a meta-analysis model", ja: "メタアナリシスモデルの予測" },
  terms: { en: ["meta-analysis", "meta-regression", "predicted effect", "prediction interval", "moderators"], ja: ["メタアナリシス", "メタ回帰", "予測効果", "予測区間", "モデレーター"] },
  overloads: [{ id: 'sig-01', models: { object: ['rma', 'metareg'] }, columns: { 'options.newmods': 'matrix' }, columnKinds: { 'options.newmods': { kind: 'modelColumns', order: 'model' } }, example: { data: { builtin: 'meta-regression' }, models: { object: 'metareg' }, columns: { 'options.newmods': ['Moderator'] } }}],
};
