// rStats.js sampleInt (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'sampleInt', area: 'distributions', category: 'describe',
  title: { en: "Random sample of integers", ja: "整数の無作為抽出" },
  terms: { en: ["random integer sample","sample.int","uniform sampling","sampling with replacement","sampling weights"], ja: ["整数の無作為抽出","sample.int","一様抽出","復元抽出","抽出確率"] },
  overloads: [{ id: 'sig-01', columns: { 'options.prob': 'values' }, example: { values: { n: 10, 'options.size': 4, 'options.replace': false } } }],
};
