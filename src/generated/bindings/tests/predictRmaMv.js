// rStats.js predictRmaMv (rstats-ui metadata: tests-3.json).
export default {
  fn: 'predictRmaMv', area: 'tests', category: 'meta-analysis',
  title: { en: "Predictions from a multivariate meta-analysis model", ja: "多変量メタアナリシスモデルの予測" },
  terms: { en: ["multivariate meta-analysis", "rma.mv", "predictions", "prediction intervals", "moderators"], ja: ["多変量メタアナリシス", "rma.mv", "予測", "予測区間", "モデレーター"] },
  overloads: [{ id: 'sig-01', models: { fit: ['rmaMv'] }, columns: { 'options.newmods': 'matrix' }, columnKinds: { 'options.newmods': { kind: 'modelColumns', order: 'model' } }, example: { data: { dataset: 'meta-analysis-variance-data' }, models: { fit: 'rmaMv' } }}],
};
