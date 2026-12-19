// Synthetic proportions for beta-regression examples; all responses are strictly inside (0, 1).
export default {
  id: 'beta-proportions',
  name: { en: 'Synthetic proportions for beta regression', ja: 'ベータ回帰用の合成比率データ' },
  description: {
    en: 'Twenty-four independent observations with a continuous predictor, a binary group, and proportions between zero and one.',
    ja: '連続説明変数・二値群・0と1の間の比率を持つ独立24観測。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'All proportions and predictors were written by hand to illustrate beta regression; no real rates or study data are represented.',
  checked: '24 rows; every proportion is strictly between 0 and 1; x is finite; group has two levels with 12 rows each; no missing values.',
  variables: [
    { name: 'proportion', type: 'number', role: 'continuous' },
    { name: 'x', type: 'number', role: 'continuous' },
    { name: 'group', type: 'integer', role: 'nominal', levels: [0, 1] },
  ],
  rows: [
    [0.18, -2.0, 0], [0.22, -1.7, 0], [0.25, -1.4, 0], [0.29, -1.1, 0],
    [0.31, -0.8, 0], [0.35, -0.5, 0], [0.38, -0.2, 0], [0.42, 0.1, 0],
    [0.45, 0.4, 0], [0.48, 0.7, 0], [0.51, 1.0, 0], [0.54, 1.3, 0],
    [0.24, -2.0, 1], [0.28, -1.7, 1], [0.32, -1.4, 1], [0.36, -1.1, 1],
    [0.40, -0.8, 1], [0.44, -0.5, 1], [0.48, -0.2, 1], [0.52, 0.1, 1],
    [0.56, 0.4, 1], [0.60, 0.7, 1], [0.64, 1.0, 1], [0.68, 1.3, 1],
  ],
};
