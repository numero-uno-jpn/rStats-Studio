// One closed cycle for periodic spline interpolation.
export default {
  id: 'periodic-spline-cycle',
  name: { en: 'Closed periodic spline cycle', ja: '周期スプライン用の閉じた1周期' },
  description: {
    en: 'Nine ordered points over one cycle with matching endpoint values, for periodic interpolation.',
    ja: '両端の値が一致する1周期の9点。周期補間スプライン用。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'A fixed cosine-like cycle sampled at x=0,...,8. The first and last response values are both zero so the period closes exactly.',
  checked: '9 finite observations; x is strictly increasing from 0 to 8; y starts and ends at 0, satisfying the periodic endpoint condition. No missing values.',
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
    [8, 0],
  ],
};
