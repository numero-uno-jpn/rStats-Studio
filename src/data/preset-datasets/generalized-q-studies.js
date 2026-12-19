// Synthetic study-level effects, sampling variances, and sample sizes.
export default {
  id: 'generalized-q-studies',
  name: { en: 'Generalized Q interval study data', ja: '一般化 Q 区間の研究データ' },
  description: { en: 'Twenty synthetic study effects with sampling variances, sample sizes, and clusters.', ja: '標本分散と標本サイズを持つ5件の合成研究効果量。' },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Twenty independent synthetic effect estimates with positive sampling variances and sample sizes.',
  checked: '20 rows; all variances and sample sizes are positive; effects span positive values; five clusters each contain four studies.',
  variables: [{"name":"study_id","type":"text","role":"nominal"},{"name":"y","type":"number","role":"continuous"},{"name":"yi","type":"number","role":"continuous"},{"name":"v","type":"number","role":"continuous"},{"name":"vi","type":"number","role":"continuous"},{"name":"a","type":"integer","role":"continuous"},{"name":"cluster","type":"text","role":"nominal"}],
  rows: [["Study-01",0.0425,0.0425,0.012,0.012,25,"C1"],["Study-02",0.0885,0.0885,0.0135,0.0135,30,"C1"],["Study-03",0.1345,0.1345,0.015,0.015,35,"C1"],["Study-04",0.1805,0.1805,0.0165,0.0165,40,"C1"],["Study-05",0.1265,0.1265,0.018,0.018,45,"C2"],["Study-06",0.1725,0.1725,0.0195,0.0195,50,"C2"],["Study-07",0.2185,0.2185,0.021,0.021,55,"C2"],["Study-08",0.2645,0.2645,0.012,0.012,60,"C2"],["Study-09",0.2105,0.2105,0.0135,0.0135,65,"C3"],["Study-10",0.2565,0.2565,0.015,0.015,70,"C3"],["Study-11",0.3025,0.3025,0.0165,0.0165,75,"C3"],["Study-12",0.3485,0.3485,0.018,0.018,80,"C3"],["Study-13",0.2945,0.2945,0.0195,0.0195,25,"C4"],["Study-14",0.3405,0.3405,0.021,0.021,30,"C4"],["Study-15",0.3865,0.3865,0.012,0.012,35,"C4"],["Study-16",0.4325,0.4325,0.0135,0.0135,40,"C4"],["Study-17",0.3785,0.3785,0.015,0.015,45,"C5"],["Study-18",0.4245,0.4245,0.0165,0.0165,50,"C5"],["Study-19",0.4705,0.4705,0.018,0.018,55,"C5"],["Study-20",0.5165,0.5165,0.0195,0.0195,60,"C5"]],
};
