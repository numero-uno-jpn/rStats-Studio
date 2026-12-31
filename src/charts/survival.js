// Survival / cumulative-incidence curves (Kaplan–Meier, adjusted Cox curves, cumulative incidence),
// from rStats.js /plot (result.plotData: layers.steps, layers.censor, layers.riskTable). Colours come from PlotChart.
import { textScale } from './figure-look.js';
import { dashOf, lineLegend } from './line-legend.js';

/** Where the numbers at risk stand in the figure. */
export const RISK_PLACES = ['none', 'below', 'inside', 'above'];
const LINE = 17; // for text of 12 px, as the other lengths below
/** Height of the numbers at risk: a title and a line per group. */
export const riskHeight = (groups, scale = 1) => Math.round((groups.length + 1) * LINE * scale + 8);

/** The groups of the numbers at risk, in the order of the curves (their strata). */
export function riskGroupsOf(riskTable, steps) {
  const strata = [...new Set(steps.map(({ stratum }) => String(stratum)))];
  const place = (group) => (strata.includes(String(group)) ? strata.indexOf(String(group)) : strata.length);
  return [...new Set(riskTable.map(({ group }) => group))].sort((a, b) => place(a) - place(b));
}

// About as wide as the text is drawn at 12 px; East Asian characters are twice as wide.
const textWidth = (text) => [...text].reduce((sum, char) => sum + (/[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uff00-\uff60]/u.test(char) ? 12 : 6.8), 0);

/**
 * The numbers at risk at the ticks of the x axis, a line per group with its name in the left margin. Inside the frame
 * the curves are moved up, so that nothing is drawn over the numbers.
 * risk: { place, rows: [{ group, x, nRisk }], groups (when they are not the curves: without their colours), title, format }
 */
function riskLayout(Plot, { place, rows, title, format, groups: own }, curves, width, k) {
  const groups = own ?? curves;
  const height = riskHeight(groups, k);
  const marginLeft = Math.round(Math.min(Math.max(64, k * (Math.max(...groups.map(textWidth), textWidth(title) - 18) + 34)), Math.max(64, width * 0.34)));
  // The middle of a line, from the edge of the frame it hangs on.
  const top = { below: 50 * k, inside: 4 - height, above: -height - 4 }[place];
  const at = (line) => top + (line + 0.5) * LINE * k;
  const anchor = place === 'above' ? 'top' : 'bottom';
  const names = { frameAnchor: `${anchor}-left`, textAnchor: 'start', lineAnchor: 'middle' };
  const marks = [Plot.text([title], { ...names, text: (d) => d, dx: 6 - marginLeft, dy: at(0), fontWeight: 600, className: 'risk-title' })];
  groups.forEach((group, index) => marks.push(
    ...(own ? [] : [Plot.text([group], { ...names, text: () => '■', fill: () => group, dx: 6 - marginLeft, dy: at(index + 1) })]),
    Plot.text([group], { ...names, text: (d) => d, title: (d) => d, dx: (own ? 6 : 20 * k) - marginLeft, dy: at(index + 1), lineWidth: (marginLeft - 34 * k) / (12 * k), textOverflow: 'ellipsis', className: 'risk-name figure-name' }),
    Plot.text(rows.filter((row) => row.group === group), { x: 'x', frameAnchor: anchor, lineAnchor: 'middle', dy: at(index + 1), text: (d) => format(d.nRisk), className: 'risk-number figure-value' }),
  ));
  if (place === 'inside') marks.push(Plot.frame({ strokeOpacity: 0.5 }));
  return {
    marks,
    options: { marginLeft, ...(place === 'below' ? { marginBottom: Math.round(52 * k) + height } : place === 'above' ? { marginTop: 14 + height } : {}) },
    x: { ticks: [...new Set(rows.map((row) => row.x))], labelOffset: 40 * k, ...(place === 'inside' ? { insetLeft: 18 } : {}) },
    // The name of the y axis stays by its numbers, not at the far side of the names of the groups.
    y: { labelAnchor: 'center', labelArrow: 'none', labelOffset: 52 * k, ...(place === 'inside' ? { insetBottom: height + 8 } : {}) },
  };
}

/** The room the rows of the legend after the first take: the figure grows by it, so that the curves keep their height. */
export function legendRoom(groups, { width, title, fontSize = 12 }) {
  if (groups.length < 2) return 0;
  return lineLegend(groups, { width, title, fontSize }).height - lineLegend([''], { width, fontSize }).height;
}

/**
 * data: { steps, censor, groups, showBand, unitDomain (a probability: shown in %), labels: { x, y, censored }, risk, legendTitle (the column of the groups), note (a test) }
 * steps: [{ group, x, y, ymin, ymax }]; censor: [{ group, x, y, n }]
 */
export function survivalSpec(Plot, context, { steps, censor, groups, showBand, unitDomain, labels, risk, legendTitle = '', note = '' }) {
  const legend = groups.length > 1 ? lineLegend(groups, { width: context.width, title: legendTitle, fontSize: context.look?.fontSize }) : null;
  // A test stands on the left, where the curves leave room: at the bottom for falling curves, at the top for rising ones.
  const rising = (steps.at(-1)?.y ?? 0) > (steps[0]?.y ?? 0);
  const numbers = risk?.rows.length && risk.place !== 'none' ? riskLayout(Plot, risk, groups, context.width, Math.max(1, textScale(context))) : null;
  const marks = [];
  if (showBand) marks.push(Plot.areaY(steps, { x: 'x', y1: 'ymin', y2: 'ymax', z: 'group', fill: 'group', fillOpacity: 0.14, curve: 'step-after' }));
  marks.push(
    ...groups.map((group, index) => Plot.line(steps.filter((row) => row.group === group), { x: 'x', y: 'y', stroke: 'group', strokeWidth: 1.8, curve: 'step-after', ...(groups.length > 1 && dashOf(index) ? { strokeDasharray: dashOf(index) } : {}) })),
    // One line for the tooltip: with one per group, each would show its own.
    Plot.line(steps, { x: 'x', y: 'y', stroke: 'group', strokeOpacity: 0, curve: 'step-after', tip: true }),
    Plot.dot(censor, { x: 'x', y: 'y', stroke: 'group', symbol: 'plus', r: 5, strokeWidth: 1.8, title: (d) => d.group + ': ' + d.n + ' ' + labels.censored }),
    ...(numbers?.marks ?? []),
    ...(legend ? [legend.mark] : []),
    ...(note ? [Plot.text([note], { text: (d) => d, className: 'figure-value', frameAnchor: rising ? 'top-left' : 'bottom-left', dx: 10, dy: rising ? 10 : -10 - (numbers?.y.insetBottom ?? 0), fill: 'currentColor' })] : []),
  );
  return {
    marginLeft: 64,
    marginBottom: 52,
    ...numbers?.options,
    marginTop: (numbers?.options.marginTop ?? 16) + (legend?.height ?? 8),
    marginRight: 20,
    grid: true,
    x: { label: labels.x, ...numbers?.x, ...(numbers && risk.tickFormat ? { tickFormat: risk.tickFormat } : {}) },
    y: { label: labels.y, ...(unitDomain ? { domain: [0, 1], percent: false, tickFormat: (value) => `${Math.round(value * 100)}%` } : {}), ...numbers?.y },
    color: { domain: groups },
    marks,
  };
}
