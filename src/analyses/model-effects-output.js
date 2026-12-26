// The tables and figures of the interactions and curves of a model (model-effects.js), above its coefficients.
import { columnPositions } from '../services/result-names.js';
import { effectText } from '../i18n/model-effects.js';
import { createTranslator } from '../i18n/messages.js';
import { withNames } from './coefficient-names.js';
import { estimateText } from './contingency/figures.js';
import { formulaNames } from '../generated/form-state.js';
import { nameOfColumn, ratioUnit } from './table-shared.js';

const shown = (value, locale) => (Number.isFinite(Number(value)) ? Number(value).toLocaleString(locale, { maximumSignificantDigits: 4, useGrouping: false }) : String(value));

/** A name of the formula → the column's own name. A generated analysis writes the names of the data, the others v1, v2, … */
function titlesIn(record, formula) {
  if (record.section?.startsWith('rs:')) {
    const variables = record.inputSnapshot?.dataset?.variables ?? [];
    const names = formulaNames(variables);
    const titles = new Map(variables.map((variable) => [names.get(variable.id), variable.label || variable.name]));
    return (name) => titles.get(name) ?? name;
  }
  const columns = columnPositions(record, formula);
  return (name) => withNames(name, columns);
}

/** What the model is about: the outcome, the time and the status of survival, or the events out of a total. */
function outcomeOf(record, formula, nameOf) {
  const left = formula.split('~')[0].trim();
  const parts = /^Surv\s*\((.*)\)$/i.exec(left)?.[1].split(',') ?? [left];
  const { grouped } = record.result;
  return [...parts.map((part) => nameOf(part.trim())), ...(grouped ? [nameOfColumn(record, grouped.totals)] : [])].join(' / ');
}

function wordsOf(record, locale, W) {
  const { effects, values, fit } = record.result;
  const formula = String(record.result.formula ?? values?.formula ?? fit?.formula ?? '');
  const nameOf = titlesIn(record, formula);
  return {
    E: effectText(locale),
    nameOf,
    outcome: outcomeOf(record, formula, nameOf),
    ratio: effects.ratio ? (effects.ratio === 'hazardRatio' ? createTranslator(locale)('hazardRatio') : W(effects.ratio)) : '',
    link: effects.link ?? '',
    level: Number((100 * effects.level).toFixed(4)).toLocaleString(locale),
    // The value of the second column: a category as it is, a number with the name of the column.
    placeOf: ({ b, bNumber }, value) => (bNumber ? `${nameOf(b)} = ${shown(value, locale)}` : String(value)),
    // "Treatment - Control" of the engine
    contrastOf: (item, { contrast }) => (item.aNumber ? '' : contrast.replace(' - ', effects.ratio ? ' / ' : ' − ')),
  };
}
const severalContrasts = ({ rows }) => new Set(rows.map(({ contrast }) => contrast)).size > 1;
/** What one "effect" of the first column is. */
function measure(item, { E, nameOf, ratio, link, contrastOf }, locale) {
  const values = { a: nameOf(item.a), from: shown(item.from, locale), to: shown(item.to, locale) };
  // The only difference there is, is named: a narrow table shows its p value.
  const only = item.aNumber || severalContrasts(item) ? '' : contrastOf(item, item.rows[0]);
  if (ratio) {
    const what = item.aNumber ? E(item.straight ? 'ratioPerOne' : 'ratioFromTo', values) : only;
    return what ? E('ofRatio', { ratio, what }) : ratio;
  }
  const what = item.aNumber ? E(item.straight ? 'perOne' : 'fromTo', values) : only || E('difference');
  return link ? E('onLink', { what, link }) : what;
}

export function effectTables(record, { T, t }) {
  const { effects } = record.result;
  if (!effects) return [];
  const locale = record.tableLocale;
  const words = wordsOf(record, locale, T);
  const { E, nameOf, outcome, level, contrastOf, ratio } = words;
  const valueOf = (item, value) => (item.bNumber ? shown(value, locale) : String(value));
  const testNote = (test) => E(test.df2 === null ? 'chiTest' : 'test', { f: test.statistic.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }), df1: test.df1, df2: test.df2 === null ? '' : shown(test.df2, locale) });
  return [
    ...effects.products.map((item, index) => {
      const [a, b] = [nameOf(item.a), nameOf(item.b)];
      const title = E('question', { a, b });
      if (item.failed) return { id: `effect-${index + 1}`, title, columns: [{ key: 'name', label: b, type: 'text' }, { key: 'estimate', label: t('estimate'), type: 'text' }], rows: [{ name: '', estimate: t('notEstimable') }], notes: [E('failed')] };
      const several = severalContrasts(item);
      const unitOf = ({ estimate, stdError }) => (ratio ? { unit: ratioUnit(estimate, stdError) } : {});
      return {
        id: `effect-${index + 1}`,
        title,
        columns: [
          { key: 'name', label: b, type: 'text' },
          ...(several ? [{ key: 'contrast', label: a, type: 'text' }] : []),
          { key: 'estimate', label: E('effect', { y: outcome, measure: measure(item, words, locale) }), type: 'estimate', ...(ratio ? { unit: 'unit' } : {}) },
          { key: 'interval', label: T('ci', { level }), type: 'interval', ...(ratio ? { unit: 'unit' } : {}) },
          { key: 'p', label: t('p'), type: 'p' },
        ],
        rows: [
          ...item.rows.map((row) => (Number.isFinite(row.estimate)
            ? { name: valueOf(item, row.at), contrast: contrastOf(item, row), estimate: row.estimate, interval: [row.lower, row.upper], p: '', ...unitOf(row) }
            : { name: valueOf(item, row.at), contrast: contrastOf(item, row), estimate: t('notEstimable'), interval: '', p: '' })),
          { name: E('interactionTest'), contrast: '', estimate: '', interval: '', p: item.test.p },
        ],
        notes: [testNote(item.test), item.quartiles ? E('quartiles', { b }) : '', E('notSame', { none: ratio ? 1 : 0 }), item.more ? E('averaged') : '', E(ratio ? 'ratioOfRatios' : 'notOverall', { a })],
      };
    }),
    ...effects.curves.map((item, index) => {
      const title = E('curve', { a: nameOf(item.name), y: outcome });
      const id = `curve-${index + 1}`;
      if (item.failed) return { id, title, columns: [{ key: 'name', label: '', type: 'text' }], rows: [{ name: t('notEstimable') }], notes: [E('failed')] };
      const row = (key, { statistic, df1, df2, p }) => ({ name: E(key), statistic, df: df2 === null ? String(df1) : `${df1}, ${shown(df2, locale)}`, p });
      return {
        id,
        title,
        columns: [{ key: 'name', label: '', type: 'text' }, { key: 'statistic', label: item.any.df2 === null ? 'χ²' : 'F', type: 'statistic' }, { key: 'df', label: T('df'), type: 'df' }, { key: 'p', label: t('p'), type: 'p' }],
        rows: [row('any', item.any), ...(item.bend ? [row('bend', item.bend)] : [])],
        notes: [E('curveNote'), item.bend ? E('keepCurve') : ''],
      };
    }),
  ];
}

export function effectFigures(record, { W, locale }) {
  const { effects } = record.result;
  if (!effects) return [];
  const words = wordsOf(record, locale, W);
  const { E, nameOf, outcome, level, placeOf, contrastOf, ratio, link } = words;
  const ci = W('ci', { level });
  // The buttons are in the language of the screen, which can differ from that of the output.
  const named = (key, values) => ({ label: E(key, values), labelIn: (other) => effectText(other)(key, values) });
  const against = effects.line === 'against';
  const probability = effects.line === 'probability';
  const yLabelOf = (x, reference) => {
    if (against) return E('against', { y: ratio || (link ? E('onLink', { what: E('difference'), link }) : E('difference')), a: x, value: shown(reference, locale) });
    return probability ? E('probability', { y: outcome }) : outcome;
  };
  const curve = (id, label, x, lines, groups, reference) => ({
    id, ...label, kind: 'curve', options: {},
    note: [
      E(against ? (groups.length ? 'bandAgainstGroups' : 'bandAgainst') : 'band', { level, a: x, value: against ? shown(reference, locale) : '' }),
      ratio && !against && groups.length ? E('notParallel') : '',
      ratio && !against && effects.repeated ? E('typical') : '',
    ].filter(Boolean).join(' '),
    payload: { xLabel: x, yLabel: yLabelOf(x, reference), numeric: true, ...(groups.length ? { groupField: 'name', groupLabel: '' } : {}),
      layers: { ...(against ? { level: ratio ? 1 : 0, log: Boolean(ratio) } : {}), groups, lines, bands: (groups.length ? groups.map((name) => lines.filter((point) => point.name === name)) : [lines]).filter((band) => band.every(({ lower, upper }) => Number.isFinite(lower) && Number.isFinite(upper))) } },
  });
  return [
    ...effects.products.filter((item) => !item.failed).flatMap((item, index) => {
      const several = severalContrasts(item);
      const rows = item.rows.filter(({ estimate }) => Number.isFinite(estimate)).map((row) => ({ ...row, name: [placeOf(item, row.at), several ? contrastOf(item, row) : ''].filter(Boolean).join(': '), text: estimateText(row) }));
      const [x, by] = item.aNumber ? [item.a, item.b] : [item.b, item.a];
      const nameOfLine = (name) => (item.aNumber ? placeOf(item, name) : name);
      const lines = item.lines?.map((point) => ({ ...point, name: nameOfLine(point.name) }));
      return [
        { id: `effect-${index + 1}`, ...named('effectFigure', { a: nameOf(item.a), b: nameOf(item.b) }), kind: 'estimates', height: Math.max(180, 80 + 40 * rows.length), options: {},
          payload: { layers: { rows, reference: ratio ? 1 : 0, log: Boolean(ratio) }, xLabel: `${ratio ? measure(item, words, locale) : E('effect', { y: outcome, measure: measure(item, words, locale) })} (${ci})`, yLabel: '', numeric: true } },
        ...(lines?.length ? [curve(`lines-${index + 1}`, named('linesFigure', { a: nameOf(x), b: nameOf(by) }), nameOf(x), lines, [...new Set(lines.map(({ name }) => name))], item.reference)] : []),
      ];
    }),
    ...effects.curves.filter((item) => item.lines?.length).map((item, index) => curve(`curve-${index + 1}`, named('curveFigure', { a: nameOf(item.name) }), nameOf(item.name), item.lines, [], item.reference)),
  ];
}
