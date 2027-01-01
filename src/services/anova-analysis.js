import { levelComparator } from './data-definitions.js';
function classifyOutcome(value) {
  if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) {
    return { kind: 'missing' };
  }
  if (typeof value !== 'number' && typeof value !== 'string') return { kind: 'invalid' };
  const number = Number(value);
  return Number.isFinite(number) ? { kind: 'valid', value: number } : { kind: 'invalid' };
}

function classifyGroup(value) {
  if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '') || Number.isNaN(value)) {
    return { kind: 'missing' };
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? { kind: 'valid', value } : { kind: 'invalid' };
  }
  if (typeof value === 'string') return { kind: 'valid', value };
  return { kind: 'invalid' };
}

function normalizeLabels(labels) {
  const hasString = labels.some((label) => typeof label === 'string');
  return labels.map((label) => (hasString ? String(label) : Number(label)));
}

function compareLabels(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  const left = String(a);
  const right = String(b);
  return left < right ? -1 : left > right ? 1 : 0;
}

function summarize(values, descriptive) {
  if (typeof descriptive?.mean !== 'function' || typeof descriptive?.sd !== 'function') {
    throw new TypeError('The descriptive statistics are unavailable.');
  }
  return {
    n: values.length,
    mean: descriptive.mean(values),
    sd: descriptive.sd(values),
  };
}

function buildPairwise(postHoc) {
  if (!postHoc) return [];
  const pairs = [];
  for (let row = 0; row < postHoc.rowNames.length; row += 1) {
    for (let column = 0; column < postHoc.colNames.length; column += 1) {
      const pValue = postHoc.pValue[row]?.[column];
      if (!Number.isFinite(pValue)) continue;
      pairs.push({
        group1: postHoc.colNames[column],
        group2: postHoc.rowNames[row],
        statistic: postHoc.statistic[row]?.[column],
        pValue,
      });
    }
  }
  return pairs;
}

// η² and ω² with two-sided intervals. They split the sum of squares of the analysis with equal variances.
function effectsOf(values, groups, confLevel, tests) {
  if (typeof tests.etaSquared !== 'function' || typeof tests.lm !== 'function') return null;
  try {
    const fit = tests.lm('value ~ group', { value: values, group: groups.map(String) });
    const read = (id, { table: [[estimate, , low, high]] }) => ({ id, estimate, confInt: [low, high] });
    const found = [read('eta', tests.etaSquared(fit, { alternative: 'two.sided', ci: confLevel })), read('omega', tests.omegaSquared(fit, { alternative: 'two.sided', ci: confLevel }))];
    return found.every(({ estimate }) => Number.isFinite(estimate)) ? { confLevel, rows: found } : null;
  } catch { return null; } // no spread
}

// The simultaneous intervals of the differences, by pair: from the same distribution as the p values.
function pairIntervals(postHoc, samples, confLevel, tests) {
  const { i, j, lwr, upr } = postHoc === 'tukey' ? tests.TukeyHSD(samples, { confLevel }) : tests.gamesHowellIntervals(samples, { confLevel });
  return new Map(i.map((second, k) => [`${j[k] - 1} ${second - 1}`, Number.isFinite(upr[k] - lwr[k]) ? [lwr[k], upr[k]] : null]));
}

export function runAnovaAnalysis({
  values,
  groups,
  varEqual = false,
  postHoc = 'games-howell',
  levels = null,
  confLevel = 0.95,
}, tests, translate = (key) => key, descriptive) {
  if (typeof tests?.onewayTest !== 'function') throw new TypeError(translate('anovaApiUnavailable'));
  if (!Array.isArray(values) || !Array.isArray(groups) || values.length !== groups.length) {
    throw new RangeError(translate('anovaRowsMismatch'));
  }
  if (!['games-howell', 'tukey', 'none'].includes(postHoc)) {
    throw new RangeError(translate('anovaInvalidPostHoc'));
  }
  if (postHoc === 'tukey' && !varEqual) {
    throw new RangeError(translate('anovaTukeyEqualVariances'));
  }

  if (!(confLevel > 0 && confLevel < 1)) throw new RangeError(translate('metaConfidenceInvalid'));

  const cleanValues = [];
  const rawGroups = [];
  let missingOutcome = 0;
  let invalidOutcome = 0;
  let missingGroup = 0;
  let invalidGroup = 0;
  let excludedRows = 0;

  for (let index = 0; index < values.length; index += 1) {
    const outcome = classifyOutcome(values[index]);
    const group = classifyGroup(groups[index]);
    if (outcome.kind === 'missing') missingOutcome += 1;
    else if (outcome.kind === 'invalid') invalidOutcome += 1;
    if (group.kind === 'missing') missingGroup += 1;
    else if (group.kind === 'invalid') invalidGroup += 1;

    if (outcome.kind !== 'valid' || group.kind !== 'valid') {
      excludedRows += 1;
      continue;
    }
    cleanValues.push(outcome.value);
    rawGroups.push(group.value);
  }

  const cleanGroups = normalizeLabels(rawGroups);
  const groupedValues = new Map();
  cleanGroups.forEach((label, index) => {
    if (!groupedValues.has(label)) groupedValues.set(label, []);
    groupedValues.get(label).push(cleanValues[index]);
  });
  const labels = [...groupedValues.keys()].sort(levelComparator(levels, compareLabels));
  if (labels.length < 2) throw new RangeError(translate('anovaNeedsTwoGroups'));
  if (labels.some((label) => groupedValues.get(label).length < 2)) {
    throw new RangeError(translate('anovaGroupMinimum'));
  }

  const groupSummary = labels.map((label) => ({
    group: String(label),
    ...summarize(groupedValues.get(label), descriptive),
  }));
  const valuesResult = tests.onewayTest(cleanValues, cleanGroups, { varEqual: Boolean(varEqual) });
  // The group order (the column's category order) sets the direction of the pairs (rStats.js `levels`).
  const groupLevels = { levels: { g: labels } };
  let postHocResult = null;
  if (postHoc === 'games-howell') {
    if (typeof tests.gamesHowellTest !== 'function') throw new TypeError(translate('anovaApiUnavailable'));
    postHocResult = tests.gamesHowellTest(cleanValues, cleanGroups, groupLevels);
  } else if (postHoc === 'tukey') {
    if (typeof tests.tukeyTest !== 'function') throw new TypeError(translate('anovaApiUnavailable'));
    postHocResult = tests.tukeyTest(cleanValues, cleanGroups, groupLevels);
  }

  let pairwise = buildPairwise(postHocResult);
  if (pairwise.length) {
    const intervals = pairIntervals(postHoc, labels.map((label) => groupedValues.get(label)), confLevel, tests);
    const place = (group) => labels.findIndex((label) => String(label) === String(group));
    pairwise = pairwise.map((pair) => ({ ...pair, confInt: intervals.get(`${place(pair.group1)} ${place(pair.group2)}`) ?? null }));
  }

  return {
    values: valuesResult,
    groupSummary,
    postHoc: postHocResult,
    pairwise,
    confLevel,
    postHocChoice: postHoc,
    effects: effectsOf(cleanValues, cleanGroups, confLevel, tests),
    varEqual: Boolean(varEqual),
    sampleInfo: {
      totalRows: values.length,
      includedRows: cleanValues.length,
      excludedRows,
      missingOutcome,
      invalidOutcome,
      missingGroup,
      invalidGroup,
      groupCount: groupSummary.length,
    },
  };
}
