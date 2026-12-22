// rStats.js btm (rstats-ui metadata: regression-1.json).
export default {
  fn: 'btm', area: 'regression', category: 'models',
  title: { en: "Bradley–Terry model for paired comparisons", ja: "対比較の Bradley–Terry モデル" },
  terms: { en: ["Bradley Terry", "paired comparisons", "win loss data", "player abilities", "logistic model"], ja: ["Bradley–Terry", "対比較", "勝敗データ", "プレイヤー能力", "ロジスティックモデル"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { 'options.outcome': 'names', 'options.player1': 'name', 'options.player2': 'name' }, columnKinds: { 'options.outcome': { kind: 'wins', min: 2, max: 2, order: 'wins' } }, example: { data: { dataset: 'paired-comparisons' }, columns: { 'options.outcome': ['win1', 'win2'], 'options.player1': 'player1', 'options.player2': 'player2' } }}],
};
