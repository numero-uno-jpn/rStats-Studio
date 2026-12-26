// The code of a run, for reports (docs/UI_SPECIFICATION.ja.md §82): the calls the app made (noteCalls in rstats-areas.js)
// written so that they can be made again, in JavaScript and in R (r-functions.js). Each argument is traced back to
// what it came from: a column, the rows left after a selection, or the result of an earlier call. A call with
// something that cannot be traced, or that has no counterpart in R, is named in a comment, never left out in silence.
import { R_FUNCTIONS } from './r-functions.js';
import { formulaName, mentions, plainText } from './formula-words.js';

export const DATA_FILE = 'rstats-studio-data';
// Drawing, the wording of results, and smooth lines in figures are not part of the analysis.
const LEFT_OUT = new Set(['plot', 'format', 'locales', 'io']);
const HELPERS = new Set(['lowess', 'covWt']);
const MOST_CALLS = 8; // of one function: the cross-validation of a series makes hundreds
const MOST_VALUES = 200; // written out as numbers
const MOST_LEVELS = 30;
const FEWEST_ROWS = 6;
const MOST_TIME = 700; // ms spent on looking for selections of rows

const isList = (value) => Array.isArray(value) || ArrayBuffer.isView(value);
const isPlain = (value) => value !== null && typeof value === 'object' && !isList(value);
const missing = (value) => value === null || value === undefined || value === '' || Number.isNaN(value);
const same = (a, b) => (missing(a) ? missing(b) : !missing(b) && (a === b || String(a) === String(b)));
const equalLists = (a, b) => a.length === b.length && Array.prototype.every.call(a, (item, i) => same(item, b[i]));
class Untraced extends Error {}

/** Finds where a list of values came from. A frame is a selection of the rows: { id, equals: { name, level }, complete: [names] }. */
function tracer(dataset, chosen) {
  const { rows } = dataset;
  const variables = [...dataset.variables].sort((a, b) => chosen.has(b.id) - chosen.has(a.id));
  const byFormulaName = new Map((dataset.allVariables ?? dataset.variables).map((variable) => [formulaName(variable.name), variable]));
  const frames = [{ id: 'data', equals: null, complete: [], rows }];
  const columns = new Map();
  const columnOf = (frame, name) => {
    const key = `${frame.id}\n${name}`;
    if (!columns.has(key)) columns.set(key, frame.rows.map((row) => row[name]));
    return columns.get(key);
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
    return null;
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
  const inFrame = (frame, values, hint) => {
    if (frame.rows.length !== values.length) return null;
    const names = [...(hint ? [hint] : []), ...variables.map(({ name }) => name)];
    for (const name of names) { const found = matches(frame, values, name); if (found) return found; }
    return indicator(frame, values) ?? codes(frame, values);
  };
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
  function column(values, hint) {
    if (values.length < 2) return null;
    for (const frame of frames) { const found = inFrame(frame, values, hint); if (found) return found; }
    // A few values may be those of some rows by chance.
    if (values.length < FEWEST_ROWS) return null;
    for (const selection of selections(values.length)) {
      const frame = { id: `d${frames.length}`, ...selection };
      const found = inFrame(frame, values, hint);
      if (found) { frames.push(frame); return found; }
    }
    return null;
  }
  return { byFormulaName, column, frames, groupsOf };
}

/** Everything a call was given, as { kind, … }, which each language writes in its own way. */
function reader({ trace, results }) {
  // The order of the categories, of the columns in the formula: as it is, not as rows that happen to hold the same.
  const readLevels = (levels, formula) => ({
    kind: 'object',
    entries: Object.entries(levels).filter(([name]) => !formula || mentions(formula, name)).map(([name, items]) => [name, isList(items) ? { kind: 'list', items: Array.from(items) } : read(items)]),
  });
  function read(value, { hint, formula, settings } = {}) {
    if (typeof value === 'function') throw new Untraced('a function');
    if (value === null || value === undefined || typeof value !== 'object') return { kind: typeof value === 'string' && value.includes('~') ? 'formula' : 'value', value };
    for (const { name, value: earlier, call } of results) {
      if (earlier === value || (earlier?.coefficients && earlier.coefficients === value.coefficients)) return { kind: 'result', name, call };
      if (!isPlain(earlier) || !isList(value) || value.length < 4) continue;
      const property = Object.keys(earlier).find((key) => isList(earlier[key]) && (earlier[key] === value || (typeof value[0] === 'number' && equalLists(value, earlier[key]))));
      if (property) return { kind: 'property', name, property, call };
    }
    if (isList(value)) {
      const list = Array.from(value);
      if (!isPlain(list[0]) && !isList(list[0])) {
        const found = trace.column(list, hint);
        if (found) return found;
        if (list.length > MOST_VALUES) throw new Untraced('values made in the app');
        return { kind: 'list', items: list };
      }
      if (list.every(isList)) {
        const width = list[0].length;
        if (list.every((row) => row.length === width) && list.length > 3 && width < 60) {
          const found = Array.from({ length: width }, (_, j) => trace.column(list.map((row) => row[j])));
          if (found.every((item) => item?.kind === 'column' && item.frame === found[0].frame)) return { kind: 'matrix', frame: found[0].frame, names: found.map(({ name }) => name) };
        }
        if (list.length * width > MOST_VALUES) {
          const series = list.map((item) => trace.column(Array.from(item)));
          if (series.every(Boolean)) return { kind: 'array', items: series };
          throw new Untraced('values made in the app');
        }
      }
      if (list.length > MOST_VALUES) throw new Untraced('values made in the app');
      return { kind: list.every((row) => isList(row) && !isList(row[0]) && !isPlain(row[0])) ? 'table' : 'array', items: list.map((item) => read(item)) };
    }
    const entries = Object.entries(value).filter(([, item]) => item !== undefined);
    if (entries.length > 60 && !entries.every(([, item]) => isList(item))) throw new Untraced('a result made in the app');
    // Only the columns named by the formula or by a setting ({ id: 'subject' }).
    const needed = formula && entries.every(([, item]) => isList(item)) ? entries.filter(([key]) => mentions(formula, key) || settings?.has(key)) : entries;
    const given = needed.map(([key, item]) => [key, key === 'levels' && isPlain(item) ? readLevels(item, formula) : read(item, { hint: trace.byFormulaName.get(key)?.name })])
      .filter(([key, item]) => key !== 'levels' || item.entries?.length !== 0);
    const own = given.length && given.every(([key, item]) => item.kind === 'column' && !item.text && trace.byFormulaName.get(key)?.name === item.name && item.frame === given[0][1].frame);
    if (own) return { kind: 'frame', frame: given[0][1].frame, names: given.map(([, item]) => item.name), entries: given };
    return { kind: 'object', entries: given, table: given.length > 0 && given.every(([, item]) => ['column', 'is', 'codes', 'property'].includes(item.kind)) };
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

function writeJs({ calls, frames, engine }) {
  const escaped = new Set();
  const collect = (node) => { for (const [key, item] of node.entries ?? []) { if (formulaName(plainText(key)) === key && plainText(key) !== key) escaped.add(key); collect(item); } for (const item of node.items ?? []) if (item?.kind) collect(item); };
  for (const { args } of calls) args.forEach(collect);
  const names = shortNames([...escaped]);
  const rename = (text) => [...names].reduce((now, [name, short]) => now.replaceAll(name, short), text);
  const key = (name) => { const text = names.get(name) ?? name; return /^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(text) ? text : jsText(text); };
  const write = (node) => {
    switch (node.kind) {
      case 'value': case 'formula': return typeof node.value === 'string' ? jsText(rename(node.value)) : String(node.value);
      case 'result': return node.name;
      case 'property': return `${node.name}${/^[\w$]+$/.test(node.property) ? `.${node.property}` : `[${jsText(node.property)}]`}`;
      case 'column': return `column(${node.frame.id}, ${jsText(node.name)})${node.text ? '.map(String)' : ''}`;
      case 'is': return `column(${node.frame.id}, ${jsText(node.name)}).map((value) => (value === ${jsText(node.level)} ? 1 : 0))`;
      case 'codes': return `column(${node.frame.id}, ${jsText(node.name)}).map((value) => ${jsText(node.levels)}.indexOf(value) + 1 || null)`;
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
  const body = calls.map(({ call, name, args, problem }) => (problem ? `// ${call.name}(): not shown, it was given ${problem}.` : `const ${name} = ${call.name}(${args.map(write).join(', ')});`));
  const areas = {};
  for (const { call, problem } of calls) if (!problem) (areas[call.area] ??= new Set()).add(call.name);
  const selections = frames.filter(({ id }) => body.some((line) => new RegExp(`\\b${id}\\b`).test(line)));
  const where = ({ equals, complete }) => [...(equals ? [`row[${jsText(equals.name)}] === ${jsText(equals.level)}`] : []), ...(complete.length ? [`known(row, ${complete.map(jsText).join(', ')})`] : [])].join(' && ');
  const chosen = selections.filter(({ id }) => id !== 'data');
  return [
    `// rStats.js ${engine}`,
    ...(selections.length ? ["import { readFileSync } from 'node:fs';"] : []),
    ...Object.entries(areas).map(([area, functions]) => `import { ${[...functions].sort().join(', ')} } from '@numero-uno-jpn/rstats/${area}';`),
    ...(selections.length ? ['', `const data = JSON.parse(readFileSync('${DATA_FILE}.json', 'utf8')).rows;`, 'const column = (rows, name) => rows.map((row) => row[name]);'] : []),
    ...(chosen.some(({ complete }) => complete.length) ? ["const known = (row, ...names) => names.every((name) => row[name] !== null && row[name] !== '');"] : []),
    ...chosen.map((frame) => `const ${frame.id} = data.filter((row) => ${where(frame)});`),
    '', ...body,
  ].join('\n');
}

export const rText = (value) => {
  if (value === null || value === undefined || Number.isNaN(value)) return 'NA';
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : value > 0 ? 'Inf' : '-Inf';
  return JSON.stringify(String(value));
};
/** A name in R; in backquotes unless every R reads it as it is. */
export const rName = (name) => (/^(?:[A-Za-z]|\.(?!\d))[\w.]*$/.test(name) && !/^(TRUE|FALSE|T|F|NULL|NA|NaN|Inf|if|else|for|while|repeat|function|break|next|in)$/.test(name) ? name : `\`${name.replaceAll('`', '\\`')}\``);
const rVector = (items) => (items.length === 1 ? rText(items[0]) : `c(${items.map(rText).join(', ')})`);

function writeR({ calls, frames, trace, dataset, columns }) {
  const packages = new Set();
  const factors = new Map();
  const words = new Map([...trace.byFormulaName].map(([word, { name }]) => [word, rName(name)]));
  const formula = (text) => text.replace(/"[^"]*"|[\p{L}.][\p{L}\p{N}._]*/gu, (word) => (word.startsWith('"') ? word : words.get(word) ?? (plainText(word) === word ? word : rName(plainText(word)))));
  const columnR = (frame, name) => `${frame.id}$${rName(name)}`;
  const useLevels = (name, levels) => { if (!factors.has(name)) factors.set(name, levels); };
  // An outcome of categories in Surv(): the last one is the event.
  const event = (name) => { const levels = factors.get(name) ?? textLevels(name); return levels ? `${rName(name)} == ${rText(levels.at(-1))}` : null; };
  const textLevels = (name) => {
    const variable = (dataset.allVariables ?? dataset.variables).find((item) => item.name === name);
    const found = trace.groupsOf({ name });
    if (!found.some((value) => typeof value === 'string')) return null;
    const known = (variable?.levels ?? []).filter((level) => found.some((value) => same(value, level)));
    return found.every((value) => known.some((level) => same(level, value))) ? known : [...found].sort((a, b) => (String(a) < String(b) ? -1 : 1));
  };
  const write = (node) => {
    switch (node.kind) {
      case 'value': return rText(node.value);
      case 'formula': return formula(node.value);
      case 'result': return node.name;
      case 'property': {
        const get = { residuals: 'residuals', fittedValues: 'fitted', fitted: 'fitted', coefficients: 'coef' }[node.property];
        if (!get) throw new Untraced(`${node.property} of ${node.name}`);
        return `${get}(${node.name})`;
      }
      case 'column': {
        const levels = textLevels(node.name);
        if (levels) useLevels(node.name, levels);
        return node.text && !levels ? `factor(${columnR(node.frame, node.name)})` : columnR(node.frame, node.name);
      }
      case 'is': return `as.integer(${columnR(node.frame, node.name)} == ${rText(node.level)})`;
      case 'codes': return `factor(${columnR(node.frame, node.name)}, levels = ${rVector(node.levels)})`;
      case 'matrix': return `as.matrix(${node.frame.id}[c(${node.names.map(rText).join(', ')})])`;
      case 'list': return rVector(node.items.map((item) => (typeof item === 'string' ? plainText(item) : item)));
      case 'table': return `rbind(${node.items.map(write).join(', ')})`;
      case 'array': return `list(${node.items.map(write).join(', ')})`;
      case 'frame': {
        for (const name of node.names) { const levels = textLevels(name); if (levels) useLevels(name, levels); }
        return node.frame.id;
      }
      default: return `${node.table ? 'data.frame' : 'list'}(${[...node.entries.map(([name, item]) => `${rName(plainText(name))} = ${write(item)}`), ...(node.table && node.entries.some(([name]) => rName(plainText(name)).startsWith('`')) ? ['check.names = FALSE'] : [])].join(', ')})`;
    }
  };
  const failed = new Set();
  const body = calls.map(({ call, name, args, problem }) => {
    const leave = (why) => { failed.add(name); return `# ${call.name}: ${why}`; };
    if (problem) return leave(`not shown, it was given ${problem}`);
    const spec = R_FUNCTIONS[call.name];
    if (!spec) return leave('no R code yet');
    const source = args.find((item) => failed.has(item.name));
    if (source) return leave('uses a result that has no R code');
    // The order of the categories that the call was given.
    for (const node of args) for (const [key, levels] of node.entries?.find(([key]) => key === 'levels')?.[1].entries ?? []) {
      const variable = trace.byFormulaName.get(key);
      if (variable && columns.has(variable.name) && levels.items) factors.set(variable.name, levels.items);
    }
    try {
      const last = args.at(-1);
      const options = last?.kind === 'object' && !last.table ? last.entries : [];
      const positional = options.length || (last?.kind === 'object' && !last.entries.length) ? args.slice(0, -1) : args;
      const written = spec({ args: positional.filter((node, i) => i === 0 || node.kind !== 'value' || (node.value ?? null) !== null).map(write), nodes: positional, options: Object.fromEntries(options), write, call, event: (word) => event(trace.byFormulaName.get(word)?.name) });
      if (!written) return leave('no R code for these settings');
      const { code, needs = [], ignored = [] } = written;
      if (ignored.length) return leave(`no R code with ${ignored.join(', ')}`);
      for (const item of needs) packages.add(item);
      return `${name} <- ${code}\n${name}`;
    } catch (error) {
      if (!(error instanceof Untraced)) throw error;
      return leave(`not shown, it was given ${error.message}`);
    }
  });
  const text = body.join('\n');
  const used = frames.filter(({ id }) => id !== 'data' && new RegExp(`\\b${id}\\b`).test(text));
  const where = ({ equals, complete }) => [...(equals ? [`data$${rName(equals.name)} %in% ${rText(equals.level)}`] : []), ...(complete.length ? [`complete.cases(data[c(${complete.map(rText).join(', ')})])`] : [])].join(' & ');
  const setup = [
    ...[...factors].map(([name, levels]) => `data$${rName(name)} <- factor(data$${rName(name)}, levels = ${rVector(levels)})`),
    ...used.map((frame) => `${frame.id} <- data[${where(frame)}, , drop = FALSE]`),
  ];
  return { code: [...setup, ...(setup.length ? [''] : []), ...body].join('\n'), packages: [...packages].sort(), complete: failed.size === 0, any: failed.size < calls.length, data: used.length > 0 || /\bdata\b(?!\.)/.test(setup.join('\n') + text) };
}

const RESULT_NAMES = { lm: 'fit', glm: 'fit', coxph: 'fit', lmer: 'fit', glmer: 'fit', polr: 'fit', clm: 'fit', metagen: 'meta1', emmeans: 'means', survfit: 'curves' };

/**
 * { js, r: { code, packages, complete, any, data }, columns } of a run, or null when nothing was calculated.
 * `dataset`: as it was calculated with; `chosen`: the ids of the columns in the settings, tried first.
 */
export function analysisCode(noted, { dataset, chosen = new Set(), engine = '' }) {
  const trace = tracer(dataset, chosen);
  const results = [];
  const read = reader({ trace, results });
  const calls = [];
  const seen = new Set();
  const times = {};
  const counts = {};
  for (const call of noted) {
    if (LEFT_OUT.has(call.area) || HELPERS.has(call.name)) continue;
    let args = [];
    let problem = '';
    try {
      const formula = call.args.find((item) => typeof item === 'string' && item.includes('~'));
      const settings = new Set(call.args.filter((item) => isPlain(item) && !Object.values(item).every(isList)).flatMap((item) => Object.values(item)).filter((item) => typeof item === 'string'));
      args = call.args.map((value) => read(value, { formula, settings }));
      while (args.length && args.at(-1).kind === 'value' && args.at(-1).value === undefined) args.pop();
    } catch (error) {
      if (!(error instanceof Untraced)) throw error;
      problem = error.message;
    }
    const key = `${call.name} ${problem || JSON.stringify(args, (name, value) => (name === 'rows' || name === 'call' ? undefined : value))}`;
    if (seen.has(key)) continue;
    seen.add(key);
    times[call.name] = (times[call.name] ?? 0) + 1;
    if (times[call.name] > MOST_CALLS) continue;
    const base = RESULT_NAMES[call.name] ?? 'result';
    counts[base] = (counts[base] ?? 0) + 1;
    const name = base === 'result' ? `result${counts[base]}` : counts[base] > 1 ? `${base}_${counts[base]}` : base;
    calls.push({ call, name, args, problem });
    if (!problem) results.push({ name, value: call.value, call });
  }
  if (!calls.some(({ problem }) => !problem)) return null;
  const more = Object.entries(times).filter(([, count]) => count > MOST_CALLS).map(([name, count]) => `${name}: ${count - MOST_CALLS} more calls of the same kind are not shown.`);
  const { frames } = trace;
  const columns = new Set(frames.flatMap(({ equals, complete }) => [...(equals ? [equals.name] : []), ...complete]));
  const collect = (node) => { if (['column', 'is', 'codes'].includes(node.kind)) columns.add(node.name); node.names?.forEach((name) => columns.add(name)); for (const [, item] of node.entries ?? []) collect(item); for (const item of node.items ?? []) if (item?.kind) collect(item); };
  for (const { args } of calls) args.forEach(collect);
  const js = writeJs({ calls, frames, engine });
  const r = writeR({ calls, frames, trace, dataset, columns });
  return {
    js: [js, ...more.map((line) => `// ${line}`)].join('\n'),
    r: { ...r, code: [r.code, ...more.map((line) => `# ${line}`)].join('\n') },
    columns: [...columns],
  };
}
