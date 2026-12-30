// Numbers written with other characters: "1,200円", "１２０", "三十五", "▲5%" (docs/UI_SPECIFICATION.ja.md §39).
const DIGITS = { 〇: 0, 零: 0, 一: 1, 壱: 1, 二: 2, 弐: 2, 三: 3, 参: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const SMALL = { 十: 10, 拾: 10, 百: 100, 千: 1000 };
const LARGE = { 万: 1e4, 億: 1e8, 兆: 1e12 };
const KANJI = [DIGITS, SMALL, LARGE].flatMap(Object.keys).join('');
const PLAIN = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i;
const RUN = new RegExp(`(?:\\d+(?:\\.\\d+)?(?:e[-+]?\\d+)?|\\.\\d+|[${KANJI}])+`, 'gi');
const PIECE = new RegExp(`\\d+(?:\\.\\d+)?(?:e[-+]?\\d+)?|\\.\\d+|[${Object.keys(DIGITS).join('')}]+|[${KANJI}]`, 'gi');
// Not one number: a limit, a range, a ratio. "<0.5" is not 0.5, and 120/80 is two values.
const NOT_ONE = /[<>≦≧≤≥~〜]|以上|以下|未満|超|\d\s*[-‐–—/:]\s*\d|^\(.*\)$/;

function readRun(run) {
  let [total, section, current] = [0, 0, null];
  for (const piece of run.match(PIECE)) {
    if (Object.hasOwn(SMALL, piece)) { section += (current ?? 1) * SMALL[piece]; current = null; }
    else if (Object.hasOwn(LARGE, piece)) { total += (section + (current ?? (section ? 0 : 1))) * LARGE[piece]; section = 0; current = null; }
    else if (current !== null) return null;
    else current = Object.hasOwn(DIGITS, piece[0]) ? Number([...piece].map((digit) => DIGITS[digit]).join('')) : Number(piece);
  }
  return Number((total + section + (current ?? 0)).toPrecision(15));
}

/** The one number in a text, or null when there is none, or more than one. decimal: '.' | ','. */
export function readNumber(value, decimal = '.') {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  let text = String(value ?? '').normalize('NFKC').trim();
  if (PLAIN.test(text) && (decimal === '.' || !text.includes('.'))) return Number(text);
  if (!text || NOT_ONE.test(text)) return null;
  text = text.replace(decimal === '.' ? /\d{1,3}(?:[,'’ ]\d{3})+(?!\d)/g : /\d{1,3}(?:[.'’ ]\d{3})+(?!\d)/g, (number) => number.replace(/[^\d]/g, ''));
  if (decimal === ',') text = text.replace(/(\d),(\d)/g, '$1.$2');
  if (/\d,\d|\d\.\d+\.\d/.test(text)) return null;
  let runs = [...text.matchAll(RUN)];
  if (runs.length > 1) {
    // The digits of a unit or of a name: m2, HbA1c.
    text = text.replace(/[A-Za-zµμ]+\d+[A-Za-z]*/g, ' ');
    runs = [...text.matchAll(RUN)];
  }
  if (runs.length !== 1) return null;
  const number = readRun(runs[0][0]);
  const before = text.slice(0, runs[0].index);
  return number !== null && (/^[-−–▲△]/.test(before) || /(^|[^\w])[-−▲△]$/.test(before)) ? -number : number;
}

export const isPlainNumber = (value) => typeof value === 'number' || PLAIN.test(String(value).trim());

/** The decimal sign the values seem to use: ',' only when some value needs it and none has a decimal point. */
export function decimalSign(values) {
  let comma = false;
  for (const value of values) {
    const text = String(value ?? '').normalize('NFKC');
    if (/\d\.\d{3},\d/.test(text) || /^[^,]*\d,(\d{1,2}|\d{4,})(?!\d)[^,]*$/.test(text)) comma = true;
    else if (/,\d{3}\.\d/.test(text) || /^[^.,]*\d\.(\d{1,2}|\d{4,})(?!\d)[^.]*$/.test(text)) return '.';
  }
  return comma ? ',' : '.';
}

/** Reads the values of a column that are nothing but a number (value → number or null), with the decimal sign they use. */
export function numberReader(values) {
  const decimal = decimalSign(values);
  return (value) => {
    if (value === null || value === undefined || String(value).trim() === '') return null;
    if (typeof value === 'number') return Number.isFinite(value) ? value : null;
    // Only a number: one with a unit or words around it is for "Take the number out of a text".
    const text = String(value).normalize('NFKC').trim();
    const number = /^[-+−]?[\d.,'’ ]+(e[-+]?\d+)?$/i.test(text) ? readNumber(text, decimal) : null;
    return Number.isFinite(number) ? number : null;
  };
}
