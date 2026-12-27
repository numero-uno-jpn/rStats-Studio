// The CONSORT flow diagram of a trial, from typed numbers (charts/consort.js), not from the data.
import { chartKindText } from '../../i18n/chart-kinds.js';
import { armName, consortLayout, consortProblems, included, normalizeConsort, sequenceName, shownArms } from '../consort.js';
import { svgMark } from '../svg-mark.js';

const layoutOf = (state, T, options) => consortLayout(state, T, { fontSize: options.fontSize, reasons: options.consortReasons, stages: options.consortStages });

export async function data({ options, locale, resultLocale }) {
  const T = chartKindText(resultLocale);
  const state = normalizeConsort(options.consort, T);
  return {
    layers: { state, T }, height: layoutOf(state, T, options).height + 48, xLabel: '', yLabel: '',
    summary: consortProblems(state, chartKindText(locale ?? resultLocale)).join(' '),
  };
}

export function draw({ layers, o }) {
  const { boxes, arrows, stages, width, height, lineHeight, stageWidth } = layoutOf(layers.state, layers.T, o);
  const fs = o.fontSize;
  const mark = svgMark(({ add, left, right, top, bottom }) => {
    const scale = Math.min(1, (right - left) / width, (bottom - top) / height);
    const transform = `translate(${(left + right - width * scale) / 2},${top}) scale(${scale})`;
    for (const { y, h, text } of stages) {
      add('rect', { transform, x: 0, y, width: stageWidth, height: h, rx: 4, fill: 'currentColor', 'fill-opacity': 0.1 });
      add('text', { transform: `${transform} translate(${stageWidth / 2},${y + h / 2}) rotate(-90)`, dy: '0.35em', 'text-anchor': 'middle', fill: 'currentColor', 'font-size': fs, 'font-weight': 700, textLength: undefined }, text);
    }
    for (const points of arrows) {
      const [x, y] = points.at(-1);
      const [px, py] = points.at(-2);
      const [dx, dy] = [Math.sign(x - px), Math.sign(y - py)];
      add('path', { transform, d: `M${points.map((point) => point.join(',')).join('L')}`, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.2 });
      add('path', { transform, d: `M${x},${y}L${x - dx * 7 - dy * 4},${y - dy * 7 - dx * 4}L${x - dx * 7 + dy * 4},${y - dy * 7 + dx * 4}Z`, fill: 'currentColor' });
    }
    for (const { x, y, w, h, lines, centred } of boxes) {
      add('rect', { transform, x, y, width: w, height: h, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.2 });
      const start = y + (h - lines.length * lineHeight) / 2;
      lines.forEach((line, i) => add('text', { ...(/n\u00a0=/.test(line.text) ? { 'data-text': 'value' } : {}),
        transform, x: centred ? x + w / 2 : x + 8 + (line.indent ? fs : 0), y: (centred ? start : y + 6) + (i + 0.5) * lineHeight, dy: '0.35em', 'text-anchor': centred ? 'middle' : 'start',
        fill: 'currentColor', 'font-size': fs, 'font-weight': line.bold ? 700 : 400,
      }, line.text));
    }
  });
  return { marks: [mark], xAxis: { axis: null }, yAxis: { axis: null }, extra: { grid: false, marginLeft: 4, marginRight: 4, marginTop: 40, marginBottom: 4 } };
}

export function table({ layers }) {
  const { state, T } = layers;
  const rows = [];
  const add = (stage, group, key, n, reasons = '') => rows.push({ stage: T(`consort.${stage}`), group, what: T(`consort.${key}`), n, reasons: reasons.split('\n').filter(Boolean).join('; ') });
  add('enrollment', '', 'assessed', state.assessed);
  add('enrollment', '', 'excluded', state.excluded, state.excludedReasons);
  add('enrollment', '', state.design === 'single' ? 'enrolled' : 'randomized', included(state));
  if (state.design === 'crossover') {
    state.sequences.forEach((s, i) => {
      const name = sequenceName(s, i);
      add('allocation', name, 'allocated', s.allocated);
      add('period1', name, 'out', s.out1, s.out1Reasons);
      add('period2', name, 'out', s.out2, s.out2Reasons);
      add('analysis', name, 'analysed', s.analysed);
    });
  } else {
    shownArms(state).forEach((a, i) => {
      const name = state.design === 'single' ? '' : armName(a, i, T);
      if (state.design !== 'single') {
        add('allocation', name, 'allocated', a.allocated);
        add('allocation', name, 'notReceived', a.notReceived, a.notReceivedReasons);
      }
      add('followup', name, 'lost', a.lost, a.lostReasons);
      add('followup', name, 'discontinued', a.discontinued, a.discontinuedReasons);
      add('analysis', name, 'analysed', a.analysed);
      add('analysis', name, 'notAnalysed', a.notAnalysed, a.notAnalysedReasons);
    });
  }
  return { columns: [['stage', 'stage'], ['group', 'name'], ['what', 'what'], ['n', 'count'], ['reasons', 'reasons']].map(([key, label]) => ({ key, label: T(`consort.${label}`) })), rows };
}
