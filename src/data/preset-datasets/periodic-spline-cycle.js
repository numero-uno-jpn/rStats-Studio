// One closed cycle for periodic spline interpolation.
export default {
  id: 'periodic-spline-cycle',
  name: { en: 'Closed periodic spline cycle', ja: '周期スプライン用の閉じた1周期' },
  description: {
    en: 'Eight ordered points sampled over one period without a duplicated endpoint, for periodic interpolation.',
    ja: '両端の値が一致する1周期の9点。周期補間スプライン用。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'A fixed cosine-like cycle sampled at x=0,...,7 over a period of 8; the endpoint at x=8 is not duplicated.',
  checked: '8 finite observations; x is strictly increasing from 0 to 7, spanning less than the period 8; the cycle closes at x=8. No missing values.',
  variables: [
    { name: 'x', type: 'number', role: 'continuous' },
    { name: 'y', type: 'number', role: 'continuous' },
  ],
  rows: [
    [0, 0],
    [1, 0.707106781],
    [2, 1],
    [3, 0.707106781],
    [4, 0],
    [5, -0.707106781],
    [6, -1],
    [7, -0.707106781],
  ],
};
