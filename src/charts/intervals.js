// The intervals of a figure whose numbers are given (not drawn from rows by the chart type): the setting "showInterval" of a
// result's figure takes them off. `data`: { kind, layers, … }, what a figure gives as its payload.
//   intervals: true   the bands of lines are confidence bands (those of estimates, bars and means are found by their limits)
//   bareLabels        the names of the axes without the words for the interval
const LISTS = { estimates: 'rows', bar: 'bars', summary: 'cells' };
const limited = ({ lower, upper }) => Number.isFinite(lower) && Number.isFinite(upper);

export function hasIntervals(data) {
  const list = LISTS[data?.kind];
  return Boolean(data?.intervals || (list && data?.layers?.[list]?.some(limited)));
}

export function withoutIntervals(data) {
  const { kind, layers, bareLabels } = data;
  const list = LISTS[kind];
  const bare = list
    // The number stays, "[1.05, 4.20]" behind it goes (estimateText of the figures).
    ? { [list]: layers[list].map(({ lower, upper, text, ...row }) => ({ ...row, ...(text === undefined ? {} : { text: String(text).replace(/ \[[^\]]*\]$/, '') }) })) }
    : { bands: kind === 'scatter' ? layers.bands.map(({ confLower, confUpper, ...point }) => point) : [] };
  return { ...data, ...bareLabels, layers: { ...layers, ...bare } };
}
