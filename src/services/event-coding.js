// Event coding for survival-type analyses: the user chooses which observed value of the
// status column means "event"; the analysis then passes 1 for that value, 0 for the other
// value and leaves missing values missing. The source data is never rewritten.
// (Same approach as ReactiveStat's column-value-picker: suggest only a recognised value,
// never fall back to the first value.)

const isMissing = (value) => value === null || value === undefined || value === ''
  || (typeof value === 'number' && !Number.isFinite(value));

/** Distinct non-missing values of a column, in order of first appearance. */
export function distinctValues(rows, name) {
  const seen = new Map();
  for (const row of rows) {
    const value = row[name];
    if (isMissing(value)) continue;
    const key = String(value);
    if (!seen.has(key)) seen.set(key, value);
  }
  return [...seen.values()];
}

// Values that commonly mean "the event happened". Compared case-insensitively as text.
const EVENT_CANDIDATES = ['1', 'true', 'yes', 'y', 'event', 'dead', 'death', 'died', 'deceased', 'positive',
  'あり', '有', 'はい', '陽性', '死亡', '発生', 'イベント', '有り'];

/** The observed value to suggest as the event value, or null when none is recognised. */
export function suggestEventValue(values) {
  const match = values.find((value) => EVENT_CANDIDATES.includes(String(value).trim().toLowerCase()));
  return match === undefined ? null : String(match);
}

/**
 * Convert one status value: 1 for the event value, 0 for any other value, null when missing.
 * eventValue is compared as text, so 1 and "1" match.
 */
export function toEventIndicator(value, eventValue) {
  if (isMissing(value)) return null;
  return String(value) === String(eventValue) ? 1 : 0;
}

/**
 * Check a status column against an event value and return the indicator vector.
 * Throws an Error with `code` = 'eventValueRequired' | 'statusTooManyValues' | 'eventValueNotObserved'.
 */
export function codeEvents(values, eventValue) {
  const observed = [...new Set(values.filter((value) => !isMissing(value)).map(String))];
  if (observed.length > 2) throw Object.assign(new Error('statusTooManyValues'), { code: 'statusTooManyValues' });
  if (eventValue === undefined || eventValue === null || eventValue === '') {
    throw Object.assign(new Error('eventValueRequired'), { code: 'eventValueRequired' });
  }
  if (!observed.includes(String(eventValue))) {
    throw Object.assign(new Error('eventValueNotObserved'), { code: 'eventValueNotObserved' });
  }
  return values.map((value) => toEventIndicator(value, eventValue));
}

/**
 * The event value stored with an analysis. Records saved before the option existed have
 * no key at all: they always used 1 = event, so keep that meaning for them.
 */
export function storedEventValue(options, key) {
  return Object.prototype.hasOwnProperty.call(options, key) ? options[key] : '1';
}
