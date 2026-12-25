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
  const items = [...new Set((terms ?? []).filter(({ category }) => category).map(({ variable }) => variable))].map((variable) => {
    const own = terms.filter((term) => term.variable === variable);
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
      { id: 'categoryRanges', title: T('categoryRanges'), columns: [{ key: 'name', label: '', type: 'text' }, ...scoreColumns], rows: items.toSorted((a, b) => b.ranges[0] - a.ranges[0]).map(({ variable, ranges }) => ({ name: variable, ...shown(ranges) })), notes: [T('categoryRangesNote')] },
    ] : []),
  ];
}

/** The tables of the methods that Studio lays out itself; the others have components of their own. */
export function multivariateTables({ result }, texts) {
  if (result.canonical) return canonicalTables(result, texts);
  if (result.kind === 'multivariate-lda') return discriminantTables(result, texts);
  return result.mca ? mcaTables(result, texts) : [];
}
