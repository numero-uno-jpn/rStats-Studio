// Synthetic study-level effects, sampling variances, and sample sizes.
export default {
  id: 'generalized-q-studies',
  name: {
    en: 'Generalized Q interval study data',
    ja: '一般化 Q 区間の研究データ',
    zh: '20 项研究的效应量（合成数据）',
    ko: '연구 20건의 효과크기 (합성 데이터)',
    es: 'Efectos de 20 estudios (datos sintéticos)',
    de: 'Effekte aus 20 Studien (synthetische Daten)',
    fr: 'Effets de 20 études (données synthétiques)',
    'pt-BR': 'Efeitos de 20 estudos (dados sintéticos)',
  },
  description: {
    en: 'Twenty synthetic study effects with sampling variances, sample sizes, and clusters.',
    ja: '合成した 20 件の研究結果の、効果量、標本分散、研究のまとまり。',
    zh: '20 个虚构研究结果的效应量、抽样方差和所属的组。',
    ko: '가상 연구 결과 20건의 효과크기, 표본분산, 속한 묶음.',
    es: '20 resultados ficticios de estudios con su efecto, varianza muestral y grupo de estudios.',
    de: '20 fiktive Studienergebnisse mit Effekt, Stichprobenvarianz und Studiengruppe.',
    fr: '20 résultats d’études fictifs avec effet, variance d’échantillonnage et groupe d’études.',
    'pt-BR': '20 resultados fictícios de estudos com efeito, variância amostral e grupo de estudos.',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Twenty independent synthetic effect estimates with positive sampling variances and sample sizes.',
  checked: '20 rows; all variances and sample sizes are positive; effects span positive values; five clusters each contain four studies.',
  variables: [{"name":"study_id","type":"text","role":"nominal"},{"name":"y","type":"number","role":"continuous"},{"name":"yi","type":"number","role":"continuous"},{"name":"v","type":"number","role":"continuous"},{"name":"vi","type":"number","role":"continuous"},{"name":"a","type":"integer","role":"continuous"},{"name":"cluster","type":"text","role":"nominal"}],
  rows: [["Study-01",0.0425,0.0425,0.012,0.012,25,"C1"],["Study-02",0.0885,0.0885,0.0135,0.0135,30,"C1"],["Study-03",0.1345,0.1345,0.015,0.015,35,"C1"],["Study-04",0.1805,0.1805,0.0165,0.0165,40,"C1"],["Study-05",0.1265,0.1265,0.018,0.018,45,"C2"],["Study-06",0.1725,0.1725,0.0195,0.0195,50,"C2"],["Study-07",0.2185,0.2185,0.021,0.021,55,"C2"],["Study-08",0.2645,0.2645,0.012,0.012,60,"C2"],["Study-09",0.2105,0.2105,0.0135,0.0135,65,"C3"],["Study-10",0.2565,0.2565,0.015,0.015,70,"C3"],["Study-11",0.3025,0.3025,0.0165,0.0165,75,"C3"],["Study-12",0.3485,0.3485,0.018,0.018,80,"C3"],["Study-13",0.2945,0.2945,0.0195,0.0195,25,"C4"],["Study-14",0.3405,0.3405,0.021,0.021,30,"C4"],["Study-15",0.3865,0.3865,0.012,0.012,35,"C4"],["Study-16",0.4325,0.4325,0.0135,0.0135,40,"C4"],["Study-17",0.3785,0.3785,0.015,0.015,45,"C5"],["Study-18",0.4245,0.4245,0.0165,0.0165,50,"C5"],["Study-19",0.4705,0.4705,0.018,0.018,55,"C5"],["Study-20",0.5165,0.5165,0.0195,0.0195,60,"C5"]],
};
