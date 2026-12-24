// rStats.js pivotLonger (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'pivotLonger', area: 'descriptive', category: 'describe',
  title: { en: "Reshape data from wide to long", ja: "横長データを縦長に変換" },
  terms: { en: ["pivot longer", "wide to long", "data reshaping", "tidyr", "columns to rows"], ja: ["pivot_longer", "横長から縦長", "データ変形", "tidyr", "列を行に"] },
  overloads: [{ id: 'sig-01', wholeData: true, columns: { 'options.cols': 'names' }, columnKinds: { 'options.cols': { kind: 'columns', order: 'output' } }, hidden: ['options.namesTransform', 'options.onWarning'], example: { data: { sample: 'palmer-penguins' }, columns: { 'options.cols': ['bill_length_mm', 'bill_depth_mm'] }, values: { 'options.namesTo': 'measurement', 'options.valuesTo': 'value' } }}],
};
