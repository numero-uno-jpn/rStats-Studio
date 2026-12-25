import { categoryColumn, madeColumn, pointSizeFor } from '../figures-shared.js';

/** The first pair of canonical variates, and the map of the categories. */
export function multivariateFigures({ result }, { T, W }) {
  if (result.canonical) {
    const [first, second] = result.canonical.sets;
    return [{
      id: 'canonicalScores', label: T('canonicalScores'), kind: 'scatter', rows: first.scores.map((line, i) => ({ __x: line[0], __y: second.scores[i][0] })),
      x: madeColumn('__x', W('canonicalFirstSet')), y: madeColumn('__y', W('canonicalSecondSet')),
      options: { pointSize: pointSizeFor(first.scores.length) }, note: T('canonicalScoresNote'),
    }];
  }
  if (!result.mca) return [];
  const { axes, categories, kept } = result.mca;
  const axis = (k) => `${W('mcaAxis', { n: k + 1 })}${axes[k]?.share ? ` (${(100 * axes[k].share).toFixed(1)}%)` : ''}`;
  const names = [...new Set(categories.map(({ place }) => place))].map((place) => categories.find((item) => item.place === place));
  // Two columns with the same label stay apart.
  const labelOf = ({ variable, place }) => (names.some((other) => other.place !== place && other.variable === variable) ? `${variable} (${place + 1})` : variable);
  return [{
    id: 'mcaMap', label: T('mcaMap'), kind: 'scatter', height: 440,
    rows: categories.map((item) => ({ __x: item.coord[0], __y: kept > 1 ? item.coord[1] : 0, __name: item.level, __variable: labelOf(item) })),
    x: madeColumn('__x', axis(0)), y: madeColumn('__y', kept > 1 ? axis(1) : ''), group: categoryColumn('__variable', T('mcaColumn'), names.map(labelOf)),
    context: { labelVariable: categoryColumn('__name', '') }, options: { pointSize: 5 }, note: T('mcaMapNote'),
  }];
}
