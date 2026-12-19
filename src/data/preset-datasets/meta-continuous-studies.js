// Synthetic study-level continuous outcomes and correlations for meta-analysis examples.
export default {
  id: 'meta-continuous-studies',
  name: { en: 'Continuous outcomes and correlations by study', ja: '研究別の連続アウトカムと相関' },
  description: {
    en: 'Eight synthetic studies with two-group means and standard deviations, plus a separate correlation and sample size for each study.',
    ja: '8 件の合成研究について、2 群の平均・標準偏差と、各研究の別の相関係数・標本サイズを収録。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'All eight study summaries were written by hand. Group sample sizes and standard deviations are positive; group means are positive; correlations are strictly between -1 and 1.',
  checked: '8 studies; n1 and n2 are integers from 80 to 150; sd1 and sd2 are positive; mean1 and mean2 are finite positive values. All correlations are between 0.15 and 0.55 and n_cor is at least 70. No missing values.',
  variables: [
    { name: 'study_id', type: 'text', role: 'nominal' },
    { name: 'n1', type: 'integer', role: 'continuous' },
    { name: 'mean1', type: 'number', role: 'continuous' },
    { name: 'sd1', type: 'number', role: 'continuous' },
    { name: 'n2', type: 'integer', role: 'continuous' },
    { name: 'mean2', type: 'number', role: 'continuous' },
    { name: 'sd2', type: 'number', role: 'continuous' },
    { name: 'correlation', type: 'number', role: 'continuous' },
    { name: 'n_cor', type: 'integer', role: 'continuous' },
  ],
  rows: [
    ['Study-01', 100, 12.1, 2.8, 102, 13.0, 2.9, 0.32, 90],
    ['Study-02', 120, 11.4, 2.5, 118, 12.2, 2.7, 0.41, 110],
    ['Study-03', 95, 13.2, 3.0, 98, 13.8, 3.1, 0.27, 85],
    ['Study-04', 140, 10.8, 2.4, 138, 11.6, 2.6, 0.48, 130],
    ['Study-05', 110, 14.0, 3.2, 112, 14.7, 3.0, 0.36, 100],
    ['Study-06', 80, 12.8, 2.6, 84, 13.5, 2.8, 0.22, 75],
    ['Study-07', 150, 11.7, 2.7, 148, 12.4, 2.9, 0.55, 145],
    ['Study-08', 105, 13.5, 3.1, 108, 14.1, 3.2, 0.19, 95],
  ],
};
