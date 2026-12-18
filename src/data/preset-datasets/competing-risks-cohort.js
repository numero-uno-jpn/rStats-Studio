// Synthetic cohort with right-censoring and two competing event causes.
export default {
  id: 'competing-risks-cohort',
  name: { en: 'Competing-risks cohort', ja: '競合リスクのコホート' },
  description: {
    en: 'Twenty-four synthetic participants followed until censoring or one of two competing event causes, with a binary treatment and age.',
    ja: '24 人の合成対象を打ち切りまたは 2 種類の競合イベントまで追跡したデータ。二値処置と年齢を含む。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'All 24 rows were written by hand. status is 0 for censoring, 1 for the event of interest, and 2 for the competing event. Treatment is balanced across groups; treatment_score is its numeric 0/1 coding for regression.',
  checked: '24 observations; all follow-up times are positive and finite. status contains 8 censored, 9 cause-1 and 7 cause-2 observations. Both treatment groups have 12 participants; treatment_score agrees with treatment_group. age_years ranges from 42 to 71.',
  variables: [
    { name: 'follow_up_time', type: 'number', role: 'continuous' },
    { name: 'status', type: 'integer', role: 'nominal', levels: [0, 1, 2] },
    { name: 'treatment_score', type: 'number', role: 'continuous' },
    { name: 'age_years', type: 'integer', role: 'continuous' },
    { name: 'treatment_group', type: 'text', role: 'nominal', levels: ['control', 'treatment'] },
  ],
  rows: [
    [5, 1, 0, 52, 'control'], [7, 0, 0, 61, 'control'], [9, 2, 0, 47, 'control'],
    [11, 1, 0, 58, 'control'], [13, 0, 0, 64, 'control'], [15, 2, 0, 49, 'control'],
    [17, 1, 0, 55, 'control'], [19, 0, 0, 67, 'control'], [21, 2, 0, 53, 'control'],
    [23, 1, 0, 71, 'control'], [25, 0, 0, 45, 'control'], [27, 2, 0, 60, 'control'],
    [4, 1, 1, 50, 'treatment'], [6, 2, 1, 57, 'treatment'], [8, 0, 1, 63, 'treatment'],
    [10, 1, 1, 46, 'treatment'], [12, 2, 1, 54, 'treatment'], [14, 1, 1, 68, 'treatment'],
    [16, 0, 1, 42, 'treatment'], [18, 2, 1, 59, 'treatment'], [20, 1, 1, 65, 'treatment'],
    [22, 0, 1, 48, 'treatment'], [24, 1, 1, 56, 'treatment'], [26, 2, 1, 62, 'treatment'],
  ],
};
