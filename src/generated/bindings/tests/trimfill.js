// rStats.js trimfill (rstats-ui metadata: tests-4.json).
export default {
  fn: 'trimfill', area: 'tests', category: 'meta-analysis',
  title: { en: "Trim-and-fill analysis of funnel plot asymmetry", ja: "ファンネルプロット非対称性の trim-and-fill 分析" },
  terms: { en: ["trim and fill", "funnel plot", "publication bias", "missing studies", "meta-analysis"], ja: ["trim-and-fill", "ファンネルプロット", "出版バイアス", "欠落研究", "メタアナリシス"] },
  overloads: [{ id: 'sig-01', models: { m: ['metabin', 'metacont', 'metacor', 'metagen', 'metainc', 'metamean', 'metaprop', 'metarate'] }, example: { data: { builtin: 'meta-binary' }, models: { m: 'metabin' } }}],
};
