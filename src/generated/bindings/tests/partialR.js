// rStats.js partialR (rstats-ui metadata: tests-3.json).
export default {
  fn: 'partialR',
  area: 'tests',
  category: 'relationships',
  title: { en: "Partial correlation", ja: "偏相関" },
  terms: { en: ["partial correlation", "controlled correlation", "multiple variables", "correlation matrix", "psych"], ja: ["偏相関", "制御相関", "多変数", "相関行列", "psych"] },
  overloads: [{ id: 'sig-01', columns: { x: 'matrix', i: 'position', j: 'position' }, positionIn: 'x', columnKinds: { x: { kind: 'variables', min: 2, order: 'partial', missing: 'leaveOut' } }  , example: { data: { sample: 'student-performance' }, columns: { x: ['G1', 'G2', 'absences'], i: 'G1', j: 'G2' } }}],
};
