// Four-object Euclidean distance matrix for asDist and distance-based examples.
export default {
  id: 'four-object-distance-matrix',
  name: { en: 'Four-object Euclidean distance matrix', ja: '4対象のユークリッド距離行列' },
  description: {
    en: 'A symmetric 4 × 4 matrix of Euclidean distances among four fixed points in a plane.',
    ja: '平面上の 4 点間のユークリッド距離を並べた対称な 4 × 4 行列。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'The four fixed points are A=(0,0), B=(2,0), C=(4,2), and D=(3,2). Their pairwise Euclidean distances were calculated and stored literally to nine decimal places; the dataset contains the matrix itself, not code that generates it.',
  checked: '4 rows and 4 numeric matrix columns. The matrix is symmetric, has a zero diagonal, and all off-diagonal distances are positive. The off-diagonal range is 1 to 4.472135955. The entries are Euclidean distances from the four stated points, so the triangle inequalities hold; there are no missing values.',
  variables: [
    { name: 'object', type: 'text', role: 'nominal', levels: ['A', 'B', 'C', 'D'] },
    { name: 'A', type: 'number', role: 'continuous' },
    { name: 'B', type: 'number', role: 'continuous' },
    { name: 'C', type: 'number', role: 'continuous' },
    { name: 'D', type: 'number', role: 'continuous' },
  ],
  rows: [
    ['A', 0, 2, 4.472135955, 3.605551275],
    ['B', 2, 0, 2.828427125, 2.236067978],
    ['C', 4.472135955, 2.828427125, 0, 1],
    ['D', 3.605551275, 2.236067978, 1, 0],
  ],
};
