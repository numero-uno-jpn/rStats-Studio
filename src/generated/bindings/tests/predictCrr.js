// rStats.js predictCrr (rstats-ui metadata: tests-3.json).
export default {
  fn: 'predictCrr', area: 'tests', category: 'survival',
  title: { en: "Predicted cumulative incidence from a Fine–Gray model", ja: "Fine–Gray モデルの累積発生率予測" },
  terms: { en: ["Fine Gray", "competing risks", "cumulative incidence", "prediction", "covariates"], ja: ["Fine–Gray", "競合リスク", "累積発生率", "予測", "共変量"] },
  overloads: [{ id: 'sig-01', models: { fit: ['crr'] }, columns: { cov1: 'matrix', cov2: 'matrix' }, columnKinds: { cov1: { kind: 'modelColumns', order: 'model' }, cov2: { kind: 'modelColumns', order: 'model' } }, example: { data: { dataset: 'competing-risks-cohort' }, models: { fit: 'crr' }, columns: { cov1: ['treatment_score', 'age_years'] } }}],
};
