// rStats.js diagnosticTests (rstats-ui metadata: tests-1.json).
export default {
  fn: 'diagnosticTests',
  area: 'tests',
  category: 'relationships',
  title: { en: "Diagnostic test accuracy", ja: "診断検査の精度" },
  terms: { en: ["diagnostic accuracy", "sensitivity", "specificity", "predictive values", "likelihood ratios"], ja: ["診断精度", "感度", "特異度", "予測値", "尤度比"] },
  overloads: [{ id: 'sig-01', columns: { table: 'matrix' }, columnKinds: { table: { kind: 'counts', min: 2, max: 2, order: 'events', missing: 'stop' } }, example: { data: { dataset: 'diagnostic-accuracy-table' }, columns: { table: ['disease_present', 'disease_absent'] } } }],
};
