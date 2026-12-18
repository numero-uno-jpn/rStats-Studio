// Synthetic paired-comparison outcomes for Bradley-Terry examples.
export default {
  id: 'paired-comparisons',
  name: { en: 'Synthetic paired comparisons', ja: '合成対比較データ' },
  description: {
    en: 'Sixteen contests among four players, stored as wins for player one and player two in each pair.',
    ja: '4 人のプレイヤーによる16試合を、各対戦の第1・第2プレイヤーの勝数として記録。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Contest pairings and outcomes were written by hand to illustrate Bradley-Terry models; no real players or contests are represented.',
  checked: '16 contests; player1 and player2 are among A, B, C, D and differ within each row; win1 + win2 equals 1 for every row; no missing values.',
  variables: [
    { name: 'player1', type: 'text', role: 'nominal', levels: ['A', 'B', 'C', 'D'] },
    { name: 'player2', type: 'text', role: 'nominal', levels: ['A', 'B', 'C', 'D'] },
    { name: 'win1', type: 'integer', role: 'continuous' },
    { name: 'win2', type: 'integer', role: 'continuous' },
  ],
  rows: [
    ['A', 'B', 1, 0], ['A', 'C', 1, 0], ['A', 'D', 1, 0], ['B', 'C', 1, 0],
    ['B', 'D', 1, 0], ['C', 'D', 1, 0], ['A', 'B', 0, 1], ['A', 'C', 1, 0],
    ['A', 'D', 0, 1], ['B', 'C', 1, 0], ['B', 'D', 1, 0], ['C', 'D', 0, 1],
    ['A', 'B', 1, 0], ['A', 'C', 0, 1], ['B', 'D', 1, 0], ['C', 'D', 1, 0],
  ],
};
