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