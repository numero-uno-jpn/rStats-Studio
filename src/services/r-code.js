// The R code of a run, beside its JavaScript (services/analysis-code.js, docs/UI_SPECIFICATION.ja.md §82). Which R function a
// call is, and with which settings, is known by the engine alone (rCode of rstats/r-code). Here its arguments are written in R:
// the columns, the selected rows and the earlier results. What has no R code is named with the reason, never left out in silence.
import { mentions } from './formula-words.js';

/** Not shown to the public until the engine has the basic tests in R (the user's decision, 2026-12-27): in the development server only. */
export const SHOWS_R_CODE = Boolean(import.meta.env?.DEV);
/** { rCode, ref } of the engine, or null while the code is not shown. */
export const loadRCode = async () => (SHOWS_R_CODE ? import('@numero-uno-jpn/rstats/r-code') : null);

// The names of the code itself (data, d1, fit) are marked until the text is complete: they can be renamed when the code of
// another card comes first, and a column of the same name is never taken for one. The engine reads a marked name as a name.
const mark = (name) => `studioREF_${name}_END`;
const MARKED = /studioREF_(\w+?)_END/g;
const TABLE = 'TABLE'; // where the columns of a formula go
const FACTOR = /^studioREF_TABLE_END\$(\S+) <- factor\(studioREF_TABLE_END\$\1(, .*)$/u; // the order of categories, in a setup
const unmarked = (text) => text.replace(MARKED, '$1');
const marksIn = (text) => [...text.matchAll(MARKED)].map(([, name]) => name);

class NoRCode extends Error {}

const EVERY_COLUMN = /(?<![\p{L}\p{N}._])\.(?![\p{L}\p{N}._])/u; // y ~ .
const RESERVED = /^(if|else|repeat|while|function|for|next|break|in|TRUE|FALSE|NULL|Inf|NaN|NA|NA_\w+_)$/;
const isName = (text) => /^(\p{L}|\.(?!\p{N}))[\p{L}\p{N}._]*$/u.test(text) && !RESERVED.test(text);
/** A value of the data, or a name, as R reads it. */
const rValue = (value) => {
  if (value === null || value === undefined || Number.isNaN(value)) return 'NA';
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : value > 0 ? 'Inf' : '-Inf';
  return JSON.stringify(String(value));
};
const rVector = (values) => (values.length === 1 ? rValue(values[0]) : `c(${values.map(rValue).join(', ')})`);
const rKey = (name) => (isName(name) ? name : `\`${name.replace(/[\\`]/g, '\\$&')}\``);
const columnOf = (frame, name) => `${mark(frame.id)}${/^[A-Za-z][\w.]*$/.test(name) && isName(name) ? `$${name}` : `[[${rValue(name)}]]`}`;
const holds = (column, levels) => (levels.length === 1 ? `${column} == ${rValue(levels[0])}` : `${column} %in% ${rVector(levels)}`);

const VECTORS = new Set(['column', 'is', 'codes', 'where', 'list', 'runs', 'property']);
/** Data as an R expression. */
function expression(node) {
  switch (node.kind) {
    case 'result': return mark(node.name);
    case 'column': return node.text ? `as.character(${columnOf(node.frame, node.name)})` : columnOf(node.frame, node.name);
    case 'is': return `as.integer(${holds(columnOf(node.frame, node.name), [node.level])})`;
    case 'codes': return `match(${columnOf(node.frame, node.name)}, ${rVector(node.levels)})`;
    case 'where': return `as.integer(${node.conditions.map(({ name, levels }) => holds(columnOf(node.frame, name), levels)).join(' & ')})`;
    case 'matrix': return `as.matrix(${mark(node.frame.id)}[${rVector(node.names)}])`;
    case 'list': return rVector(node.items);
    case 'runs': {
      const items = node.items.map(({ items: [item] }) => item);
      const times = rVector(node.items.map(({ count }) => count));
      if (items.every(({ kind }) => kind === 'value')) return `rep(${rVector(items.map(({ value }) => value))}, times = ${times})`;
      const width = items[0].items?.length;
      if (!items.every((item) => item.kind === 'list' && item.items.length === width)) break;
      return `matrix(${rVector(items.flatMap((item) => item.items))}, ncol = ${width}, byrow = TRUE)[rep(${items.length === 1 ? '1' : `1:${items.length}`}, times = ${times}), ]`;
    }
    default:
  }
  // The parts of a result have other names in R.
  throw new NoRCode(node.kind === 'property' ? 'it uses a part of an earlier result' : 'its data cannot be written in R here');
}

/**
 * An argument for rCode: a setting as it is, data as a reference to an R expression. `names`: the short names of columns;
 * `matrix`: gives a matrix a name, as a formula in R looks for the parts of an expression in other places first;
 * `factors`: the columns that are categories in the model used, and how: new data must have the same.
 */
function argument(node, { names, ref, matrix, factors }) {
  const go = (item) => argument(item, { names, ref, matrix, factors });
  switch (node.kind) {
    case 'value': return node.value;
    case 'formula': return names.rename(node.value);
    case 'list': return node.items.map((item) => (typeof item === 'string' ? names.of(item) : item));
    case 'table': case 'array': return node.items.map(go);
    case 'object': case 'frame': return Object.fromEntries(node.entries.map(([name, item]) => [names.of(name), VECTORS.has(item.kind) && factors.has(names.of(name)) ? ref(`factor(${expression(item)}${factors.get(names.of(name))}`) : go(item)]));
    case 'matrix': return ref(matrix(expression(node)));
    default: return ref(expression(node));
  }
}

/** The place of the columns that the formula reads: they become a data frame. */
const dataAt = (args, formula) => (formula ? args.findIndex(({ entries = [] }) => entries.length > 0
  && entries.every(([, { kind }]) => VECTORS.has(kind))
  && (EVERY_COLUMN.test(formula.value) || entries.some(([name]) => mentions(formula.value, name)))) : -1);

/** Whether a column holds texts, which R sorts by the language it runs in. */
const isText = ({ kind, frame, name, text }) => kind === 'column' && (text || frame.rows.some((row) => typeof row[name] === 'string'));

/** The names of the earlier results in the arguments. */
const resultsIn = (node) => [
  ...(node.kind === 'result' ? [node.name] : []),
  ...(node.entries ?? []).flatMap(([, item]) => resultsIn(item)),
  ...(node.items ?? []).filter((item) => item?.kind).flatMap(resultsIn),
];

/**
 * The R code of one call: { call, before, setup, packages, notes, sorts, table, own }, or { problem }, with `missing` where the
 * function has none yet. `without`: the results that have no R code, with the function each is from; `lineOf(name)`: the line
 * of an earlier result.
 */
export function writeCall({ call, args, problem }, { rCode, ref }, { names, without, lineOf }) {
  if (problem) return { problem: `it was given ${problem}` };
  try {
    const formula = args.find(({ kind }) => kind === 'formula');
    const at = dataAt(args, formula);
    const used = args.flatMap(resultsIn);
    const lost = used.find((name) => without.has(name));
    if (rCode(call.name, []).unsupported.some(({ code }) => code === 'function')) return { problem: 'no R code yet', missing: true };
    if (lost) return { problem: `it uses the result of ${without.get(lost)}(), which has no R code here` };
    const before = [];
    const matrix = (text) => { before.push(`matrix${before.length + 1} <- ${text}`); return `matrix${before.length}`; };
    const factors = new Map(used.flatMap((name) => lineOf(name)?.r?.setup ?? []).map((text) => text.match(FACTOR)).filter(Boolean).map(([, name, levels]) => [name, levels]));
    const given = args.map((node, i) => (i === at ? ref(mark(TABLE)) : argument(node, { names, ref, matrix, factors })));
    const { setup, call: text, packages, unsupported, notes } = rCode(call.name, given);
    if (text === null) return { problem: unsupported.map(({ message }) => message).join('; ') };
    return {
      call: text, before, setup, packages,
      // Told by the code itself: the order of sorting is set, and new data have the categories of the model.
      notes: notes.filter(({ code, variables = [] }) => code !== 'level-order' && !(code === 'factor-column' && variables.every((name) => factors.has(name)))).map(({ message }) => message),
      sorts: at >= 0 && notes.some(({ code, variables = [] }) => code === 'level-order' && args[at].entries.some(([name, item]) => isText(item) && (variables.includes('.') || variables.includes(names.of(name))))),
      // With "y ~ ." every column counts: such a data frame is not shared with other calls.
      ...(at < 0 ? {} : { table: args[at].entries.map(([name, item]) => [names.of(name), expression(item)]), own: EVERY_COLUMN.test(formula.value) }),
    };
  } catch (error) {
    return { problem: error.message };
  }
}

/** The rows of a selection, as a condition in R. */
export const writeFrame = ({ equals, complete }) => [
  ...(equals ? [holds(columnOf({ id: 'data' }, equals.name), [equals.level])] : []),
  ...complete.map((name) => `!is.na(${columnOf({ id: 'data' }, name)})`),
].join(' & ');

/** A piece of R code of another card, with the names it has here. */
export function renamedR(r, names) {
  const change = (text) => text.replace(MARKED, (whole, name) => (names.has(name) ? mark(names.get(name)) : whole));
  if (typeof r === 'string') return change(r);
  if (r.problem) return r;
  return { ...r, call: change(r.call), before: r.before.map(change), setup: r.setup.map(change), ...(r.table ? { table: r.table.map(([name, text]) => [name, change(text)]) } : {}) };
}

function writeTable(name, entries) {
  const lines = entries.map(([column, text]) => `${rKey(column)} = ${text}`);
  // As they are, also those that R would change ("__trials").
  if (!entries.every(([column]) => isName(column))) lines.push('check.names = FALSE');
  const line = `${name} <- data.frame(${lines.join(', ')})`;
  return unmarked(line).length < 100 ? line : `${name} <- data.frame(\n${lines.map((text) => `  ${text}`).join(',\n')}\n)`;
}

/** Comment lines of a readable width. */
function comment(text) {
  const lines = [''];
  for (const word of text.split(/\s+/)) {
    if (lines.at(-1) && lines.at(-1).length + word.length > 96) lines.push('');
    lines[lines.length - 1] += ` ${word}`;
  }
  return lines.map((line, i) => `#${i ? '  ' : ''}${line}`);
}

/** The data frames of the calls: two calls have the same one where they agree on the columns and on the order of categories. */
function sharedTables(lines) {
  const tables = [];
  const about = (setup, entries) => setup.filter((text) => [...entries].some(([name]) => text.startsWith(`${mark(TABLE)}$${name} <-`)));
  for (const line of lines) {
    const { table, setup, own } = line.r;
    if (!table) continue;
    const there = own ? null : tables.find((other) => !other.own
      && table.some(([name]) => other.entries.has(name))
      && table.every(([name, text]) => !other.entries.has(name) || other.entries.get(name) === text)
      && about(setup, other.entries).every((text) => other.setup.has(text))
      && about([...other.setup], table).every((text) => setup.includes(text)));
    if (there) {
      there.lines.push(line);
      for (const [name, text] of table) there.entries.set(name, text);
      for (const text of setup) there.setup.add(text);
    } else tables.push({ entries: new Map(table), setup: new Set(setup), lines: [line], own });
  }
  return tables;
}

/**
 * { code, complete } of the parts of analysis-code.js, whose `r` was written above. `code`: null when no call has R code;
 * `complete`: every call has. `blank`: the data have empty texts, which stand for missing values.
 */
export function wholeR({ frames, lines, drew }, { engine, file, more = [], blank = false }) {
  const all = lines.map((line) => ({ ...line, r: line.r ?? { problem: 'the model of another analysis has no R code' } }));
  const good = all.filter(({ r }) => !r.problem);
  const complete = good.length === all.length;
  if (!good.length) return { code: null, complete };
  const tables = sharedTables(good);
  const taken = new Set([...lines, ...frames].map(({ name }) => name));
  const usedLater = new Set(good.flatMap(({ r }) => [r.call, ...r.before, ...r.setup].flatMap(marksIn)));
  const said = new Set();
  const body = all.flatMap((line) => {
    const { fn, name, r } = line;
    if (r.missing) return [];
    if (r.problem) return ['', ...comment(`${fn}(): no R code. ${r.problem}`)];
    const table = tables.find((item) => item.lines.includes(line));
    const first = table && !table.name;
    if (first) {
      table.name = 'columns';
      for (let i = 2; taken.has(table.name); i += 1) table.name = `columns_${i}`;
      taken.add(table.name);
    }
    const here = (text) => (table ? text.replaceAll(mark(TABLE), () => table.name) : text);
    const fresh = [...new Set(r.notes)].filter((text) => !said.has(text));
    for (const text of fresh) said.add(text);
    return [
      ...(fresh.length ? [''] : []),
      ...fresh.flatMap((text) => comment(`Note: ${text}`)),
      ...(first ? [writeTable(table.name, [...table.entries]), ...[...table.setup].map(here)] : []),
      ...r.before,
      ...(table ? [] : r.setup),
      `${name} <- ${here(r.call)}`,
      // A result that nothing else is made of is what the reader looks for.
      ...(usedLater.has(name) ? [] : [name]),
    ];
  });
  const text = body.join('\n').trim();
  const wanted = new Set(marksIn(text));
  const rows = frames.filter(({ name }) => wanted.has(name));
  const reads = wanted.has('data') || rows.length > 0;
  const packages = [...new Set([...(reads ? ['jsonlite'] : []), ...good.flatMap(({ r }) => r.packages)])].sort();
  const missing = [...new Set(all.filter(({ r }) => r.missing).map(({ fn }) => `${fn}()`))];
  const code = [
    `# The calculations of rStats.js ${engine} in R. The last digits can differ.`,
    ...(packages.length ? comment(`Packages: install.packages(${rVector(packages)})`) : []),
    ...(drew ? comment('The app drew random numbers: results made with them differ from those of the app.') : []),
    ...(good.some(({ r }) => r.sorts) ? ['', 'Sys.setlocale("LC_COLLATE", "C") # categories without an order of their own are sorted as in the app'] : []),
    ...(reads ? ['', `data <- jsonlite::fromJSON(${rValue(`${file}.json`)})$rows`] : []),
    ...(reads && blank ? ['data[] <- lapply(data, function(x) if (is.character(x)) replace(x, which(x == ""), NA) else x)'] : []),
    ...rows.map(({ name, r }) => `${name} <- data[which(${r}), ]`),
    '', text,
    ...more.map((item) => item.replace(/^\/\//, '#')),
    ...(missing.length ? ['', ...comment(`No R code yet: ${missing.join(', ')}`)] : []),
  ].join('\n');
  return { code: unmarked(code), complete };
}
