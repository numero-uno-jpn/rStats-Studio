// "Close the data" (docs/UI_SPECIFICATION.ja.md §76): the state without any data.
export const createEmptyDataset = () => ({ id: crypto.randomUUID(), name: '', revision: 0, variables: [], rows: [] });

export const hasNoData = (dataset) => !dataset?.variables?.length;
