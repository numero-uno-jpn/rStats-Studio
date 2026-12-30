/**
 * The names of the columns a card of the log was calculated from, to tell two cards of one analysis apart; [] when it
 * used the whole data or no data. Columns read by the row filter only are left out.
 */
export function cardColumns({ dependencies, inputSnapshot, datasetId } = {}, dataset) {
  const { columnIds = [], filterOnlyColumnIds = [], datasetWide, independent } = dependencies ?? {};
  if (datasetWide || independent) return [];
  // As they were at the calculation; the data open now only when they are the same data.
  const variables = inputSnapshot?.dataset?.variables ?? (!datasetId || datasetId === dataset?.id ? dataset?.variables : null) ?? [];
  return columnIds.filter((id) => !filterOnlyColumnIds.includes(id)).flatMap((id) => {
    const variable = variables.find((item) => item.id === id);
    return variable ? [variable.label || variable.name] : [];
  });
}

const SHOWN = 3;
/** "Blood pressure × Group", "Age, Score, Sex, +4" */
export const cardColumnsText = (names) => (names.length === 2 ? names.join(' × ')
  : [...names.slice(0, SHOWN), ...(names.length > SHOWN ? [`+${names.length - SHOWN}`] : [])].join(', '));
