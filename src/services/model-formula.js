// The formula of a model as parts that can be chosen (components/fields/FormulaField.vue): each column with the shape of its effect,
// the combinations of columns, what differs between groups. Only text is read and written here; what is kept is the formula
// alone, as the analyses have always kept it. A formula the parts cannot express gives null and is edited as text.
//
// Model: { response (text), intercept, terms: [{ name, shape, args }], products: [[name, …]], random: [{ groups: [name, …],
// intercept, slopes: [name, …], together }], strata: [name], offsets: [name] }. Names are those of the formula (v3, or the
// name in the data frame); a column that is gone is written «Name» (formula-columns.js).

/** The shapes of the effect of a column, as the pieces of the formula. */
const PIECES = {
  line: (x) => [x],
  square: (x) => [x, `I(${x}^2)`],
  cube: (x) => [x, `I(${x}^2)`, `I(${x}^3)`],
  smooth: (x) => [`ns(${x}, 3)`],
  log: (x) => [`log(${x})`],
  sqrt: (x) => [`sqrt(${x})`],
  category: (x, args = '') => [`factor(${x}${args})`],
};
export const SHAPES = Object.keys(PIECES);
/** The coefficients of a shape of a number (a category has one fewer than it has values). */
const SIZE = { line: 1, square: 2, cube: 3, smooth: 3, log: 1, sqrt: 1 };

const NAME = String.raw`(?:«[^»]*»|(?![\d_]|\.(?![\p{L}._]))[\p{L}\p{N}._]+)`;
const matcher = (source) => new RegExp(`^${source}$`, 'u');
const ONE = matcher(NAME);
// Piece → [kind, name, args]. The text has no spaces outside quotes.
const READERS = [
  ['plain', matcher(`(${NAME})`)],
  ['square', matcher(String.raw`I\((${NAME})(?:\^|\*\*)2\)`)],
  ['cube', matcher(String.raw`I\((${NAME})(?:\^|\*\*)3\)`)],
  ['smooth', matcher(String.raw`ns\((${NAME}),(?:df=)?3\)`)],
  ['log', matcher(String.raw`log\((${NAME})\)`)],
  ['sqrt', matcher(String.raw`sqrt\((${NAME})\)`)],
  ['category', matcher(String.raw`factor\((${NAME})((?:,.*)?)\)`)],
];
const SHAPE_OF = { plain: 'line', 'plain square': 'square', 'plain square cube': 'cube', smooth: 'smooth', log: 'log', sqrt: 'sqrt', category: 'category' };

const QUOTED = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|«[^»]*»/g;
/** Without the spaces, but for those in quoted categories and names. */
function compact(value) {
  const text = String(value ?? '');
  let out = '';
  let from = 0;
  for (const match of text.matchAll(QUOTED)) {
    out += text.slice(from, match.index).replace(/\s+/g, '') + match[0];
    from = match.index + match[0].length;
  }
  return out + text.slice(from).replace(/\s+/g, '');
}

/** [{ sign, text }] split at the characters in `at` that are outside brackets and quotes; null when brackets do not match. */
function split(text, at) {
  const parts = [{ sign: '', text: '' }];
  let depth = 0;
  for (let i = 0; i < text.length; i += 1) {
    const close = { '"': '"', "'": "'", '«': '»', '`': '`' }[text[i]];
    if (close) {
      const end = text.indexOf(close, i + 1);
      if (end < 0) return null;
      parts.at(-1).text += text.slice(i, end + 1);
      i = end;
      continue;
    }
    if (text[i] === '(') depth += 1;
    if (text[i] === ')') depth -= 1;
    if (depth < 0) return null;
    if (depth === 0 && at.includes(text[i])) parts.push({ sign: text[i], text: '' }); else parts.at(-1).text += text[i];
  }
  return depth === 0 ? parts : null;
}

function readPiece(text) {
  for (const [kind, reader] of READERS) {
    const found = reader.exec(text);
    if (found) return { kind, name: found[1], args: found[2] ?? '', text };
  }
  return null;
}

function readRandom(inner) {
  const bars = split(inner, '|');
  if (!bars) return null;
  const together = bars.length === 2;
  if (!together && !(bars.length === 3 && bars[1].text === '')) return null;
  const groups = bars.at(-1).text.split('/');
  if (!groups.every((group) => ONE.test(group))) return null;
  let intercept = true;
  const slopes = [];
  for (const { sign, text } of split(bars[0].text, '+-') ?? [{ text: '?' }]) {
    if (text === '' && sign === '') continue;
    if (sign !== '-' && text === '1') continue;
    if ((sign === '-' && text === '1') || (sign !== '-' && text === '0')) intercept = false;
    else if (sign !== '-' && ONE.test(text)) slopes.push(text);
    else return null;
  }
  return intercept || slopes.length ? { groups, intercept, slopes, together } : null;
}

const keyOf = (names) => [...names].sort().join('\n');
const subsets = (items) => items.reduce((sets, item) => [...sets, ...sets.map((set) => [...set, item])], [[]]).slice(1);
const product = (lists) => lists.reduce((all, list) => all.flatMap((done) => list.map((item) => [...done, item])), [[]]);
const piecesOf = ({ name, shape, args }) => PIECES[shape](name, args);
const squeezed = (term) => piecesOf(term).map(compact);

/** The parts of a formula, or null when it has something else in it. */
export function readModel(formula) {
  const text = compact(formula);
  const at = text.indexOf('~');
  if (at < 0 || text.indexOf('~', at + 1) >= 0) return null;
  const signed = split(text.slice(at + 1), '+-');
  if (!signed) return null;
  const model = { response: text.slice(0, at), intercept: true, terms: [], products: [], random: [], strata: [], offsets: [] };
  const alone = new Map(); // name → its pieces
  const combined = new Map(); // names → { names, found: Set of the pieces, joined }
  for (const { sign, text: term } of signed) {
    if (term === '') { if (sign === '') continue; return null; }
    if (term === '1' || term === '0') { model.intercept = (term === '1') !== (sign === '-'); continue; }
    if (sign === '-') return null;
    const group = /^\((.*\|.*)\)$/.exec(term);
    if (group) {
      const random = readRandom(group[1]);
      if (!random) return null;
      model.random.push(random);
      continue;
    }
    const special = matcher(String.raw`(strata|offset)\((${NAME})\)`).exec(term);
    if (special) { model[special[1] === 'strata' ? 'strata' : 'offsets'].push(special[2]); continue; }
    const crossed = split(term, '*')?.map((part) => split(part.text, ':')?.map((piece) => readPiece(piece.text)));
    if (!crossed?.every((pieces) => pieces?.every(Boolean))) return null;
    for (const set of subsets(crossed)) {
      const pieces = [...new Map(set.flat().map((piece) => [piece.text, piece])).values()];
      if (pieces.length === 1) {
        const [piece] = pieces;
        const known = alone.get(piece.name) ?? [];
        if (!known.some((other) => other.text === piece.text)) alone.set(piece.name, [...known, piece]);
        continue;
      }
      const names = pieces.map((piece) => piece.name);
      if (new Set(names).size !== names.length) return null;
      const entry = combined.get(keyOf(names)) ?? { names, found: new Set() };
      entry.found.add(keyOf(pieces.map((piece) => piece.text)));
      combined.set(keyOf(names), entry);
    }
  }
  for (const [name, pieces] of alone) {
    const order = ['plain', 'square', 'cube'];
    const kinds = pieces.map((piece) => piece.kind).sort((a, b) => order.indexOf(a) - order.indexOf(b)).join(' ');
    if (!SHAPE_OF[kinds]) return null;
    model.terms.push({ name, shape: SHAPE_OF[kinds], args: pieces[0].args.replace(/,(?=\S)/g, ', ').replace(/(?<=[\w)])=(?=\S)/g, ' = ') });
  }
  // A combination needs the columns themselves in the model, with the same shapes.
  for (const { names, found } of combined.values()) {
    const terms = names.map((name) => model.terms.find((term) => term.name === name));
    if (!terms.every(Boolean)) return null;
    const expected = product(terms.map(squeezed)).map(keyOf);
    if (expected.length !== found.size || !expected.every((key) => found.has(key))) return null;
    model.products.push(names);
  }
  return model;
}

/** The formula of the parts. */
export function writeModel({ response, intercept, terms, products, random, strata, offsets }) {
  const termOf = (name) => terms.find((term) => term.name === name);
  const parts = [
    ...terms.flatMap(piecesOf),
    ...products.flatMap((names) => product(names.map((name) => piecesOf(termOf(name)))).map((pieces) => pieces.join(':'))),
    ...strata.map((name) => `strata(${name})`),
    ...offsets.map((name) => `offset(${name})`),
    ...random.map((item) => `(${[item.intercept ? '1' : '0', ...item.slopes].join(' + ')} ${item.together ? '|' : '||'} ${item.groups.join('/')})`),
  ];
  return `${response.replace(/,(?=\S)/g, ', ')} ~ ${parts.length ? parts.join(' + ') : '1'}${intercept ? '' : ' - 1'}`;
}

export const sameModel = (a, b) => compact(a) === compact(b);

/** The model without a column: its combinations and slopes go with it. */
export function withoutColumn(model, name) {
  return {
    ...model,
    terms: model.terms.filter((term) => term.name !== name),
    products: model.products.filter((names) => !names.includes(name)),
    random: model.random.map((item) => ({ ...item, slopes: item.slopes.filter((slope) => slope !== name) })).filter((item) => item.intercept || item.slopes.length),
  };
}

/** Whether the effect of a column depends on another one in this formula. */
export const inProduct = (formula, name) => Boolean(name && readModel(formula)?.products.some((names) => names.includes(name)));
export const hasProduct = (model, names) => model.products.some((other) => keyOf(other) === keyOf(names));

/**
 * A formula after the choice of columns changed from the formula `was` to `now`: columns that left the choice leave it, new
 * ones enter as they do in `now`, everything else stays. null when a formula cannot be read as parts.
 */
export function followChoice(formula, was, now) {
  const [model, before, after] = [formula, was, now].map(readModel);
  if (!model || !after) return null;
  let next = { ...model, response: !before || model.response === before.response ? after.response : model.response };
  for (const { name } of before?.terms ?? []) if (!after.terms.some((term) => term.name === name)) next = withoutColumn(next, name);
  const fresh = after.terms.filter((term) => !before?.terms.some((old) => old.name === term.name) && !next.terms.some((own) => own.name === term.name));
  const list = (key) => [...next[key].filter((name) => !before?.[key].includes(name) || after[key].includes(name)), ...after[key].filter((name) => !next[key].includes(name))];
  // The column of the repeated measurements was changed in its field.
  const [group, chosen] = [before, after].map((item) => item?.random[0]?.groups[0]);
  if (group && chosen && group !== chosen) next.random = next.random.map((item) => ({ ...item, groups: item.groups.map((name) => (name === group ? chosen : name)) }));
  return writeModel({ ...next, terms: [...next.terms, ...fresh], strata: list('strata'), offsets: list('offsets') });
}

/**
 * How many coefficients the model has, without the random part. `levels(name, shape)`: how many values a category has, or null
 * for a number that enters as one.
 */
export function coefficientCount(model, levels) {
  const sizeOf = ({ name, shape }) => { const count = levels(name, shape); return count === null ? SIZE[shape] ?? 1 : Math.max(count - 1, 0); };
  const sizes = new Map(model.terms.map((term) => [term.name, sizeOf(term)]));
  return (model.intercept ? 1 : 0) + [...sizes.values()].reduce((sum, n) => sum + n, 0)
    + model.products.reduce((sum, names) => sum + names.reduce((all, name) => all * sizes.get(name), 1), 0);
}

// ---- The names of the columns, as people write them ----

const BARE = /^(?![\d_]|\.\d)[\p{L}\p{N}._]+$/u;
const WORDS = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`([^`]*)`|«[^»]*»|[\p{L}\p{N}._]+/gu;
/** What the calculation engine reads in a formula. */
export const FUNCTIONS = ['log', 'log2', 'log10', 'log1p', 'exp', 'expm1', 'sqrt', 'abs', 'I', 'c', 'factor', 'as.factor', 'scale', 'poly', 'ns', 'bs', 'offset', 'strata', 'cluster', 'Surv', 'cbind'];
const isCall = (text, end) => /^\s*\(/.test(text.slice(end));
const isArgument = (text, end) => /^\s*=(?!=)/.test(text.slice(end));
const isLiteral = (word) => /^(\d*\.?\d+(e\d+)?|\d+\.|\.|TRUE|FALSE|T|F|NULL|NA)$/i.test(word);

/** columns: [{ name (in the formula), title (what the user calls it), column (its name in the data) }] → the name to show of each. */
export function titlesOf(columns) {
  const count = new Map();
  for (const { title } of columns) count.set(title, (count.get(title) ?? 0) + 1);
  return new Map(columns.map((item) => [item.name, (count.get(item.title) > 1 ? item.column : item.title).replace(/`/g, "'")]));
}

/** The name of a column as it is written in a formula: in backquotes when it has a space or a sign in it. */
export const written = (title) => (BARE.test(title) && !FUNCTIONS.includes(title) && !isLiteral(title) ? title : `\`${title}\``);

/** The formula with the columns' own names. */
export function toTitles(formula, columns) {
  const text = String(formula ?? '');
  const shown = titlesOf(columns);
  return text.replace(WORDS, (word, _, offset) => (/^["'`«]/.test(word) || isCall(text, offset + word.length) || !shown.has(word) ? word : written(shown.get(word))));
}

/**
 * A formula written with the columns' own names, as the analysis keeps it: { formula, unknown: [names that are no column],
 * functions: [functions that cannot be used], open: brackets or quotes that do not match }.
 */
export function fromTitles(value, columns) {
  const text = String(value ?? '');
  const shown = titlesOf(columns);
  const byText = new Map();
  // The name that is shown wins over the name in the data, and both over the short one (v3).
  for (const pick of [(item) => shown.get(item.name), (item) => item.column, (item) => item.name]) {
    for (const item of columns) if (!byText.has(pick(item))) byText.set(pick(item), item.name);
  }
  const unknown = new Set();
  const functions = new Set();
  const formula = text.replace(WORDS, (word, quoted, offset) => {
    const end = offset + word.length;
    if (/^["'«]/.test(word)) return word;
    if (quoted === undefined) {
      if (isCall(text, end)) { if (!FUNCTIONS.includes(word)) functions.add(word); return word; }
      if (isArgument(text, end)) return word;
    }
    const name = byText.get(quoted ?? word);
    if (name !== undefined) return name;
    if (quoted === undefined && isLiteral(word)) return word;
    unknown.add(quoted ?? word);
    return word;
  });
  return { formula, unknown: [...unknown], functions: [...functions], open: !split(formula, '') };
}
