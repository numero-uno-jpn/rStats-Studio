// The ETS models offered in the forms of ets, tscv and forecast-comparison: names in words, and what does not fit, said before running.
const CODES = ['ZZZ', 'ZZN', 'ANN', 'AAN', 'AAA', 'MAM', ...['A', 'M', 'Z'].flatMap((error) => ['N', 'A', 'M', 'Z'].flatMap((trend) => ['N', 'A', 'M', 'Z'].map((season) => error + trend + season)))];

// The models rStats.js refuses with `restrict` (added errors with a multiplied part, and M,M,A) and with `additiveOnly`.
const excluded = (code, { restrict, additiveOnly }) => (restrict && (/^A.*M/.test(code) || /^[MZ]MA$/.test(code))) || (additiveOnly && code.includes('M'));

/** The choices of ChoiceField; the chosen model stays in the list even when it is excluded. */
export const etsModelValues = (O, current, settings) => [...new Set(CODES)].filter((code) => code === current || !excluded(code, settings)).map((code) => ({
  value: code,
  name: `${code}: ${O(`ets.name.${code}`) ?? [O(`ets.error.${code[0]}`), O(`ets.trend.${code[1]}`), O(`ets.season.${code[2]}`)].join(O('ets.separator'))}`,
  note: code === current ? O(`ets.note.${code}`) ?? '' : '',
}));

/** What is wrong with the chosen model for these data (a key of i18n/options), or ''. */
export function etsModelProblem(code, settings, frequency, values) {
  if (excluded(code, settings)) return 'ets.problem.excluded';
  if (/[AM]$/.test(code) && !(frequency >= 2 && frequency <= 24)) return 'ets.problem.season';
  if (code.includes('M') && notPositive(values)) return 'series.problem.positive';
  return code.endsWith('Z') && frequency > 24 ? 'ets.problem.longSeason' : '';
}

/** The observed numbers of a column. */
export function seriesValues(dataset, id) {
  const variable = dataset.variables.find((item) => item.id === id);
  return variable ? dataset.rows.map((row) => row[variable.name]).filter((value) => typeof value === 'number' && Number.isFinite(value)) : [];
}

export const notPositive = (values) => values.some((value) => value <= 0);
