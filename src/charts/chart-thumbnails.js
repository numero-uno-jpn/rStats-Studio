// The small pictures of the chart types in their picker (components/ChartTypeBrowser.vue): 80 × 48, drawn in the
// text colour of their box; a second series is paler. They show the form of the chart, not any data.

const rect = (x, y, w, h, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="currentColor" fill-opacity="${o}"/>`;
const dot = (x, y, r = 2.2, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" fill-opacity="${o}"/>`;
const line = (d, w = 1.8, o = 1, dash = '') => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-opacity="${o}" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const area = (d, o = 0.35) => `<path d="${d}" fill="currentColor" fill-opacity="${o}"/>`;
const ring = (x, y, r, o = 0.3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" fill-opacity="${o}" stroke="currentColor" stroke-width="1.3"/>`;
const box = (x, y, w, h, o = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="currentColor" fill-opacity="${o}" stroke="currentColor" stroke-width="1.3"/>`;
const axes = line('M8 4V42H76', 1, 0.45);
const base = line('M6 42H76', 1, 0.45);
/** Bars standing on the base line. */
const bars = (heights, { x = 10, step = 11, width = 9, o = 1 } = {}) => heights.map((h, i) => rect(x + i * step, 42 - h, width, h, o)).join('');
const dots = (points, r, o) => points.map(([x, y]) => dot(x, y, r, o)).join('');

const CLOUD = [[16, 36], [21, 31], [27, 34], [31, 25], [37, 28], [42, 21], [47, 24], [53, 15], [59, 19], [65, 10], [70, 13]];
const SEASON = 'M10 32L17 24L24 30L31 19L38 25L45 14L52 21L59 11L66 17L73 8';
const lags = (heights) => line('M8 26H76', 1, 0.6) + line('M8 18H76M8 34H76', 1, 0.45, '3 2') + heights.map((h, i) => rect(12 + i * 9, h > 0 ? 26 - h : 26, 2.6, Math.abs(h))).join('');

export const CHART_THUMBNAILS = {
  histogram: base + bars([8, 19, 33, 26, 14, 6], { step: 10.5, width: 10 }),
  density: base + area('M8 42C24 42 26 8 38 8S54 42 74 42Z') + line('M8 42C24 42 26 8 38 8S54 42 74 42'),
  ecdf: axes + line('M10 42V37H20V29H29V21H39V13H51V8H74'),
  qq: axes + line('M12 40L72 6', 1.2, 0.5) + dots([[14, 40], [22, 34], [30, 30], [38, 26], [46, 20], [54, 17], [62, 11], [70, 5]]),
  box: axes + [[22, 12, 14, 8, 30], [48, 8, 16, 5, 24]].map(([x, top, h, a, b]) => line(`M${x + 6} ${a - 2}V${top}M${x + 6} ${top + h}V${b + 10}`, 1.3) + box(x, top, 12, h, 0.3) + line(`M${x} ${top + h / 2}H${x + 12}`, 2)).join(''),
  ridgeline: [16, 29, 42].map((y, i) => area(`M6 ${y}C${20 + i * 8} ${y} ${22 + i * 8} ${y - 15} ${32 + i * 8} ${y - 15}S${46 + i * 7} ${y} 76 ${y}Z`, 0.4) + line(`M6 ${y}C${20 + i * 8} ${y} ${22 + i * 8} ${y - 15} ${32 + i * 8} ${y - 15}S${46 + i * 7} ${y} 76 ${y}`, 1.3)).join(''),
  pyramid: [10, 17, 25, 30, 26].map((w, i) => rect(39 - w, 5 + i * 8, w, 6.5) + rect(41, 5 + i * 8, w * [0.8, 1.1, 0.9, 1, 1.05][i], 6.5, 0.45)).join(''),
  histogram3d: [[0.35, 20, 0], [0.65, 11, 7], [1, 2, 14]].map(([o, x, y]) => [8, 17, 23, 12].map((h, i) => rect(10 + x + i * 10, 28 + y - h, 8.5, h, o)).join('')).join(''),
  summary: axes + [[20, 27], [41, 17], [62, 22]].map(([x, y]) => line(`M${x} ${y - 9}V${y + 9}M${x - 4} ${y - 9}H${x + 4}M${x - 4} ${y + 9}H${x + 4}`, 1.4) + dot(x, y, 3.2)).join(''),
  bar: base + bars([34, 24, 17, 9], { step: 16, width: 12 }),
  dumbbell: [[14, 44, 8], [24, 62, 18], [20, 38, 28], [34, 70, 38]].map(([a, b, y]) => line(`M${a} ${y}H${b}`, 1.6, 0.5) + ring(a, y, 3, 0.2) + dot(b, y, 3.6)).join(''),
  waterfall: line('M6 18H76', 1, 0.6) + [12, 7, 3, -4, -10, -16, -24].map((h, i) => rect(9 + i * 9.5, h > 0 ? 18 - h : 18, 7.5, Math.abs(h), h > 0 ? 0.45 : 1)).join(''),
  heatmap: [[0.9, 0.3, 0.5, 0.15], [0.4, 1, 0.25, 0.6], [0.2, 0.55, 0.8, 0.35]].map((row, r) => row.map((o, c) => rect(8 + c * 16.5, 4 + r * 13.5, 15.5, 12.5, o)).join('')).join(''),
  pie: area('M40 24L40 4A20 20 0 0 1 56 36Z', 1) + area('M40 24L56 36A20 20 0 0 1 22 33Z', 0.55) + area('M40 24L22 33A20 20 0 0 1 40 4Z', 0.28),
  pareto: base + bars([30, 18, 10, 5, 3], { step: 13, width: 11, o: 0.6 }) + line('M15 14L28 9L41 6.5L54 5L68 4', 1.6) + dots([[15, 14], [28, 9], [41, 6.5], [54, 5], [68, 4]], 1.9),
  treemap: rect(6, 4, 36, 40) + rect(43.5, 4, 30.5, 21, 0.6) + rect(43.5, 26.5, 17, 17.5, 0.42) + rect(62, 26.5, 12, 17.5, 0.25),
  mosaic: rect(6, 4, 30, 26) + rect(6, 31.5, 30, 12.5, 0.4) + rect(37.5, 4, 22, 13) + rect(37.5, 18.5, 22, 25.5, 0.4) + rect(61, 4, 13, 20) + rect(61, 25.5, 13, 18.5, 0.4),
  funnel: [66, 46, 30, 16].map((w, i) => rect(40 - w / 2, 4 + i * 10.5, w, 9, 1 - i * 0.2)).join(''),
  scatter: axes + dots(CLOUD),
  bubble: axes + ring(24, 31, 5) + ring(38, 20, 9) + ring(55, 28, 3.5) + ring(63, 14, 7),
  line: axes + line('M10 34L23 26L36 29L49 15L62 18L74 7') + dots([[10, 34], [23, 26], [36, 29], [49, 15], [62, 18], [74, 7]], 2.4),
  contour: axes + [[24, 15, 0.12], [17, 10.5, 0.2], [10, 6, 0.35], [4, 2.4, 0.9]].map(([rx, ry, o]) => `<ellipse cx="42" cy="23" rx="${rx}" ry="${ry}" transform="rotate(-20 42 23)" fill="currentColor" fill-opacity="${o}" stroke="currentColor" stroke-width="1"/>`).join(''),
  parallel: line('M10 4V44M30 4V44M50 4V44M70 4V44', 1.2, 0.5) + line('M10 12L30 30L50 10L70 20M10 22L30 38L50 18L70 8') + line('M10 36L30 12L50 34L70 40M10 30L30 20L50 40L70 32', 1.6, 0.45),
  scatter3d: line('M26 4V30L8 43M26 30H74', 1, 0.5) + line('M8 43H56L74 30M8 43V17L26 4H74V30', 1, 0.25) + dot(22, 33, 1.8, 0.7) + dot(34, 25, 2.2) + dot(44, 32, 2.6) + dot(50, 17, 2.2) + dot(60, 22, 3) + dot(63, 11, 2),
  sankey: rect(6, 4, 5, 22) + rect(6, 30, 5, 14) + rect(69, 4, 5, 15) + rect(69, 23, 5, 21) + area('M11 4C40 4 40 4 69 4V17C40 17 40 17 11 17Z', 0.4) + area('M11 17C40 17 40 23 69 23V32C40 32 40 26 11 26Z', 0.25) + area('M11 30C40 30 40 32 69 32V44C40 44 40 44 11 44Z', 0.4),
  alluvial: [6, 37.5, 69].map((x) => rect(x, 4, 5, 18) + rect(x, 26, 5, 18, 0.6)).join('') + area('M11 4C24 4 24 4 37.5 4V15C24 15 24 15 11 15ZM11 15C24 15 24 26 37.5 26V33C24 33 24 22 11 22ZM42.5 4C56 4 56 4 69 4V13C56 13 56 13 42.5 13Z', 0.4) + area('M11 26C24 26 24 33 37.5 33V44C24 44 24 44 11 44ZM42.5 13C56 13 56 26 69 26V35C56 35 56 22 42.5 22ZM42.5 26C56 26 56 13 69 13V22C56 22 56 35 42.5 35Z', 0.22),
  chord: `<circle cx="40" cy="24" r="19" fill="none" stroke="currentColor" stroke-width="3.5" stroke-dasharray="37 2.8"/>` + area('M30 9Q40 24 25 33L30 38Q40 24 38 7Z', 0.5) + area('M46 8Q40 24 57 26L56 32Q40 24 52 12Z', 0.3),
  venn: ring(31, 18, 14) + ring(49, 18, 14) + ring(40, 31, 14),
  consort: box(29, 2, 22, 9, 0.3) + line('M40 11V21M20 28V21H60V28M20 36V39M60 36V39M40 16H56', 1.3) + box(56, 12, 16, 7) + box(9, 27, 22, 8, 0.3) + box(49, 27, 22, 8, 0.3) + box(9, 39, 22, 7, 0.3) + box(49, 39, 22, 7, 0.3),
  datecount: base + bars([4, 9, 18, 33, 27, 20, 11, 8, 4], { x: 9, step: 7.3, width: 6.6 }),
  balance: line('M40 4V44', 1.2, 0.6) + line('M32 4V44M48 4V44', 1, 0.45, '3 2') + [[66, 43], [22, 37], [60, 45], [70, 41]].map(([a, b], i) => ring(a, 9 + i * 10, 2.8, 0) + rect(b - 2.6, 6.4 + i * 10, 5.2, 5.2)).join(''),
  swimmer: [[62, 30], [50, 40], [42, 18], [28, 22]].map(([w, at], i) => rect(8, 4 + i * 10.5, w, 6.5, 0.45) + dot(8 + at, 7.2 + i * 10.5, 2.4)).join('') + line('M71 7.2H75M73 5L76 7.2L73 9.4', 1.4),
  timeline: axes + line(SEASON, 1.4, 0.55) + line('M10 31C30 27 50 18 73 11', 2.2),
  acf: lags([20, 14, 9, 5, -4, -6, -3]),
  pacf: lags([20, -10, 4, -3, 2, 3, -2]),
  ccf: lags([3, 6, 12, 20, 13, 7, -3]),
  roc: axes + line('M8 42L74 5', 1.1, 0.5, '3 2') + line('M8 42V28H14V18H24V11H40V7H58V5H74'),
};
