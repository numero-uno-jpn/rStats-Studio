// The code of a run, for reports (docs/UI_SPECIFICATION.ja.md §82): the calls the app made (noteCalls in rstats-areas.js)
// written so that they can be made again in JavaScript. Each argument is traced back to what it came from: a column, the
// rows left after a selection, the result of an earlier call, or the model of another card, whose code then comes first.
// A call with something that cannot be traced is named in a comment, never left out in silence.
import { changeWords, formulaName, mentions, plainText } from './formula-words.js';
import { appValues } from './app-values.js';
import { renamedR, wholeR, writeCall, writeFrame } from './r-code.js';

export const DATA_FILE = 'rstats-studio-data';
// Drawing, the wording of results, and smooth lines in figures are not part of the analysis.
const LEFT_OUT = new Set(['plot', 'format', 'locales', 'io']);
const HELPERS = new Set(['lowess', 'covWt']);
const MOST_CALLS = 8; // of one function: the cross-validation of a series makes hundreds
const MOST_VALUES = 200; // written out as numbers
const MOST_LEVELS = 30;
const FEWEST_ROWS = 6;
const STEP = 20000; // values looked at before the screen may move (dataKeySteps)
const MOST_RUNS = 40; // of the same value one after another, in values made in the app
const MOST_STACK = 12; // columns one after another in one list, such as repeated measurements
const MOST_TIME = 700; // ms spent on looking for selections of rows

const EVERY_COLUMN = /(?<![\p{L}\p{N}._])\.(?![\p{L}\p{N}._])/u; // y ~ .

const isList = (value) => Array.isArray(value) || ArrayBuffer.isView(value);
const isPlain = (value) => value !== null && typeof value === 'object' && !isList(value);
const missing = (value) => value === null || value === undefined || value === '' || Number.isNaN(value);
const same = (a, b) => (missing(a) ? missing(b) : !missing(b) && (a === b || String(a) === String(b)));
const equalLists = (a, b) => a.length === b.length && Array.prototype.every.call(a, (item, i) => same(item, b[i]));
class Untraced extends Error {}

/** `base`, or with the first number that makes it a new name; `from`: the number to begin with. */
function freeName(base, taken, from = null) {
  if (from === null && !taken.has(base)) return base;
  const join = from === null ? '_' : '';
  let i = from ?? 2;
  while (taken.has(`${base}${join}${i}`)) i += 1;
  return `${base}${join}${i}`;
}

/** Finds where a list of values came from. A frame is a selection of the rows: { id, equals: { name, level }, complete: [names] }. */
function tracer(dataset, chosen, taken) {
  const { rows } = dataset;
  const variables = [...dataset.variables].sort((a, b) => chosen.has(b.id) - chosen.has(a.id));
  const byFormulaName = new Map((dataset.allVariables ?? dataset.variables).map((variable) => [formulaName(variable.name), variable]));
  const frames = [{ id: 'data', equals: null, complete: [], rows }];
  // By the frame itself: selections that are tried one after another have the same id.
  const columns = new WeakMap();
  const columnOf = (frame, name) => {
    if (!columns.has(frame)) columns.set(frame, new Map());
    const own = columns.get(frame);
    if (!own.has(name)) own.set(name, frame.rows.map((row) => row[name]));
    return own.get(name);
  };
  const levelsOf = new Map();
  const groupsOf = ({ name }) => {
    if (!levelsOf.has(name)) levelsOf.set(name, [...new Set(rows.map((row) => row[name]).filter((value) => !missing(value)))]);
    return levelsOf.get(name);
  };
  const select = (equals, complete) => rows.filter((row) => (!equals || same(row[equals.name], equals.level)) && complete.every((name) => !missing(row[name])));
  const matches = (frame, values, name) => {
    const column = columnOf(frame, name);
    return equalLists(values, column) ? { kind: 'column', frame, name, text: typeof values[0] === 'string' && column.some((item) => typeof item === 'number') } : null;
  };
  // 0 and 1 made of a category.
  const indicator = (frame, values) => {
    if (!Array.prototype.every.call(values, (value) => value === 0 || value === 1 || missing(value))) return null;
    for (const variable of variables) {
      const levels = groupsOf(variable);
      if (levels.length < 2 || levels.length > MOST_LEVELS) continue;
      const column = columnOf(frame, variable.name);
      const level = levels.find((item) => column.every((cell, i) => (missing(cell) ? missing(values[i]) : same(values[i], same(cell, item) ? 1 : 0))));
      if (level !== undefined) return { kind: 'is', frame, name: variable.name, level };
    }
    return joined(frame, values);
  };
  // 0 and 1 made of several categories of a column in the settings, or of two such columns ("treated" and "from the start on").
  const joined = (frame, values) => {
    const used = variables.filter((variable) => chosen.has(variable.id) && groupsOf(variable).length >= 2 && groupsOf(variable).length <= MOST_LEVELS);
    const ones = frame.rows.filter((_, i) => values[i] === 1);
    if (!ones.length || ones.length === values.length || values.some(missing)) return null;
    const parts = used.map(({ name }) => {
      const levels = groupsOf({ name }).filter((level) => ones.some((row) => same(row[name], level)));
      return { name, levels, has: frame.rows.map((row) => levels.some((level) => same(row[name], level))) };
    }).filter(({ has }) => !has.every(Boolean)).sort((a, b) => a.levels.length - b.levels.length);
    const fits = (...some) => values.every((value, i) => value === Number(some.every(({ has }) => has[i])));
    let found = parts.filter((part) => fits(part)).slice(0, 1);
    for (const [i, a] of parts.entries()) {
      if (found.length) break;
      const b = parts.slice(i + 1).find((other) => fits(a, other));
      if (b) found = [a, b];
    }
    return found.length ? { kind: 'where', frame, conditions: found.map(({ name, levels }) => ({ name, levels })) } : null;
  };
  // Whole numbers that stand for the categories of a column.
  const codes = (frame, values) => {
    if (!Array.prototype.every.call(values, (value) => missing(value) || Number.isInteger(value))) return null;
    for (const variable of variables) {
      const levels = groupsOf(variable);
      if (levels.length < 2 || levels.length > MOST_LEVELS || !levels.some((level) => typeof level === 'string')) continue;
      const column = columnOf(frame, variable.name);
      const code = new Map();
      if (!column.every((cell, i) => (missing(cell) ? missing(values[i]) : !missing(values[i]) && (code.has(cell) ? code.get(cell) === values[i] : code.set(cell, values[i]))))) continue;
      const order = [...code].sort((a, b) => a[1] - b[1]);
      if (order.every(([, number], i) => number === i + 1)) return { kind: 'codes', frame, name: variable.name, levels: order.map(([level]) => level) };
    }
    return null;
  };
  // The squares of a column, such as variances from standard errors.
  const squares = (frame, values) => {
    if (!Array.prototype.every.call(values, (value) => typeof value === 'number' && value >= 0)) return null;
    const found = variables.find(({ name }) => columnOf(frame, name).every((cell, i) => typeof cell === 'number' && cell * cell === values[i]));
    return found ? { kind: 'square', frame, name: found.name } : null;
  };
  // The share of one column of the settings in another, such as events of a total.
  const shares = (frame, values) => {
    if (!Array.prototype.every.call(values, (value) => typeof value === 'number' && value >= 0 && value <= 1)) return null;
    const used = variables.filter(({ name }) => isChosen(name) && columnOf(frame, name).every((cell) => typeof cell === 'number'));
    for (const a of used) for (const b of used) {
      const [events, totals] = [a, b].map(({ name }) => columnOf(frame, name));
      if (a !== b && Array.prototype.every.call(values, (value, i) => value === events[i] / totals[i])) return { kind: 'ratio', frame, names: [a.name, b.name] };
    }
    return null;
  };
  // Some rows of a column on end, such as the first part of a series.
  const slices = (values) => {
    if (values.length < FEWEST_ROWS || typeof values[0] !== 'number' || new Set(values).size < 3) return null;
    for (const frame of frames) for (const { name } of variables) {
      const all = columnOf(frame, name);
      for (let from = 0; from + values.length <= all.length; from += 1) {
        if (all[from] === values[0] && Array.prototype.every.call(values, (value, i) => value === all[from + i])) return { kind: 'slice', frame, name, from, to: from + values.length };
      }
    }
    return null;
  };
  const inFrame = (frame, values, hint) => {
    if (frame.rows.length !== values.length) return null;
    const names = [...(hint ? [hint] : []), ...variables.map(({ name }) => name)];
    for (const name of names) { const found = matches(frame, values, name); if (found) return found; }
    return indicator(frame, values) ?? codes(frame, values) ?? squares(frame, values) ?? shares(frame, values);
  };
  const isChosen = (name) => variables.some((variable) => variable.name === name && chosen.has(variable.id));
  const cached = new Map();
  let spent = 0;
  // Columns that leave no row out say nothing: fewer conditions with as many rows are the same rows.
  const needed = (group, names, length) => names.reduce((kept, name) => {
    const fewer = kept.filter((other) => other !== name);
    return (group || fewer.length) && select(group, fewer).length === length ? fewer : kept;
  }, names);
  function* selections(length) {
    const used = variables.filter(({ id }) => chosen.has(id));
    const complete = [used.map(({ name }) => name), ...used.flatMap((a, i) => used.slice(i + 1).map((b) => [a.name, b.name])), ...variables.map(({ name }) => [name])].filter((names) => names.length);
    const equals = [null, ...variables.flatMap((variable) => { const levels = groupsOf(variable); return levels.length <= MOST_LEVELS ? levels.map((level) => ({ name: variable.name, level })) : []; })];
    for (const group of equals) for (const names of [...complete, ...(group ? [[]] : [])]) {
      const key = JSON.stringify([group, names]);
      if (!cached.has(key)) {
        if (spent > MOST_TIME) return;
        const started = performance.now();
        cached.set(key, select(group, names).length);
        spent += performance.now() - started;
      }
      if (cached.get(key) === length) yield { equals: group, complete: needed(group, names, length), rows: select(group, names) };
    }
  }
  /** `whole`: an argument of its own, or a list in one, such as the values of a group; not a list in the settings. */
  function column(values, hint, whole = false) {
    const few = values.length < FEWEST_ROWS;
    if (values.length < 2 && !(whole && typeof values[0] === 'number')) return null;
    for (const frame of frames) { const found = inFrame(frame, values, hint); if (found) return found; }
    // A few values may be those of some rows by chance: only a group and a column of the settings.
    if (few && !(whole && Array.prototype.every.call(values, (value) => typeof value === 'number'))) return null;
    for (const selection of selections(values.length)) {
      if (few && !isChosen(selection.equals?.name)) continue;
      const frame = { id: freeName('d', taken, 1), ...selection };
      const found = inFrame(frame, values, hint);
      if (found && !(few && (found.kind !== 'column' || !isChosen(found.name)))) { taken.add(frame.id); frames.push(frame); return found; }
    }
    return slices(values);
  }
  /** The column, from the rows selected so far only. */
  const known = (values, hint) => {
    for (const frame of frames) { const found = inFrame(frame, values, hint); if (found) return found; }
    return null;
  };
  /** Several columns of the same rows in one list: one column after another, or one row after another (`byRow`). */
  const stack = (values) => {
    for (let k = 2; k <= MOST_STACK && values.length / k >= FEWEST_ROWS; k += 1) {
      if (values.length % k) continue;
      const n = values.length / k;
      for (const byRow of [false, true]) {
        const items = [];
        for (let j = 0; j < k; j += 1) {
          const one = Array.from({ length: n }, (_, i) => values[byRow ? i * k + j : j * n + i]);
          const found = j ? inFrame(items[0].frame, one) : column(one);
          if (!['column', 'codes'].includes(found?.kind)) break;
          items.push(found);
        }
        if (items.length === k) return { kind: 'stack', frame: items[0].frame, byRow, items };
      }
    }
    return groups(values);
  };
  /** One column of several selections of the rows, one after another: the groups of a test in one list. */
  const groups = (values) => {
    for (const { name } of variables) {
      const items = [];
      for (let at = 0; at < values.length;) {
        const frame = frames.find((item) => item.equals && item.rows.length <= values.length - at && !items.some((other) => other.frame === item)
          && matches(item, values.slice(at, at + item.rows.length), name));
        if (!frame) break;
        items.push({ kind: 'column', frame, name });
        at += frame.rows.length;
      }
      if (items.length > 1 && items.reduce((sum, { frame }) => sum + frame.rows.length, 0) === values.length) return { kind: 'stack', frame: items[0].frame, byRow: false, items };
    }
    return null;
  };
  /** The column of this name, when the values are its own. */
  const named = (values, name) => {
    for (const frame of frames) {
      const found = frame.rows.length === values.length && matches(frame, values, name);
      if (found) return found;
    }
    return null;
  };
  return { byFormulaName, column, frames, groupsOf, known, named, stack };
}

/** Everything a call was given, as { kind, … }, which each language writes in its own way. */
function reader({ trace, results }) {
  // The order of the categories, of the columns in the formula: as it is, not as rows that happen to hold the same.
  const readLevels = (levels, formula) => ({
    kind: 'object',
    entries: Object.entries(levels).filter(([name]) => !formula || mentions(formula, name)).map(([name, items]) => [name, isList(items) ? { kind: 'list', items: Array.from(items) } : read(items)]),
  });
  // Values made in the app that repeat, such as one row for each person of a table of counts.
  const readRuns = (list) => {
    const runs = [];
    for (const item of list) {
      const key = JSON.stringify(item);
      if (runs.at(-1)?.key === key) runs.at(-1).count += 1;
      else runs.push({ key, item, count: 1 });
      if (runs.length > MOST_RUNS) return null;
    }
    return runs.length * 3 < list.length ? { kind: 'runs', items: runs.map(({ item, count }) => ({ kind: 'run', count, items: [read(item)] })) } : null;
  };
  // The labels that go with columns in one list, row after row: the names of the columns, or s1, s1, s2, s2, … for the rows.
  const readLabels = (list) => {
    if (list.length < 2 * FEWEST_ROWS || !list.every((item) => typeof item === 'string')) return null;
    const width = list.findIndex((item) => item !== list[0]);
    if (width > 1 && list.length % width === 0 && list.every((item, i) => item === `s${Math.floor(i / width) + 1}`)) return { kind: 'rows', count: list.length / width, each: width };
    const again = list.indexOf(list[0], 1);
    if (again < 2 || again > MOST_STACK || list.length % again || !list.every((item, i) => item === list[i % again])) return null;
    return { kind: 'labels', items: list.slice(0, again), count: list.length / again };
  };
  function read(value, { hint, formula, settings, own: alone = false } = {}) {
    if (typeof value === 'function') return { kind: 'function', value };
    if (value === null || value === undefined || typeof value !== 'object') return { kind: typeof value === 'string' && value.includes('~') ? 'formula' : 'value', value };
    const own = hint && isList(value) && trace.named(value, hint);
    if (own) return own;
    for (const { name, value: earlier, problem } of results) {
      if (earlier === value || (earlier?.coefficients && earlier.coefficients === value.coefficients)) {
        if (problem) throw new Untraced(problem);
        return { kind: 'result', name };
      }
      if (problem) continue;
      if (!isPlain(earlier) || !isList(value) || value.length < 4) continue;
      const property = Object.keys(earlier).find((key) => isList(earlier[key]) && (earlier[key] === value || (typeof value[0] === 'number' && equalLists(value, earlier[key]))));
      if (property) return trace.known(Array.from(value), hint) ?? readRuns(Array.from(value)) ?? { kind: 'property', name, property };
    }
    if (isList(value)) {
      const list = Array.from(value);
      if (!isPlain(list[0]) && !isList(list[0])) {
        const found = trace.column(list, hint, alone);
        if (found) return found;
        const made = readLabels(list) ?? readRuns(list) ?? trace.stack(list);
        if (made) return made;
        if (list.length > MOST_VALUES) throw new Untraced('values made in the app');
        return { kind: 'list', items: list };
      }
      if (list.every(isList)) {
        const width = list[0].length;
        if (list.every((row) => row.length === width) && list.length > 3 && width < 60) {
          const found = Array.from({ length: width }, (_, j) => trace.column(list.map((row) => row[j])));
          if (found.every((item) => item?.kind === 'column' && item.frame === found[0].frame)) return { kind: 'matrix', frame: found[0].frame, names: found.map(({ name }) => name) };
          if (found.every((item) => item && !['ratio', 'slice'].includes(item.kind) && item.frame === found[0].frame)) return { kind: 'cells', frame: found[0].frame, items: found };
        }
        const runs = readRuns(list);
        if (runs) return runs;
        if (list.length * width > MOST_VALUES) {
          const series = list.map((item) => trace.column(Array.from(item)));
          if (series.every(Boolean)) return { kind: 'array', items: series };
          throw new Untraced('values made in the app');
        }
      }
      if (list.length > MOST_VALUES) throw new Untraced('values made in the app');
      return { kind: list.every((row) => isList(row) && !isList(row[0]) && !isPlain(row[0])) ? 'table' : 'array', items: list.map((item) => read(item, { own: alone })) };
    }
    const entries = Object.entries(value).filter(([, item]) => item !== undefined);
    if (entries.length > 60 && !entries.every(([, item]) => isList(item))) throw new Untraced('a result made in the app');
    // Only the columns named by the formula or by a setting ({ id: 'subject' }).
    const isData = formula && entries.every(([, item]) => isList(item)) && entries.some(([key]) => mentions(formula, key));
    const needed = isData && !EVERY_COLUMN.test(formula) ? entries.filter(([key]) => mentions(formula, key) || settings?.has(key)) : entries;
    const given = needed.map(([key, item]) => [key, key === 'levels' && isPlain(item) ? readLevels(item, formula) : read(item, { hint: trace.byFormulaName.get(key)?.name })])
      .filter(([key, item]) => key !== 'levels' || item.entries?.length !== 0);
    const whole = given.length && given.every(([key, item]) => item.kind === 'column' && !item.text && trace.byFormulaName.get(key)?.name === item.name && item.frame === given[0][1].frame);
    if (whole) return { kind: 'frame', frame: given[0][1].frame, names: given.map(([, item]) => item.name), entries: given };
    return { kind: 'object', entries: given, table: given.length > 0 && given.every(([, item]) => ['column', 'is', 'codes', 'property', 'stack', 'labels', 'rows', 'square', 'ratio', 'slice'].includes(item.kind)) };
  }
  return read;
}

const jsText = (value) => JSON.stringify(value);
/** Names that JavaScript and the engine's formulas both read, instead of the escaped ones: "weight (kg)" → weight_kg. */
function shortNames(names) {
  const taken = new Set();
  return new Map(names.map((name) => {
    const base = plainText(name).replace(/[^\p{L}\p{N}_]+/gu, '_').replace(/^_+|_+$/g, '').replace(/^(?=\p{N})/u, 'x') || 'x';
    let short = base;
    for (let i = 2; taken.has(short); i += 1) short = `${base}_${i}`;
    taken.add(short);
    return [name, short];
  }));
}

/**
 * Whether code, in JavaScript or R, has long lists of numbers written in it: values of the data that could not be traced back to a
 * column, or values calculated from them, such as those that a curve is drawn at. Looked for in the text, so that code made by earlier versions is covered too.
 */
export const hasNumbers = (code) => /(?:\[|\bc\()\s*(?:(?:-?\d[\d.eE+-]*|null|NA)\s*,\s*){5,}(?:-?\d[\d.eE+-]*|null|NA)\s*[\])]/.test(code ?? '');

/** The parts of the code: the selections of rows, and a line for each call. */
function writeParts({ calls, frames }) {
  const escaped = new Set();
  const collect = (node) => { for (const [key, item] of node.entries ?? []) { if (formulaName(plainText(key)) === key && plainText(key) !== key) escaped.add(key); collect(item); } for (const item of node.items ?? []) if (item?.kind) collect(item); };
  for (const { args } of calls) args.forEach(collect);
  const names = shortNames([...escaped]);
  const rename = (text) => changeWords(text, (word) => names.get(word));
  const key = (name) => { const text = names.get(name) ?? name; return /^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(text) ? text : jsText(text); };
  const cell = ({ kind, name, text, level, levels, conditions }) => {
    const own = `row[${jsText(name)}]`;
    if (kind === 'square') return `${own} * ${own}`;
    if (kind === 'is') return `${own} === ${jsText(level)} ? 1 : 0`;
    if (kind === 'codes') return `${jsText(levels)}.indexOf(${own}) + 1 || null`;
    if (kind === 'where') return `${conditions.map((condition) => `${jsText(condition.levels)}.includes(row[${jsText(condition.name)}])`).join(' && ')} ? 1 : 0`;
    return text ? `String(${own})` : own;
  };
  const write = (node) => {
    switch (node.kind) {
      case 'cells': return `${node.frame.id}.map((row) => [${node.items.map(cell).join(', ')}])`;
      case 'stack': return node.byRow ? `${node.frame.id}.flatMap((row) => [${node.items.map(cell).join(', ')}])` : `[${node.items.map((item) => `...${write(item)}`).join(', ')}]`;
      case 'labels': return `Array.from({ length: ${node.count} }, () => ${jsText(node.items)}).flat()`;
      case 'rows': return `Array.from({ length: ${node.count * node.each} }, (_, i) => "s" + (Math.floor(i / ${node.each}) + 1))`;
      case 'value': case 'formula': return typeof node.value === 'string' ? jsText(rename(node.value)) : String(node.value);
      case 'result': return node.name;
      case 'property': return `${node.name}${/^[\w$]+$/.test(node.property) ? `.${node.property}` : `[${jsText(node.property)}]`}`;
      case 'column': return `column(${node.frame.id}, ${jsText(node.name)})${node.text ? '.map(String)' : ''}`;
      case 'is': return `column(${node.frame.id}, ${jsText(node.name)}).map((value) => (value === ${jsText(node.level)} ? 1 : 0))`;
      case 'codes': return `column(${node.frame.id}, ${jsText(node.name)}).map((value) => ${jsText(node.levels)}.indexOf(value) + 1 || null)`;
      case 'square': return `column(${node.frame.id}, ${jsText(node.name)}).map((value) => value * value)`;
      case 'ratio': return `${node.frame.id}.map((row) => ${node.names.map((name) => `row[${jsText(name)}]`).join(' / ')})`;
      case 'slice': return `column(${node.frame.id}, ${jsText(node.name)}).slice(${node.from}, ${node.to})`;
      case 'where': return `${node.frame.id}.map((row) => (${node.conditions.map(({ name, levels }) => (levels.length === 1 ? `row[${jsText(name)}] === ${jsText(levels[0])}` : `${jsText(levels)}.includes(row[${jsText(name)}])`)).join(' && ')} ? 1 : 0))`;
      case 'runs': return `[${node.items.map(({ count, items: [item] }) => `...Array(${count}).fill(${write(item)})`).join(', ')}]`;
      case 'matrix': return `${node.frame.id}.map((row) => [${node.names.map((name) => `row[${jsText(name)}]`).join(', ')}])`;
      case 'list': return `[${node.items.map((item) => (typeof item === 'string' ? jsText(names.get(item) ?? item) : String(item))).join(', ')}]`;
      case 'table': case 'array': return `[${node.items.map(write).join(', ')}]`;
      default: {
        const lines = node.entries.map(([name, item]) => `${key(name)}: ${write(item)}`);
        const line = `{ ${lines.join(', ')} }`;
        return !lines.length ? '{}' : line.length < 90 ? line : `{\n  ${lines.map((text) => text.replaceAll('\n', '\n  ')).join(',\n  ')},\n}`;
      }
    }
  };
  const where = ({ equals, complete }) => [...(equals ? [`row[${jsText(equals.name)}] === ${jsText(equals.level)}`] : []), ...(complete.length ? [`known(row, ${complete.map(jsText).join(', ')})`] : [])].join(' && ');
  return {
    names: { of: (name) => names.get(name) ?? name, rename },
    frames: frames.filter(({ id }) => id !== 'data').map((frame) => ({ name: frame.id, text: where(frame) })),
    lines: calls.map(({ call, name, args, problem }) => {
      if (problem) return { fn: call.name, name, problem };
      // The columns a formula reads stand apart: calls that read the same ones share them, as models that are compared must.
      const formula = args.find(({ kind }) => kind === 'formula');
      const at = formula && !EVERY_COLUMN.test(formula.value) ? args.findIndex((node) => node.kind === 'frame' || node.table) : -1;
      const text = `${call.name}(${args.map((node, i) => (i === at ? TABLE : write(node))).join(', ')})`;
      return { fn: call.name, area: call.area, name, text, ...(at < 0 ? {} : { table: args[at].entries.map(([column, item]) => [key(column), write(item)]) }) };
    }),
  };
}

// The names in a piece of code: not those in its strings, of properties, or of the entries of an object.
const NAME = /"(?:[^"\\]|\\.)*"|(?:(?<=\.\.\.)|(?<![\p{L}\p{N}_$.]))[\p{L}_$][\p{L}\p{N}_$]*(?![\p{L}\p{N}_$]|:)/gu;
const renamed = (text, names) => text.replace(NAME, (word) => names.get(word) ?? word);
const namesIn = (text) => new Set(text.match(NAME));
const TABLE = '\u0001'; // where the columns of a formula go
const allText = ({ text = '', table = [] }) => [text, ...table.map(([, item]) => item)].join(' ');
function writeTable(entries) {
  const lines = entries.map(([name, text]) => `${name}: ${text}`);
  const line = `{ ${lines.join(', ')} }`;
  return line.length < 90 ? line : `{\n${lines.map((text) => `  ${text},`).join('\n')}\n}`;
}
/** The columns of the calls, together where two calls agree on those they share: [{ entries: Map, lines }]. */
function sharedTables(lines) {
  const tables = [];
  for (const line of lines.filter(({ table }) => table)) {
    const there = tables.find(({ entries }) => line.table.some(([name]) => entries.has(name)) && line.table.every(([name, text]) => !entries.has(name) || entries.get(name) === text));
    if (there) {
      there.lines.push(line);
      for (const [name, text] of line.table) there.entries.set(name, text);
    } else tables.push({ entries: new Map(line.table), lines: [line] });
  }
  return tables;
}

/** Only what the results `names` need. */
function neededFor({ frames, lines }, names) {
  const wanted = new Set(names);
  const kept = [...lines].reverse().filter((line) => {
    if (!wanted.has(line.name)) return false;
    for (const word of namesIn(allText(line))) wanted.add(word);
    return true;
  }).reverse();
  return { frames: frames.filter(({ name }) => wanted.has(name)), lines: kept };
}

/** Stands for the rows and the values of these columns: the same data give the same key. */
export function* dataKeySteps({ rows }, columns) {
  if (!columns.length) return '';
  let [a, b] = [2166136261, 5381];
  let done = 0;
  for (const name of columns) for (const row of rows) {
    done += 1;
    if (done % STEP === 0) yield;
    const text = missing(row[name]) ? '\u0000' : `${row[name]}\u0001`;
    for (let i = 0; i < text.length; i += 1) {
      const code = text.charCodeAt(i);
      a = Math.imul(a ^ code, 16777619) >>> 0;
      b = (Math.imul(b, 33) + code) >>> 0;
    }
  }
  return `${rows.length}:${a.toString(36)}:${b.toString(36)}`;
}
export function dataKey(dataset, columns) {
  const steps = dataKeySteps(dataset, columns);
  for (;;) { const { done, value } = steps.next(); if (done) return value; }
}

/** The code of the models of other cards, one after another; what two of them share is there once. */
function joinModels(models, { dataset, taken }) {
  const all = { frames: [], lines: [] };
  const results = [];
  for (const { values, code } of models) {
    const parts = code?.parts;
    if (!parts) { results.push({ value: values, problem: 'the model of another analysis, which has no code' }); continue; }
    if (parts.key !== dataKey(dataset, parts.columns)) { results.push({ value: values, problem: 'the model of another analysis, made from other data' }); continue; }
    const names = new Map();
    const { frames, lines } = neededFor(parts, [parts.main]);
    const add = (list, item, ...base) => {
      const text = renamed(item.text, names);
      const table = item.table?.map(([column, value]) => [column, renamed(value, names)]);
      const there = list.find((other) => other.text === text && JSON.stringify(other.table) === JSON.stringify(table));
      const name = there?.name ?? freeName(base[0], taken, base[1]);
      names.set(item.name, name);
      if (!there) { taken.add(name); list.push({ ...item, name, text, ...(table ? { table } : {}), ...(item.r ? { r: renamedR(item.r, names) } : {}) }); }
    };
    for (const frame of frames) add(all.frames, frame, 'd', 1);
    for (const line of lines) { if (RESULT_NAMES[line.fn]) add(all.lines, line, RESULT_NAMES[line.fn]); else add(all.lines, line, 'result', 1); }
    results.push({ value: values, name: names.get(parts.main), columns: parts.columns });
  }
  return { ...all, results };
}

function wholeText({ frames, lines, drew }, engine) {
  const tables = sharedTables(lines);
  const taken = new Set([...lines, ...frames].map(({ name }) => name));
  const body = lines.flatMap((line) => {
    const { fn, name, text, problem } = line;
    if (problem) return [`// ${fn}(): not shown, it was given ${problem}.`];
    const shared = tables.find((table) => table.lines.includes(line));
    const about = line.note ? [`// ${line.note}`] : [];
    if (!shared) return [...about, `const ${name} = ${text};`];
    if (shared.lines.length === 1) return [`const ${name} = ${text.replace(TABLE, () => writeTable(line.table))};`];
    const first = !shared.name;
    if (first) {
      shared.name = freeName('columns', taken);
      taken.add(shared.name);
    }
    return [...(first ? [`const ${shared.name} = ${writeTable([...shared.entries])};`] : []), `const ${name} = ${text.replace(TABLE, () => shared.name)};`];
  });
  const areas = {};
  for (const { fn, area, problem } of lines) if (!problem) (areas[area] ??= new Set()).add(fn);
  const used = new Set([...lines, ...frames].flatMap((item) => [...namesIn(allText(item))]));
  const reads = used.has('data') || frames.length > 0;
  return [
    `// rStats.js ${engine}`,
    ...(drew ? ['// It draws random numbers: the results differ a little each time, unless setSeed() is called first.'] : []),
    ...(reads ? ["import { readFileSync } from 'node:fs';"] : []),
    ...Object.entries(areas).map(([area, functions]) => `import { ${[...functions].sort().join(', ')} } from '@numero-uno-jpn/rstats/${area}';`),
    ...(reads ? ['', `const data = JSON.parse(readFileSync('${DATA_FILE}.json', 'utf8')).rows;`, 'const column = (rows, name) => rows.map((row) => row[name]);'] : []),
    ...(used.has('known') ? ["const known = (row, ...names) => names.every((name) => row[name] !== null && row[name] !== '');"] : []),
    ...frames.map(({ name, text }) => `const ${name} = data.filter((row) => ${text});`),
    '', ...body,
  ].join('\n');
}

const countOf = (keys) => { const counts = {}; for (const key of keys) counts[key] = (counts[key] ?? 0) + 1; return counts; };
const RESULT_NAMES = { lm: 'fit', glm: 'fit', coxph: 'fit', lmer: 'fit', glmer: 'fit', polr: 'fit', clm: 'fit', metagen: 'meta1', emmeans: 'means', survfit: 'curves' };

/**
 * { js, parts, check } of a run, or null when nothing was calculated. `parts`: what the code of an analysis that uses this result as
 * its model is made of. `dataset`: as it was calculated with; `chosen`: the ids of the columns in the settings, tried first;
 * `r`: { rCode, ref } of the engine, to have the R code too: { code, complete } in `r` of the result,
 * and in `check` { r, reasons, columns, key }: the code beside the values of the app (services/code-check.js).
 * `notes`: function → (call) => a comment on what it is for; the calls of such a function are all shown.
 * `drew`: random numbers were drawn; `models`: [{ values, code }] of the cards whose models it used; `main`: the function whose result other analyses may use.
 */
export function analysisCode(noted, { dataset, chosen = new Set(), engine = '', models = [], main = null, drew = false, r = null, notes = {} }) {
  const own = noted.filter(({ area }) => !LEFT_OUT.has(area));
  const helped = own.some(({ name }) => !HELPERS.has(name));
  const taken = new Set(['data', 'column', 'columns', 'known', 'row', 'value', ...own.map(({ name }) => name), ...models.flatMap(({ code }) => code?.parts?.lines.map(({ fn }) => fn) ?? [])]);
  const before = joinModels(models, { dataset, taken });
  const trace = tracer(dataset, chosen, taken);
  const results = [...before.results];
  const read = reader({ trace, results });
  const calls = [];
  const seen = new Set();
  const times = {};
  for (const call of own) {
    if (helped && HELPERS.has(call.name)) continue;
    let args = [];
    let problem = '';
    try {
      const formula = call.args.find((item) => typeof item === 'string' && item.includes('~'));
      const settings = new Set(call.args.filter((item) => isPlain(item) && !Object.values(item).every(isList)).flatMap((item) => Object.values(item)).filter((item) => typeof item === 'string'));
      args = call.args.map((value) => read(value, { formula, settings, own: true }));
      while (args.length && args.at(-1).kind === 'value' && args.at(-1).value === undefined) args.pop();
    } catch (error) {
      if (!(error instanceof Untraced)) throw error;
      problem = error.message;
    }
    const inR = !problem && args.some(({ kind }) => kind === 'function'); // the engine may have R code that needs no function
    if (inR) problem = 'a function';
    const key = `${call.name} ${problem || JSON.stringify(args, (name, value) => (name === 'rows' ? undefined : value))}`;
    if (seen.has(key)) continue;
    seen.add(key);
    times[call.name] = (times[call.name] ?? 0) + 1;
    if (times[call.name] > MOST_CALLS && !notes[call.name]) continue;
    const base = RESULT_NAMES[call.name];
    const name = problem && !inR ? '' : base ? freeName(base, taken) : freeName('result', taken, 1);
    calls.push({ call, name, args, problem, inR });
    if (name) taken.add(name);
    if (!problem) results.push({ name, value: call.value });
  }
  if (!calls.some(({ problem }) => !problem)) return null;
  const more = Object.entries(times).filter(([name, count]) => count > MOST_CALLS && !notes[name]).map(([name, count]) => `// ${name}: ${count - MOST_CALLS} more calls of the same kind are not shown.`);
  const written = writeParts({ calls, frames: trace.frames });
  for (const [i, line] of written.lines.entries()) { const note = notes[line.fn]?.(calls[i].call); if (note) line.note = note; }
  if (r) {
    // The results that have no R code: name → function.
    const without = new Map(before.lines.filter((line) => !line.r || line.r.problem).map(({ name, fn }) => [name, fn]));
    for (const frame of written.frames) frame.r = writeFrame(trace.frames.find(({ id }) => id === frame.name));
    for (const [i, line] of written.lines.entries()) {
      line.r = writeCall(calls[i], r, { names: written.names, without, lineOf: (name) => [...before.lines, ...written.lines].find((item) => item.name === name) });
      if (line.r.problem && line.name) without.set(line.name, line.fn);
      if (!line.r.problem) line.app = appValues(calls[i].call.value).map(written.names.rename);
    }
  }
  const used = new Set(written.lines.flatMap((line) => [...namesIn(allText(line))]));
  const needed = neededFor(before, used);
  const parts = { frames: [...needed.frames, ...written.frames.filter(({ name }) => used.has(name))], lines: [...needed.lines, ...written.lines] };
  const seeded = own.some(({ name, args }) => name === 'setSeed' || args.some((item) => isPlain(item) && Number.isFinite(item.seed)));
  if ((drew && !seeded) || (needed.lines.length && models.some(({ code }) => code?.parts?.drew))) parts.drew = true;
  const columns = new Set([
    ...before.results.flatMap((result) => result.columns ?? []),
    ...trace.frames.flatMap(({ equals, complete }) => [...(equals ? [equals.name] : []), ...complete]),
  ]);
  const collect = (node) => {
    if (node.frame && node.name) columns.add(node.name);
    for (const name of [...(node.names ?? []), ...(node.conditions ?? []).map((condition) => condition.name)]) columns.add(name);
    for (const [, item] of node.entries ?? []) collect(item);
    for (const item of node.items ?? []) if (item?.kind) collect(item);
  };
  for (const { args } of calls) args.forEach(collect);
  const result = main && calls.find(({ call, problem }) => !problem && call.name === main);
  const blank = Boolean(r) && [...columns].some((name) => dataset.rows.some((row) => row[name] === ''));
  return {
    js: [wholeText(parts, engine), ...more].join('\n'),
    ...(r ? { r: wholeR(parts, { engine, file: DATA_FILE, more, blank }) } : {}),
    // For "Check the code" (services/code-check.js): not in reports.
    ...(r ? { check: {
      r: wholeR(parts, { engine, file: DATA_FILE, more, blank, check: true }).code,
      reasons: countOf(parts.lines.filter((line) => !line.r || line.r.problem).map((line) => line.r?.reason ?? 'earlier')),
      columns: [...columns],
      key: dataKey(dataset, [...columns]),
    } } : {}),
    ...(result ? { parts: { ...parts, main: result.name, columns: [...columns], key: dataKey(dataset, [...columns]) } } : {}),
  };
}
