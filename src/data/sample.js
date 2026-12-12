export function createSampleDataset() {
  const groups = ['Control', 'Treatment'];
  const age = [42,51,37,46,55,39,61,48,33,57,44,52,49,41,63,35,46,58,39,54,47,43,60,38];
  const score = [18,24,16,28,21,31,19,27,14,29,22,33,17,25,20,30,15,26,23,34,18,29,21,32];
  const followup = [12,15,10,16,13,17,11,15,9,16,12,18,10,14,13,17,11,15,12,18,10,16,13,17];
  const event = [1,0,1,1,0,1,0,1,1,0,1,0,1,1,0,1,0,1,1,0,1,0,1,1];
  return {
    id: crypto.randomUUID(), name: 'Clinical study sample', revision: 0,
    variables: [
      { id: 'subject', name: 'Subject', type: 'integer', role: 'id', label: 'Subject identifier' },
      { id: 'group', name: 'Group', type: 'factor', role: 'nominal', label: 'Treatment group', levels: groups },
      { id: 'age', name: 'Age', type: 'number', role: 'continuous', label: 'Age (years)' },
      { id: 'score', name: 'Score', type: 'number', role: 'continuous', label: 'Outcome score' },
      { id: 'followup', name: 'Follow-up', type: 'number', role: 'continuous', label: 'Follow-up (months)' },
      { id: 'event', name: 'Event', type: 'integer', role: 'nominal', label: 'Event indicator (1 = event, 0 = censored)', levels: ['0', '1'] },
    ],
    rows: age.map((value, i) => ({ __rowId: String(i + 1), Subject: i + 1, Group: groups[i % 2], Age: value, Score: score[i], 'Follow-up': followup[i], Event: event[i] })),
  };
}
export function getNumericValues(dataset, name) {
  return dataset.rows.map((row) => row[name]).filter((v) => v !== null && v !== undefined && v !== '').map(Number).filter(Number.isFinite);
}

export function createMetaSampleDataset() {
  const studies = [
    ['Study A', 0.12, 0.08], ['Study B', 0.28, 0.12], ['Study C', -0.05, 0.09],
    ['Study D', 0.40, 0.15], ['Study E', 0.19, 0.11], ['Study F', 0.33, 0.13],
    ['Study G', 0.08, 0.10], ['Study H', 0.25, 0.14],
  ];
  return {
    id: crypto.randomUUID(), name: 'Synthetic meta-analysis example', revision: 0,
    variables: [
      { id: 'study', name: 'Study', type: 'text', role: 'nominal', label: 'Study label' },
      { id: 'effect', name: 'Effect', type: 'number', role: 'continuous', label: 'Log effect estimate' },
      { id: 'se', name: 'SE', type: 'number', role: 'continuous', label: 'Standard error' },
    ],
    rows: studies.map(([label, effect, se], i) => ({ __rowId: String(i + 1), Study: label, Effect: effect, SE: se })),
  };
}
