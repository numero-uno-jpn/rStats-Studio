import { levelComparator } from './data-definitions.js';
function classifyValue(value) {
  if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) return { kind: 'missing' };
  if (typeof value !== 'number' && typeof value !== 'string') return { kind: 'invalid' };
  const number = Number(value);
  return Number.isFinite(number) ? { kind: 'valid', value: number } : { kind: 'invalid' };
}

function classifyGroup(value) {
  if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) return { kind: 'missing' };
  if (typeof value === 'number') return Number.isFinite(value) ? { kind: 'valid', value } : { kind: 'invalid' };
  if (typeof value === 'string') return { kind: 'valid', value };
  return { kind: 'invalid' };
}

function compareLabels(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  const x = String(a);
  const y = String(b);
  return x < y ? -1 : x > y ? 1 : 0;
}

function pairwiseRows(result) {
  if (!result) return [];
  const pairs = [];
  for (let row = 0; row < result.rowNames.length; row += 1) {
    for (let column = 0; column < result.colNames.length; column += 1) {
      const statistic = result.statistic[row]?.[column];
      const pValue = result.pValue[row]?.[column];
      if (Number.isNaN(pValue)) continue;
      pairs.push({
        group1: result.colNames[column],
        group2: result.rowNames[row],
        statistic,
        pValue,
      });
    }
  }
  return pairs;
}

export function runNonparametricAnalysis({
  values,
  groups,
  twoGroupTest = 'wilcoxon',
  alternative = 'two.sided',
  mu = 0,
  exact = null,
  correct = true,
  confInt = false,
  confLevel = 0.95,
  tolRoot = 1e-4,
  postHoc = 'dunn',
  pAdjustMethod = 'auto',
  nemenyiDist = 'Tukey',
  levels: levelOrder = null,
}, api, descriptives = null) {
  if (!api || typeof api.wilcoxTest !== 'function' || typeof api.kruskalTest !== 'function') {
    throw new TypeError('The nonparametric test APIs are not available.');
  }
  if (!Array.isArray(values) || !Array.isArray(groups) || values.length !== groups.length) {
    throw new RangeError('Outcome and group columns must contain the same number of rows.');
  }
  if (!['two.sided', 'less', 'greater'].includes(alternative)) throw new RangeError('Choose a valid alternative hypothesis.');
  if (!Number.isFinite(Number(mu))) throw new RangeError('The null location difference must be finite.');
  if (exact !== null && exact !== undefined && typeof exact !== 'boolean') throw new TypeError('Exact inference must be automatic, true, or false.');
  if (![true, false, 0, 1, 2, 3].includes(correct)) throw new RangeError('The continuity correction must be true, false, or an integer from 0 to 3.');
  if (typeof confInt !== 'boolean') throw new TypeError('The confidence-interval option must be a boolean.');
  if (confInt && !(Number(confLevel) > 0 && Number(confLevel) < 1)) throw new RangeError('The confidence level must be between zero and one.');
  if (!(Number(tolRoot) > 0) || !Number.isFinite(Number(tolRoot))) throw new RangeError('The root-search tolerance must be finite and positive.');

  const cleanValues = [];
  const cleanGroups = [];
  let missingRows = 0;
  let invalidRows = 0;
  for (let i = 0; i < values.length; i += 1) {
    const value = classifyValue(values[i]);
    const group = classifyGroup(groups[i]);
    if (value.kind === 'missing' || group.kind === 'missing') {
      missingRows += 1;
    } else if (value.kind === 'invalid' || group.kind === 'invalid') {
      invalidRows += 1;
    } else {
      cleanValues.push(value.value);
      cleanGroups.push(group.value);
    }
  }

  const levels = [...new Set(cleanGroups)].sort(levelComparator(levelOrder, compareLabels));
  if (levels.length < 2) throw new RangeError('At least two non-missing groups are required.');
  const groupSamples = levels.map((level) => cleanValues.filter((_, i) => cleanGroups[i] === level));
  if (groupSamples.some((sample) => sample.length < 1)) throw new RangeError('Every group must contain at least one valid observation.');

  const groupSummary = levels.map((group, index) => ({ group: String(group), n: groupSamples[index].length }));
  const sampleInfo = {
    totalRows: values.length,
    completeRows: cleanValues.length,
    missingRows,
    invalidRows,
    excludedRows: missingRows + invalidRows,
    groupCount: levels.length,
    // Quartiles as R's default (type 7), as in Table 1.
    ...(descriptives ? { summary: groupSamples.map((sample) => {
      const [q1, q3] = descriptives.quantile(sample, [0.25, 0.75]);
      return { median: descriptives.median(sample), q1, q3 };
    }) } : {}),
  };

  if (levels.length === 2 && twoGroupTest === 'brunner-munzel') {
    if (typeof api.brunnerMunzelTest !== 'function') throw new TypeError('The Brunner–Munzel API is not available.');
    if (!(Number(confLevel) > 0 && Number(confLevel) < 1)) throw new RangeError('The confidence level must be between zero and one.');
    return {
      kind: 'brunner-munzel',
      values: api.brunnerMunzelTest(groupSamples[0], groupSamples[1], { alternative, confLevel: Number(confLevel) }),
      groupSummary,
      sampleInfo,
      alternative,
      confLevel: Number(confLevel),
      pairwise: [],
      postHoc: null,
    };
  }

  if (levels.length === 2) {
    const options = {
      alternative,
      mu: Number(mu),
      correct,
      confInt,
      confLevel: Number(confLevel),
      tolRoot: Number(tolRoot),
    };
    if (exact !== null && exact !== undefined) options.exact = exact;
    const result = api.wilcoxTest(groupSamples[0], groupSamples[1], options);
    return {
      kind: 'wilcoxon',
      values: result,
      groupSummary,
      sampleInfo,
      alternative,
      exact: exact ?? null,
      correct,
      confInt,
      confLevel: confInt ? Number(confLevel) : null,
      pairwise: [],
      postHoc: null,
    };
  }

  if (!['none', 'dunn', 'conover', 'nemenyi'].includes(postHoc)) throw new RangeError('Choose Dunn, Conover, Nemenyi, or no post-hoc test.');
  const valuesResult = api.kruskalTest(cleanValues, cleanGroups);
  // The group order (the column's category order) sets the direction of the pairs (rStats.js `levels`).
  const groupLevels = { g: levels };
  let postHocResult = null;
  if (postHoc === 'dunn') {
    if (typeof api.kwAllPairsDunnTest !== 'function') throw new TypeError('The Dunn post-hoc API is not available.');
    postHocResult = api.kwAllPairsDunnTest(cleanValues, cleanGroups, { pAdjustMethod: pAdjustMethod === 'auto' ? 'holm' : pAdjustMethod, levels: groupLevels });
  } else if (postHoc === 'conover') {
    if (typeof api.kwAllPairsConoverTest !== 'function') throw new TypeError('The Conover post-hoc API is not available.');
    if (cleanValues.length <= levels.length) throw new RangeError('Conover comparisons require positive within-group degrees of freedom; add observations or choose Dunn/Nemenyi.');
    postHocResult = api.kwAllPairsConoverTest(cleanValues, cleanGroups, { pAdjustMethod: pAdjustMethod === 'auto' ? 'single-step' : pAdjustMethod, levels: groupLevels });
  } else if (postHoc === 'nemenyi') {
    if (typeof api.kwAllPairsNemenyiTest !== 'function') throw new TypeError('The Nemenyi post-hoc API is not available.');
    postHocResult = api.kwAllPairsNemenyiTest(cleanValues, cleanGroups, { dist: nemenyiDist, levels: groupLevels });
  }

  return {
    kind: 'kruskal',
    values: valuesResult,
    groupSummary,
    sampleInfo,
    pairwise: pairwiseRows(postHocResult),
    postHoc: postHocResult ? {
      method: postHoc,
      pAdjustMethod: postHocResult.pAdjustMethod ?? null,
      distribution: postHocResult.dist ?? null,
      warnings: postHocResult.warnings ?? [],
    } : null,
  };
}
