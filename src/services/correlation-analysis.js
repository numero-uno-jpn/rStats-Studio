function classify(value) {
  if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) return { kind: 'missing' };
  if (typeof value !== 'number' && typeof value !== 'string') return { kind: 'invalid' };
  const number = Number(value);
  return Number.isFinite(number) ? { kind: 'valid', value: number } : { kind: 'invalid' };
}

export function runCorrelationAnalysis({
  firstValues,
  secondValues,
  method = 'pearson',
  alternative = 'two.sided',
  confLevel = 0.95,
  exact,
  continuity = false,
}, corTest) {
  if (typeof corTest !== 'function') throw new TypeError('The correlation API is not available.');
  if (!['pearson', 'spearman', 'kendall'].includes(method)) throw new RangeError('Choose Pearson, Spearman, or Kendall correlation.');
  if (!['two.sided', 'less', 'greater'].includes(alternative)) throw new RangeError('The alternative hypothesis must be two.sided, less, or greater.');
  if (method === 'pearson' && !(Number(confLevel) > 0 && Number(confLevel) < 1)) {
    throw new RangeError('The confidence level must be between zero and one.');
  }
  if (exact !== undefined && typeof exact !== 'boolean') throw new TypeError('Exact inference must be true, false, or automatic.');
  if (typeof continuity !== 'boolean') throw new TypeError('Continuity correction must be a boolean.');
  if (!Array.isArray(firstValues) || !Array.isArray(secondValues) || firstValues.length !== secondValues.length) {
    throw new RangeError('Correlation variables must contain the same number of rows.');
  }

  const x = [];
  const y = [];
  let missingPairs = 0;
  let invalidPairs = 0;
  for (let index = 0; index < firstValues.length; index += 1) {
    const a = classify(firstValues[index]);
    const b = classify(secondValues[index]);
    if (a.kind === 'missing' || b.kind === 'missing') {
      missingPairs += 1;
    } else if (a.kind === 'invalid' || b.kind === 'invalid') {
      invalidPairs += 1;
    } else {
      x.push(a.value);
      y.push(b.value);
    }
  }

  const minimum = method === 'pearson' ? 3 : 2;
  if (x.length < minimum) {
    throw new RangeError(method === 'pearson'
      ? 'Pearson correlation requires at least three complete pairs.'
      : 'Rank correlation requires at least two complete pairs.');
  }

  const options = { method, alternative };
  if (method === 'pearson') options.confLevel = Number(confLevel);
  else {
    if (exact !== undefined) options.exact = exact;
    options.continuity = continuity;
  }
  const values = corTest(x, y, options);

  return {
    values,
    method,
    alternative,
    exact: method === 'pearson' ? null : (exact ?? null),
    continuity: method === 'pearson' ? false : continuity,
    confLevel: method === 'pearson' ? Number(confLevel) : null,
    sampleInfo: {
      totalPairs: firstValues.length,
      completePairs: x.length,
      missingPairs,
      invalidPairs,
      excludedPairs: missingPairs + invalidPairs,
    },
  };
}
