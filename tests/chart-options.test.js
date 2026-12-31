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
    for (const field of CHART_OPTIONS.filter((item) => item.type !== 'internal')) {
      const label = field.appLabel ? t(field.appLabel) : copy?.[field.label];
      if (!label || label === field.appLabel) problems.push(`${locale} ${field.key}`);
      if (field.type !== 'select' && field.type !== 'palette') continue;
      for (const choice of field.choices) {
        const text = field.key.endsWith('Scale') ? t(SCALE_LABELS[choice]) : copy?.[`${field.label}.${choice}`];
        if (!text) problems.push(`${locale} ${field.key}.${choice}`);
      }
    }
  }
  for (const field of CHART_OPTIONS) {
    if (!['text', 'number', 'range', 'select', 'checkbox', 'column', 'categoryColumn', 'anyColumn', 'groupLevel', 'columnLevel', 'level', 'palette', 'internal'].includes(field.type)) problems.push(`${field.key}: type`);
    if (!('default' in field)) problems.push(`${field.key}: default`);
  }
  assert.deepEqual(problems, []);
});

test('a confidence level is any number between 0 and 1, as text; the three of before are still read', () => {
  for (const level of ['0.9', '0.95', '0.99', '0.8', '0.975', '0.999']) {
    assert.equal(normalizeChartOptions({ ciLevel: level }).ciLevel, level);
    assert.equal(normalizeChartOptions({ bandLevel: level }).bandLevel, level);
  }
  for (const level of ['', 'x', '0', '1', '95', 0.9, null]) assert.equal(normalizeChartOptions({ ciLevel: level }).ciLevel, '0.95', String(level));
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
  assert.deepEqual(spec.color, { type: 'categorical', legend: true }, 'groups in numbers, too, have a colour each');
  const single = chartBuilderSpec(Plot, {}, { ...payload, options: { colorMode: 'single' } });
  assert.equal(single.marks.find((mark) => mark.mark === 'dot').options.fill, 'currentColor', 'no theme colours given: the text colour');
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

test('histogram cells: a rule, a number of cells, or break points from a width and a start', async () => {
  const { histogramBreaks } = await import('../src/charts/chart-layout.js');
  const values = [1.2, 3.4, 5.5, 9.9];
  assert.equal(histogramBreaks(values, { breaks: 'Scott' }), 'Scott');
  assert.equal(histogramBreaks(values, { breaks: 'count', binCount: 5 }), 5);
  assert.equal(histogramBreaks(values, { breaks: 'count', binCount: 0 }), 'Sturges');
  assert.equal(histogramBreaks(values, { breaks: 'count', binCount: 1000 }), 1000);
  assert.equal(histogramBreaks(values, { breaks: 'count', binCount: 1e9 }), 'Sturges');
  assert.deepEqual(histogramBreaks(values, { breaks: 'width', binWidth: 2.5 }), [0, 2.5, 5, 7.5, 10]);
  assert.deepEqual(histogramBreaks(values, { breaks: 'width', binWidth: 5, binStart: -1 }), [-1, 4, 9, 14]);
  assert.deepEqual(histogramBreaks(values, { breaks: 'width', binWidth: 5, binStart: 3 }), [0, 5, 10], 'a start above the smallest value is ignored');
  assert.equal(histogramBreaks(values, { breaks: 'width', binWidth: null }), 'Sturges');
});

test('histogram settings: groups overlaid, stacked or side by side; curves drawn when given', () => {
  const layers = {
    groups: ['A', 'B'],
    bars: [{ x0: 0, x1: 1, y: 2, group: 'A' }, { x0: 0, x1: 1, y: 3, group: 'B' }],
    normal: [{ x: 0, y: 1, group: 'A' }],
    kernel: [{ x: 0, y: 1, group: 'A' }],
  };
  const base = { kind: 'histogram', xLabel: 'X', yLabel: 'Count', needsNumericX: true, xScaleType: 'linear', yScaleType: 'linear', groupField: 'g', layers };
  const bars = (options) => chartBuilderSpec(Plot, {}, { ...base, options }).marks[0].options;
  assert.equal(bars({ arrangement: 'overlay' }).y1, 0);
  assert.equal(bars({ arrangement: 'stack' }).y, 'y');
  const dodge = bars({ arrangement: 'dodge' });
  assert.equal(dodge.x1(layers.bars[1]), 0.5);
  assert.equal(dodge.x2(layers.bars[1]), 1);
  assert.equal(chartBuilderSpec(Plot, {}, { ...base, options: {} }).marks.filter((mark) => mark.mark === 'line').length, 2);
});

test('scatter settings: smoothing curve, the band only when asked, size and colour from columns', () => {
  const layers = {
    valid: [{ x: 1, y: 2, s: 5, c: 1 }],
    bands: [{ x: 1, fit: 2, confLower: 1, confUpper: 3 }],
    smooth: [{ x: 1, y: 2 }],
  };
  const base = { kind: 'scatter', xLabel: 'X', yLabel: 'Y', needsNumericX: true, xScaleType: 'linear', yScaleType: 'linear', xField: 'x', yField: 'y', layers };
  const names = (spec) => spec.marks.map((mark) => mark.mark);
  assert.deepEqual(names(chartBuilderSpec(Plot, {}, { ...base, options: {} })), ['areaY', 'line', 'line', 'dot']);
  assert.deepEqual(names(chartBuilderSpec(Plot, {}, { ...base, options: { band: false } })), ['line', 'line', 'dot']);
  const spec = chartBuilderSpec(Plot, { colors: { orderedLow: '#eeeeee', categorical: '#112233' } }, { ...base, sizeField: 's', colorValueField: 'c', colorLabel: 'Score', options: {} });
  const dots = spec.marks.find((mark) => mark.mark === 'dot').options;
  assert.equal(dots.r, 's');
  assert.equal(dots.fill, 'c');
  assert.deepEqual(spec.color.range, ['#eeeeee', '#112233']);
  assert.equal(spec.color.label, 'Score');
  assert.deepEqual(spec.r.range, [2, 9]);
});

test('bar settings: groups side by side (facets), stacked, error bars and value labels', () => {
  const layers = {
    order: ['b', 'a'],
    groups: ['G1', 'G2'],
    bars: [{ x: 'a', group: 'G1', y: 2, n: 2, lower: 1, upper: 3 }, { x: 'b', group: 'G2', y: 4, n: 4, lower: 3, upper: 5 }],
  };
  const base = { kind: 'bar', xLabel: 'Cat', yLabel: 'Count', needsNumericX: false, xScaleType: 'linear', yScaleType: 'linear', groupField: 'g', layers };
  const side = chartBuilderSpec(Plot, {}, { ...base, options: { barArrangement: 'dodge', barLabels: true } });
  assert.equal(side.marks[0].options.fx, 'x');
  assert.deepEqual(side.fx.domain, ['b', 'a']);
  assert.ok(side.marks.some((mark) => mark.mark === 'ruleX'), 'error bars');
  assert.ok(side.marks.some((mark) => mark.mark === 'text'), 'value labels');
  const stack = chartBuilderSpec(Plot, {}, { ...base, options: { barArrangement: 'stack', barLabels: true } });
  assert.equal(stack.marks[0].options.y1, undefined, 'stacked bars');
  assert.deepEqual(stack.x.domain, ['b', 'a']);
  assert.ok(stack.marks.some((mark) => mark.mark === 'text'), 'labels in the parts');
});

test('palettes: fixed sets, the theme, a gradient from a base colour; the user order; one colour is the first', async () => {
  const { PALETTES, PALETTE_IDS, GRADIENT_STEPS, movePaletteColor, paletteColors } = await import('../src/charts/palettes.js');
  for (const id of PALETTE_IDS) {
    const colours = PALETTES[id];
    if (!colours) continue;
    assert.ok(colours.every((colour) => /^#[0-9a-f]{6}$/.test(colour)), id);
    assert.equal(new Set(colours).size, colours.length, id + ' has no repeats');
  }
  const series = ['#111111', '#222222', '#333333'];
  assert.deepEqual(paletteColors('theme', { series }), series);
  const light = paletteColors('gradient', { base: '#1d4ed8', background: '#ffffff' });
  const dark = paletteColors('gradient', { base: '#1d4ed8', background: '#0f172a' });
  assert.equal(light.length, GRADIENT_STEPS);
  assert.deepEqual(dark, [...light].reverse(), 'a dark background starts from the light end');
  assert.deepEqual(paletteColors('theme', { series, order: [2, 0, 1] }), ['#333333', '#111111', '#222222']);
  assert.deepEqual(paletteColors('theme', { series, order: [0, 0, 1] }), series, 'an order that does not fit is ignored');
  assert.deepEqual(movePaletteColor(null, 3, 0, 2), [1, 2, 0]);
  assert.deepEqual(movePaletteColor([1, 2, 0], 3, 2, 0), [0, 1, 2]);
  const payload = { kind: 'histogram', xLabel: 'X', yLabel: 'Count', needsNumericX: true, xScaleType: 'linear', yScaleType: 'linear', layers: { bars: [{ x0: 0, x1: 1, y: 1 }] } };
  const one = chartBuilderSpec(Plot, { colors: { series } }, { ...payload, options: { palette: 'okabeIto', paletteOrder: [1, 0, 2, 3, 4, 5, 6] } });
  assert.equal(one.marks[0].options.fill, PALETTES.okabeIto[1], 'one colour is the first in the user order');
  const grouped = chartBuilderSpec(Plot, { colors: { series } }, { ...payload, groupField: 'g', layers: { groups: ['A', 'B'], bars: [{ x0: 0, x1: 1, y: 1, group: 'A' }] }, options: { palette: 'tableau' } });
  assert.deepEqual(grouped.color.range, PALETTES.tableau);
  const theme = chartBuilderSpec(Plot, { colors: { series } }, { ...payload, groupField: 'g', layers: { groups: ['A'], bars: [{ x0: 0, x1: 1, y: 1, group: 'A' }] }, options: {} });
  assert.equal(theme.color.range, undefined, 'the theme palette in its own order is left to PlotChart');
});

test('a gradient palette spreads its steps over few groups', async () => {
  const { paletteColors } = await import('../src/charts/palettes.js');
  const steps = paletteColors('gradient', { base: '#1d4ed8', background: '#ffffff' });
  const spec = chartBuilderSpec(Plot, { colors: { background: '#ffffff', categorical: '#1d4ed8' } }, {
    kind: 'bar', xLabel: 'X', yLabel: 'Count', needsNumericX: false, xScaleType: 'linear', yScaleType: 'linear', groupField: 'g',
    layers: { order: ['a'], groups: ['A', 'B'], bars: [{ x: 'a', group: 'A', y: 1, n: 1 }, { x: 'a', group: 'B', y: 2, n: 2 }] },
    options: { palette: 'gradient', gradientBase: '#1d4ed8' },
  });
  assert.deepEqual(spec.color.range, [steps[0], steps[steps.length - 1]]);
});

test('summary plot: centres as points, lines or bars, intervals with caps, groups side by side', () => {
  const layers = {
    categories: ['a', 'b'],
    groups: ['G1', 'G2'],
    cells: [{ x: 'a', group: 'G1', y: 2, lower: 1, upper: 3, n: 4 }, { x: 'b', group: 'G2', y: 4, lower: 3, upper: 5, n: 4 }],
    points: [],
  };
  const base = { kind: 'summary', xLabel: 'Cat', yLabel: 'Mean', needsNumericX: false, xScaleType: 'linear', yScaleType: 'linear', groupField: 'g', layers };
  const names = (options) => chartBuilderSpec(Plot, {}, { ...base, options }).marks.map((mark) => mark.mark);
  assert.deepEqual(names({ summaryElement: 'point' }), ['ruleX', 'ruleY', 'ruleY', 'dot']);
  assert.deepEqual(names({ summaryElement: 'line' }), ['line', 'ruleX', 'ruleY', 'ruleY', 'dot']);
  assert.deepEqual(names({ summaryElement: 'bar' }), ['rectY', 'ruleY', 'ruleX', 'ruleY', 'ruleY']);
  const spec = chartBuilderSpec(Plot, {}, { ...base, options: { dodge: 0.2 } });
  const dot = spec.marks.find((mark) => mark.mark === 'dot').options;
  assert.equal(dot.x(layers.cells[0]), -0.1, 'the first group sits left of its category');
  assert.equal(dot.x(layers.cells[1]), 1.1);
  assert.equal(spec.x.tickFormat(1), 'b');
  assert.deepEqual(spec.color.domain, ['G1', 'G2']);
});

test('horizontal bar, box and summary charts: marks turned, axes and settings swapped, category names on the left', () => {
  const bars = { order: ['a long category', 'b'], groups: [null], bars: [{ x: 'a long category', group: null, y: 2, n: 2, lower: 1, upper: 3 }, { x: 'b', group: null, y: 4, n: 4 }] };
  const base = { kind: 'bar', xLabel: 'Cat', yLabel: 'Count', needsNumericX: false, xScaleType: 'log', yScaleType: 'linear', layers: bars };
  // The settings keep the screen's meaning: the X-axis title, range and scale go to the horizontal (values) axis.
  const spec = chartBuilderSpec(Plot, {}, { ...base, options: { orientation: 'horizontal', barLabels: true, xLabel: 'Across', yLabel: 'Down', xMin: 0, xMax: 10 } });
  assert.deepEqual(spec.marks.map((mark) => mark.mark), ['barX', 'ruleY', 'text', 'ruleX']);
  assert.equal(spec.marks[0].options.y, 'x');
  assert.equal(spec.marks[0].options.x2, 'y');
  assert.equal(spec.marks[1].options.x1, 'lower', 'error bars across');
  assert.equal(spec.marks[2].options.dx, 8, 'value labels right of the bar');
  assert.equal(spec.marks[2].options.textAnchor, 'start');
  assert.equal(spec.x.label, 'Across');
  assert.equal(spec.x.type, 'log');
  assert.deepEqual(spec.x.domain, [0, 10]);
  assert.equal(spec.y.label, 'Down');
  assert.deepEqual(spec.y.domain, ['a long category', 'b']);
  assert.ok(spec.marginLeft > 58, 'room for the longest category name');
  const upright = chartBuilderSpec(Plot, {}, { ...base, options: { orientation: 'vertical' } });
  assert.equal(upright.marks[0].mark, 'barY');
  // A bar chart with groups side by side: the categories are the fy axis, on the left.
  const sideLayers = { order: ['a', 'b'], groups: ['G1', 'G2'], bars: [{ x: 'a', group: 'G1', y: 2, n: 2 }, { x: 'b', group: 'G2', y: 4, n: 4 }] };
  const side = chartBuilderSpec(Plot, {}, { ...base, groupField: 'g', layers: sideLayers, options: { orientation: 'horizontal' } });
  assert.equal(side.marks[0].options.fy, 'x');
  assert.equal(side.fy.axis, 'left');
  // Box and summary: groups from the top down, the whiskers and intervals across.
  const box = chartBuilderSpec(Plot, {}, { kind: 'box', xLabel: 'Group', yLabel: 'Score', needsNumericX: false, xScaleType: 'linear', yScaleType: 'linear', layers: { groups: ['A', 'B'], boxes: [{ group: 'A', lower: 1, q1: 2, median: 3, q3: 4, upper: 5 }], outliers: [] }, options: { orientation: 'horizontal' } });
  assert.deepEqual(box.marks.map((mark) => mark.mark).slice(0, 3), ['ruleY', 'rect', 'ruleX']);
  assert.equal(box.y.reverse, true);
  assert.equal(box.y.tickFormat(1), 'B');
  // Other chart types stay upright.
  const histogram = chartBuilderSpec(Plot, {}, { kind: 'histogram', xLabel: 'X', yLabel: 'Count', needsNumericX: true, xScaleType: 'linear', yScaleType: 'linear', layers: { bars: [{ x0: 0, x1: 1, y: 2 }] }, options: { orientation: 'horizontal' } });
  assert.equal(histogram.marks[0].mark, 'rectY');
});

test('the axis fields follow the orientation: a horizontal chart has a horizontal range and scale, no vertical ones', () => {
  const keys = (context, options) => chartOptionSections(context, { ...defaultChartOptions(), ...options }).flatMap((section) => section.fields.map((field) => field.key));
  const upright = keys({ kind: 'bar', numericX: false });
  assert.ok(upright.includes('orientation') && upright.includes('yMin') && !upright.includes('xMin'));
  const across = keys({ kind: 'bar', numericX: true, numericY: false }, { orientation: 'horizontal' });
  assert.ok(across.includes('xMin') && across.includes('xScale') && !across.includes('yMin') && !across.includes('yScale'));
  assert.equal(keys({ kind: 'scatter', numericX: true }).includes('orientation'), false);
});

test('legend position: below or on the right (one item per row) only when a legend is shown', () => {
  const base = { kind: 'scatter', xLabel: 'X', yLabel: 'Y', needsNumericX: true, xScaleType: 'linear', yScaleType: 'linear', xField: 'x', yField: 'y', groupField: 'g', layers: { valid: [{ x: 1, y: 2, g: 'a' }, { x: 2, y: 3, g: 'b' }] } };
  const spec = (options) => chartBuilderSpec(Plot, {}, { ...base, options });
  assert.equal(spec({}).legendPosition, undefined, 'above by default (Plot\'s own place)');
  assert.equal(spec({ legendPosition: 'bottom' }).legendPosition, 'bottom');
  const right = spec({ legendPosition: 'right' });
  assert.equal(right.legendPosition, 'right');
  assert.equal(right.color.columns, 1);
  assert.equal(spec({ legendPosition: 'right', legend: false }).legendPosition, undefined);
  assert.equal(chartBuilderSpec(Plot, {}, { ...base, groupField: undefined, options: { legendPosition: 'right' } }).legendPosition, undefined, 'no legend without groups');
});

test('point shape: one shape for the points, a line-only × drawn with the fill colour, or a shape for each group', () => {
  const base = { kind: 'scatter', xLabel: 'X', yLabel: 'Y', needsNumericX: true, xScaleType: 'linear', yScaleType: 'linear', xField: 'x', yField: 'y', groupField: 'g', layers: { valid: [{ x: 1, y: 2, g: 'a' }, { x: 2, y: 3, g: 'b' }] } };
  const dot = (options) => chartBuilderSpec(Plot, {}, { ...base, options }).marks.find((mark) => mark.mark === 'dot').options;
  assert.equal(dot({}).symbol, undefined, 'circles by default');
  assert.equal(dot({ pointShape: 'triangle' }).symbol, 'triangle');
  const times = dot({ pointShape: 'times', opacity: 0.5 });
  assert.equal(times.fill, 'none');
  assert.equal(times.stroke, 'g');
  assert.equal(times.strokeOpacity, 0.5);
  const byGroup = chartBuilderSpec(Plot, {}, { ...base, options: { shapeByGroup: true, legendPosition: 'right', colorMode: 'single' } });
  assert.equal(byGroup.marks.find((mark) => mark.mark === 'dot').options.symbol, 'g');
  assert.equal(byGroup.symbol.legend, true);
  assert.equal(byGroup.legendPosition, 'right', 'a shape legend alone can move too');
  assert.equal(byGroup.symbol.columns, 1);
  // Box plot points and summary centres take the shape too.
  const box = chartBuilderSpec(Plot, {}, { kind: 'box', xLabel: 'G', yLabel: 'Y', needsNumericX: false, xScaleType: 'linear', yScaleType: 'linear', layers: { groups: ['A'], boxes: [{ group: 'A', lower: 1, q1: 2, median: 3, q3: 4, upper: 5 }], outliers: [{ group: 'A', y: 9 }] }, options: { pointShape: 'square' } });
  assert.equal(box.marks.find((mark) => mark.mark === 'dot').options.symbol, 'square');
});

test('groups in density, ECDF and Q–Q charts: one curve, staircase or set of points per group, in the given order', () => {
  const base = { xLabel: 'X', yLabel: 'Y', needsNumericX: true, xScaleType: 'linear', yScaleType: 'linear', groupField: 'g' };
  const curve = [{ x: 0, y: 0.1, group: 'Low' }, { x: 1, y: 0.2, group: 'Low' }, { x: 0, y: 0.3, group: 'High' }, { x: 1, y: 0.1, group: 'High' }];
  const density = chartBuilderSpec(Plot, {}, { ...base, kind: 'density', layers: { curve, reference: curve, groups: ['Low', 'High'] } });
  assert.deepEqual(density.marks.map((mark) => mark.mark), ['areaY', 'line', 'line']);
  assert.equal(density.marks[1].options.z, 'group');
  assert.equal(density.marks[1].options.stroke, 'group');
  assert.equal(density.marks[2].options.strokeDasharray, '5,4', 'a normal reference per group');
  assert.deepEqual(density.color.domain, ['Low', 'High']);
  const single = chartBuilderSpec(Plot, {}, { ...base, kind: 'ecdf', layers: { steps: curve, groups: ['Low', 'High'] }, options: { colorMode: 'single' } });
  assert.equal(single.marks[0].options.z, 'group', 'groups still split the staircases with one colour');
  assert.equal(typeof single.marks[0].options.stroke, 'string');
  assert.notEqual(single.marks[0].options.stroke, 'group');
  const qq = chartBuilderSpec(Plot, {}, { ...base, kind: 'qq', layers: { points: curve, line: curve, groups: ['Low', 'High'] } });
  assert.equal(qq.marks[0].options.fill, 'group');
  assert.equal(qq.marks[1].options.z, 'group');
  // Without groups, as before.
  const plain = chartBuilderSpec(Plot, {}, { ...base, groupField: undefined, kind: 'density', layers: { curve } });
  assert.equal(plain.marks[1].options.z, undefined);
  // Scatter: the colour scale's domain is the groups' order (not the names' order).
  const scatter = chartBuilderSpec(Plot, {}, { ...base, kind: 'scatter', xField: 'x', yField: 'y', layers: { valid: [{ x: 1, y: 2, g: 'Low' }], groups: ['Low', 'Medium', 'High'] } });
  assert.deepEqual(scatter.color.domain, ['Low', 'Medium', 'High']);
});

test('box plot with an X column and groups: the groups side by side within each category, narrower boxes', () => {
  const box = (x, group) => ({ x, group, lower: 1, q1: 2, median: 3, q3: 4, upper: 5 });
  const layers = { categories: ['Low', 'High'], groups: ['C', 'T'], dodged: true, boxes: [box('Low', 'C'), box('Low', 'T'), box('High', 'C'), box('High', 'T')], outliers: [], points: [{ x: 'High', group: 'T', offset: 0.1, y: 3 }] };
  const spec = chartBuilderSpec(Plot, {}, { kind: 'box', xLabel: 'Severity', yLabel: 'Score', needsNumericX: false, xScaleType: 'linear', yScaleType: 'linear', groupField: 'g', layers, options: { boxPoints: 'all' } });
  const whiskers = spec.marks.find((mark) => mark.mark === 'ruleX').data.map((d) => d.xi);
  assert.deepEqual(whiskers.map((x) => Math.round(x * 100) / 100), [-0.2, 0.2, 0.8, 1.2]);
  const rect = spec.marks.find((mark) => mark.mark === 'rect').options;
  assert.ok(rect.x2({ xi: 0 }) - rect.x1({ xi: 0 }) < 0.6, 'narrower than an undodged box');
  const dots = spec.marks.find((mark) => mark.mark === 'dot').options;
  assert.ok(dots.x(layers.points[0]) > 1.2, 'a point beside its own box');
  assert.equal(spec.x.tickFormat(1), 'High');
  assert.deepEqual(spec.color.domain, ['C', 'T']);
  // An X column without groups: one box per category, one colour.
  const plain = chartBuilderSpec(Plot, {}, { kind: 'box', xLabel: 'Severity', yLabel: 'Score', needsNumericX: false, xScaleType: 'linear', yScaleType: 'linear', layers: { categories: ['Low', 'High'], groups: null, dodged: false, boxes: [box('Low', null), box('High', null)], outliers: [] } });
  assert.deepEqual(plain.marks.find((mark) => mark.mark === 'ruleX').data.map((d) => d.xi), [0, 1]);
  assert.equal(plain.color, undefined);
});

test('reference lines: across at a y value and up at an x value, with labels; in the screen\'s directions; not on categories', () => {
  const scatter = { kind: 'scatter', xLabel: 'X', yLabel: 'Y', needsNumericX: true, xScaleType: 'linear', yScaleType: 'linear', xField: 'x', yField: 'y', layers: { valid: [{ x: 1, y: 2 }] } };
  const marks = (data, options) => chartBuilderSpec(Plot, {}, { ...data, options }).marks.slice(-4).map((mark) => [mark.mark, mark.data]);
  assert.deepEqual(marks(scatter, { refY: 25, refYLabel: 'Target', refX: 3, refXLabel: 'Start' }), [['ruleY', [25]], ['text', [25]], ['ruleX', [3]], ['text', [3]]]);
  const label = chartBuilderSpec(Plot, {}, { ...scatter, options: { refY: 25, refYLabel: 'Target' } }).marks.at(-1).options;
  assert.equal(label.text(), 'Target');
  assert.equal(label.frameAnchor, 'right');
  const none = chartBuilderSpec(Plot, {}, { ...scatter, options: {} });
  assert.equal(none.marks.some((mark) => ['ruleX', 'ruleY'].includes(mark.mark) && Array.isArray(mark.data) && mark.data.length === 1 && typeof mark.data[0] === 'number'), false);
  // A log scale cannot show 0 or less.
  assert.equal(chartBuilderSpec(Plot, {}, { ...scatter, yScaleType: 'log', options: { refY: 0 } }).marks.length, 1);
  // A bar chart: the horizontal line is on the values; an x value is not drawn across the categories.
  const bars = { kind: 'bar', xLabel: 'C', yLabel: 'Count', needsNumericX: false, xScaleType: 'linear', yScaleType: 'linear', layers: { order: ['a'], groups: [null], bars: [{ x: 'a', group: null, y: 2, n: 2 }] } };
  const upright = chartBuilderSpec(Plot, {}, { ...bars, options: { refY: 5, refX: 1 } }).marks;
  assert.deepEqual(upright.filter((mark) => mark.data?.[0] === 5).map((mark) => mark.mark), ['ruleY']);
  assert.equal(upright.some((mark) => mark.data?.[0] === 1 && mark.mark === 'ruleX'), false);
  // Horizontal: the vertical line (an x value) is on the values, drawn up and down the screen.
  const across = chartBuilderSpec(Plot, {}, { ...bars, options: { orientation: 'horizontal', refX: 5, refY: 1 } }).marks;
  assert.deepEqual(across.filter((mark) => mark.data?.[0] === 5).map((mark) => mark.mark), ['ruleX']);
  assert.equal(across.some((mark) => mark.data?.[0] === 1), false);
});

test('saved image: the PNG resolution (1×, 2×, 3×) within the pixel limit', async () => {
  const { getPngExportDimensions, MAX_PNG_EXPORT_PIXELS } = await import('../src/services/chart-export.js');
  assert.deepEqual(getPngExportDimensions(800, 500), { width: 1600, height: 1000, scale: 2 }, '2× by default (as before)');
  assert.equal(getPngExportDimensions(800, 500, 1).width, 800);
  assert.equal(getPngExportDimensions(800, 500, 3).height, 1500);
  const huge = getPngExportDimensions(4000, 4000, 3);
  assert.ok(huge.width * huge.height <= MAX_PNG_EXPORT_PIXELS);
  assert.equal(defaultChartOptions().imageResolution, '2');
});
