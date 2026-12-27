// Where an analysis is calculated: in a worker, so that the page can be used and the calculation stopped, or in the page
// itself where there is no worker (the unit tests, a worker that could not be loaded).
import { toRaw } from 'vue';
import { handedOn } from '../analyses/handed-on.js';
import { postPlain } from './plain-copy.js';
import { markRStatsError } from './rstats-areas.js';

const KEPT_MODELS = 30;
export class RunCancelled extends Error {}

/** The model in a result that other analyses may use. */
function modelIn(section, result) {
  const model = toRaw(handedOn({ section, result })?.value);
  return model && typeof model === 'object' ? model : null;
}
const liveHere = new WeakSet(); // models calculated in the page
const heldThere = new WeakMap(); // the values the page got of a model → its id in the worker
let held = []; // the ids of the models in the worker, oldest first
let worker = null;
let unavailable = false;
let active = null;
let queue = [];
let nextId = 1;

/** Whether other analyses can calculate with these values of a model as they are. */
export const isLiveModel = (values) => liveHere.has(values) || held.includes(heldThere.get(values));

const here = async (job) => (await import('../analyses/execute.js')).execute(job);
const inPage = () => unavailable || typeof Worker === 'undefined';

function stop() {
  worker?.terminate();
  worker = null;
  held = [];
}
/** The worker is of no use (its files are gone after an update): the page calculates, and says what it cannot load. */
function giveUp() {
  unavailable = true;
  stop();
  const waiting = [active, ...queue].filter(Boolean);
  active = null;
  queue = [];
  for (const entry of waiting) runHere(entry);
}
function start() {
  let ready = false;
  const started = new Worker(new URL('../workers/analysis.worker.js', import.meta.url), { type: 'module' });
  started.addEventListener('message', ({ data }) => {
    if (started !== worker) return;
    if (data.ready) ready = true;
    else finish(data);
  });
  started.addEventListener('error', (event) => {
    if (started !== worker) return;
    event.preventDefault();
    if (!ready) { giveUp(); return; }
    const failed = active;
    active = null;
    stop();
    failed?.reject(new Error(event.message || 'The calculation stopped.'));
    next();
  });
  worker = started;
}

function finish({ id, result, options, error }) {
  if (active?.id !== id) return;
  const { resolve, reject, keep, job } = active;
  if (error && /could not be loaded|dynamically imported module/i.test(error.message)) { giveUp(); return; }
  active = null;
  if (error) {
    const made = new ({ RangeError, TypeError }[error.name] ?? Error)(error.message);
    reject(error.engine ? markRStatsError(made) : made);
  } else {
    const model = keep && modelIn(job.section, result);
    if (model) {
      heldThere.set(model, id);
      held.push(id);
      if (held.length > KEPT_MODELS) worker.postMessage({ forget: held.shift() });
    }
    resolve({ result, options });
  }
  next();
}
function next() {
  if (active || !queue.length) return;
  active = queue.shift();
  const { id, job, keep } = active;
  try {
    if (!worker) start();
    const records = job.records.map((record) => {
      const values = toRaw(record.result.values);
      const model = heldThere.get(values);
      return held.includes(model) ? { ...record, model, result: null } : { ...record, result: { values } };
    });
    postPlain((message) => worker.postMessage(message), { id, keep, job: { ...job, records } });
  } catch { giveUp(); }
}
async function runHere({ job, keep, resolve, reject }) {
  try {
    const done = await here(job);
    const model = keep && modelIn(job.section, done.result);
    if (model) liveHere.add(model);
    resolve(done);
  } catch (error) { reject(error); }
}

/** Loads the worker before it is needed, so that the first run does not wait for it. */
export function prepareRunner() {
  if (!inPage() && !worker) { try { start(); } catch { unavailable = true; } }
}
/** `keep`: the values are a model other analyses may use. `owner`: for cancelRuns. */
export function runJob(job, { keep = false, owner = null } = {}) {
  return new Promise((resolve, reject) => {
    const entry = { id: nextId++, job, keep, owner, resolve, reject };
    if (inPage()) { void runHere(entry); return; }
    queue.push(entry);
    next();
  });
}
/** Stops the runs of the chosen owners. The worker is ended for it when it is calculating one of them; the others go on. */
export function cancelRuns(chosen = () => true) {
  const stopped = queue.filter(({ owner }) => chosen(owner));
  queue = queue.filter((entry) => !stopped.includes(entry));
  if (active && chosen(active.owner)) {
    stopped.unshift(active);
    active = null;
    stop();
  }
  for (const { reject } of stopped) reject(new RunCancelled('The calculation was stopped.'));
  next();
  if (stopped.length) prepareRunner();
}
