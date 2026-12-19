// rStats.js btAbilities (rstats-ui metadata: regression-1.json).
export default {
  fn: 'btAbilities', area: 'regression', category: 'models',
  title: { en: "Player abilities from a Bradley–Terry model", ja: "Bradley–Terry モデルのプレイヤー能力" },
  terms: { en: ["Bradley Terry", "paired comparisons", "player abilities", "ranking", "win probabilities"], ja: ["Bradley–Terry", "対比較", "プレイヤー能力", "順位", "勝率"] },
  overloads: [{ id: 'sig-01', models: { fit: ['btm'] }, example: { data: { dataset: 'paired-comparisons' }, models: { fit: 'btm' }, columns: { 'options.outcome': ['win1', 'win2'], 'options.player1': 'player1', 'options.player2': 'player2' } }}],
};
