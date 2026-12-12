export function fitCommonDistributions(values, distributions) {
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
  if (clean.length < 2) return { n: clean.length, missing, invalid, fits: [], reason: 'sampleSize' };
  for (const name of ['dnorm', 'dexp', 'dlnorm']) {
    if (typeof distributions?.[name] !== 'function') throw new TypeError('Required distribution function is not available: ' + name);
  }

  const n = clean.length;
  const sum = clean.reduce((total, value) => total + value, 0);
  const mean = sum / n;
  const centered = clean.map((value) => value - mean);
  const varianceMle = centered.reduce((total, value) => total + value * value, 0) / n;
  const fits = [];

  function addFit(name, parameters, logDensity, k) {
    const logLik = logDensity.reduce((total, value) => total + value, 0);
    if (!Number.isFinite(logLik)) {
      fits.push({ name, available: false, reason: 'likelihood' });
      return;
    }
    fits.push({
      name,
      available: true,
      parameters,
      logLik,
      aic: 2 * k - 2 * logLik,
      bic: k * Math.log(n) - 2 * logLik,
      k,
    });
  }

  const sd = Math.sqrt(varianceMle);
  if (sd > 0 && Number.isFinite(sd)) {
    addFit('normal', { mean, sd }, distributions.dnorm(clean, { mean, sd, log: true }), 2);
  } else {
    fits.push({ name: 'normal', available: false, reason: 'degenerate' });
  }

  if (clean.every((value) => value >= 0) && mean > 0) {
    const rate = 1 / mean;
    addFit('exponential', { rate }, distributions.dexp(clean, { rate, log: true }), 1);
  } else {
    fits.push({ name: 'exponential', available: false, reason: 'support' });
  }

  if (clean.every((value) => value > 0)) {
    const logs = clean.map(Math.log);
    const meanlog = logs.reduce((total, value) => total + value, 0) / n;
    const varianceLogMle = logs.reduce((total, value) => total + (value - meanlog) ** 2, 0) / n;
    const sdlog = Math.sqrt(varianceLogMle);
    if (sdlog > 0 && Number.isFinite(sdlog)) {
      addFit('lognormal', { meanlog, sdlog }, distributions.dlnorm(clean, { meanlog, sdlog, log: true }), 2);
    } else {
      fits.push({ name: 'lognormal', available: false, reason: 'degenerate' });
    }
  } else {
    fits.push({ name: 'lognormal', available: false, reason: 'support' });
  }

  return { n, missing, invalid, fits, reason: null };
}
