// rStats.js worstErrors (rstats-ui metadata: regression-1.json).
export default {
  fn: 'worstErrors',
  area: 'regression',
  category: 'models',
  title: { en: "Worst relative errors of quasi standard errors", ja: "準標準誤差の最大相対誤差" },
  terms: { en: ["quasi variances", "quasi standard errors", "relative error", "contrast approximation", "Firth"], ja: ["準分散", "準標準誤差", "相対誤差", "対比近似", "Firth"] },
  overloads: [{ id: 'sig-01', models: { qv: ['qvcalc'] }, example: { data: { dataset: 'paired-comparisons' }, models: { qv: 'qvcalc' } } }],
};
