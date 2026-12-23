// The CONSORT flow diagram: the numbers typed by the user, what does not add up in them, and where the boxes stand.
// Nothing here comes from the data; the numbers are kept in the chart's settings.
import { textWidth } from './chart-names.js';

export const CONSORT_DESIGNS = ['parallel', 'single', 'crossover'];
export const MOST_ARMS = 6;

const ARM_COUNTS = ['allocated', 'notReceived', 'lost', 'discontinued', 'analysed', 'notAnalysed'];
const ARM_REASONS = ['notReceivedReasons', 'lostReasons', 'discontinuedReasons', 'notAnalysedReasons'];
const SEQUENCE_COUNTS = ['allocated', 'out1', 'out2', 'analysed'];
const SEQUENCE_TEXTS = ['treatment1', 'treatment2', 'out1Reasons', 'out2Reasons'];

const count = (value) => (Number.isFinite(Number(value)) ? Math.max(0, Math.round(Number(value))) : 0);
const text = (value) => (typeof value === 'string' ? value : '');
const part = (counts, texts) => (saved = {}) => ({
  label: text(saved?.label), ...Object.fromEntries(counts.map((key) => [key, count(saved?.[key])])), ...Object.fromEntries(texts.map((key) => [key, text(saved?.[key])])),
});
const arm = part(ARM_COUNTS, ARM_REASONS);
const sequence = part(SEQUENCE_COUNTS, SEQUENCE_TEXTS);

/** Numbers that fit together, so that the first diagram shows what goes where. @param T the words, chartKindText() */
export function consortExample(T) {
  const reasons = (...list) => list.map(([key, n]) => `${T(`consort.reason.${key}`)}: ${n}`).join('\n');
  return {
    design: 'parallel', groups: 2, assessed: 200, excluded: 30, excludedReasons: reasons(['criteria', 20], ['declined', 10]),
    arms: [
      arm({ allocated: 85, lost: 5, lostReasons: reasons(['contact', 5]), discontinued: 2, discontinuedReasons: reasons(['adverse', 2]), analysed: 85 }),
      arm({ allocated: 85, notReceived: 1, notReceivedReasons: reasons(['consent', 1]), lost: 3, lostReasons: reasons(['contact', 3]), analysed: 85 }),
    ],
    sequences: [
      sequence({ label: 'A → B', treatment1: 'A', treatment2: 'B', allocated: 85, out1: 2, out1Reasons: reasons(['adverse', 2]), out2: 1, out2Reasons: reasons(['consent', 1]), analysed: 82 }),
      sequence({ label: 'B → A', treatment1: 'B', treatment2: 'A', allocated: 85, out1: 1, out1Reasons: reasons(['consent', 1]), out2: 2, out2Reasons: reasons(['contact', 2]), analysed: 82 }),
    ],
  };
}

/** The same design without numbers, reasons and names. */
export const consortEmpty = ({ design, groups }) => normalizeConsort({ design, groups });

/** The saved numbers with every field there; the example where nothing was typed yet. */
export function normalizeConsort(saved, T) {
  if (!CONSORT_DESIGNS.includes(saved?.design)) return consortExample(T);
  const groups = Math.min(MOST_ARMS, Math.max(2, count(saved.groups)));
  return {
    design: saved.design, groups, assessed: count(saved.assessed), excluded: count(saved.excluded), excludedReasons: text(saved.excludedReasons),
    // Groups beyond the chosen number are kept, for when it is raised again.
    arms: Array.from({ length: Math.max(groups, Math.min(MOST_ARMS, saved.arms?.length ?? 0)) }, (_, i) => arm(saved.arms?.[i])),
    sequences: [0, 1].map((i) => sequence(saved.sequences?.[i])),
  };
}

/** Those who go on after the exclusions: randomized, or enrolled in a single group. */
export const included = ({ assessed, excluded }) => Math.max(0, assessed - excluded);
export const shownArms = (state) => state.arms.slice(0, state.design === 'single' ? 1 : state.groups)
  .map((item) => (state.design === 'single' ? { ...item, allocated: included(state), notReceived: 0, notReceivedReasons: '' } : item));
export const armName = (item, i, T) => item.label || T('consort.group', { name: String.fromCharCode(65 + i) });
export const sequenceName = (item, i) => item.label || ['A → B', 'B → A'][i];

const reasonLines = (reasons) => reasons.split('\n').map((line) => line.trim()).filter(Boolean);
/** The sum of reasons written as "reason: 3"; null where one has no number. */
export function reasonSum(reasons) {
  const numbers = reasonLines(reasons).map((line) => /(\d+)\s*[)）人]?\s*$/.exec(line)?.[1]);
  return numbers.length && numbers.every(Boolean) ? numbers.reduce((sum, n) => sum + Number(n), 0) : null;
}

/** What does not add up, as sentences. */
export function consortProblems(state, T) {
  const found = [];
  const over = (place, what, n, of, m) => { if (n > m) found.push(T('consort.problem.over', { place, what, n, of, m })); };
  const reasons = (place, what, n, list) => { const m = reasonSum(list); if (m !== null && m !== n) found.push(T('consort.problem.reasons', { place, what, n, m })); };
  const start = T('consort.enrollment');
  over(start, T('consort.excluded'), state.excluded, T('consort.assessed'), state.assessed);
  reasons(start, T('consort.excluded'), state.excluded, state.excludedReasons);
  const units = state.design === 'crossover' ? state.sequences : shownArms(state);
  const total = units.reduce((sum, { allocated }) => sum + allocated, 0);
  if (state.design !== 'single' && total !== included(state)) found.push(T('consort.problem.sum', { n: total, m: included(state) }));
  units.forEach((unit, i) => {
    const allocated = T(state.design === 'single' ? 'consort.enrolled' : 'consort.allocated');
    if (state.design === 'crossover') {
      const place = sequenceName(unit, i);
      over(place, T('consort.out'), unit.out1 + unit.out2, allocated, unit.allocated);
      over(place, T('consort.analysed'), unit.analysed, allocated, unit.allocated);
      reasons(`${place}, ${T('consort.period1')}`, T('consort.out'), unit.out1, unit.out1Reasons);
      reasons(`${place}, ${T('consort.period2')}`, T('consort.out'), unit.out2, unit.out2Reasons);
      return;
    }
    const place = state.design === 'single' ? T('consort.followup') : armName(unit, i, T);
    for (const key of ['notReceived', 'lost', 'discontinued']) over(place, T(`consort.${key}`), unit[key], allocated, unit.allocated);
    over(place, `${T('consort.analysed')} + ${T('consort.notAnalysed')}`, unit.analysed + unit.notAnalysed, allocated, unit.allocated);
    for (const key of ['notReceived', 'lost', 'discontinued', 'notAnalysed']) reasons(place, T(`consort.${key}`), unit[key], unit[`${key}Reasons`]);
  });
  return found;
}

/** A text in lines of at most `width`: broken at spaces (not at no-break ones), and between any two letters of scripts without spaces. */
export function wrapped(line, fontSize, width) {
  const lines = [''];
  for (const word of String(line).match(/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]|(?:\u00a0|[^\s\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef])+|\s+/g) ?? []) {
    if (lines.at(-1) && textWidth(lines.at(-1) + word.trimEnd(), fontSize) > width) lines.push(word.trimStart());
    else lines[lines.length - 1] += word;
    // A word longer than the box.
    while (textWidth(lines.at(-1).trimEnd(), fontSize) > width && lines.at(-1).length > 1) {
      let kept = lines.at(-1).length - 1;
      while (kept > 1 && textWidth(lines.at(-1).slice(0, kept), fontSize) > width) kept -= 1;
      lines.push(lines.at(-1).slice(kept));
      lines[lines.length - 2] = lines.at(-2).slice(0, kept);
    }
  }
  return lines.map((item) => item.trim()).filter(Boolean);
}

/** The rows of the diagram: { stage, boxes: [[line]] }; a line: { text, bold, indent }. */
function consortRows(state, T, showReasons) {
  const title = (line) => ({ text: line, bold: true });
  const n = (key, value) => ({ text: `${T(`consort.${key}`)} (n\u00a0=\u00a0${value})` });
  const list = (reasons) => (showReasons ? reasonLines(reasons).map((line) => ({ text: line, indent: true })) : []);
  if (state.design === 'crossover') {
    const { sequences } = state;
    const period = (key, treatment, received, out, reasons) => sequences.map((s) => [title(`${s[treatment] || T(`consort.${key}`)} (n\u00a0=\u00a0${received(s)})`), n('out', s[out]), ...list(s[reasons])]);
    return [
      { stage: 'allocation', boxes: sequences.map((s, i) => [title(sequenceName(s, i)), { text: `(n\u00a0=\u00a0${s.allocated})` }]) },
      { stage: 'period1', boxes: period('period1', 'treatment1', (s) => s.allocated, 'out1', 'out1Reasons') },
      { stage: '', boxes: sequences.map(() => [{ text: T('consort.washout') }]) },
      { stage: 'period2', boxes: period('period2', 'treatment2', (s) => Math.max(0, s.allocated - s.out1), 'out2', 'out2Reasons') },
      { stage: 'analysis', boxes: sequences.map((s) => [title(`${T('consort.analysed')} (n\u00a0=\u00a0${s.analysed})`)]) },
    ];
  }
  const arms = shownArms(state);
  return [
    ...(state.design === 'single' ? [] : [{ stage: 'allocation', boxes: arms.map((a, i) => [
      title(`${T('consort.allocatedTo', { group: armName(a, i, T) })} (n\u00a0=\u00a0${a.allocated})`), n('received', Math.max(0, a.allocated - a.notReceived)),
      ...(a.notReceived ? [n('notReceived', a.notReceived), ...list(a.notReceivedReasons)] : []),
    ]) }]),
    { stage: 'followup', boxes: arms.map((a) => [n('lost', a.lost), ...list(a.lostReasons), n('discontinued', a.discontinued), ...list(a.discontinuedReasons)]) },
    { stage: 'analysis', boxes: arms.map((a) => [title(`${T('consort.analysed')} (n\u00a0=\u00a0${a.analysed})`), ...(a.notAnalysed ? [n('notAnalysed', a.notAnalysed), ...list(a.notAnalysedReasons)] : [])]) },
  ];
}

const GAP = 28;
const PAD = 8;

/** Boxes { x, y, w, h, lines }, arrows (lists of points) and stages { y, h, text }, in px, with the size of it all. */
export function consortLayout(state, T, { fontSize = 12, reasons = true, stages = true } = {}) {
  const rows = consortRows(state, T, reasons);
  const columns = rows.at(-1).boxes.length;
  const scale = fontSize / 12;
  const boxWidth = (columns <= 2 ? 230 : columns === 3 ? 195 : 165) * scale;
  const between = 16 * scale;
  const left = stages ? 28 * scale : 0;
  const total = columns * boxWidth + (columns - 1) * between;
  const centre = left + total / 2;
  const sideWidth = columns === 1 ? boxWidth : total / 2 - 24 * scale;
  const lineHeight = fontSize * 1.4;
  const fit = (lines, width) => lines.flatMap((line) => wrapped(line.text, fontSize * (line.bold ? 1.06 : 1), width - PAD * 2 - (line.indent ? fontSize : 0)).map((piece) => ({ ...line, text: piece })));
  const tall = (lines) => lines.length * lineHeight + PAD * 1.5;
  const layout = { boxes: [], arrows: [], stages: [] };
  const add = (x, y, w, lines, h = tall(lines), centred = false) => { layout.boxes.push({ x, y, w, h, lines, centred }); return y + h; };
  const top = (key, value) => fit([{ text: T(`consort.${key}`), bold: true }, { text: `(n\u00a0=\u00a0${value})` }], boxWidth);

  let bottom = add(centre - boxWidth / 2, 1, boxWidth, top('assessed', state.assessed), undefined, true);
  // Beside the way from the assessed to the included, in a gap as high as it needs.
  const side = fit([{ text: `${T('consort.excluded')} (n\u00a0=\u00a0${state.excluded})`, bold: true }, ...(reasons ? reasonLines(state.excludedReasons).map((line) => ({ text: line, indent: true })) : [])], sideWidth);
  const sideTop = bottom + 14;
  add(centre + 24 * scale, sideTop, sideWidth, side);
  let y = sideTop + tall(side) + 14;
  layout.arrows.push([[centre, bottom], [centre, y]], [[centre, sideTop + tall(side) / 2], [centre + 24 * scale, sideTop + tall(side) / 2]]);
  const first = bottom;
  bottom = add(centre - boxWidth / 2, y, boxWidth, top(state.design === 'single' ? 'enrolled' : 'randomized', included(state)), undefined, true);
  layout.stages.push({ y: 1, h: Math.max(first, bottom) - 1, text: T('consort.enrollment') });
  rows.forEach((row, index) => {
    y = bottom + GAP;
    const fitted = row.boxes.map((lines) => fit(lines, boxWidth));
    // High enough for the name of the stage, which runs upwards.
    const h = Math.max(...fitted.map(tall), stages && row.stage ? textWidth(T(`consort.${row.stage}`), fontSize) * 1.06 + PAD : 0);
    fitted.forEach((lines, i) => {
      const x = left + i * (boxWidth + between);
      const middle = x + boxWidth / 2;
      layout.arrows.push(index === 0 && columns > 1 ? [[centre, bottom], [centre, bottom + GAP / 2], [middle, bottom + GAP / 2], [middle, y]] : [[middle, bottom], [middle, y]]);
      add(x, y, boxWidth, lines, h, row.boxes[i].length === 1);
    });
    if (row.stage) layout.stages.push({ y, h, text: T(`consort.${row.stage}`) });
    bottom = y + h;
  });
  if (!stages) layout.stages = [];
  return { ...layout, width: Math.max(left + total, centre + 24 * scale + sideWidth) + 1, height: bottom + 1, lineHeight, stageWidth: 20 * scale };
}
