// Synthetic paired-comparison outcomes for Bradley-Terry examples.
export default {
  id: 'paired-comparisons',
  name: {
    en: 'Synthetic paired comparisons',
    ja: '合成対比較データ',
    zh: '4 名选手的比赛结果（合成数据）',
    ko: '선수 4명의 경기 결과 (합성 데이터)',
    es: 'Partidas entre cuatro jugadores (datos sintéticos)',
    de: 'Partien zwischen vier Spielern (synthetische Daten)',
    fr: 'Matchs entre quatre joueurs (données synthétiques)',
    'pt-BR': 'Partidas entre quatro jogadores (dados sintéticos)',
  },
  description: {
    en: 'Sixteen contests among four players, stored as wins for player one and player two in each pair.',
    ja: '4 人のプレイヤーによる16試合を、各対戦の第1・第2プレイヤーの勝数として記録。',
    zh: '4 名选手的 16 场比赛，记录每组对阵双方各赢多少场。',
    ko: '선수 4명의 경기 16번. 대진마다 양쪽이 이긴 횟수를 기록.',
    es: '16 partidas entre cuatro jugadores, con las victorias de cada uno en cada pareja.',
    de: '16 Partien zwischen vier Spielern, mit den Siegen beider Seiten je Paarung.',
    fr: '16 matchs entre quatre joueurs, avec les victoires de chacun dans chaque paire.',
    'pt-BR': '16 partidas entre quatro jogadores, com as vitórias de cada um em cada dupla.',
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
