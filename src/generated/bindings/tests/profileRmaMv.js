// rStats.js profileRmaMv (rstats-ui metadata: tests-3.json).
export default {
  fn: 'profileRmaMv', area: 'tests', category: 'meta-analysis',
  title: { en: "Profile likelihood for a multivariate meta-analysis model", ja: "多変量メタアナリシスモデルのプロファイル尤度" },
  terms: { en: ["rma.mv", "profile likelihood", "variance components", "correlation", "meta-analysis"], ja: ["rma.mv", "プロファイル尤度", "分散成分", "相関", "メタアナリシス"] },
  overloads: [{ id: 'sig-01', models: { fit: ['rmaMv'] }, example: { data: { dataset: 'meta-analysis-variance-data' }, models: { fit: 'rmaMv' }, values: { 'options.tau2': 1, 'options.xlim': [0, 0.1], 'options.steps': 10 } }}],
};
