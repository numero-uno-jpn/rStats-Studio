// Estimated marginal means: the mean/interval forest plot and the interaction line plot, from
// rStats.js /plot emmeans data (result.plotData, result.interactionData). Colours come from PlotChart.

import { textSize } from './figure-look.js';
import { namesWidth } from './chart-names.js';
import { groupsOf, kindsOfLines, lineLegend } from './line-legend.js';

/**
 * data: { rows: [{ 'pri.fac', the.emmean, lower.CL, upper.CL, estimateLabel }], labels: { x } }. A row with lcmpl or rcmpl also
 * gets the arrows of the comparisons, below its interval: two means differ at the chosen level where these do not overlap.
 */
export function emmMeansSpec(Plot, context, { rows, labels }) {
  const arrows = rows.flatMap((row) => ['lcmpl', 'rcmpl'].filter((side) => Number.isFinite(row[side])).map((side) => ({ name: row['pri.fac'], from: row['the.emmean'], to: row[side] })));
  const marks = rows.length
    ? [
        Plot.ruleY(rows, { x1: 'lower.CL', x2: 'upper.CL', y: 'pri.fac', stroke: 'currentColor', strokeOpacity: 0.7 }),
        Plot.dot(rows, { x: 'the.emmean', y: 'pri.fac', fill: 'currentColor', r: 4, title: (d) => String(d['pri.fac']) + ': ' + d.estimateLabel, tip: true }),
        ...(arrows.length ? [Plot.arrow(arrows, { x1: 'from', x2: 'to', y1: 'name', y2: 'name', dy: 9, stroke: context.colors?.series?.[1] ?? 'currentColor', strokeWidth: 2, headLength: 6 })] : []),
      ]
    : [];
  return {
    marginLeft: Math.round(namesWidth(rows.map((row) => String(row['pri.fac'])), textSize(context), 220) + 24),
    marginBottom: 54,
    grid: true,
    x: { label: labels.x },
    y: { label: null },
    marks,
  };
}

/** data: { lines: [{ xvar, yvar, tvar, yvarLabel }], showLegend: boolean, labels: { x, y } } */
export function emmInteractionSpec(Plot, context, { lines, showLegend, labels }) {
  const groups = groupsOf(lines, 'tvar');
  const legend = showLegend ? lineLegend(groups, { width: context.width, fontSize: context.look?.fontSize }) : null;
  const marks = lines.length
    ? [
        ...kindsOfLines(Plot, lines, groups, { field: 'tvar', x: 'xvar', y: 'yvar', tip: true }),
        Plot.dot(lines, { x: 'xvar', y: 'yvar', fill: 'tvar', title: (d) => String(d.tvar) + ': ' + d.yvarLabel }),
        ...(legend ? [legend.mark] : []),
      ]
    : [];
  return {
    marginTop: 14 + (legend?.height ?? 0),
    marginLeft: 72,
    marginBottom: 58,
    color: { domain: groups },
    x: { label: labels.x },
    y: { label: labels.y },
    marks,
  };
}
