const loaders = {
  distributions: () => import('@numero-uno-jpn/rstats/distributions'),
  tests: () => import('@numero-uno-jpn/rstats/tests'),
  linalg: () => import('@numero-uno-jpn/rstats/linalg'),
  descriptive: () => import('@numero-uno-jpn/rstats/descriptive'),
  numerics: () => import('@numero-uno-jpn/rstats/numerics'),
  special: () => import('@numero-uno-jpn/rstats/special'),
  mixed: () => import('@numero-uno-jpn/rstats/mixed'),
  regression: () => import('@numero-uno-jpn/rstats/regression'),
  multivariate: () => import('@numero-uno-jpn/rstats/multivariate'),
  timeseries: () => import('@numero-uno-jpn/rstats/timeseries'),
  smoothing: () => import('@numero-uno-jpn/rstats/smoothing'),
  causal: () => import('@numero-uno-jpn/rstats/causal'),
  plot: () => import('@numero-uno-jpn/rstats/plot'),
  emmeans: () => import('@numero-uno-jpn/rstats/emmeans'),
  io: () => import('@numero-uno-jpn/rstats/io'),
  format: () => import('@numero-uno-jpn/rstats/format'),
  locales: () => import('@numero-uno-jpn/rstats/locales'),
};

const modulePromises = new Map();

// Errors thrown by rStats.js functions are remembered here, so the app can tell them apart from its own
// input checks and show them as "from rStats.js" with the message unchanged. rStats.js throws plain
// Error/RangeError/TypeError, so the functions of each entry point are wrapped where they are loaded.
const rStatsErrors = new WeakSet();

export function isRStatsError(error) {
  return typeof error === 'object' && error !== null && rStatsErrors.has(error);
}

/** For an error of the engine that came from the worker. */
export const markRStatsError = (error) => remember(error);

function remember(error) {
  if (typeof error === 'object' && error !== null) rStatsErrors.add(error);
  return error;
}

// The calls of a run, for the code in reports (services/analysis-code.js): [{ area, name, args, value }]. Only what the
// app itself calls: not the calls inside the engine, nor those of a function given to it (bootstrap).
const running = new Set();
let inside = 0;
/**
 * Notes the calls until the function returned is called, which gives them: null when another run went on at the same time,
 * as the calls of the two cannot be told apart. `watch`: for tests, which look on while a run notes its own.
 */
export function noteCalls({ watch = false } = {}) {
  const run = { noted: [], alone: true, watch };
  if (!watch) for (const other of running) if (!other.watch) { other.alone = false; run.alone = false; }
  running.add(run);
  return () => { running.delete(run); return run.alone ? run.noted : null; };
}

function tagErrors(fn, area, name) {
  const settle = (value) => (typeof value?.then === 'function' ? value.then(undefined, (error) => { throw remember(error); }) : value);
  return new Proxy(fn, {
    apply(target, thisArg, args) {
      const noting = inside ? [] : [...running];
      inside += 1;
      try {
        const value = settle(Reflect.apply(target, thisArg, args));
        for (const { noted } of noting) noted.push({ area, name, args, value });
        return value;
      } catch (error) { throw remember(error); } finally { inside -= 1; }
    },
    construct(target, args, newTarget) {
      try { return Reflect.construct(target, args, newTarget); } catch (error) { throw remember(error); }
    },
  });
}

function withTaggedErrors(namespace, area) {
  return Object.freeze(Object.fromEntries(Object.entries(namespace)
    .map(([name, value]) => [name, typeof value === 'function' ? tagErrors(value, area, name) : value])));
}

export function loadRStatsArea(area) {
  const loader = loaders[area];
  if (!loader) return Promise.reject(new Error('Unknown part of the statistics engine: ' + area));
  if (!modulePromises.has(area)) {
    modulePromises.set(area, loader().then((namespace) => withTaggedErrors(namespace, area)).catch((error) => {
      modulePromises.delete(area);
      throw new Error('The statistics engine could not be loaded (' + area + '): ' + error.message);
    }));
  }
  return modulePromises.get(area);
}

export function loadRStatsAreas(areas) {
  return Promise.all([...new Set(areas)].map(async (area) => [area, await loadRStatsArea(area)]))
    .then((entries) => Object.fromEntries(entries));
}

export const rStatsAreaNames = Object.freeze(Object.keys(loaders));
