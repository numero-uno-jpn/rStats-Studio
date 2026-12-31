// Table 1 (the background table of a study): the table is assembled here, every number in it comes from rStats.js.
// The design follows ReactiveStat's Table One (the author's own); see docs/UI_SPECIFICATION.ja.md §27.
//
// buildTableOne(dataset, settings, rs) returns a model of the table (columns, rows, cells, tests, notes); the text of
// the cells is made by services/table-one-format.js. `rs` holds the rStats.js entry points { tests, descriptive, causal }.
import { boschlooTestOf, fisherTestOf } from './fisher.js';
import { orderedLevels } from './data-definitions.js';

export const TABLE_ONE_LIMITS = { groups: 50, levels: 50, cells: 10000 };

// Column keys besides the group levels.
export const OVERALL = '__overall__';
export const OTHER = '__other__';
export const MISSING = '__missing__';

/** The tests a row can use; `auto` chooses from the variable, the groups and the table options (resolveTest). */
export const CONTINUOUS_TESTS = ['auto', 'welch-t', 'welch-anova', 'brunner-munzel', 'kruskal-wallis', 'jonckheere', 'linear-trend', 'student-t', 'anova', 'mann-whitney', 'none'];
export const CATEGORICAL_TESTS = ['auto', 'n-1-chisq', 'fisher', 'fisher-midp', 'chisq', 'chisq-yates', 'boschloo', 'binom', 'cochran-armitage', 'spearman', 'kendall', 'linear-by-linear', 'none'];
export const TWO_BY_TWO_TESTS = ['n-1-chisq', 'fisher', 'fisher-midp', 'chisq', 'chisq-yates', 'boschloo'];
export const BOSCHLOO_MAX_N = 300;

export function defaultTableOneOptions() {
  return {
    showOverall: true,
    overallPosition: 'left',
    showGroupN: true,
    showContinuousN: false,
    showPValue: false, // a table of the features at the start needs none (CONSORT); the wizard asks
    showSMD: false,
    categoryFormat: 'n-percent', // or 'percent-n-total'
    confidenceLevel: 0.95,
    twoByTwoTest: 'n-1-chisq',
    twoGroupNonParametric: 'brunner-munzel', // or 'mann-whitney'
    useBinom: true,
    useCochranArmitage: true,
    correlation: 'auto', // or 'pearson', 'spearman': with the continuous columns
    ordinalAssociation: 'none', // 'spearman' | 'kendall' | 'linear-by-linear'
    useJonckheere: false,
    useLinearTrend: false,
    marks: 'letters', // MARK_PRESETS in table-one-format.js; not asterisks, which read as "significant" beside a p value
    digits: 3, // significant digits of the summaries
    pDigits: 3,
    percentDigits: 1,
  };
}

export function defaultTableOneSettings() {
  return {
    // byContinuous: no groups, but a column for each chosen continuous variable ("Group by" offers it, the exception).
    grouping: { column: null, byContinuous: false, levels: [], showOther: false, showMissing: true, ordered: false },
    targets: [],
    continuousColumns: [], // the chosen ones; their order is that of continuousItems
    continuousOrder: [], // the list as it was arranged
    options: defaultTableOneOptions(),
  };
}

/** The correlation of a continuous row with the continuous columns: the chosen one, or by how the row is summarized. */
export const correlationMethodOf = (target, options) => (['pearson', 'spearman'].includes(options?.correlation) ? options.correlation : target.summary === 'median' ? 'spearman' : 'pearson');

const isMissing = (value) => value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value));
export const isNumericVariable = (variable) => ['number', 'integer'].includes(variable?.type);

/** The continuous variables as the settings list them, [{ variable, enabled }]: as arranged, the others after them in the order of the data. */
export function continuousItems(variables, settings) {
  const offered = variables.filter((variable) => isNumericVariable(variable) && variable.role === 'continuous');
  const arranged = (settings.continuousOrder || []).map((id) => offered.find((variable) => variable.id === id)).filter(Boolean);
  const chosen = settings.continuousColumns || [];
  return [...new Set([...arranged, ...offered])].map((variable) => ({ variable, enabled: chosen.includes(variable.id) }));
}

/** The variables that get a column of their own, from left to right: as the list shows them, not as they were chosen. */
export function continuousColumnsOf(variables, settings) {
  if (!settings.grouping?.byContinuous || variables.some((variable) => variable.id === settings.grouping.column)) return [];
  return continuousItems(variables, settings).filter((item) => item.enabled).map((item) => item.variable);
}

/** Levels as the settings keep them: [{ value, enabled }], in the variable's order, all enabled. */
export function levelItems(variable, values) {
  return orderedLevels(variable, values).map((value) => ({ value, enabled: true }));
}

/** The levels of saved items brought up to date with the data: kept order and choices, new levels added at the end. */
export function mergeLevelItems(items, variable, values) {
  const current = orderedLevels(variable, values);
  const known = new Set(current);
  const kept = (items || []).filter((item) => known.has(String(item.value))).map((item) => ({ value: String(item.value), enabled: item.enabled !== false }));
  const seen = new Set(kept.map((item) => item.value));
  return [...kept, ...current.filter((value) => !seen.has(value)).map((value) => ({ value, enabled: true }))];
}

/** A new row for a variable: continuous for a continuous numeric variable, otherwise categorical. */
export function defaultTarget(variable, values) {
  const continuous = isNumericVariable(variable) && variable.role !== 'nominal' && variable.role !== 'ordinal';
  return {
    column: variable.id,
    type: continuous ? 'continuous' : 'categorical',
    summary: 'mean', // or 'median'
    dispersion: 'sd', // mean: 'sd' | 'sem' | 'ci' | 'none'; median: 'iqr' | 'none'
    showRange: false,
    test: 'auto',
    levels: continuous ? [] : levelItems(variable, values),
    showOther: false,
    showMissing: true,
    ordered: variable.role === 'ordinal',
  };
}

const textOf = (value) => (isMissing(value) ? null : String(value));

function groupColumns(dataset, grouping) {
  const variable = dataset.variables.find((item) => item.id === grouping?.column);
  if (!variable) return { variable: null, columns: [{ key: OVERALL, rows: dataset.rows }], unshown: [] };
  const values = dataset.rows.map((row) => row[variable.name]);
  const items = mergeLevelItems(grouping.levels, variable, values);
  const enabled = items.filter((item) => item.enabled).map((item) => item.value);
  const enabledSet = new Set(enabled);
  const byLevel = new Map(enabled.map((level) => [level, []]));
  const other = [];
  const missing = [];
  for (const row of dataset.rows) {
    const text = textOf(row[variable.name]);
    if (text === null) missing.push(row);
    else if (enabledSet.has(text)) byLevel.get(text).push(row);
    else other.push(row);
  }
  const columns = enabled.map((level) => ({ key: level, label: level, rows: byLevel.get(level), group: true }));
  if (grouping.showOther && other.length) columns.push({ key: OTHER, rows: other, group: true, other: true });
  if (grouping.showMissing && missing.length) columns.push({ key: MISSING, rows: missing, missingGroup: true });
  // Hiding the column of the rows with no group does not take these people out of the whole; a group that was not chosen is out.
  return { variable, items, columns, unshown: grouping.showMissing ? [] : missing };
}

/** The test of a row, `auto` resolved (null when there is nothing to test). */
export function resolveTest(target, context) {
  const { groupCount, groupOrdered, levelCount, options } = context;
  if (target.test && target.test !== 'auto') return target.test === 'none' ? null : target.test;
  if (target.type === 'continuous') {
    if (groupCount < 2) return null;
    if (target.summary === 'median') {
      if (groupCount >= 3 && groupOrdered && options.useJonckheere) return 'jonckheere';
      if (groupCount === 2) return options.twoGroupNonParametric === 'mann-whitney' ? 'mann-whitney' : 'brunner-munzel';
      return 'kruskal-wallis';
    }
    if (groupCount >= 3 && groupOrdered && options.useLinearTrend) return 'linear-trend';
    return groupCount === 2 ? 'welch-t' : 'welch-anova';
  }
  if (groupCount < 1 || levelCount < 1) return null;
  if (options.ordinalAssociation !== 'none' && target.ordered && groupOrdered && levelCount >= 3 && groupCount >= 3) return options.ordinalAssociation;
  if (options.useCochranArmitage && ((target.ordered && levelCount >= 3 && groupCount === 2) || (levelCount === 2 && groupOrdered && groupCount >= 3))) return 'cochran-armitage';
  if (groupCount === 1) return levelCount === 2 && options.useBinom ? 'binom' : null;
  if (levelCount === 2 && groupCount === 2) return options.twoByTwoTest;
  return 'chisq';
}

/**
 * The test really used: the 'N − 1' chi-squared test of a 2 × 2 table gives way to Fisher's test when an expected
 * count is below 1 (Campbell 2007, as the original ReactiveStat); the notes name the test used.
 */
export function usedTest(test, expected) {
  return test === 'n-1-chisq' && expected?.cells === 4 && expected.min < 1 ? 'fisher' : test;
}

/**
 * The expected counts of a table [level][group] (rStats.js chisqTest): { matrix, cells, small (below 5), min }, with
 * NaN in the matrix for the rows and columns of zeros; null when no test is possible.
 */
export function expectedCounts(rs, table) {
  const keepRows = table.map((row) => row.some((count) => count > 0));
  const keepColumns = (table[0] ?? []).map((_, j) => table.some((row) => row[j] > 0));
  const kept = table.filter((_, i) => keepRows[i]).map((row) => row.filter((_, j) => keepColumns[j]));
  if (kept.length < 2 || kept[0].length < 2) return null;
  try {
    const values = rs.tests.chisqTest(kept, { correct: false }).expected.map((row) => [...row]);
    const flat = values.flat();
    const rest = values.map((row) => [...row]);
    const matrix = table.map((row, i) => {
      const source = keepRows[i] ? rest.shift() : null;
      return row.map((_, j) => (source && keepColumns[j] ? source.shift() : NaN));
    });
    return { matrix, cells: flat.length, small: flat.filter((value) => value < 5).length, min: Math.min(...flat) };
  } catch { return null; }
}

/** Expected counts too small for the chi-squared approximation: one below 1, or more than 20% below 5 (Cochran). */
export function expectedTooSmall(expected) {
  return Boolean(expected) && (expected.min < 1 || expected.small / expected.cells > 0.2);
}

function numbers(rows, name) {
  const out = [];
  let missing = 0;
  let invalid = 0;
  for (const row of rows) {
    const value = row[name];
    if (isMissing(value)) { missing += 1; continue; }
    const number = typeof value === 'number' ? value : Number(String(value).trim());
    if (Number.isFinite(number)) out.push(number); else invalid += 1;
  }
  return { values: out, missing, invalid };
}

function continuousCell(rs, values, missing, confidenceLevel) {
  const { descriptive: d, tests } = rs;
  const n = values.length;
  const cell = { n, missing };
  if (!n) return cell;
  cell.mean = d.mean(values);
  cell.median = d.median(values);
  [cell.min, cell.max] = d.range(values);
  if (n >= 2) {
    cell.sd = d.sd(values);
    [cell.q1, cell.q3] = d.quantile(values, [0.25, 0.75]);
    try {
      const one = tests.tTest(values, { confLevel: confidenceLevel });
      cell.sem = one.stdErr;
      cell.ci = one.confInt;
    } catch { /* a constant sample: no SEM interval */ }
  } else {
    cell.q1 = cell.q3 = values[0];
  }
  return cell;
}

const attempt = (fn) => {
  try {
    const result = fn();
    return { pValue: result.pValue, warnings: result.warnings ?? [] };
  } catch (error) {
    return { pValue: NaN, error: error?.message || String(error) };
  }
};

function continuousTest(rs, test, groups, scores) {
  const t = rs.tests;
  const samples = groups.map((group) => group.values);
  // A test of two groups chosen before a third one came in would silently leave that group out.
  if (['welch-t', 'student-t', 'brunner-munzel', 'mann-whitney'].includes(test) && samples.length !== 2) return { pValue: NaN, error: 'this test compares exactly two groups' };
  switch (test) {
    case 'welch-t': return attempt(() => t.tTest(samples[0], samples[1]));
    case 'student-t': return attempt(() => t.tTest(samples[0], samples[1], { varEqual: true }));
    case 'welch-anova': return attempt(() => t.onewayTest(samples));
    case 'anova': return attempt(() => t.onewayTest(samples, { varEqual: true }));
    case 'brunner-munzel': return attempt(() => t.brunnerMunzelTest(samples[0], samples[1]));
    case 'mann-whitney': return attempt(() => t.wilcoxTest(samples[0], samples[1]));
    case 'kruskal-wallis': return attempt(() => t.kruskalTest(samples));
    case 'jonckheere': {
      const x = samples.flat();
      const g = groups.flatMap((group) => group.values.map(() => group.key));
      return attempt(() => t.jonckheereTest(x, g, { levels: groups.map((group) => group.key), variant: 'clinfun' }));
    }
    case 'linear-trend': {
      const x = groups.flatMap((group, index) => group.values.map(() => scores[index]));
      return attempt(() => ({ pValue: t.lm(x, samples.flat()).coefTable.pValue[1] }));
    }
    default: return { pValue: NaN, error: `unknown test ${test}` };
  }
}

/** The contingency table [rows: levels][columns: groups], with rows or columns of zeros left out. */
function dropEmpty(table) {
  const rows = table.filter((row) => row.some((count) => count > 0));
  const keep = rows[0]?.map((_, j) => rows.some((row) => row[j] > 0)) ?? [];
  return rows.map((row) => row.filter((_, j) => keep[j]));
}

function categoricalTest(rs, test, table, { levelScores, groupScores }) {
  const t = rs.tests;
  // A test chosen before more groups or levels came in would silently leave them out.
  if (test === 'binom' && (table[0].length !== 1 || table.length !== 2)) return { pValue: NaN, error: 'this test needs one group and two levels' };
  if (test === 'cochran-armitage' && table[0].length !== 2 && table.length !== 2) return { pValue: NaN, error: 'this test needs two groups or two levels' };
  // The binomial test of one group: the first of the two levels against 0.5.
  if (test === 'binom') return attempt(() => t.binomTest(table[0][0], table[0][0] + table[1][0]));
  const counts = dropEmpty(table);
  const total = counts.flat().reduce((sum, count) => sum + count, 0);
  if (counts.length < 2 || (counts[0]?.length ?? 0) < 2) return { pValue: NaN, error: 'fewer than two non-empty rows or columns' };
  switch (test) {
    case 'fisher': return attempt(() => fisherTestOf(rs, counts));
    case 'fisher-midp': return attempt(() => t.fisherTest(counts, { midp: true }));
    case 'n-1-chisq': return attempt(() => t.chisqTest(counts, { nMinus1: true }));
    case 'chisq': return attempt(() => t.chisqTest(counts, { correct: false }));
    case 'chisq-yates': return attempt(() => t.chisqTest(counts, { correct: true }));
    case 'boschloo':
      if (total > BOSCHLOO_MAX_N) return { pValue: NaN, error: `Boschloo's test is offered for N ≤ ${BOSCHLOO_MAX_N}` };
      return attempt(() => boschlooTestOf(rs, counts));
    case 'cochran-armitage': {
      // Two groups: the events of the first group by ordered level; two levels: the first level by ordered group.
      // A level or group without any row says nothing about the trend; the others keep their scores.
      const [events, others, scores] = table[0].length === 2 ? [table.map((row) => row[0]), table.map((row) => row[1]), levelScores] : [...table, groupScores];
      const used = events.map((_, index) => index).filter((index) => events[index] + others[index] > 0);
      return attempt(() => t.propTrendTest(used.map((index) => events[index]), used.map((index) => events[index] + others[index]), used.map((index) => scores[index])));
    }
    case 'linear-by-linear': return attempt(() => t.lblTest(table));
    case 'spearman':
    case 'kendall': {
      const x = [];
      const y = [];
      table.forEach((row, i) => row.forEach((count, j) => { for (let k = 0; k < count; k += 1) { x.push(i + 1); y.push(j + 1); } }));
      return attempt(() => t.corTest(x, y, { method: test }));
    }
    default: return { pValue: NaN, error: `unknown test ${test}` };
  }
}

function mean(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/**
 * SMD between the groups: rStats.js tableOneSmd for each pair; with three or more groups their mean, as tableone's
 * "average" (user's decision 2026-12-22: the mean is taken in Studio). `factor` for a categorical variable.
 */
function smdOf(rs, groups, valueOf, factor) {
  if (groups.length < 2 || !rs.causal?.tableOneSmd) return null;
  const pairs = [];
  for (let i = 0; i < groups.length; i += 1) {
    for (let j = i + 1; j < groups.length; j += 1) {
      const x = [...groups[i].rows, ...groups[j].rows].map(valueOf);
      const g = [...groups[i].rows.map(() => 0), ...groups[j].rows.map(() => 1)];
      let value;
      try { value = rs.causal.tableOneSmd(x, g, factor ? { factor: true } : {}); } catch { value = NaN; }
      pairs.push({ a: groups[i].key, b: groups[j].key, value });
    }
  }
  const finite = pairs.map((pair) => pair.value);
  return { value: finite.every(Number.isFinite) ? mean(finite) : NaN, pairs };
}

/**
 * The model of the table. Returns { error } when the table cannot be made (too many groups or cells), otherwise
 * { columns, rows, tests, notes }: each row is { kind: 'n' | 'continuous' | 'categorical' | 'level' | 'notice', ... }
 * with cells keyed by column key.
 */
export function buildTableOne(dataset, settings, rs) {
  const options = { ...defaultTableOneOptions(), ...(settings.options || {}) };
  const grouping = { ...defaultTableOneSettings().grouping, ...(settings.grouping || {}) };
  const { variable: groupVariable, items: groupItems, columns: baseColumns, unshown } = groupColumns(dataset, grouping);
  const grouped = Boolean(groupVariable);
  const groupLevelCount = groupItems?.length ?? 0;
  if (grouped && groupLevelCount > TABLE_ONE_LIMITS.groups) return { error: 'tooManyGroups', count: groupLevelCount };

  const continuousColumns = continuousColumnsOf(dataset.variables, settings);
  const overall = { key: OVERALL, rows: grouped ? [...baseColumns.flatMap((column) => column.rows), ...unshown] : dataset.rows, overall: true };
  const groupCols = grouped ? baseColumns : [];
  // Without grouping the whole sample is the only column (then the continuous columns); with it, where asked.
  const overallLeft = !grouped || (options.showOverall && options.overallPosition !== 'right');
  const overallRight = grouped && options.showOverall && options.overallPosition === 'right';
  const columns = [
    ...(overallLeft ? [overall] : []),
    ...groupCols,
    ...(overallRight ? [overall] : []),
    ...continuousColumns.map((variable) => ({ key: 'cor:' + variable.id, variable, rows: dataset.rows, continuousColumn: true })),
  ];
  const targets = (settings.targets || []).map((target) => ({ target, variable: dataset.variables.find((item) => item.id === target.column) })).filter((item) => item.variable);
  const estimated = columns.length * (1 + targets.reduce((sum, { target }) => sum + (target.type === 'categorical' ? (target.levels?.length || 1) + 2 : 2), 0));
  if (estimated > TABLE_ONE_LIMITS.cells) return { error: 'tooManyCells', count: estimated };

  // The groups that are tested: the chosen levels and "Other" (never the missing group); SMD without "Other".
  const tested = groupCols.filter((column) => column.group);
  const smdGroups = tested.filter((column) => !column.other);
  const groupOrdered = grouped && grouping.ordered;
  const testedForTrend = groupOrdered ? smdGroups : tested;

  const rows = [];
  const usedTests = [];
  const noteTest = (test) => { if (test && !usedTests.includes(test)) usedTests.push(test); };

  if (options.showGroupN) {
    rows.push({ kind: 'n', cells: Object.fromEntries(columns.filter((column) => !column.continuousColumn).map((column) => [column.key, { n: column.rows.length }])) });
  }

  for (const { target, variable } of targets) {
    if (target.type === 'continuous') {
      const per = new Map();
      const cells = {};
      let invalid = 0;
      for (const column of columns) {
        if (column.continuousColumn) {
          // Missing values are looked for before the conversion: Number(null) is 0.
          const pairs = column.rows.map((row) => [row[variable.name], row[column.variable.name]])
            .filter((pair) => !pair.some(isMissing)).map((pair) => pair.map(Number)).filter((pair) => pair.every(Number.isFinite));
          let estimate = NaN;
          if (pairs.length >= 3) {
            try { estimate = rs.tests.corTest(pairs.map((pair) => pair[0]), pairs.map((pair) => pair[1]), { method: correlationMethodOf(target, options) }).estimate; } catch { /* left empty */ }
          }
          cells[column.key] = { correlation: Array.isArray(estimate) ? estimate[0] : estimate, method: correlationMethodOf(target, options), n: pairs.length };
          continue;
        }
        const data = numbers(column.rows, variable.name);
        invalid += data.invalid;
        per.set(column.key, data);
        cells[column.key] = continuousCell(rs, data.values, data.missing, options.confidenceLevel);
      }
      const test = grouped ? resolveTest(target, { groupCount: tested.length, groupOrdered, levelCount: 0, options }) : null;
      const trend = test === 'jonckheere' || test === 'linear-trend';
      const testGroups = (trend ? testedForTrend : tested).map((column) => ({ key: column.key, values: per.get(column.key).values }));
      const result = test && options.showPValue ? continuousTest(rs, test, testGroups, testGroups.map((_, index) => index + 1)) : null;
      if (result) noteTest(test);
      const smd = options.showSMD ? smdOf(rs, smdGroups, (row) => { const value = row[variable.name]; return isMissing(value) ? null : Number(value); }, false) : null;
      rows.push({ kind: 'continuous', column: variable.id, label: variable.label || variable.name, target, cells, test, result, smd, invalid, groupCount: grouped ? tested.length : 1 });
      if (options.showContinuousN) {
        rows.push({ kind: 'continuous-n', column: variable.id, cells: Object.fromEntries(columns.filter((column) => !column.continuousColumn).map((column) => [column.key, { n: cells[column.key].n, missing: cells[column.key].missing }])) });
      }
      continue;
    }

    // Categorical.
    const allValues = dataset.rows.map((row) => row[variable.name]);
    const items = mergeLevelItems(target.levels, variable, allValues);
    if (items.length > TABLE_ONE_LIMITS.levels) {
      rows.push({ kind: 'notice', column: variable.id, label: variable.label || variable.name, notice: 'tooManyLevels', count: items.length });
      continue;
    }
    const enabled = items.filter((item) => item.enabled).map((item) => item.value);
    const enabledSet = new Set(enabled);
    const hasHidden = items.some((item) => !item.enabled);
    const levelRows = [...enabled.map((level) => ({ key: level, label: level })), ...(target.showOther && hasHidden ? [{ key: OTHER, other: true }] : [])];
    const countsFor = (columnRows) => {
      const counts = new Map(levelRows.map((level) => [level.key, 0]));
      let missing = 0;
      for (const row of columnRows) {
        const text = textOf(row[variable.name]);
        if (text === null) missing += 1;
        else if (enabledSet.has(text)) counts.set(text, counts.get(text) + 1);
        else if (counts.has(OTHER)) counts.set(OTHER, counts.get(OTHER) + 1);
      }
      return { counts, missing, denominator: columnRows.length - missing };
    };
    const perColumn = new Map(columns.filter((column) => !column.continuousColumn).map((column) => [column.key, countsFor(column.rows)]));

    // The tested table [level][group]: the levels shown, or with one level "this level vs the rest". Without
    // grouping the one column is the whole table (only the binomial test applies).
    const testColumns = grouped ? tested : [overall];
    const testLevels = levelRows.length === 1 ? [levelRows[0].key, '__rest__'] : levelRows.map((level) => level.key);
    const table = testLevels.map((level) => testColumns.map((column) => {
      const data = perColumn.get(column.key);
      return level === '__rest__' ? data.denominator - data.counts.get(levelRows[0].key) : data.counts.get(level);
    }));
    const expected = grouped ? expectedCounts(rs, table) : null;
    const test = usedTest(resolveTest(target, { groupCount: testColumns.length, groupOrdered, levelCount: testLevels.length, options }), expected);
    let result = null;
    if (test && options.showPValue) {
      // Trend tests: the ordered levels (never "Other") by the ordered groups (never "Other").
      const trend = ['cochran-armitage', 'linear-by-linear', 'spearman', 'kendall'].includes(test);
      const trendColumns = groupOrdered ? smdGroups : testColumns;
      const trendLevels = levelRows.filter((level) => !level.other);
      const countOf = (column, level) => perColumn.get(column.key).counts.get(level.key);
      const used = trend
        ? trendLevels.map((level) => trendColumns.map((column) => countOf(column, level)))
        : table;
      // One level: it is tested against the rest, as in `table`.
      if (trend && trendLevels.length === 1) used.push(trendColumns.map((column) => perColumn.get(column.key).denominator - countOf(column, trendLevels[0])));
      result = categoricalTest(rs, test, used, { levelScores: used.map((_, index) => index + 1), groupScores: (used[0] ?? []).map((_, index) => index + 1) });
      noteTest(test);
    }
    // One level shown: the difference of "this level or not", as the test. With other hidden levels there is no SMD.
    const only = hasHidden && enabled.length === 1 ? enabled[0] : null;
    const smdValue = (row) => { const text = textOf(row[variable.name]); return text === null || only === null ? text : String(text === only); };
    const smd = options.showSMD && (!hasHidden || only !== null) ? smdOf(rs, smdGroups, smdValue, true) : null;
    rows.push({ kind: 'categorical', column: variable.id, label: variable.label || variable.name, target, test, result, smd, levelItems: items, expected, levelCount: testLevels.length, groupCount: testColumns.length, testedCount: table.flat().reduce((sum, n) => sum + n, 0), testedColumns: testColumns.map((column) => column.key),
      // The chi-squared approximation is doubtful: a hint next to p; the test itself is not changed.
      smallExpected: Boolean(result) && test === 'chisq' && expectedTooSmall(expected) });
    for (const level of levelRows) {
      const cells = {};
      for (const column of columns) {
        if (column.continuousColumn) {
          const inLevel = column.rows.filter((row) => (level.other ? !enabledSet.has(textOf(row[variable.name])) && textOf(row[variable.name]) !== null : textOf(row[variable.name]) === level.key));
          const data = numbers(inLevel, column.variable.name);
          cells[column.key] = continuousCell(rs, data.values, data.missing, options.confidenceLevel);
          continue;
        }
        const data = perColumn.get(column.key);
        cells[column.key] = { n: data.counts.get(level.key), denominator: data.denominator };
      }
      rows.push({ kind: 'level', column: variable.id, level: level.key, label: level.label, other: Boolean(level.other), cells });
    }
    if (target.showMissing) {
      const missingCells = Object.fromEntries(columns.filter((column) => !column.continuousColumn).map((column) => [column.key, { n: perColumn.get(column.key).missing, denominator: column.rows.length }]));
      if (Object.values(missingCells).some((cell) => cell.n > 0)) rows.push({ kind: 'level', column: variable.id, level: MISSING, missing: true, cells: missingCells });
    }
  }

  return { grouped, groupVariable, columns, rows, tests: usedTests, options };
}
