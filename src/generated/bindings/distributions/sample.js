// rStats.js sample (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'sample', area: 'distributions', category: 'describe',
  title: { en: "Random sample from an array", ja: "配列からの無作為抽出" },
  terms: { en: ["random sample","sampling without replacement","sampling with replacement","sampling weights","array sampling"], ja: ["無作為抽出","非復元抽出","復元抽出","抽出確率","配列サンプリング"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', 'options.prob': 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'bill_length_mm' }, values: { 'options.size': 5, 'options.replace': false } } }],
};
