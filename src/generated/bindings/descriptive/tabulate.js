// rStats.js tabulate (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'tabulate', area: 'descriptive', category: 'describe',
  title: { en: "Tabulate integer frequencies", ja: "整数度数の集計" },
  terms: { en: ["tabulate", "integer frequencies", "bin counts", "frequency vector", "counts"], ja: ["tabulate", "整数度数", "階級度数", "度数ベクトル", "カウント"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Set number of bins directly', ja: 'ビン数を直接指定' }, columns: { bin: 'values' }, example: { values: { bin: [1, 2, 2, 3, 3, 3, 4, 4], nbins: 4 } } },
    { id: 'sig-02', label: { en: 'Set number of bins in options', ja: 'オプションでビン数を指定' }, columns: { bin: 'values' }, example: { values: { bin: [1, 2, 2, 3, 3, 3, 4, 4], 'options.nbins': 4 } } },
  ],
};
