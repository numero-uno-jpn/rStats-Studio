// rStats.js pivotWider (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'pivotWider', area: 'descriptive', category: 'describe',
  title: { en: "Reshape data from long to wide", ja: "縦長データを横長に変換" },
  terms: { en: ["pivot wider", "long to wide", "data reshaping", "tidyr", "rows to columns"], ja: ["pivot_wider", "縦長から横長", "データ変形", "tidyr", "行を列に"] },
  overloads: [{ id: 'sig-01', basic: ['options.namesFrom', 'options.valuesFrom', 'options.idCols'], wholeData: true, columns: { 'options.namesFrom': 'name', 'options.valuesFrom': 'name', 'options.idCols': 'names' }, columnKinds: { 'options.idCols': { kind: 'columns' } }, example: { data: { dataset: 'blood-tests-long' }, columns: { 'options.namesFrom': 'name', 'options.valuesFrom': 'value' } } }],
};
