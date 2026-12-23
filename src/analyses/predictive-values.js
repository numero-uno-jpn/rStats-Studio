// The predictive values of a test at every prevalence (rStats.js diagnosticTests): the same test, used where the disease is rare.
export function predictiveFigure(table, { T, W }) {
  const names = [W('accuracy.ppv'), W('accuracy.npv')];
  const all = table.flat().reduce((sum, count) => sum + count, 0);
  const here = (100 * (table[0][0] + table[1][0])) / all;
  return {
    id: 'predictive', label: T('predictive'), kind: 'curve', note: T('predictiveNote'),
    options: { xMin: 0, xMax: 100, yMin: 0, yMax: 100, ...(Number.isFinite(here) ? { refX: here, refXLabel: `${Number(here.toPrecision(3))}%` } : {}) },
    payload: ({ core }) => {
      const at = [0.1, 0.25, 0.5, 0.75, ...Array.from({ length: 98 }, (_, i) => i + 1), 98.5, 99, 99.5, 99.9];
      const found = at.map((x) => ({ x, result: core.diagnosticTests(table, { prevalence: x / 100 }) }));
      const lines = ['ppvAtPrevalence', 'npvAtPrevalence'].flatMap((key, k) => found.map(({ x, result }) => ({ x, y: 100 * result[key], name: names[k] })).filter(({ y }) => Number.isFinite(y)));
      return { needsNumericX: true, xLabel: T('prevalence'), yLabel: T('predictiveAxis'), groupField: 'name', groupLabel: '', layers: { groups: names, lines } };
    },
  };
}
