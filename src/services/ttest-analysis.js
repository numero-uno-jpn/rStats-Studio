function classify(value) {
  if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) return { kind: 'missing' };
  if (typeof value !== 'number' && typeof value !== 'string') return { kind: 'invalid' };
  const number = Number(value);
  return Number.isFinite(number) ? { kind: 'valid', value: number } : { kind: 'invalid' };
}

function cleanSample(values) {
  const clean = [];
  let missing = 0;
  let invalid = 0;
  for (const value of values) {
    const item = classify(value);
    if (item.kind === 'valid') clean.push(item.value);
    else if (item.kind === 'missing') missing += 1;
    else invalid += 1;
  }
  return { clean, missing, invalid };
}

// n, mean and standard deviation of each sample; left out when rStats.js's functions are not passed.
const summaryOf = (samples, descriptive) => (descriptive ? { summary: samples.map((values) => ({ n: values.length, mean: descriptive.mean(values), sd: values.length > 1 ? descriptive.sd(values) : null })) } : {});

export function runTTestAnalysis({
  mode = 'independent',
  firstValues,
  secondValues = [],
  mu = 0,
  alternative = 'two.sided',
  confLevel = 0.95,
  varEqual = false,
}, tTest, descriptive) {
  if (typeof tTest !== 'function') throw new TypeError('The t-test API is not available.');
  if (mu === null || mu === undefined || (typeof mu === 'string' && mu.trim() === '') || !Number.isFinite(Number(mu))) {
    throw new RangeError('The null mean or difference must be finite.');
  }
  if (!(Number(confLevel) > 0 && Number(confLevel) < 1)) throw new RangeError('The confidence level must be between zero and one.');
  if (!['two.sided', 'less', 'greater'].includes(alternative)) throw new RangeError('The alternative hypothesis must be two.sided, less, or greater.');

  if (mode === 'oneSample') {
    const sample = cleanSample(firstValues);
    if (sample.clean.length < 2) throw new RangeError('A one-sample t-test requires at least two valid observations.');
    const values = tTest(sample.clean, {
      mu: Number(mu),
      alternative,
      confLevel: Number(confLevel),
    });
    return {
      values,
      mode,
      sampleSizes: [sample.clean.length],
      ...summaryOf([sample.clean], descriptive),
      missing: sample.missing,
      invalid: sample.invalid,
    };
  }

  if (mode === 'paired') {
    if (!Array.isArray(firstValues) || !Array.isArray(secondValues) || firstValues.length !== secondValues.length) {
      throw new RangeError('Paired samples must contain the same number of rows.');
    }
    const x = [];
    const y = [];
    let missingPairs = 0;
    let invalidPairs = 0;
    for (let i = 0; i < firstValues.length; i += 1) {
      const a = classify(firstValues[i]);
      const b = classify(secondValues[i]);
      if (a.kind === 'missing' || b.kind === 'missing') {
        missingPairs += 1;
      } else if (a.kind === 'invalid' || b.kind === 'invalid') {
        invalidPairs += 1;
      } else {
        x.push(a.value);
        y.push(b.value);
      }
    }
    if (x.length < 2) throw new RangeError('A paired t-test requires at least two complete pairs.');
    const values = tTest(x, y, {
      paired: true,
      mu: Number(mu),
      alternative,
      confLevel: Number(confLevel),
    });
    return {
      values,
      mode,
      sampleSizes: [x.length, y.length],
      ...summaryOf([x, y], descriptive),
      missingPairs,
      invalidPairs,
      excludedPairs: missingPairs + invalidPairs,
    };
  }

  if (mode === 'independent') {
    const first = cleanSample(firstValues);
    const second = cleanSample(secondValues);
    if (first.clean.length < 1 || second.clean.length < 1) {
      throw new RangeError('An independent t-test requires valid observations in both groups.');
    }
    if (varEqual) {
      if (first.clean.length + second.clean.length < 3) {
        throw new RangeError('A pooled Student t-test requires at least three valid observations in total.');
      }
    } else if (first.clean.length < 2 || second.clean.length < 2) {
      throw new RangeError('A Welch t-test requires at least two valid observations in each group.');
    }
    const values = tTest(first.clean, second.clean, {
      varEqual: Boolean(varEqual),
      mu: Number(mu),
      alternative,
      confLevel: Number(confLevel),
    });
    return {
      values,
      mode,
      sampleSizes: [first.clean.length, second.clean.length],
      ...summaryOf([first.clean, second.clean], descriptive),
      missing: first.missing + second.missing,
      invalid: first.invalid + second.invalid,
    };
  }

  throw new RangeError('Unknown t-test mode.');
}
