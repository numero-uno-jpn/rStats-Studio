// The axis of ratios: a log scale with ticks in plain decimals (not 860m), whatever the range.

/** A ratio in plain decimals. */
export const ratioText = (value) => String(Number(value.toPrecision(6)));

/** At most about nine round numbers within the range. */
export function ratioTicks([low, high]) {
  const within = (values) => values.map((value) => Number(value.toPrecision(12))).filter((value) => value >= low && value <= high);
  if (high / low < 4) {
    const step = [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5].flatMap((power) => [1, 2, 5].map((digit) => digit * 10 ** power)).find((size) => (high - low) / size <= 8);
    if (step) return within(Array.from({ length: 10 }, (_, index) => (Math.ceil(low / step) + index) * step));
  }
  const powers = Array.from({ length: 41 }, (_, index) => index - 20);
  if (high / low < 300) return within(powers.flatMap((power) => [1, 2, 5].map((digit) => digit * 10 ** power)));
  const tens = within(powers.map((power) => 10 ** power));
  const every = Math.ceil(tens.length / 9);
  return tens.filter((value) => Math.round(Math.log10(value)) % every === 0);
}

export const ratioAxis = (domain) => ({ type: 'log', nice: false, domain, ticks: ratioTicks(domain), tickFormat: ratioText });
