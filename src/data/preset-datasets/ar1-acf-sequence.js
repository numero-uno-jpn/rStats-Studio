// Theoretical autocorrelation sequence of a stationary AR(1) process.
export default {
  id: 'ar1-acf-sequence',
  name: { en: 'AR(1) theoretical autocorrelation sequence', ja: 'AR(1) 理論自己相関列' },
  description: {
    en: 'The first eight autocorrelations of a stationary AR(1) process with coefficient 0.7.',
    ja: '係数 0.7 の定常 AR(1) 過程について、ラグ0から7までの理論自己相関。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'The sequence is the theoretical AR(1) autocorrelation rho(k)=0.7^k for k=0,...,7. The eight values are stored literally; no process simulation or runtime generator is used.',
  checked: '8 finite values; lag 0 is exactly 1 and each subsequent value is 0.7 times the previous value. All positive-lag values lie strictly between 0 and 1. This is the valid stationary AR(1) autocorrelation sequence with phi=0.7.',
  variables: [
    { name: 'lag', type: 'integer', role: 'continuous' },
    { name: 'acf', type: 'number', role: 'continuous' },
  ],
  rows: [
    [0, 1],
    [1, 0.7],
    [2, 0.49],
    [3, 0.343],
    [4, 0.2401],
    [5, 0.16807],
    [6, 0.117649],
    [7, 0.0823543],
  ],
};
