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

export function loadRStatsArea(area) {
  const loader = loaders[area];
  if (!loader) return Promise.reject(new Error('Unknown rStats.js entry point: ' + area));
  if (!modulePromises.has(area)) {
    modulePromises.set(area, loader().catch((error) => {
      modulePromises.delete(area);
      throw new Error('Could not load rStats.js /' + area + ': ' + error.message);
    }));
  }
  return modulePromises.get(area);
}

export function loadRStatsAreas(areas) {
  return Promise.all([...new Set(areas)].map(async (area) => [area, await loadRStatsArea(area)]))
    .then((entries) => Object.fromEntries(entries));
}

export const rStatsAreaNames = Object.freeze(Object.keys(loaders));
