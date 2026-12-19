// A small raw sequence and its fixed three-point running median.
export default {
  id: 'running-median-endpoints',
  name: { en: 'Running-median endpoint example', ja: '移動中央値の端点処理例' },
  description: {
    en: 'A nine-value raw sequence and its three-point running-median result with kept endpoints, for endpoint smoothing.',
    ja: '端点を保持した3点移動中央値の例。元系列と平滑化後の値を併記。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'The raw values [0,10,0,1,2,3,20,4,5] are filtered with a three-point median. Interior positions use the median of each three-value window; the first and last values are kept.',
  checked: 'The fixed median result is [0,0,1,1,2,3,4,5,5]. It matches the three-point running median with endrule=keep; 9 finite rows and no missing values.',
  variables: [
    { name: 'index', type: 'integer', role: 'continuous' },
    { name: 'raw', type: 'number', role: 'continuous' },
    { name: 'median', type: 'number', role: 'continuous' },
  ],
  rows: [
    [1, 0, 0],
    [2, 10, 0],
    [3, 0, 1],
    [4, 1, 1],
    [5, 2, 2],
    [6, 3, 3],
    [7, 20, 4],
    [8, 4, 5],
    [9, 5, 5],
  ],
};
