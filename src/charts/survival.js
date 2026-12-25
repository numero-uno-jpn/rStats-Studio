// Survival / cumulative-incidence curves (Kaplan–Meier, adjusted Cox curves, cumulative incidence),
// from rStats.js /plot (result.plotData: layers.steps, layers.censor, layers.riskTable). Colours come from PlotChart.

/** Where the numbers at risk stand in the figure. */
export const RISK_PLACES = ['none', 'below', 'inside', 'above'];
const LINE = 17;
/** Height of the numbers at risk: a title and a line per group. */
export const riskHeight = (groups) => (groups.length + 1) * LINE + 8;

// About as wide as the text is drawn at 12 px; East Asian characters are twice as wide.
const textWidth = (text) => [...text].reduce((sum, char) => sum + (/[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uff00-\uff60]/u.test(char) ? 12 : 6.8), 0);

/**
 * The numbers at risk at the ticks of the x axis, a line per group with its name in the left margin. Inside the frame
 * the curves are moved up, so that nothing is drawn over the numbers.
 * risk: { place, rows: [{ group, x, nRisk }], title, format }
 */
function riskLayout(Plot, { place, rows, title, format }, groups, width) {
  const height = riskHeight(groups);
  const marginLeft = Math.round(Math.min(Math.max(64, Math.max(...groups.map(textWidth), textWidth(title) - 18) + 34), Math.max(64, width * 0.34)));
  // The middle of a line, from the edge of the frame it hangs on.
  const top = { below: 50, inside: 4 - height, above: -height - 4 }[place];
  const at = (line) => top + (line + 0.5) * LINE;
  const anchor = place === 'above' ? 'top' : 'bottom';
  const names = { frameAnchor: `${anchor}-left`, textAnchor: 'start', lineAnchor: 'middle' };
  const marks = [Plot.text([title], { ...names, text: (d) => d, dx: 6 - marginLeft, dy: at(0), fontWeight: 600, className: 'risk-title' })];
  groups.forEach((group, index) => marks.push(
    Plot.text([group], { ...names, text: () => '■', fill: () => group, dx: 6 - marginLeft, dy: at(index + 1) }),
    Plot.text([group], { ...names, text: (d) => d, title: (d) => d, dx: 20 - marginLeft, dy: at(index + 1), lineWidth: (marginLeft - 34) / 12, textOverflow: 'ellipsis', className: 'risk-name' }),
    Plot.text(rows.filter((row) => row.group === group), { x: 'x', frameAnchor: anchor, lineAnchor: 'middle', dy: at(index + 1), text: (d) => format(d.nRisk), className: 'risk-number' }),
  ));
  if (place === 'inside') marks.push(Plot.frame({ strokeOpacity: 0.5 }));
  return {
    marks,
    options: { marginLeft, ...(place === 'below' ? { marginBottom: 52 + height } : place === 'above' ? { marginTop: 14 + height } : {}) },
    x: { ticks: [...new Set(rows.map((row) => row.x))], labelOffset: 40, ...(place === 'inside' ? { insetLeft: 18 } : {}) },
    // Above the frame, the label of the y axis would stand over the numbers: it goes beside the axis.
    y: place === 'above' ? { labelAnchor: 'center', labelArrow: 'none', labelOffset: 52 } : place === 'inside' ? { insetBottom: height + 8 } : {},
  };
}

/**
 * data: { steps, censor, groups, showBand, unitDomain (a probability: shown in %), labels: { x, y, censored }, range (colours of the groups), risk }
 * steps: [{ group, x, y, ymin, ymax }]; censor: [{ group, x, y, n }]
 */
export function survivalSpec(Plot, context, { steps, censor, groups, showBand, unitDomain, labels, range, risk }) {
  const numbers = risk?.rows.length && risk.place !== 'none' ? riskLayout(Plot, risk, groups, context.width) : null;
  const marks = [];
  if (showBand) marks.push(Plot.areaY(steps, { x: 'x', y1: 'ymin', y2: 'ymax', z: 'group', fill: 'group', fillOpacity: 0.14, curve: 'step-after' }));
  marks.push(
    Plot.line(steps, { x: 'x', y: 'y', stroke: 'group', curve: 'step-after', tip: true }),
    Plot.dot(censor, { x: 'x', y: 'y', stroke: 'group', symbol: 'plus', r: 5, strokeWidth: 1.8, title: (d) => d.group + ': ' + d.n + ' ' + labels.censored }),
    ...(numbers?.marks ?? []),
  );
  return {
    marginTop: 30,
    marginLeft: 64,
    marginBottom: 52,
    ...numbers?.options,
    grid: true,
    x: { label: labels.x, ...numbers?.x, ...(numbers && risk.tickFormat ? { tickFormat: risk.tickFormat } : {}) },
    y: { label: labels.y, ...(unitDomain ? { domain: [0, 1], percent: false, tickFormat: (value) => `${Math.round(value * 100)}%` } : {}), ...numbers?.y },
    color: { legend: groups.length > 1, domain: groups, ...(range ? { range } : {}) },
    marks,
  };
}
