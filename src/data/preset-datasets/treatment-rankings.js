// Synthetic treatment ranking scores across three outcomes for partial-order examples.
export default {
  id: 'treatment-rankings',
  name: {
    en: 'Treatment ranking scores across outcomes',
    ja: '複数アウトカムの治療順位スコア',
    zh: '各治疗在多项结局上的排名得分',
    ko: '여러 결과에 대한 치료 순위 점수',
    es: 'Puntuaciones de tratamientos en varios resultados',
    de: 'Rangwerte von Behandlungen für mehrere Endpunkte',
    fr: 'Scores de classement de traitements sur plusieurs critères',
    'pt-BR': 'Pontuações de tratamentos em vários desfechos',
  },
  description: {
    en: 'Four treatments scored on three outcomes; each score is between zero and one.',
    ja: '4 つの治療を 3 つのアウトカムで評価した 0〜1 の順位スコア。',
    zh: '4 种治疗在 3 项结局上的得分，均在 0 到 1 之间。',
    ko: '치료 4가지를 결과 3가지로 매긴 0부터 1까지의 점수.',
    es: 'Cuatro tratamientos puntuados en tres resultados, de cero a uno.',
    de: 'Vier Behandlungen, für drei Endpunkte mit Werten von null bis eins bewertet.',
    fr: 'Quatre traitements notés sur trois critères, de zéro à un.',
    'pt-BR': 'Quatro tratamentos pontuados em três desfechos, de zero a um.',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'The twelve treatment-outcome scores were written by hand to illustrate trade-offs across outcomes; no real treatment or clinical data are represented.',
  checked: '4 treatment rows and 3 outcome columns; every score is finite and in [0, 1]. The score profiles cross, so no single treatment dominates all others.',
  variables: [
    { name: 'outcome_a', type: 'number', role: 'continuous' },
    { name: 'outcome_b', type: 'number', role: 'continuous' },
    { name: 'outcome_c', type: 'number', role: 'continuous' },
  ],
  rows: [[0.82, 0.65, 0.75], [0.75, 0.80, 0.60], [0.60, 0.72, 0.90], [0.55, 0.58, 0.68]],
};
