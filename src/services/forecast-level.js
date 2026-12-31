// The level of prediction intervals is set as the other confidence levels are (0.95); the calculation takes it in percent.
export const FORECAST_LEVELS = ['arimaLevel', 'etsLevel', 'forecastCompareLevel'];

/** 0.95 → 95; NaN for what is no level. */
export function percentLevel(value) {
  const level = value === '' || value === null ? NaN : Number(value);
  return level > 0 && level < 1 ? Number((level * 100).toPrecision(12)) : NaN;
}

/** Settings saved while the level was set in percent (95). */
export function withSharesAsLevels(options) {
  const old = FORECAST_LEVELS.filter((key) => Number(options?.[key]) >= 1);
  return old.length ? { ...options, ...Object.fromEntries(old.map((key) => [key, Number((Number(options[key]) / 100).toPrecision(12))])) } : options;
}
