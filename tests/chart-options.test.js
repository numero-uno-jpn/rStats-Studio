import test from 'node:test';
import assert from 'node:assert/strict';
import { CHART_OPTIONS, axisDomain, chartOptionSections, defaultChartOptions, normalizeChartOptions, SCALE_LABELS } from '../src/charts/chart-options.js';
import { chartBuilderSpec } from '../src/charts/chart-builder.js';
import { chartOptionMessages } from '../src/i18n/app-copy.js';
import { createTranslator } from '../src/i18n/messages.js';

const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];

test('every chart setting has a label (and labelled choices) in the eight languages, a default and a valid type', () => {
  const problems = [];
  for (const locale of LOCALES) {
    const t = createTranslator(locale);
    const copy = chartOptionMessages[locale];
    for (const key of ['panel', 'drawing', 'appearance', 'reset', 'auto']) if (!copy?.[key]) problems.push(`${locale} ${key}`);
    for (const field of CHART_OPTIONS) {
      const label = field.appLabel ? t(field.appLabel) : copy?.[field.label];
      if (!label || label === field.appLabel) problems.push(`${locale} ${field.key}`);
      if (field.type !== 'select') continue;
      for (const choice of field.choices) {
        const text = field.key.endsWith('Scale') ? t(SCALE_LABELS[choice]) : copy?.[`${field.label}.${choice}`];
        if (!text) problems.push(`${locale} ${field.key}.${choice}`);
      }
    }
  }
  for (const field of CHART_OPTIONS) {
    if (!['text', 'number', 'range', 'select', 'checkbox'].includes(field.type)) problems.push(`${field.key}: type`);
    if (!('default' in field)) problems.push(`${field.key}: default`);
  }
  assert.deepEqual(problems, []);
});

test('saved settings keep only valid values; sections show only the fields that apply', () => {
  const options = normalizeChartOptions({ opacity: 0.5, xScale: 'nope', grid: 'yes', pointSize: 99, title: 'T', removed: 1 });
  assert.equal(options.opacity, 0.5);
  assert.equal(options.xScale, 'linear');
  assert.equal(options.grid, true);
  assert.equal(options.pointSize, defaultChartOptions().pointSize);
  assert.equal(options.title, 'T');
  assert.equal('removed' in options, false);
  const keys = (context) => chartOptionSections(context).flatMap((section) => section.fields.map((field) => field.key));
  assert.ok(keys({ kind: 'scatter', hasGroup: true, numericX: true }).includes('colorMode'));
  assert.ok(keys({ kind: 'scatter', hasGroup: false, numericX: true }).includes('trend'));
  assert.equal(keys({ kind: 'bar', hasGroup: false, numericX: false }).includes('xScale'), false);
  assert.deepEqual(axisDomain(0, 10), [0, 10]);
  assert.equal(axisDomain(10, 0), undefined);
  assert.equal(axisDomain(null, 10), undefined);
});

// A stand-in for Observable Plot: each mark records its options.
const Plot = new Proxy({}, { get: (_, name) => (data, options) => ({ mark: name, data, options: name === 'groupX' ? undefined : options ?? data }) });

test('the settings reach the figure: title, axis names and ranges, grid, text size, point size, colours by group', () => {
  const payload = {
    kind: 'scatter', xLabel: 'X', yLabel: 'Y', needsNumericX: true, xScaleType: 'linear', yScaleType: 'linear',
    xField: 'x', yField: 'y', groupField: 'g', layers: { valid: [{ x: 1, y: 2, g: 'a' }] },
  };
  const spec = chartBuilderSpec(Plot, {}, { ...payload, options: { title: 'My chart', xLabel: 'Age', yMin: 0, yMax: 50, grid: false, fontSize: 16, pointSize: 6, opacity: 0.5 } });
  assert.equal(spec.title, 'My chart');
  assert.equal(spec.x.label, 'Age');
  assert.equal(spec.y.label, 'Y');
  assert.deepEqual(spec.y.domain, [0, 50]);
  assert.equal(spec.grid, false);
  assert.equal(spec.style.fontSize, '16px');
  const dots = spec.marks.find((mark) => mark.mark === 'dot');
  assert.equal(dots.options.r, 6);
  assert.equal(dots.options.fillOpacity, 0.5);
  assert.equal(dots.options.fill, 'g');
  assert.deepEqual(spec.color, { legend: true });
  const single = chartBuilderSpec(Plot, {}, { ...payload, options: { colorMode: 'single' } });
  assert.equal(single.marks.find((mark) => mark.mark === 'dot').options.fill, undefined);
  assert.equal(single.color, undefined);
});

test('box plot points are spread within their box, the same way every time', async () => {
  const { beeswarmOffsets, jitterOffsets } = await import('../src/charts/chart-layout.js');
  const jitter = jitterOffsets(20, 0.2);
  assert.deepEqual(jitter, jitterOffsets(20, 0.2));
  assert.ok(jitter.every((offset) => Math.abs(offset) <= 0.2));
  assert.ok(new Set(jitter.map((offset) => offset.toFixed(6))).size === 20);
  const swarm = beeswarmOffsets([5, 5, 5, 5, 9], 0.3);
  assert.equal(swarm[0], 0);
  assert.ok(swarm[1] > 0 && swarm[2] < 0, 'equal values go to both sides');
  assert.equal(swarm[4], 0, 'a lone value stays in the centre');
  assert.ok(swarm.every((offset) => Math.abs(offset) <= 0.3));
});

test('box plot settings choose the marks: all points, mean ± SD, notch, violin', () => {
  const layers = {
    groups: ['A', 'B'],
    boxes: [{ group: 'A', lower: 1, q1: 2, median: 3, q3: 4, upper: 5, notchLower: 2.5, notchUpper: 3.5 }, { group: 'B', lower: 2, q1: 3, median: 4, q3: 5, upper: 6, notchLower: 3.5, notchUpper: 4.5 }],
    outliers: [{ group: 'A', y: 9 }],
    points: [{ group: 'A', offset: 0.1, y: 3 }, { group: 'B', offset: -0.1, y: 4 }],
    means: [{ group: 'A', mean: 3, sd: 1 }, { group: 'B', mean: 4, sd: 1 }],
    violin: [{ group: 'A', y: 3, half: 0.2 }],
  };
  const base = { kind: 'box', xLabel: 'G', yLabel: 'Y', needsNumericX: false, xScaleType: 'linear', yScaleType: 'linear', layers };
  const marks = (options) => chartBuilderSpec(Plot, {}, { ...base, options }).marks.map((mark) => mark.mark);
  assert.deepEqual(marks({}).filter((m) => m === 'dot').length, 1, 'outliers only by default');
  assert.ok(marks({ boxPoints: 'all', boxMean: 'meanSd', notch: true, violin: true }).includes('areaX'));
  const all = chartBuilderSpec(Plot, {}, { ...base, options: { boxPoints: 'all', boxMean: 'meanSd', notch: true } });
  assert.equal(all.marks.filter((mark) => mark.mark === 'dot').length, 2, 'all points and the mean');
  assert.equal(all.marks.filter((mark) => mark.mark === 'rect').length, 2, 'the boxes and the notches');
  assert.deepEqual(all.x.ticks, [0, 1]);
  assert.equal(all.x.tickFormat(1), 'B');
  assert.equal(marks({ boxPoints: 'none' }).includes('dot'), false);
});
