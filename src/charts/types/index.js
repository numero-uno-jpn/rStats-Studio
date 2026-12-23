// The chart types: each file has `data` (a chart's data from the rows, computed with rStats.js), `draw` (its marks) and
// `table` (its data as a table).
import * as bar from './bar.js';
import * as box from './box.js';
import * as correlogram from './correlogram.js';
import * as curves from './curves.js';
import * as estimates from './estimates.js';
import * as heatmap from './heatmap.js';
import * as histogram from './histogram.js';
import * as line from './line.js';
import * as mosaic from './mosaic.js';
import * as roc from './roc.js';
import * as scatter from './scatter.js';
import * as summary from './summary.js';

export const CHART_TYPES = {
  histogram, density: curves, ecdf: curves, qq: curves, bar, summary, box, scatter, line, roc,
  mosaic, heatmap, estimates,
  acf: correlogram, pacf: correlogram, ccf: correlogram,
};
