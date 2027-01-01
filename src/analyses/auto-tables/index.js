// Tables of a result whose analysis has none of its own (docs/UI_SPECIFICATION.ja.md §75): the coefficients of a model
// (coefficients.js), a test as one line (tests.js), and everything else from the parts the engine puts a result into
// (blocks.js). They need the engine and the result as it was calculated, so they are made with it (analyses/execute.js)
// and kept in the result, in every language.
import { createTranslator } from '../../i18n/messages.js';
import { engineLabel, spacedLabel } from '../../i18n/engine-labels.js';
import { engineNote } from '../../i18n/engine-notes.js';
import { RESULT_TABLE_LOCALES, resultTableText } from '../../i18n/result-tables.js';
import { createResultFormatter } from '../../services/result-table.js';
import { withNames } from '../coefficient-names.js';
import { blockTables, listTable, plainTable } from './blocks.js';
import { modelTables } from './coefficients.js';
import { testTables, withoutFields } from './tests.js';

/** What a module's format() puts together: [{ value, options }], and the lines it adds itself. */
export function partsOf(format, result, code, tools) {
  const parts = [];
  const mark = '\u0000';
  const api = { ...tools.api, formatResult: (value, _, options = {}) => { parts.push({ value, options }); return mark; } };
  const lines = (format(result, code, { ...tools, api }) ?? '').split('\n').map((line) => line.trim()).filter((line) => line && !line.includes(mark));
  return { parts, lines };
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value) && !ArrayBuffer.isView(value);
const COUNTS = new Set(['n', 'nobs', 'nObs']);
const fieldsKey = ({ label, value }) => JSON.stringify([COUNTS.has(label?.label) ? 'n' : label, value]);
// Said by the fields of the fit as well.
const REPEATED = new Set(['glmDeviance', 'glmAicIterations']);
/** A table of one row without a name says the same as fields. */
const asFields = (block) => (block.type === 'table' && !block.title && !block.rowNames && block.cells.length === 1 ? { type: 'fields', rows: block.columns.map((label, i) => ({ label, value: block.cells[0][i] })) } : block);
// What the engine keeps for itself, or says twice: the class of a fit in R, settings of its printing, the pieces of its algorithm.
const INTERNAL = new Set(['emmprep', 'ci.null', 'lb.sign', 'ub.sign', 'STATISTIC', 'PVAL', 'dof', 'Fvalue', 'bfitj', 'covariateDimensions', 'ifault', 'statisticName', 'meanNames', 'precisionNames']);
const INTERNAL_PARTS = new Set(['digits', 'inf', 'invinf', 'res', 'tfs']);
const isInternal = ({ label, value }) => INTERNAL.has(label?.label) || (label?.label === 'model' && /^rma\./.test(value?.term ?? value));
/** Whether every row of a list of items is in an earlier one. */
const repeats = (table, earlier) => table.columns[0].key === 'name' && [table, earlier].every(({ columns }) => columns.length === 2 && columns[1].key === 'value') && !table.notes.length && table.rows.every((row) => earlier.rows.some((item) => item.name === row.name && item.value === row.value));
/** Results whose lists belong to the same rows, which the engine writes one below the other. */
const LISTS = new Set(['predictRma', 'escalc']);

// Which group the number of a sample size is for (Chow, Shao and Wang 2003, as in the documentation of the engine).
const SIZE_OF = {
  ...Object.fromEntries(['twoSampleMeanEquality', 'twoSampleMeanEquivalence', 'twoSampleMeanNis', 'twoSampleProportionEquality', 'twoSampleProportionEquivalence', 'twoSampleProportionNis'].map((fn) => [fn, 'size.group1'])),
  ...Object.fromEntries(['twoSampleSurvivalEquality', 'twoSampleSurvivalEquivalence', 'twoSampleSurvivalNis'].map((fn) => [fn, 'size.group2'])),
  ...Object.fromEntries(['coxEquality', 'coxEquivalence', 'coxNis'].map((fn) => [fn, 'size.total'])),
};

/** The blocks of several results of one fit as one: without what was said before, and with the plain values together. */
function joined(lists) {
  const seen = new Set();
  const [fields, others] = [[], []];
  for (const { value, blocks } of lists) {
    for (const block of blocks.map(asFields)) {
      if (REPEATED.has(block.text?.msg)) continue;
      const once = (key) => !seen.has(key) && Boolean(seen.add(key));
      if (block.type === 'fields' && !block.title) {
        const rows = block.rows.filter((row) => once(fieldsKey(row)));
        if (rows.length) fields.push({ ...block, rows, source: value });
      } else if (once(JSON.stringify(block))) others.push({ ...block, source: value });
    }
  }
  return [...fields, ...others];
}

// Labels that are words of an analysis, and could be the name of a column in others.
const SCOPES = { mediate: 'mediate', stl: 'stl', decomposition: 'stl' };

function tablesIn(locale, { parts, lines, title, fn, section, inputs, level, ciBy, columns, valuesOf, api }) {
  const [T, t, engine] = [resultTableText(locale), createTranslator(locale), (api.localeFactories[locale] ?? api.localeFactories.en)()];
  const words = engineLabel(locale);
  // The regression test of a funnel plot names its statistic `zval` also where it is the t value of a linear model.
  const tested = fn === 'regtest' && parts[0]?.value?.model === 'lm';
  // A label without words comes back as it is.
  const text = (value) => {
    if (value === undefined || value === null) return '';
    if (tested && value.label === 'zval') return T('tValue');
    const found = String(api.formatApi.resolveText(value, engine)).replace(/\s*\n\s*/g, ' ');
    return typeof value === 'object' && value.label === found ? words(`${SCOPES[fn ?? section]}.${found}`) ?? words(found) ?? spacedLabel(found) : found;
  };
  const own = title(locale);
  const rename = (name) => (/^(\(Intercept\)|intrcpt)$/.test(name) ? T('intercept') : words(name) ?? name);
  const formula = parts.map(({ value }) => value?.formula ?? value?.model?.formula).find((item) => typeof item === 'string');
  const response = formula ? withNames(formula.split('~')[0].trim(), columns) : '';
  const ctx = { T, t, text, locale, format: createResultFormatter(locale), title: own, fn, inputs, level, ciBy, rename, columns, valuesOf, pnorm: api.core.pnorm };
  const values = parts.map(({ value }) => value);
  const lists = parts.map(({ value, options }) => ({ value, blocks: api.formatApi.toBlocks(value, { ...options, locale: engine }).map((block) => (block.type === 'fields' ? { ...block, rows: block.rows.filter((row) => !isInternal(row)) } : block)).filter((block) => (block.type !== 'fields' || block.rows.length || block.title) && !(block.title && INTERNAL_PARTS.has(block.title.label))) }));
  const model = modelTables(values, { ...ctx, title: response && !/[(]/.test(response) ? response : own });
  const [tables, notes] = [[], [...lines(locale)]];
  const take = (made) => { tables.push(...made.tables); notes.push(...made.notes); };
  if (model) {
    tables.push(...model.tables);
    const rest = withoutFields(joined(lists).filter((block) => !model.covers(block)), ESTIMATES);
    // The result of a single coefficient is a list of fields; they stay, but those of the table.
    const single = model.tables.length === 1 && model.tables[0].rows.length === 1;
    take(blockTables(single ? withoutFields(rest, SINGLE) : rest, values[0], { ...ctx, title: T('fit', { name: response && !/[(]/.test(response) ? response : own }), rename: (name) => model.described.get(name) ?? rename(name) }));
  } else {
    for (const { value, blocks } of lists) {
      if (!isObject(value)) {
        const plain = Array.isArray(value) && value.some(isObject) ? null : plainTable(value, ctx);
        if (plain && SIZE_OF[fn] && Number.isFinite(value)) plain.notes.push(T(SIZE_OF[fn]));
        if (plain) tables.push(plain); else take(blockTables(blocks, value, ctx));
        continue;
      }
      const whole = LISTS.has(fn) ? listTable(value, ctx) : null;
      const test = whole ? { tables: [whole], rest: blocks.filter(({ type }) => type !== 'fields' && type !== 'table') } : testTables(value, blocks, ctx);
      if (test) tables.push(...test.tables);
      const made = blockTables(test ? test.rest : blocks, value, { ...ctx, accompanied: Boolean(test) });
      const list = test || made.tables.length ? null : listTable(value, ctx);
      if (list) tables.push(list);
      // The name of the method that a forecast repeats.
      made.tables = made.tables.filter((table) => !tables.some((earlier) => repeats(table, earlier)));
      take(made);
    }
  }
  if (!tables.length) return [];
  // The effects of a network: a square of treatments by treatments, which does not say which way it reads.
  if (fn === 'netmeta') {
    const { trts = [] } = values.find((value) => Array.isArray(value?.trts)) ?? {};
    const squares = tables.filter(({ columns }) => trts.length && trts.every((name) => columns.some(({ label }) => label === name)));
    if (squares[0]) (squares[0].notes ??= []).push(T('netmeta.direction'));
  }
  // The comparison of survival curves comes without a name of its own, next to the curves.
  const compares = (table) => table.columns.some(({ label }) => label === words('(O-E)^2/V'));
  if (tables.length > 1) for (const table of tables.filter(compares)) table.title = t('survivalComparison');
  // Two tables of the same name are told apart by a number.
  const named = new Map();
  for (const table of tables) {
    const count = (named.get(table.title) ?? 0) + 1;
    named.set(table.title, count);
    if (count > 1) table.title += ` (${count})`;
  }
  tables[0].notes = [...new Set([...tables[0].notes, ...notes].filter(Boolean))];
  for (const table of tables) if (table.notes) table.notes = table.notes.map((note) => engineNote(note, locale));
  return tables.map(({ kind, ...table }, i) => ({ ...table, id: kind && tables.findIndex((item) => item.kind === kind) === i ? kind : `table-${i + 1}` }));
}
// The estimates of a model as one list, which the engine writes among the measures of its fit.
const ESTIMATES = new Set(['coefficients', 'coef']);
const SINGLE = new Set(['beta', 'se', 'zval', 'pval', 'ci.lb', 'ci.ub']);

// Kept in the result once: what is the same in every language as it is, the rest as { $: [a text for each language] }.
// Projects are saved as JSON, which has no infinity.
const encoded = (value) => (typeof value === 'number' && !Number.isFinite(value) ? (Number.isNaN(value) ? null : { $inf: Math.sign(value) }) : value);
export function pack(versions) {
  const [first] = versions;
  if (versions.every((value) => Object.is(value, first))) return encoded(first);
  if (Array.isArray(first) && versions.every((value) => Array.isArray(value) && value.length === first.length)) return first.map((_, i) => pack(versions.map((value) => value[i])));
  if (isObject(first)) {
    const keys = Object.keys(first).join();
    if (versions.every((value) => isObject(value) && Object.keys(value).join() === keys)) return Object.fromEntries(Object.keys(first).map((key) => [key, pack(versions.map((value) => value[key]))]));
  }
  return { $: versions.map((value) => pack([value])) };
}
export function unpack(value, at) {
  if (Array.isArray(value)) return value.map((item) => unpack(item, at));
  if (!isObject(value)) return value;
  if (value.$) return unpack(value.$[at], at);
  if (value.$inf) return value.$inf * Infinity;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, unpack(item, at)]));
}

/** The tables of a result in every language, packed; undefined without any. */
export function makeAutoTables(source) {
  const versions = RESULT_TABLE_LOCALES.map((locale) => tablesIn(locale, source));
  return versions[0].length ? pack(versions) : undefined;
}
/** The tables of a result in one language. */
export const autoTables = (result, locale) => (result?.autoTables ? unpack(result.autoTables, Math.max(0, RESULT_TABLE_LOCALES.indexOf(locale))) : []);
