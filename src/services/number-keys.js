// The arrow keys and the wheel in number inputs. The browser counts from the least value in steps of 1 (0.95 becomes 0.001),
// and the wheel changes a value while one only wants to scroll. Here the arrows go on from the value itself, in steps that
// suit it, and stop at the ends of the range; the wheel scrolls. Whole numbers (step 1) keep the arrows of the browser.
const MOST_DIGITS = 12;
const digitsOf = (number) => {
  const [digits, exponent = '0'] = String(Math.abs(number)).split('e');
  return Math.max(0, (digits.split('.')[1]?.length ?? 0) - Number(exponent));
};
const tidy = (number) => Number(number.toFixed(MOST_DIGITS));

/** The step for a value: that of the field, else 0.01 for shares and the last digit of other numbers. */
export function stepFor(value, { step = 'any', min, max } = {}) {
  if (Number(step) > 0) return Number(step);
  const last = 10 ** -digitsOf(value);
  const share = Math.abs(value) < 1 && (value !== 0 || (min >= 0 && max <= 1));
  return share || (max <= 1 && min >= 0) ? Math.min(0.01, last) : last;
}

/** The value after one arrow key: on the next multiple of the step, within the range. */
export function nextNumber(value, up, { step, min, max }) {
  const at = value / step;
  const next = tidy((up ? Math.floor(at + 1e-6) + 1 : Math.ceil(at - 1e-6) - 1) * step);
  if (up) return max !== undefined && next > max ? Math.max(value, max) : next;
  return min !== undefined && next < min ? Math.min(value, min) : next;
}

const limit = (text) => (text === '' ? undefined : Number(text));
const isNumberInput = (element) => element?.tagName === 'INPUT' && element.type === 'number';

/** Called once at the start. */
export function watchNumberInputs(root = document) {
  // The step stays the same while the arrows are used: 0.89, 0.9, 0.91.
  let used = null;
  for (const event of ['focusout', 'input']) root.addEventListener(event, ({ isTrusted }) => { if (isTrusted) used = null; }, true);
  root.addEventListener('keydown', (event) => {
    const { target: input, key } = event;
    if (!['ArrowUp', 'ArrowDown'].includes(key) || event.altKey || event.ctrlKey || event.metaKey || !isNumberInput(input) || input.disabled || input.readOnly) return;
    if (input.step !== 'any' && Number.isInteger(Number(input.step || 1))) return;
    event.preventDefault();
    const value = input.valueAsNumber;
    // Nothing to go on from: what an empty field means is said beside it.
    if (!Number.isFinite(value)) return;
    const range = { step: input.step, min: limit(input.min), max: limit(input.max) };
    if (used?.input !== input) used = { input, step: stepFor(value, range) };
    const next = nextNumber(value, key === 'ArrowUp', { ...range, step: used.step });
    if (next === value) return;
    input.value = String(next);
    for (const name of ['input', 'change']) input.dispatchEvent(new Event(name, { bubbles: true }));
  }, true);
  root.addEventListener('wheel', ({ target }) => { if (isNumberInput(target) && target === root.activeElement) target.blur(); }, { capture: true, passive: true });
}
