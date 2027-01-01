import { smallestUnit } from '../table-shared.js';
import { warningTexts } from '../../services/engine-warnings.js';

const PLACES = 3;

function canonicalTables({ canonical }, { T, t, format }) {
  const { dims, left, n, sets } = canonical;
  const one = (k) => T('canonicalPair', { n: k + 1 });
  const side = (at) => T(at ? 'canonicalSecondSet' : 'canonicalFirstSet');
  const number = (value) => format.number(value, PLACES);
  const count = [`n = ${n}`, left ? T('rowsLeftOut', { n: left }) : ''];
  return [
    {
      id: 'canonical', title: T('canonical'),
      columns: [
        { key: 'name', label: '', type: 'text' }, { key: 'r', label: 'r', type: 'ratio' }, { key: 'r2', label: 'r²', type: 'ratio' }, { key: 'lambda', label: T('wilks'), type: 'ratio' },
        { key: 'f', label: 'F', type: 'statistic' }, { key: 'df1', label: `${T('df')} 1`, type: 'df' }, { key: 'df2', label: `${T('df')} 2`, type: 'df' }, { key: 'p', label: t('p'), type: 'p' },
      ],
      rows: dims.map(({ r, test }, k) => ({ name: one(k), r, r2: r ** 2, lambda: test?.lambda ?? '', f: test?.f ?? '', df1: test?.df1 ?? '', df2: test?.df2 ?? '', p: test?.p ?? '' })),
      notes: [T('canonicalNote'), dims.some(({ test }) => !test) ? T('canonicalExact') : '', ...count],
    },
    ...sets.map(({ names, standardized, loadings }, at) => ({
      id: at ? 'canonicalSecond' : 'canonicalFirst', title: side(at),
      columns: [
        { key: 'name', label: '', type: 'text' }, { key: 'weight', label: T('canonicalWeight'), type: 'estimate' },
        { key: 'loading', label: T('canonicalLoading'), type: 'estimate' }, { key: 'cross', label: T('canonicalCross'), type: 'estimate' },
      ],
      rows: dims.flatMap(({ r }, k) => [
        { name: one(k), weight: '', loading: '', cross: '' },
        ...names.map((name, j) => ({ name, weight: number(standardized[j][k]), loading: number(loadings[j][k]), cross: number(loadings[j][k] * r) })),
      ]),
      notes: [T('canonicalSetNote')],
    })),
    {
      id: 'canonicalShares', title: T('canonicalShares'),
      columns: [
        { key: 'name', label: '', type: 'text' },
        ...[0, 1].flatMap((at) => [{ key: `own${at}`, label: T('canonicalOwn', { set: side(at) }), type: 'estimate' }, { key: `other${at}`, label: T('canonicalByOther', { set: side(at) }), type: 'estimate' }]),
      ],
      rows: dims.map(({ own, byOther }, k) => ({ name: one(k), ...Object.fromEntries([0, 1].flatMap((at) => [[`own${at}`, `${format.number(100 * own[at], 1)}%`], [`other${at}`, `${format.number(100 * byOther[at], 1)}%`]])) })),
      notes: [T('canonicalSharesNote')],
    },
  ];
}

function mcaTables({ mca }, { T, format }) {
  const { axes, categories, kept, lambda, left, n, ratios } = mca;
  const dims = Array.from({ length: kept }, (_, k) => k);
  const one = (k) => T('mcaAxis', { n: k + 1 });
  const number = (value) => (value === null ? '—' : format.number(value, PLACES));
  const percent = (value) => (value === null ? '—' : `${format.number(100 * value, 1)}%`);
  const column = (key, label) => ({ key, label, type: 'estimate' });
  return [
    {
      id: 'mcaAxes', title: T('mcaAxes'),
      columns: [{ key: 'name', label: '', type: 'text' }, column('inertia', T('mcaInertia')), column('share', T('mcaShare'))],
      rows: axes.map(({ inertia, share }, k) => ({ name: one(k), inertia: format.number(inertia, 4), share: percent(share) })),
      notes: [lambda === 'adjusted' ? T('mcaAdjusted') : '', `n = ${n}`, left ? T('rowsLeftOut', { n: left }) : ''],
    },
    {
      id: 'mcaCategories', title: T('mcaCategories'),
      columns: [
        { key: 'name', label: '', type: 'text' }, { key: 'count', label: 'n', type: 'integer' }, ...dims.map((k) => column(`c${k}`, one(k))),
        ...dims.map((k) => column(`s${k}`, T('mcaContribution', { n: k + 1 }))), ...dims.map((k) => column(`q${k}`, T('mcaQuality', { n: k + 1 }))),
      ],
      rows: categories.map(({ variable, level, count, supplementary, coord, contribution, quality }) => ({
        name: `${variable}: ${level}${supplementary ? ' *' : ''}`, count,
        ...Object.fromEntries(dims.flatMap((k) => [[`c${k}`, number(coord[k])], [`s${k}`, supplementary ? '—' : percent(contribution[k])], [`q${k}`, number(quality[k])]])),
      })),
      notes: [T('mcaCategoriesNote'), categories.some(({ supplementary }) => supplementary) ? T('mcaAdded') : ''],
    },
    {
      id: 'mcaRatios', title: T('mcaRatios'),
      columns: [{ key: 'name', label: '', type: 'text' }, ...dims.map((k) => column(`d${k}`, one(k)))],
      rows: ratios.map(({ variable, values }) => ({ name: variable, ...Object.fromEntries(dims.map((k) => [`d${k}`, number(values[k])])) })),
      notes: [T('mcaRatiosNote')],
    },
  ];
}

/** The groups against those the analysis puts the cases in, and the scores of the categories. */
function discriminantTables({ classified, classifiedLeftOut, terms, fit }, { T, t, format }) {
  const matrix = ({ groups, counts, right, n }, id) => ({
    id, title: T(id),
    columns: [{ key: 'name', label: T('actualGroup'), type: 'text' }, ...groups.map((group, k) => ({ key: `g${k}`, label: T('putInGroup', { name: group }), type: 'integer' })), { key: 'share', label: T('putRight'), type: 'estimate' }],
    rows: counts.map((row, i) => {
      const all = row.reduce((sum, value) => sum + value, 0);
      return { name: groups[i], ...Object.fromEntries(row.map((value, k) => [`g${k}`, value])), share: all ? `${format.number(100 * row[i] / all, 1)}%` : '—' };
    }),
    notes: [T('putRightOverall', { right, n, percent: format.number(100 * right / n, 1) }), id === 'classifiedLeftOut' ? T('classifiedLeftOutNote') : classifiedLeftOut ? '' : T('classifiedNote')],
  });
  const axes = fit.scaling.cols ?? [];
  const value = (key, k) => fit.scaling.values[fit.scaling.rows.indexOf(key)]?.[k];
  // Two columns can have the same label. Results saved before 2026-12-29 have no ID here.
  const columnOf = ({ id, variable }) => id ?? variable;
  const items = [...new Set((terms ?? []).filter(({ category }) => category).map(columnOf))].map((column) => {
    const own = terms.filter((term) => columnOf(term) === column);
    const { variable } = own[0];
    const scores = [{ name: own[0].first, values: axes.map(() => 0) }, ...own.map(({ key, category }) => ({ name: category, values: axes.map((_, k) => value(key, k)) }))];
    return { variable, scores, ranges: axes.map((_, k) => Math.max(...scores.map(({ values }) => values[k])) - Math.min(...scores.map(({ values }) => values[k]))) };
  });
  const scoreColumns = axes.map((axis, k) => ({ key: `a${k}`, label: axis, type: 'estimate' }));
  const shown = (values) => Object.fromEntries(values.map((number, k) => [`a${k}`, format.number(number, PLACES)]));
  return [
    ...(classified?.n ? [matrix(classified, 'classified')] : []),
    ...(classifiedLeftOut?.n ? [matrix(classifiedLeftOut, 'classifiedLeftOut')] : []),
    ...(items.length ? [
      { id: 'categoryScores', title: T('categoryScores'), columns: [{ key: 'name', label: t('category'), type: 'text' }, ...scoreColumns], rows: items.flatMap(({ variable, scores }) => scores.map(({ name, values }) => ({ name: `${variable}: ${name}`, ...shown(values) }))), notes: [T('categoryScoresNote')] },
      { id: 'categoryRanges', title: T('categoryRanges'), columns: [{ key: 'name', label: '', type: 'text' }, ...scoreColumns], rows: [...items].sort((a, b) => b.ranges[0] - a.ranges[0]).map(({ variable, ranges }) => ({ name: variable, ...shown(ranges) })), notes: [T('categoryRangesNote')] },
    ] : []),
  ];
}

const text = (key, label) => ({ key, label, type: 'text' });
const columnsOf = (names, values, type = 'estimate') => ({ columns: names.map((label, k) => ({ key: `c${k}`, label, type })), row: (i) => Object.fromEntries(names.map((_, k) => [`c${k}`, values[i][k]])) });
const usedRows = ({ nObs, nInput, excludedRows, omittedRows }, T) => {
  const left = excludedRows ?? omittedRows ?? (nInput ?? nObs) - nObs;
  return [`n = ${nObs}`, left > 0 ? T('rowsLeftOut', { n: left }) : ''];
};

/** The components and how the variables make them up. */
function componentTables({ fit, variableNames, ...result }, { T, t, format }) {
  const variances = fit.sdev.map((sd) => sd ** 2);
  const total = variances.reduce((sum, value) => sum + value, 0);
  const percent = (value) => `${format.number(100 * value, 1)}%`;
  const names = fit.sdev.map((_, k) => `PC${k + 1}`);
  const { columns, row } = columnsOf(names.slice(0, fit.rotation[0].length), fit.rotation, 'ratio');
  let sum = 0;
  return [
    { id: 'components', title: T('components'), columns: [text('name', ''), { key: 'sd', label: t('sd'), type: 'ratio' }, { key: 'share', label: T('mcaShare'), type: 'number' }, { key: 'cumulative', label: T('cumulativeShare'), type: 'number' }], rows: names.map((name, k) => { sum += variances[k]; return { name, sd: fit.sdev[k], share: percent(variances[k] / total), cumulative: percent(sum / total) }; }), notes: usedRows(result, T) },
    { id: 'loadings', title: T('loadings'), columns: [text('name', T('variable')), ...columns], rows: variableNames.map((name, i) => ({ name, ...row(i) })), notes: [] },
  ];
}

function kmeansTables({ fit, silhouette, ...result }, { T, format }) {
  const { columns, row } = columnsOf(result.variableNames ?? fit.centers.cols, fit.centers.values);
  return [{
    id: 'centres', title: T('clusterCentres'), columns: [text('name', T('cluster')), { key: 'n', label: 'n', type: 'integer' }, ...columns],
    rows: fit.centers.rows.map((name, i) => ({ name, n: fit.size[i], ...row(i) })),
    notes: [T('withinSs', { value: format.cell(fit.totWithinss, 'measure') }), T('betweenSs', { value: format.cell(fit.betweenss, 'measure') }), silhouette ? T('silhouetteMean', { value: format.number(silhouette.avgWidth, PLACES) }) : '', ...usedRows(result, T), ...warningTexts(fit.warnings, format.locale)],
  }];
}

function clusterTables({ fit, partition, silhouette, ...result }, { T, format }) {
  return [{
    id: 'members', title: T('clusterMembers'),
    columns: [text('name', ''), { key: 'cluster', label: T('cluster'), type: 'integer' }, ...(silhouette ? [{ key: 'width', label: T('silhouetteWidth'), type: 'ratio' }] : [])],
    rows: partition.values.map((cluster, i) => ({ name: String(partition.names?.[i] ?? i + 1), cluster, width: silhouette?.silWidth[i] })),
    notes: [T('linkage', { method: fit.method }), T('distance', { method: fit.distMethod }), silhouette ? T('silhouetteMean', { value: format.number(silhouette.avgWidth, PLACES) }) : '', ...usedRows(result, T)],
  }];
}

/** The four tests of each term in one table. */
function manovaTables({ summary, ...result }, { T, t, format }) {
  const tests = ['Pillai', 'Wilks', 'Hotelling-Lawley', 'Roy'];
  return [{
    id: 'manova', title: T('manovaTests', { name: result.responseNames.join(', ') }),
    columns: [text('name', T('term')), text('test', T('testStatistic')), { key: 'value', label: T('value'), type: 'ratio' }, { key: 'f', label: T('approximateF'), type: 'statistic' }, { key: 'df1', label: `${T('df')} 1`, type: 'df' }, { key: 'df2', label: `${T('df')} 2`, type: 'df' }, { key: 'p', label: t('p'), type: 'p' }],
    rows: summary.Pillai.rows.slice(0, -1).flatMap((name, i) => tests.map((test) => { const [, value, f, df1, df2, p] = summary[test].values[i]; return { name, test, value, f, df1, df2, p }; })),
    notes: [T('manovaAssumes'), summary.royFIsUpperBound ? T('royBound') : '', ...usedRows(result, T), ...warningTexts(summary.warnings, format.locale)],
  }];
}

function correspondenceTables({ fit, summary, coordinates, rowVariableName, columnVariableName, ...result }, { T, format }) {
  const percent = (value) => `${format.number(value, 1)}%`;
  const side = (id, title, names, masses, inertias, { rows, values }) => {
    const width = values[0]?.length ?? 0;
    const { columns, row } = columnsOf(Array.from({ length: width }, (_, k) => T('mcaAxis', { n: k + 1 })), values, 'ratio');
    // A category that was only added has no mass.
    return { id, title, columns: [text('name', ''), { key: 'mass', label: T('mass'), type: 'ratio' }, { key: 'inertia', label: T('mcaInertia'), type: 'ratio' }, ...columns], rows: rows.map((name, i) => { const at = names.indexOf(name); return { name, mass: masses[at], inertia: inertias[at], ...row(i) }; }), notes: [] };
  };
  return [
    { id: 'axes', title: T('mcaAxes'), columns: [text('name', ''), { key: 'inertia', label: T('mcaInertia'), type: 'estimate' }, { key: 'share', label: T('mcaShare'), type: 'number' }], rows: summary.scree.values.map(([k, inertia, share]) => ({ name: T('mcaAxis', { n: k }), inertia, share: percent(share) })), notes: [...usedRows(result, T), ...warningTexts(result.warnings, format.locale)] },
    side('rows', T('caRows', { name: rowVariableName }), fit.rownames, fit.rowmass, fit.rowinertia, coordinates.rows),
    side('columns', T('caColumns', { name: columnVariableName }), fit.colnames, fit.colmass, fit.colinertia, coordinates.columns),
  ];
}

function scalingTables({ fit, dissimilarities, ...result }, { T, format }) {
  const { rows, values } = fit.points;
  const unit = smallestUnit([Math.max(...values.flat().map(Math.abs)) / 10]);
  const { columns, row } = columnsOf(values[0].map((_, k) => T('mcaAxis', { n: k + 1 })), values);
  const percent = (value) => `${format.number(100 * value, 1)}%`;
  return [
    { id: 'points', title: T('coordinates'), columns: [text('name', ''), ...columns], rows: values.map((_, i) => ({ name: String(rows?.[i] ?? i + 1), unit, ...row(i) })), notes: [T('distance', { method: dissimilarities.method }), T('scalingFit', { absolute: percent(fit.GOF[0]), positive: percent(fit.GOF[1]) }), fit.ac ? T('cailliez', { value: format.cell(fit.ac, 'measure') }) : '', ...usedRows(result, T), ...warningTexts(result.warnings, format.locale)] },
    { id: 'eigenvalues', title: T('eigenvalue'), columns: [text('name', ''), { key: 'value', label: T('eigenvalue'), type: 'measure' }], rows: fit.eig.map((value, k) => ({ name: T('mcaAxis', { n: k + 1 }), value })), notes: [] },
  ];
}

const BY_KIND = {
  'multivariate-pca': componentTables, 'multivariate-kmeans': kmeansTables, 'multivariate-cluster': clusterTables, 'multivariate-manova': manovaTables,
  'multivariate-ca': correspondenceTables, 'multivariate-mds': scalingTables, 'multivariate-lda': discriminantTables,
};

/** The tables of the methods that Studio lays out itself: their output is not one of the engine. */
export function multivariateTables({ result }, texts) {
  if (result.canonical) return canonicalTables(result, texts);
  if (result.mca) return mcaTables(result, texts);
  return BY_KIND[result.kind]?.(result, texts) ?? [];
}
