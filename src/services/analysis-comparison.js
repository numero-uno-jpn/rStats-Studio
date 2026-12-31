// Fields that results saved by earlier versions do not have.
const ADDED_LATER = new Set(['result.test', 'result.testInfo.summary', 'result.nonparametricInfo.summary', 'result.nonparametricInfo.outcomeLevels']);

/**
 * Frequencies from before the shares had intervals: the numbers of then are compared, and not the text and the code, which now
 * have the intervals as well.
 */
function asBefore(saved, current) {
  if (saved?.kind !== 'frequencies' || current?.kind !== 'frequencies' || saved.values?.confLevel !== undefined || current.values?.confLevel === undefined) return [saved, current];
  const { confLevel, method, rows, ...values } = current.values;
  const numbers = ({ formatted, formattedByLocale, code, autoTables, ...result }) => result;
  return [numbers(saved), numbers({ ...current, values: { ...values, rows: rows.map(({ lower, upper, ...row }) => row) } })];
}

export function compareAnalysisResults(savedResult, currentResult, {
  maxDifferences = 100,
  comparedAt = new Date().toISOString(),
  // Is this the name of a column that the analysis did not use? A result can list all columns of its data, and
  // those kept with a card are the used ones only.
  isUnusedName = () => false,
} = {}) {
  if (savedResult === undefined || currentResult === undefined) {
    throw new TypeError('Both saved and current analysis results are required.');
  }
  if (!Number.isInteger(maxDifferences) || maxDifferences < 1) {
    throw new RangeError('maxDifferences must be a positive integer.');
  }

  const differences = [];
  let differenceCount = 0;
  const record = (path, before, after, kind = 'value') => {
    differenceCount += 1;
    if (differences.length >= maxDifferences) return;
    const item = { path, kind, before, after };
    if (typeof before === 'number' && typeof after === 'number') {
      item.absoluteDifference = Math.abs(after - before);
      item.relativeDifference = before === 0
        ? (after === 0 ? 0 : null)
        : Math.abs((after - before) / before);
    }
    differences.push(item);
  };

  const onlyUnused = (key, value) => isUnusedName(key)
    || (value !== null && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length > 0 && Object.keys(value).every(isUnusedName));
  const visit = (before, after, path) => {
    if (Object.is(before, after)) return;
    // A file saved before infinite numbers were kept holds null for them.
    if (before === null && typeof after === 'number' && !Number.isFinite(after)) return;
    if (typeof before === 'number' && typeof after === 'number') {
      record(path, before, after, 'number');
      return;
    }
    if (Array.isArray(before) && Array.isArray(after)) {
      if (before.length !== after.length) record(path + '.length', before.length, after.length, 'length');
      const length = Math.min(before.length, after.length);
      for (let index = 0; index < length; index += 1) visit(before[index], after[index], path + '[' + index + ']');
      return;
    }
    const beforeObject = before !== null && typeof before === 'object';
    const afterObject = after !== null && typeof after === 'object';
    if (beforeObject && afterObject && !Array.isArray(before) && !Array.isArray(after)) {
      const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])].sort();
      for (const key of keys) {
        // A saved file leaves out what is undefined.
        const hasBefore = before[key] !== undefined;
        const hasAfter = after[key] !== undefined;
        if (!hasBefore && !hasAfter) continue;
        if (hasBefore !== hasAfter && onlyUnused(key, hasBefore ? before[key] : after[key])) continue;
        if (!hasBefore && ADDED_LATER.has(path + '.' + key)) continue;
        if (!hasBefore || !hasAfter) record(path ? path + '.' + key : key, hasBefore ? before[key] : undefined, hasAfter ? after[key] : undefined, 'presence');
        else visit(before[key], after[key], path ? path + '.' + key : key);
      }
      return;
    }
    record(path, before, after, 'value');
  };

  visit(...asBefore(savedResult, currentResult), 'result');
  return {
    equivalent: differenceCount === 0,
    differenceCount,
    differences,
    truncated: differenceCount > differences.length,
    comparedAt,
  };
}
