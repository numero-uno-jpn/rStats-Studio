// rStats.js netposet (rstats-ui metadata: tests-3.json).
export default {
  fn: 'netposet',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: "Partial order of treatments across outcomes", ja: "複数アウトカムにわたる治療の半順序" },
  terms: { en: ["network meta-analysis", "partial order", "treatment ranking", "multiple outcomes", "dominance"], ja: ["ネットワークメタアナリシス", "半順序", "治療順位", "複数アウトカム", "優越関係"] },
  overloads: [{ id: 'sig-01', columns: { P: 'matrix' }, columnKinds: { P: { kind: 'scores' } }  , example: { data: { dataset: 'treatment-rankings' }, columns: { P: ['outcome_a', 'outcome_b', 'outcome_c'] } }}],
};
