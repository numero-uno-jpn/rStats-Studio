// rStats.js specPgram (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'specPgram',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Smoothed periodogram and spectral coherence", ja: "平滑化ピリオドグラムとスペクトル・コヒーレンス" },
  terms: { en: ["periodogram", "spectral density", "coherence", "phase", "Daniell smoother", "frequency domain"], ja: ["ピリオドグラム", "スペクトル密度", "コヒーレンス", "位相", "Daniell平滑", "周波数領域"] },
  overloads: [{ id: 'sig-01', columns: { x: 'matrix' }, hidden: ['options.kernel'], example: { data: { dataset: 'spectral-series' }, columns: { x: ['t01', 't02', 't03', 't04', 't05', 't06', 't07', 't08', 't09', 't10', 't11', 't12', 't13', 't14', 't15', 't16', 't17', 't18', 't19', 't20', 't21', 't22', 't23', 't24', 't25', 't26', 't27', 't28', 't29', 't30', 't31', 't32', 't33', 't34', 't35', 't36', 't37', 't38', 't39', 't40', 't41', 't42', 't43', 't44', 't45', 't46', 't47', 't48', 't49', 't50', 't51', 't52', 't53', 't54', 't55', 't56', 't57', 't58', 't59', 't60', 't61', 't62', 't63', 't64'] }, values: { 'options.spans': [3, 5], 'options.frequency': 12, 'options.taper': 0.1, 'options.detrend': true } } }],
};
