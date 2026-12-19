// Six-object Euclidean distance matrix with a known two-cluster partition.
export default {
  id: 'six-object-cluster-distance-matrix',
  name: { en: 'Six-object clustered Euclidean distances', ja: '6対象・2群のユークリッド距離行列' },
  description: {
    en: 'A symmetric 6 × 6 Euclidean distance matrix for six fixed points in two separated groups, with integer cluster codes for silhouette analysis.',
    ja: '2群に分かれた平面上の6点についての対称な6 × 6ユークリッド距離行列。シルエット分析用の整数クラスタ番号を含む。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'The six fixed points are A=(0,0), B=(1,0), C=(0,1), D=(5,0), E=(6,0), and F=(5,1). Pairwise Euclidean distances were calculated and stored literally to nine decimal places. A, B, C form cluster 1 and D, E, F form cluster 2; no real people or objects are represented.',
  checked: '6 rows and 6 numeric matrix columns; symmetric, zero diagonal, positive off-diagonal entries, and all triangle inequalities hold. Within-cluster distances are 1 or 1.414213562; between-cluster distances range from 4.123105626 to 6.082762530. Cluster codes are 1 and 2 with 3 objects each; no missing values.',
  variables: [
    { name: 'object', type: 'text', role: 'nominal', levels: ['A', 'B', 'C', 'D', 'E', 'F'] },
    { name: 'A', type: 'number', role: 'continuous' },
    { name: 'B', type: 'number', role: 'continuous' },
    { name: 'C', type: 'number', role: 'continuous' },
    { name: 'D', type: 'number', role: 'continuous' },
    { name: 'E', type: 'number', role: 'continuous' },
    { name: 'F', type: 'number', role: 'continuous' },
    { name: 'cluster', type: 'integer', role: 'nominal', levels: [1, 2] },
  ],
  rows: [
    ["A",0,1,1,5,6,5.099019514,1],
    ["B",1,0,1.414213562,4,5,4.123105626,1],
    ["C",1,1.414213562,0,5.099019514,6.08276253,5,1],
    ["D",5,4,5.099019514,0,1,1,2],
    ["E",6,5,6.08276253,1,0,1.414213562,2],
    ["F",5.099019514,4.123105626,5,1,1.414213562,0,2],
  ],
};
