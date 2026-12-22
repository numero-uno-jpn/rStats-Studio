// rStats.js boschlooTest (rstats-ui metadata: tests-1.json).
export default {
  fn: 'boschlooTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Boschloo's exact test", ja: "Boschloo の正確検定" },
  terms: { en: ["Boschloo test", "exact test", "2 by 2 table", "independent proportions", "unconditional test"], ja: ["Boschloo検定", "正確検定", "2×2分割表", "独立2群", "無条件検定"] },
  overloads: [{ id: 'sig-01', columns: { table: 'matrix' }, columnKinds: { table: { kind: 'counts', min: 2, max: 2, order: 'events', missing: 'stop' } }, example: { data: { dataset: 'independent-proportion-table' }, columns: { table: ['events', 'non_events'] } } }],
};
