// Event coding for survival-type analyses: the user chooses which observed value of the
// status column means "event"; the analysis passes the column as it is with rStats.js's
// `levels` ([other value, event value]), and missing values stay missing. The source data is
// never rewritten.
// (Same approach as ReactiveStat's column-value-picker: suggest only a recognised value,
// never fall back to the first value.)

const isMissing = (value) => value === null || value === undefined || value === ''
  || (typeof value === 'number' && !Number.isFinite(value));

/** Distinct non-missing values of a column: numbers by their size, words by their characters, whatever row comes first. */
export function distinctValues(rows, name) {
  const seen = new Map();
  for (const row of rows) {
    const value = row[name];
    if (isMissing(value)) continue;
    const key = String(value);
    if (!seen.has(key)) seen.set(key, value);
  }
  const text = (value) => typeof value !== 'number';
  return [...seen.values()].sort((a, b) => (!text(a) && !text(b) ? a - b : text(a) !== text(b) ? Number(text(a)) - Number(text(b)) : String(a) < String(b) ? -1 : 1));
}

// Values that commonly mean "the event happened". Compared case-insensitively as text.
const EVENT_CANDIDATES = ['1', 'true', 'yes', 'y', 'event', 'dead', 'death', 'died', 'deceased', 'positive',
  'あり', '有', 'はい', '陽性', '死亡', '発生', 'イベント', '有り'];

/** The observed value to suggest as the event value, or null when none is recognised. */
export function suggestEventValue(values) {
  const match = values.find((value) => EVENT_CANDIDATES.includes(String(value).trim().toLowerCase()));
  return match === undefined ? null : String(match);
}

// Stands for "not the event" when every observed status value is the event (levels needs two values).
const NO_OTHER_VALUE = '\u0000not-event';

/**
 * The `levels` pair rStats.js 1.46.0 takes for a status column: [<0 value>, <1 value>], the chosen
 * event value last, each as observed in the data (so 1 and "1" match).
 * Throws an Error with `code` = 'eventValueRequired' | 'statusTooManyValues' | 'eventValueNotObserved'.
 */
export function eventLevels(values, eventValue) {
  const observed = distinctValues(values.map((value) => ({ value })), 'value');
  if (observed.length > 2) throw Object.assign(new Error('statusTooManyValues'), { code: 'statusTooManyValues' });
  if (eventValue === undefined || eventValue === null || eventValue === '') {
    throw Object.assign(new Error('eventValueRequired'), { code: 'eventValueRequired' });
  }
  const event = observed.find((value) => String(value) === String(eventValue));
  if (event === undefined) throw Object.assign(new Error('eventValueNotObserved'), { code: 'eventValueNotObserved' });
  return [observed.find((value) => value !== event) ?? NO_OTHER_VALUE, event];
}

/**
 * The event value stored with an analysis. Records saved before the option existed have
 * no key at all: they always used 1 = event, so keep that meaning for them.
 */
export function storedEventValue(options, key) {
  return Object.prototype.hasOwnProperty.call(options, key) ? options[key] : '1';
}
