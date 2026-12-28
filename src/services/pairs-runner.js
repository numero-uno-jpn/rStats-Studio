// Calculates the cells of the pairs grid one by one, away from the page. What was calculated is kept while the data stay the
// same, so another column or setting costs only the cells it changes. A calculation nobody wants any more is stopped.
import { markRaw, toRaw } from 'vue';
import { calculateCell, PAIRS_AREAS } from './pairs-grid.js';
import { loadRStatsAreas } from './rstats-areas.js';

const KEPT = 80; // cells
const GRACE = 200; // ms for an unwanted calculation to end by itself: a new worker has to load the engine again

/** onCell() after each cell. want(rows, jobs): the cells to have, [{ key, … }]; get(key): one of them, when it is there. */
export function createPairsRunner(onCell) {
  const cells = new Map(); // key → cell
  let rows = null;
  let wanted = [];
  let active = null;
  let worker = null;
  let sent = new Set(); // the columns the worker has
  let inPage = typeof Worker === 'undefined';
  let timer = 0;
  let round = 0; // goes up when what is running is of no use

  function stop() {
    clearTimeout(timer);
    worker?.terminate();
    worker = null;
    active = null;
    round += 1;
  }
  function done(key, cell) {
    clearTimeout(timer);
    active = null;
    cells.set(key, markRaw(cell));
    for (const old of cells.keys()) {
      if (cells.size <= KEPT) break;
      if (!wanted.some((job) => job.key === old)) cells.delete(old);
    }
    onCell();
    next();
  }
  const failed = (message) => ({ error: message });
  function start() {
    let started;
    try { started = new Worker(new URL('../workers/pairs.worker.js', import.meta.url), { type: 'module' }); } catch { inPage = true; return; }
    let ready = false;
    const giveUp = () => { inPage = true; stop(); next(); };
    started.onmessage = ({ data }) => {
      if (started !== worker) return;
      if (data.ready) ready = true;
      else if (data.failed) giveUp();
      else done(data.key, data.error ? failed(data.error) : data.cell);
    };
    started.onerror = (event) => {
      if (started !== worker) return;
      event.preventDefault();
      if (!ready || !active) { giveUp(); return; }
      const { key } = active;
      stop();
      done(key, failed(event.message || 'The calculation stopped.'));
    };
    worker = started;
    sent = new Set();
    worker.postMessage({ length: rows.length });
  }
  async function calculateHere(job) {
    const mine = round;
    await new Promise((resolve) => { setTimeout(resolve, 0); });
    let cell;
    try {
      const areas = await loadRStatsAreas(PAIRS_AREAS);
      if (mine !== round) return;
      cell = calculateCell(areas, rows, job);
    } catch (error) { cell = failed(error?.message || String(error)); }
    if (mine === round) done(job.key, cell);
  }
  function next() {
    if (active) return;
    const job = wanted.find(({ key }) => !cells.has(key));
    if (!job) return;
    active = job;
    if (!inPage && !worker) start();
    if (inPage) { void calculateHere(job); return; }
    for (const variable of [job.a, job.b]) {
      if (!variable || sent.has(variable.name)) continue;
      worker.postMessage({ column: variable.name, values: rows.map((row) => row[variable.name]) });
      sent.add(variable.name);
    }
    worker.postMessage({ key: job.key, job: { a: job.a, b: job.b, options: job.options } });
  }

  return {
    get: (key) => cells.get(key),
    want(data, jobs) {
      const plain = toRaw(data);
      if (plain !== rows) {
        stop();
        cells.clear();
        rows = plain;
      }
      wanted = jobs;
      clearTimeout(timer);
      if (active && !wanted.some(({ key }) => key === active.key)) {
        const unwanted = active;
        timer = setTimeout(() => { if (active === unwanted) { stop(); next(); } }, GRACE);
      }
      next();
    },
    destroy() { stop(); wanted = []; cells.clear(); },
  };
}
