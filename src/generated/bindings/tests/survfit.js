// rStats.js survfit (rstats-ui metadata: tests-4.json).
export default {
  fn: 'survfit', area: 'tests', category: 'survival',
  title: { en: "Kaplan–Meier survival curves", ja: "Kaplan–Meier 生存曲線" },
  terms: { en: ["Kaplan Meier", "survival curve", "cumulative hazard", "median survival", "restricted mean"], ja: ["Kaplan–Meier", "生存曲線", "累積ハザード", "生存期間中央値", "制限平均"] },
  overloads: [
    { id: 'sig-02', more: ['options.scale'], label: { en: 'Survival formula', ja: '生存式' }, formula: { path: 'formula', template: 'Surv({time}, {event}) ~ {group}', slots: { time: { role: 'time', label: { en: 'Time', ja: '時間' } }, event: { role: 'event', label: { en: 'Event', ja: 'イベント' } }, group: { role: 'group', label: { en: 'Group', ja: '群' } } } }, columns: { 'options.weights': 'values', 'options.id': 'values', 'options.cluster': 'values' }, example: { data: { sample: 'survival-cohort' }, slots: { time: 'follow_up_time', event: 'event', group: 'treatment' }, levels: { event: [0, 1], treatment: [0, 1] } } },
    { id: 'sig-03', label: { en: 'Cox model fit', ja: 'Cox モデルの当てはめ結果' }, models: { fit: ['coxph'] }, example: { data: { sample: 'survival-cohort' }, models: { fit: 'coxph' } } },
  ],
};
