// rStats.js robustRma (rstats-ui metadata: tests-4.json).
export default {
  fn: 'robustRma', area: 'tests', category: 'meta-analysis',
  title: { en: "Cluster-robust inference for meta-analysis models", ja: "メタアナリシスモデルのクラスタ頑健推測" },
  terms: { en: ["cluster robust", "robust variance estimation", "CR1", "CR2", "meta-regression"], ja: ["クラスタ頑健", "頑健分散推定", "CR1", "CR2", "メタ回帰"] },
  fits: true,
  overloads: [{ id: 'sig-01', models: { fit: ['rma', 'rmaMv'] }, columns: { cluster: 'values' }, example: { data: { dataset: 'meta-analysis-variance-data' }, models: { fit: 'rmaMv' }, columns: { cluster: 'study_id' } }}],
};
