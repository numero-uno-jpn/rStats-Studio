// rStats.js survregResiduals (rstats-ui metadata: tests-4.json).
export default {
  fn: 'survregResiduals', area: 'tests', category: 'survival',
  title: { en: "Residuals from a parametric survival model", ja: "パラメトリック生存モデルの残差" },
  terms: { en: ["survreg", "survival regression", "residuals", "response residuals", "diagnostics"], ja: ["survreg", "生存回帰", "残差", "応答残差", "診断"] },
  overloads: [{ id: 'sig-01', models: { fit: ['survreg'] }, example: { data: { sample: 'survival-cohort' }, models: { fit: 'survreg' } }}],
};
