// rStats.js metarate (rstats-ui metadata: tests-3.json).
export default {
  fn: 'metarate', area: 'tests', category: 'meta-analysis',
  title: { en: "Meta-analysis of single incidence rates", ja: "単一発生率のメタアナリシス" },
  terms: { en: ["meta-analysis", "incidence rate", "person time", "rate ratio", "event count"], ja: ["メタアナリシス", "発生率", "人時間", "発生率比", "イベント数"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { event: 'values', time: 'values', 'options.studlab': 'values' }, example: { data: { builtin: 'meta-binary' }, columns: { event: 'Group 1 events', time: 'Group 1 person-time' } }}],
};
