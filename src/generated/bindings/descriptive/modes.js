// rStats.js modes (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'modes', area: 'descriptive', category: 'describe',
  title: { en: "Most frequent values and their frequency", ja: "最頻値とその度数" },
  terms: { en: ["mode", "most frequent value", "frequency", "multiple modes", "distribution"], ja: ["最頻値", "最頻値の度数", "頻度", "複数最頻値", "分布"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'student-performance' }, columns: { x: 'G3' } } }],
};
