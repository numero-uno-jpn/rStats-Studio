// Synthetic square win-count table for countsToBinomial.
export default {
  id: 'paired-comparison-counts',
  name: {
    en: 'Synthetic paired-comparison win counts',
    ja: '合成対比較勝数表',
    zh: '4 名选手的胜场表（合成数据）',
    ko: '선수 4명의 승수표 (합성 데이터)',
    es: 'Tabla de victorias de cuatro jugadores (datos sintéticos)',
    de: 'Siegtabelle von vier Spielern (synthetische Daten)',
    fr: 'Tableau des victoires de quatre joueurs (données synthétiques)',
    'pt-BR': 'Tabela de vitórias de quatro jogadores (dados sintéticos)',
  },
  description: {
    en: 'A four-player square table of wins: rows are winners and columns are opponents who lost.',
    ja: '4 人の対比較勝数を示す正方表。行が勝者、列が敗者で、各ペアの対戦数は10。',
    zh: '4 名选手互相对阵的胜场数：行为胜者，列为败者。',
    ko: '선수 4명이 서로 이긴 횟수. 행이 승자, 열이 패자.',
    es: 'Victorias entre cuatro jugadores: las filas son los ganadores y las columnas, los perdedores.',
    de: 'Siege unter vier Spielern: Zeilen sind die Gewinner, Spalten die Verlierer.',
    fr: 'Victoires entre quatre joueurs : les lignes sont les gagnants, les colonnes les perdants.',
    'pt-BR': 'Vitórias entre quatro jogadores: as linhas são os vencedores e as colunas, os perdedores.',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'The six pairwise outcomes were specified by hand as plausible nonnegative integer counts; no real players or contests are represented.',
  checked: 'The table is 4 × 4, all entries are nonnegative integers, the diagonal is zero, and there are no missing values. For each of the six unordered pairs, the two opposing cells sum to 10, giving 60 contests in total. Row/column order is a, b, c, d.',
  variables: [
    { name: 'a', type: 'integer', role: 'continuous' },
    { name: 'b', type: 'integer', role: 'continuous' },
    { name: 'c', type: 'integer', role: 'continuous' },
    { name: 'd', type: 'integer', role: 'continuous' },
  ],
  rows: [
    [0, 8, 6, 7],
    [2, 0, 5, 6],
    [4, 5, 0, 3],
    [3, 4, 7, 0],
  ],
};
