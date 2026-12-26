// One cell of the pairs grid at a time, beside the page (services/pairs-runner.js). The columns stay here, so that a new
// combination needs only its settings.
import { loadRStatsAreas } from '../services/rstats-areas.js';
import { calculateCell, packPoints, PAIRS_AREAS } from '../services/pairs-grid.js';

const areas = loadRStatsAreas(PAIRS_AREAS);
let rows = [];

self.onmessage = async ({ data }) => {
  if (data.length !== undefined) { rows = Array.from({ length: data.length }, () => ({})); return; }
  if (data.column) { data.values.forEach((value, index) => { rows[index][data.column] = value; }); return; }
  const { key, job } = data;
  try {
    const cell = packPoints(calculateCell(await areas, rows, job));
    const { points } = cell.figure ?? {};
    self.postMessage({ key, cell }, points?.x ? [points.x.buffer, points.y.buffer] : []);
  } catch (error) {
    self.postMessage({ key, error: error?.message || String(error) });
  }
};
areas.then(() => self.postMessage({ ready: true }), () => self.postMessage({ failed: true }));
