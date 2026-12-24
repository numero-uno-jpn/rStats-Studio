// rStats.js regtest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'regtest', area: 'tests', category: 'meta-analysis',
  title: { en: "Regression test for funnel plot asymmetry", ja: "ファンネルプロット非対称性の回帰検定" },
  terms: { en: ["Egger test", "regression test", "funnel plot", "publication bias", "meta-analysis"], ja: ["Egger検定", "回帰検定", "ファンネルプロット", "出版バイアス", "メタアナリシス"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Study estimates', ja: '研究ごとの効果量' }, columns: { x: 'values', viOrOptions: 'values', 'maybeOptions.ni': 'values' }, example: { data: { dataset: 'generalized-q-studies' }, columns: { x: 'yi', viOrOptions: 'vi' } } },
    { id: 'sig-01', key: 'fit', hidden: ['viOrOptions'], label: { en: 'Fitted meta-analysis', ja: '当てはめ済みメタ解析' }, models: { x: ['rma'] }, example: { data: { dataset: 'generalized-q-studies' }, models: { x: 'rma' } } },
  ],
};
