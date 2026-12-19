// Synthetic study-level effects, sampling variances, and sample sizes.
export default {
  id: 'generalized-q-studies',
  name: { en: 'Generalized Q interval study data', ja: '一般化 Q 区間の研究データ' },
  description: { en: 'Five synthetic study effects with sampling variances and sample sizes.', ja: '標本分散と標本サイズを持つ5件の合成研究効果量。' },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Five independent synthetic effect estimates with positive sampling variances and sample sizes.',
  checked: '5 rows; all variances and sample sizes are positive; effects include both positive and negative values; clusters are A, B, and C.',
  variables: [{"name":"study_id","type":"text","role":"nominal"},{"name":"y","type":"number","role":"continuous"},{"name":"v","type":"number","role":"continuous"},{"name":"vi","type":"number","role":"continuous"},{"name":"a","type":"integer","role":"continuous"},{"name":"cluster","type":"text","role":"nominal"}],
  rows: [["Study-01",0.12,0.02,0.02,50,"A"],["Study-02",0.24,0.03,0.03,33,"A"],["Study-03",0.05,0.025,0.025,40,"B"],["Study-04",-0.08,0.04,0.04,25,"B"],["Study-05",0.31,0.035,0.035,29,"C"]],
};
