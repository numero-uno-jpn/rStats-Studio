// The tables and figures of the interactions and curves of a model (model-effects.js), above its coefficients.
import { columnPositions } from '../services/result-names.js';
import { effectText } from '../i18n/model-effects.js';
import { withNames } from './coefficient-names.js';
import { estimateText } from './contingency/figures.js';

const shown = (value, locale) => (Number.isFinite(Number(value)) ? Number(value).toLocaleString(locale, { maximumSignificantDigits: 4, useGrouping: false }) : String(value));

function wordsOf(record, locale) {
  const { effects, formula } = record.result;
  const columns = columnPositions(record, formula);
  return {
    E: effectText(locale),
    nameOf: (name) => withNames(name, columns),
    outcome: withNames(formula.split('~')[0].trim(), columns),
    level: Number((100 * effects.level).toFixed(4)).toLocaleString(locale),
    // The value of the second column: a category as it is, a number with the name of the column.
    placeOf: ({ b, bNumber }, value) => (bNumber ? `${withNames(b, columns)} = ${shown(value, locale)}` : String(value)),
    // "Treatment - Control" of the engine
    contrastOf: (item, { contrast }) => (item.aNumber ? '' : contrast.replace(' - ', ' − ')),
  };
}
const severalContrasts = ({ rows }) => new Set(rows.map(({ contrast }) => contrast)).size > 1;
/** What one "effect" of the first column is. */
function measure(item, { E, nameOf }, locale) {
  if (!item.aNumber) return E('difference');
  return item.straight ? E('perOne', { a: nameOf(item.a) }) : E('fromTo', { a: nameOf(item.a), from: shown(item.from, locale), to: shown(item.to, locale) });
}

export function effectTables(record, { T, t }) {
  const { effects } = record.result;
  if (!effects) return [];
  const locale = record.tableLocale;
  const words = wordsOf(record, locale);
  const { E, nameOf, outcome, level, contrastOf } = words;
  const valueOf = (item, value) => (item.bNumber ? shown(value, locale) : String(value));
  const testNote = (test) => E('test', { f: test.statistic.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }), df1: test.df1, df2: shown(test.df2, locale) });
  return [
    ...effects.products.map((item, index) => {
      const [a, b] = [nameOf(item.a), nameOf(item.b)];
      const title = E('question', { a, b });
      if (item.failed) return { id: `effect-${index + 1}`, title, columns: [{ key: 'name', label: b, type: 'text' }, { key: 'estimate', label: t('estimate'), type: 'text' }], rows: [{ name: '', estimate: t('notEstimable') }], notes: [E('failed')] };
      const several = severalContrasts(item);
      // The heading names the column, and the only difference there is: a narrow table shows its p value.
      const what = item.aNumber || several ? measure(item, words, locale) : contrastOf(item, item.rows[0]);
      return {
        id: `effect-${index + 1}`,
        title,
        columns: [
          { key: 'name', label: b, type: 'text' },
          ...(several ? [{ key: 'contrast', label: a, type: 'text' }] : []),
          { key: 'estimate', label: E('effect', { y: outcome, measure: what }), type: 'estimate' },
          { key: 'interval', label: T('ci', { level }), type: 'interval' },
          { key: 'p', label: t('p'), type: 'p' },
        ],
        rows: [
          ...item.rows.map((row) => (Number.isFinite(row.estimate)
            ? { name: valueOf(item, row.at), contrast: contrastOf(item, row), estimate: row.estimate, interval: [row.lower, row.upper], p: '' }
            : { name: valueOf(item, row.at), contrast: contrastOf(item, row), estimate: t('notEstimable'), interval: '', p: '' })),
          { name: E('interactionTest'), contrast: '', estimate: '', interval: '', p: item.test.p },
        ],
        notes: [testNote(item.test), item.quartiles ? E('quartiles', { b }) : '', E('notSame'), E('notOverall', { a })],
      };
    }),
    ...effects.curves.map((item, index) => {
      const title = E('curve', { a: nameOf(item.name), y: outcome });
      const id = `curve-${index + 1}`;
      if (item.failed) return { id, title, columns: [{ key: 'name', label: '', type: 'text' }], rows: [{ name: t('notEstimable') }], notes: [E('failed')] };
      const row = (key, { statistic, df1, df2, p }) => ({ name: E(key), statistic, df: `${df1}, ${shown(df2, locale)}`, p });
      return {
        id,
        title,
        columns: [{ key: 'name', label: '', type: 'text' }, { key: 'statistic', label: 'F', type: 'statistic' }, { key: 'df', label: T('df'), type: 'df' }, { key: 'p', label: t('p'), type: 'p' }],
        rows: [row('any', item.any), ...(item.bend ? [row('bend', item.bend)] : [])],
        notes: [E('curveNote'), item.bend ? E('keepCurve') : ''],
      };
    }),
  ];
}

export function effectFigures(record, { W, locale }) {
  const { effects } = record.result;
  if (!effects) return [];
  const words = wordsOf(record, locale);
  const { E, nameOf, outcome, level, placeOf, contrastOf } = words;
  const ci = W('ci', { level });
  // The buttons are in the language of the screen, which can differ from that of the output.
  const named = (key, values) => ({ label: E(key, values), labelIn: (other) => effectText(other)(key, values) });
  const curve = (id, label, x, lines, groups) => ({
    id, ...label, kind: 'curve', options: {}, note: E('band', { level }),
    payload: { xLabel: x, yLabel: outcome, numeric: true, ...(groups.length ? { groupField: 'name', groupLabel: '' } : {}),
      layers: { groups, lines, bands: (groups.length ? groups.map((name) => lines.filter((point) => point.name === name)) : [lines]).filter((band) => band.every(({ lower, upper }) => Number.isFinite(lower) && Number.isFinite(upper))) } },
  });
  return [
    ...effects.products.filter((item) => !item.failed).flatMap((item, index) => {
      const several = severalContrasts(item);
      const rows = item.rows.filter(({ estimate }) => Number.isFinite(estimate)).map((row) => ({ ...row, name: [placeOf(item, row.at), several ? contrastOf(item, row) : ''].filter(Boolean).join(': '), text: estimateText(row) }));
      const first = item.rows[0]?.contrast;
      const what = item.aNumber ? measure(item, words, locale) : several ? E('difference') : contrastOf(item, { contrast: first });
      const [x, by] = item.aNumber ? [item.a, item.b] : [item.b, item.a];
      const nameOfLine = (name) => (item.aNumber ? placeOf(item, name) : name);
      const lines = item.lines?.map((point) => ({ ...point, name: nameOfLine(point.name) }));
      return [
        { id: `effect-${index + 1}`, ...named('effectFigure', { a: nameOf(item.a), b: nameOf(item.b) }), kind: 'estimates', height: Math.max(180, 80 + 40 * rows.length), options: {},
          payload: { layers: { rows, reference: 0, log: false }, xLabel: `${E('effect', { y: outcome, measure: what })} (${ci})`, yLabel: '', numeric: true } },
        ...(lines ? [curve(`lines-${index + 1}`, named('linesFigure', { a: nameOf(x), b: nameOf(by) }), nameOf(x), lines, [...new Set(lines.map(({ name }) => name))])] : []),
      ];
    }),
    ...effects.curves.filter((item) => !item.failed).map((item, index) => curve(`curve-${index + 1}`, named('curveFigure', { a: nameOf(item.name) }), nameOf(item.name), item.lines, [])),
  ];
}
