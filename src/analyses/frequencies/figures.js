import { percent } from '../table-shared.js';

/** The shares of the categories with their intervals, those of the table; a result saved before the table had them gets Wilson's. */
export function figures(record, { T, W, t, locale }) {
  const { values: { n, rows }, proportionTest, variable } = record.result;
  const confLevel = record.result.values.confLevel ?? proportionTest?.values?.confLevel ?? 0.95;
  const column = record.inputSnapshot?.dataset?.variables?.find((item) => item.name === variable);
  const name = column?.label || variable;
  if (!n) return [];
  const bars = (extra) => rows.map((row) => ({ x: String(row.level), group: null, n: row.count, ...extra(row) }));
  const order = rows.map((row) => String(row.level));
  const horizontal = rows.length > 6 || rows.some((row) => String(row.level).length > 14);
  const direction = { orientation: horizontal ? 'horizontal' : 'vertical' };
  return [
    { id: 'proportions', label: T('proportions'), kind: 'bar', height: horizontal ? Math.max(340, 60 + 34 * rows.length) : undefined,
      options: { ...direction, opacity: 0.6, ...(proportionTest && !horizontal ? { refY: 100 * proportionTest.proportion, refYLabel: String(proportionTest.level) } : {}), ...(proportionTest && horizontal ? { refX: 100 * proportionTest.proportion, refXLabel: String(proportionTest.level) } : {}) },
      payload: async ({ tests }) => ({ xLabel: name, yLabel: `% (${W('ci', { level: percent(confLevel, locale) })})`, bareLabels: { yLabel: '%' }, layers: { order, groups: [null], bars: bars((row) => { const [lower, upper] = Number.isFinite(row.lower) ? [row.lower, row.upper] : tests.binomCI(row.count, n, { confLevel }).confInt.map((limit) => 100 * limit); return { y: (100 * row.count) / n, lower, upper }; }) } }) },
    { id: 'counts', label: T('counts'), kind: 'bar', height: horizontal ? Math.max(340, 60 + 34 * rows.length) : undefined, options: { ...direction, opacity: 0.6, barLabels: true }, payload: { xLabel: name, yLabel: t('count'), layers: { order, groups: [null], bars: bars((row) => ({ y: row.count })) } } },
  ];
}
