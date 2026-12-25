// The chart types: each file has `data` (a chart's data from the rows, computed with rStats.js), `draw` (its marks) and
// `table` (its data as a table).
import * as balance from './balance.js';
import * as bar from './bar.js';
import * as box from './box.js';
import * as correlogram from './correlogram.js';
import * as curve from './curve.js';
import * as curves from './curves.js';
import * as scatter3d from './scatter3d.js';
import * as histogram3d from './histogram3d.js';
import * as bubble from './bubble.js';
import * as datecount from './datecount.js';
import * as consort from './consort.js';
import * as contour from './contour.js';
import * as dumbbell from './dumbbell.js';
import * as estimates from './estimates.js';
import * as flows from './flows.js';
import * as funnel from './funnel.js';
import * as heatmap from './heatmap.js';
import * as histogram from './histogram.js';
import * as line from './line.js';
import * as mosaic from './mosaic.js';
import * as parallel from './parallel.js';
import * as pareto from './pareto.js';
import * as pie from './pie.js';
import * as pyramid from './pyramid.js';
import * as ridgeline from './ridgeline.js';
import * as roc from './roc.js';
import * as scatter from './scatter.js';
import * as steps from './steps.js';
import * as summary from './summary.js';
import * as swimmer from './swimmer.js';
import * as timeline from './timeline.js';
import * as treemap from './treemap.js';
import * as venn from './venn.js';
import * as waterfall from './waterfall.js';

export const CHART_TYPES = {
  histogram, density: curves, ecdf: curves, qq: curves, bar, summary, box, scatter, line, roc,
  ridgeline, dumbbell, pyramid, pareto, waterfall, pie, treemap, funnel, contour, parallel, sankey: flows, alluvial: flows, chord: flows, venn, swimmer, consort, timeline, scatter3d, histogram3d, bubble, datecount,
  mosaic, heatmap, estimates, curve, steps, balance,
  acf: correlogram, pacf: correlogram, ccf: correlogram,
};
