// rStats.js replications (rstats-ui metadata: regression-1.json).
export default {
  fn: 'replications',
  area: 'regression',
  category: 'describe',
  title: { en: "Replication counts for formula terms", ja: "式の項の反復数" },
  terms: { en: ["replications", "factor combinations", "cell counts", "balanced design", "factorial design"], ja: ["反復数", "因子組合せ", "セル度数", "均衡デザイン", "要因計画"] },
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: '~ {group}', slots: { group: { role: 'group', multiple: true, kind: 'dimensions', label: { en: 'Factors', ja: '因子' } } } }, example: { data: { sample: 'student-performance' }, slots: { group: ['school', 'sex', 'address'] } }}],
};
