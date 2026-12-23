// The scatter plot whose points have the size of a third column, as a type of its own (charts/types/scatter.js draws it).
import { chartKindText } from '../../i18n/chart-kinds.js';
import { present } from '../chart-names.js';
import * as scatter from './scatter.js';

export async function data(context) {
  const { sizeVariable, locale, resultLocale } = context;
  const say = chartKindText(locale ?? resultLocale);
  if (!sizeVariable) throw new Error(say('text.chooseSize'));
  const rows = context.data.filter((row) => present(row[sizeVariable.name]) && Number.isFinite(Number(row[sizeVariable.name])));
  if (rows.some((row) => Number(row[sizeVariable.name]) < 0)) throw new Error(say('text.notNegative'));
  // The large ones first, so that they do not cover the small ones.
  rows.sort((a, b) => Number(b[sizeVariable.name]) - Number(a[sizeVariable.name]));
  const options = { ...context.options, trend: false, smooth: false, marginal: false, ellipseLevel: 'none' };
  return { ...(await scatter.data({ ...context, data: rows, options })), sizeLabel: sizeVariable.label || sizeVariable.name };
}

export function draw(context) {
  const { o } = context;
  const drawn = scatter.draw({ ...context, o: { ...o, trend: false, smooth: false, marginal: false, bubble: true } });
  return { ...drawn, extra: { ...drawn.extra, r: { type: 'sqrt', domain: [0, context.layers.valid.reduce((most, row) => Math.max(most, Number(row[context.data.sizeField])), 0) || 1], range: [0, o.bubbleMax / 2] } } };
}

export function table(payload, groupLabel) {
  const { xField, yField, sizeField, groupField, xLabel, yLabel, sizeLabel, layers } = payload;
  return { columns: [...(groupField ? [{ key: groupField, label: groupLabel }] : []), { key: xField, label: xLabel }, { key: yField, label: yLabel }, { key: sizeField, label: sizeLabel }], rows: layers.valid };
}
