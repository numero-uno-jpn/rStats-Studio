// rStats.js metabias (rstats-ui metadata: tests-2.json).
export default {
  fn: 'metabias', area: 'tests', category: 'meta-analysis',
  title: { en: "Tests for funnel plot asymmetry", ja: "ファンネルプロットの非対称性検定" },
  terms: { en: ["publication bias", "funnel plot", "Egger test", "Begg test", "Harbord test", "Peters test"], ja: ["出版バイアス", "ファンネルプロット", "Egger検定", "Begg検定", "Harbord検定", "Peters検定"] },
  overloads: [{ id: 'sig-01', models: { m: ['metabin', 'metacont', 'metacor', 'metagen', 'metainc', 'metamean', 'metaprop', 'metarate'] }, columns: { 'options.counts.e1': 'values', 'options.counts.n1': 'values', 'options.counts.e2': 'values', 'options.counts.n2': 'values' }, example: { data: { builtin: 'meta-binary' }, models: { m: 'metabin' }, columns: { 'options.counts.e1': 'Treatment events', 'options.counts.n1': 'Treatment total', 'options.counts.e2': 'Control events', 'options.counts.n2': 'Control total' }, values: { 'options.method': 'Harbord' } } }],
};
