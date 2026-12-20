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
