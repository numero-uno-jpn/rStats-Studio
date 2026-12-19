// Synthetic observations and zero-sum contrast weights for seContrast.
export default {
  id: 'se-contrast-demo',
  name: { en: 'Synthetic data with observation contrasts', ja: '観測対比を含む合成データ' },
  description: {
    en: 'Twelve complete observations for a linear model, with two explicit zero-sum contrast-weight columns.',
    ja: '線形モデル用の欠測のない12観測と、合計0の対比重み列2本。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'All measurements and response values were specified as a small synthetic numeric example. The two contrast columns are explicit linear-combination weights, not real group labels or observed measurements.',
  checked: '12 rows with finite numeric model columns, three species groups, and no missing values. contrast_a sums to 0 and contrasts the first six observations against the last six; contrast_b sums to 0 and contrasts alternating observations. Both vectors have one weight per fitted observation.',
  variables: [
    { name: 'body_mass_g', type: 'number', role: 'continuous' },
    { name: 'flipper_length_mm', type: 'number', role: 'continuous' },
    { name: 'bill_length_mm', type: 'number', role: 'continuous' },
    { name: 'contrast_a', type: 'number', role: 'continuous' },
    { name: 'contrast_b', type: 'number', role: 'continuous' },
    { name: 'species', type: 'text', role: 'nominal', levels: ['Adelie', 'Chinstrap', 'Gentoo'] },
  ],
  rows: [
    [3200, 180, 38, -0.125, -0.125, 'Adelie'],
    [3300, 182, 41, -0.125, 0.125, 'Adelie'],
    [3400, 185, 36, -0.125, -0.125, 'Adelie'],
    [3350, 188, 44, -0.125, 0.125, 'Adelie'],
    [3600, 190, 39, -0.125, -0.125, 'Chinstrap'],
    [3500, 192, 46, -0.125, 0.125, 'Chinstrap'],
    [3900, 195, 42, 0.125, -0.125, 'Chinstrap'],
    [3800, 198, 48, 0.125, 0.125, 'Chinstrap'],
    [4100, 200, 43, 0.125, -0.125, 'Gentoo'],
    [4000, 203, 50, 0.125, 0.125, 'Gentoo'],
    [4300, 205, 45, 0.125, -0.125, 'Gentoo'],
    [4200, 208, 52, 0.125, 0.125, 'Gentoo'],
  ],
};
