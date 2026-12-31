import { percent } from '../table-shared.js';

/** The shares of the categories with their intervals (Wilson, rStats.js), at the level of the test when there is one. */
export function figures(record, { T, W, t, locale }) {
  const confLevel = record.result.proportionTest?.values?.confLevel ?? 0.95;
  const { values: { n, rows }, proportionTest, variable } = record.result;
  const column = record.inputSnapshot?.dataset?.variables?.find((item) => item.name === variable);
  const name = column?.label || variable;
  if (!n) return [];
  const bars = (extra) => rows.map((row) => ({ x: String(row.level), group: null, n: row.count, ...extra(row) }));
  const order = rows.map((row) => String(row.level));
  const horizontal = rows.length > 6 || rows.some((row) => String(row.level).length > 14);
  const direction = { orientation: horizontal ? 'horizontal' : 'vertical' };
  return [
    { id: 'proportions', label: T('proportions', { level: percent(confLevel, locale) }), kind: 'bar', height: horizontal ? Math.max(340, 60 + 34 * rows.length) : undefined,
      options: { ...direction, opacity: 0.6, ...(proportionTest && !horizontal ? { refY: 100 * proportionTest.proportion, refYLabel: String(proportionTest.level) } : {}), ...(proportionTest && horizontal ? { refX: 100 * proportionTest.proportion, refXLabel: String(proportionTest.level) } : {}) },
      payload: async ({ tests }) => ({ xLabel: name, yLabel: `% (${W('ci', { level: percent(confLevel, locale) })})`, layers: { order, groups: [null], bars: bars((row) => { const [lower, upper] = tests.binomCI(row.count, n, { confLevel }).confInt; return { y: (100 * row.count) / n, lower: 100 * lower, upper: 100 * upper }; }) } }) },
    { id: 'counts', label: T('counts'), kind: 'bar', height: horizontal ? Math.max(340, 60 + 34 * rows.length) : undefined, options: { ...direction, opacity: 0.6, barLabels: true }, payload: { xLabel: name, yLabel: t('count'), layers: { order, groups: [null], bars: bars((row) => ({ y: row.count })) } } },
  ];
}
