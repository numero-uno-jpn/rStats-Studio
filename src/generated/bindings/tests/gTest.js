// rStats.js gTest (rstats-ui metadata: tests-2.json).
export default {
  fn: 'gTest',
  area: 'tests',
  category: 'relationships',
  title: { en: "Likelihood-ratio G test", ja: "尤度比 G 検定" },
  terms: { en: ["G test", "likelihood ratio", "contingency table", "independence", "goodness of fit"], ja: ["G検定", "尤度比", "分割表", "独立性", "適合度"] },
  overloads: [
    { id: 'sig-01', basic: ['options.p'], label: { en: 'Observed values', ja: '観測値' }, columns: { x: 'values' }, example: { data: { builtin: 'meta-binary' }, columns: { x: 'Treatment events' } }},
    { id: 'sig-01', key: 'table', label: { en: 'Contingency table', ja: '分割表' }, columns: { x: 'matrix' }, columnKinds: { x: { kind: 'counts', missing: 'stop' } }, example: { data: { dataset: 'independent-proportion-table' }, columns: { x: ['events', 'non_events'] } }},
  ],
};
