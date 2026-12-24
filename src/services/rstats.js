export const RSTATS_ENGINE_NAME = 'rStats.js';
export const RSTATS_ENGINE_VERSION = '1.49.2';
export const STUDIO_VERSION = '0.3.0';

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
      throw new Error('The statistics engine could not be loaded: ' + error.message);
    });
  }
  return apiPromise;
}

export function summarize(values, rs) {
  const clean = [];
  let missing = 0;
  let invalid = 0;
  for (const value of values) {
    if (value === null || value === undefined || value === '') {
      missing += 1;
      continue;
    }
    const number = Number(value);
    if (Number.isFinite(number)) clean.push(number);
    else invalid += 1;
  }
  if (!clean.length) {
    return {
      n: 0,
      missing,
      invalid,
      mean: null,
      sd: null,
      variance: null,
      median: null,
      min: null,
      q1: null,
      q3: null,
      max: null,
      iqr: null,
      mad: null,
      skewness: null,
      kurtosis: null,
      outlierCount: 0,
    };
  }

  const quartiles = rs.quantile(clean, [0.25, 0.75]);
  const q1 = quartiles[0];
  const q3 = quartiles[1];
  const iqr = rs.IQR(clean);
  const finiteOrNull = (value) => Number.isFinite(value) ? value : null;
  let outlierCount = null;
  try {
    outlierCount = rs.boxplotStats(clean, { doConf: false }).out.length;
  } catch (error) {
    // rStats.js 1.44.0's boxplotStats exceeded the JS argument stack on very large vectors (fixed by 1.44.7).
    // Kept as a guard: do not replace its statistical calculation locally; mark this optional summary unavailable instead.
    if (!(error instanceof RangeError) || !/call stack/i.test(error.message)) throw error;
  }

  let min = clean[0];
  let max = clean[0];
  for (let i = 1; i < clean.length; i += 1) {
    if (clean[i] < min) min = clean[i];
    if (clean[i] > max) max = clean[i];
  }

  return {
    n: clean.length,
    missing,
    invalid,
    mean: rs.mean(clean),
    sd: clean.length > 1 ? rs.sd(clean) : null,
    variance: clean.length > 1 && typeof rs.variance === 'function' ? finiteOrNull(rs.variance(clean)) : null,
    median: rs.median(clean),
    min,
    q1,
    q3,
    max,
    iqr,
    mad: finiteOrNull(rs.mad(clean)),
    skewness: finiteOrNull(rs.skewness(clean)),
    kurtosis: finiteOrNull(rs.kurtosis(clean)),
    outlierCount,
  };
}


export function runShapiroWilk(values, tests) {
  if (typeof tests?.shapiroTest !== 'function') throw new TypeError('Shapiro-Wilk test is not available.');
  const clean = [];
  let missing = 0;
  let invalid = 0;
  for (const value of values) {
    if (value === null || value === undefined || value === '') {
      missing += 1;
      continue;
    }
    const number = Number(value);
    if (Number.isFinite(number)) clean.push(number);
    else invalid += 1;
  }
  const n = clean.length;
  if (n < 3 || n > 5000) return { available: false, reason: 'sampleSize', n };
  let min = clean[0];
  let max = clean[0];
  for (let i = 1; i < n; i += 1) {
    if (clean[i] < min) min = clean[i];
    if (clean[i] > max) max = clean[i];
  }
  if (min === max) return { available: false, reason: 'constant', n };
  return { available: true, n, result: tests.shapiroTest(clean) };
}


export function runNormalitySuite(values, tests) {
  if (typeof tests?.shapiroTest !== 'function' || typeof tests?.lillieTest !== 'function'
    || typeof tests?.cvmTest !== 'function' || typeof tests?.sfTest !== 'function') {
    throw new TypeError('The complete normality test API is not available.');
  }
  const clean = [];
  let missing = 0;
  let invalid = 0;
  for (const value of values) {
    if (value === null || value === undefined || value === '') {
      missing += 1;
      continue;
    }
    const number = Number(value);
    if (Number.isFinite(number)) clean.push(number);
    else invalid += 1;
  }
  const n = clean.length;
  let min = n ? clean[0] : NaN;
  let max = min;
  for (let i = 1; i < n; i += 1) {
    if (clean[i] < min) min = clean[i];
    if (clean[i] > max) max = clean[i];
  }
  const constant = n > 0 && min === max;
  const specs = [
    { id: 'shapiroWilk', labelKey: 'shapiroWilk', fn: tests.shapiroTest, min: 3, max: 5000 },
    { id: 'lilliefors', labelKey: 'lillieforsTest', fn: tests.lillieTest, min: 5, max: Infinity },
    { id: 'cvm', labelKey: 'cvmTest', fn: tests.cvmTest, min: 8, max: Infinity },
    { id: 'shapiroFrancia', labelKey: 'sfTest', fn: tests.sfTest, min: 5, max: 5000 },
  ];
  const results = specs.map((spec) => {
    if (constant) return { id: spec.id, labelKey: spec.labelKey, available: false, reason: 'constant' };
    if (n < spec.min || n > spec.max) return { id: spec.id, labelKey: spec.labelKey, available: false, reason: 'sampleSize' };
    return { id: spec.id, labelKey: spec.labelKey, available: true, result: spec.fn(clean) };
  });
  const primary = results[0];
  return {
    n,
    missing,
    invalid,
    available: primary.available,
    ...(primary.reason ? { reason: primary.reason } : {}),
    ...(primary.result ? { result: primary.result } : {}),
    tests: results,
  };
}


export function runGrubbsOutlierTest(values, tests, rs) {
  if (typeof tests?.grubbsTest !== 'function') throw new TypeError('Grubbs outlier test is not available.');
  const clean = [];
  let missing = 0;
  let invalid = 0;
  for (const value of values) {
    if (value === null || value === undefined || value === '') {
      missing += 1;
      continue;
    }
    const number = Number(value);
    if (Number.isFinite(number)) clean.push(number);
    else invalid += 1;
  }
  const n = clean.length;
  const base = { n, missing, invalid };
  if (n < 3) return { ...base, available: false, reason: 'sampleSize' };
  let min = clean[0];
  let max = clean[0];
  for (let i = 1; i < n; i += 1) {
    if (clean[i] < min) min = clean[i];
    if (clean[i] > max) max = clean[i];
  }
  if (min === max) return { ...base, available: false, reason: 'constant' };
  const mean = rs.mean(clean);
  const scale = Math.max(Math.abs(min), Math.abs(max), Math.abs(mean));
  const lowDistance = Math.abs(min / scale - mean / scale);
  const highDistance = Math.abs(max / scale - mean / scale);
  const testedValue = lowDistance > highDistance ? min : max;
  return {
    ...base,
    available: true,
    testedValue,
    result: tests.grubbsTest(clean, { twoSided: true }),
  };
}
