import { loadRStatsArea, loadRStatsAreas } from './rstats-areas.js';
export { loadRStatsArea, loadRStatsAreas } from './rstats-areas.js';

let apiPromise;

export function loadRStatsTimeSeries() {
  return loadRStatsArea('timeseries');
}

export function loadRStatsPlot() {
  return loadRStatsArea('plot');
}

export function loadRStats() {
  if (!apiPromise) {
    apiPromise = Promise.all([
      loadRStatsAreas(['distributions', 'tests', 'linalg', 'descriptive', 'numerics', 'special']),
      loadRStatsArea('format'),
      loadRStatsArea('locales'),
    ]).then(([coreAreas, formatApi, extraLocales]) => {
      const core = Object.assign({}, ...Object.values(coreAreas));
      const tests = coreAreas.tests;
      const localeFactories = {
        en: formatApi.localeEn,
        ja: formatApi.localeJa,
        zh: extraLocales.localeZh,
        ko: extraLocales.localeKo,
        es: extraLocales.localeEs,
        de: extraLocales.localeDe,
        fr: extraLocales.localeFr,
        'pt-BR': extraLocales.localePt,
      };
      return {
        core,
        tests,
        formatApi,
        localeFactories,
        formatResult(result, localeCode, options = {}) {
          const factory = localeFactories[localeCode] || localeFactories.en;
          return formatApi.format(result, { locale: factory(), ...options });
        },
      };
    }).catch((error) => {
      apiPromise = undefined;
      throw new Error('rStats.js could not be loaded: ' + error.message);
    });
  }
  return apiPromise;
}

export function summarize(values, rs) {
  const clean = values.filter((v) => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v))).map(Number);
  if (!clean.length) throw new Error('No numeric observations are available.');
  return { n: clean.length, mean: rs.mean(clean), sd: clean.length > 1 ? rs.sd(clean) : null, median: rs.median(clean), min: Math.min(...clean), max: Math.max(...clean) };
}
