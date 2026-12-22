// rStats.js survregPredict (rstats-ui metadata: tests-4.json).
export default {
  fn: 'survregPredict', area: 'tests', category: 'survival',
  title: { en: "Predictions from a parametric survival model", ja: "パラメトリック生存モデルの予測" },
  terms: { en: ["survreg", "survival prediction", "quantiles", "linear predictor", "new covariates"], ja: ["survreg", "生存予測", "分位点", "線形予測子", "新しい共変量"] },
  overloads: [{ id: 'sig-01', models: { fit: ['survreg'] }, columns: { 'options.newX': 'matrix' }, columnKinds: { 'options.newX': { kind: 'modelColumns', order: 'model' } }, example: { data: { sample: 'survival-cohort' }, models: { fit: 'survreg' }, values: { 'options.type': 'response', 'options.p': [0.25, 0.5, 0.75] } }}],
};
