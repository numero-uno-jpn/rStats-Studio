// rStats.js profileRmaMv (rstats-ui metadata: tests-3.json).
export default {
  fn: 'profileRmaMv', area: 'tests', category: 'meta-analysis',
  title: { en: "Profile likelihood for a multivariate meta-analysis model", ja: "多変量メタアナリシスモデルのプロファイル尤度" },
  terms: { en: ["rma.mv", "profile likelihood", "variance components", "correlation", "meta-analysis"], ja: ["rma.mv", "プロファイル尤度", "分散成分", "相関", "メタアナリシス"] },
  overloads: [{ id: 'sig-01', models: { fit: ['rmaMv'] }, example: { data: { dataset: 'generalized-q-studies' }, models: { fit: { fn: 'rmaMv', overload: 'variances', columns: { yi: 'yi', V: 'vi', 'options.slab': 'study_id' }, values: { 'options.random': '~ 1 | study_id' } } }, values: { 'options.sigma2': 1 } } }],
};
