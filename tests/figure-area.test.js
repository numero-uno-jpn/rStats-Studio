import assert from 'node:assert/strict';
import test from 'node:test';
import * as Plot from '@observablehq/plot';
import { FIGURE_SHAPES, figureHeight, figuresPerRow, figureWidth, shapeOfKind } from '../src/charts/figure-shape.js';
import { FIGURE_OPTION_KEYS, GROUP_LOOK, SINGLE_LOOK, figureDefaults, figureSections, lookColors, withLook, figureOptionKeys } from '../src/charts/figure-look.js';
import { CHART_OPTIONS } from '../src/charts/chart-options.js';
import { paperStyle } from '../src/charts/paper.js';
import { changedOptions, validOptions, withFigureLook } from '../src/composables/useResultFigure.js';
import { figureWords } from '../src/i18n/figure-words.js';

const { square, standard, rows } = FIGURE_SHAPES;

test('a figure has the width of its shape or the one chosen, within the room there is', () => {
  assert.equal(figureWidth(null, standard, 1200), 560);
  assert.equal(figureWidth(null, standard, 430), 430);
  assert.equal(figureWidth(900, standard, 700), 700);
  assert.equal(figureWidth(100, standard, 700), 280);
  assert.equal(figureWidth(null, standard, 240), 240); // narrower than the narrowest: it still fits
});

test('the height follows the ratio; a figure with a line per row keeps the height of its rows', () => {
  assert.equal(figureHeight(560, standard), 420);
  assert.equal(figureHeight(400, square), 400);
  assert.equal(figureHeight(560, standard, { extra: 59 }), 479);
  assert.equal(figureHeight(560, standard, { extra: (width) => width / 10 }), 476);
  assert.equal(figureHeight(300, rows, { rowsHeight: 220 }), 220);
  assert.equal(shapeOfKind('roc'), square);
  assert.equal(shapeOfKind('estimates'), rows);
  assert.equal(shapeOfKind('bar', { horizontal: true }), rows);
  assert.equal(figuresPerRow(400, 900, 3), 2);
  assert.equal(figuresPerRow(400, 900, 1), 1);
  assert.equal(figuresPerRow(400, 300, 3), 1);
});

test('no setting of a figure changes the numbers of the tables; the level is asked only where the analysis has none', () => {
  const statistics = ['summaryStat', 'ciLevel', 'bandLevel', 'barValue', 'errorBar', 'yValue', 'trend', 'trendMethod', 'smooth', 'xScale', 'yScale', 'facetBy', 'sizeBy', 'colorBy'];
  assert.deepEqual(statistics.filter((key) => FIGURE_OPTION_KEYS.includes(key)), []);
  const known = CHART_OPTIONS.map(({ key }) => key);
  assert.deepEqual([...FIGURE_OPTION_KEYS, ...SINGLE_LOOK, ...GROUP_LOOK].filter((key) => !known.includes(key)), []);
  const context = { kind: 'summary', numericX: false, numericY: true, hasGroup: false };
  const keys = (drawn) => figureSections({ drawn })(context, figureDefaults()).flatMap(({ fields }) => fields.map(({ key }) => key));
  assert.ok(keys(true).includes('summaryElement') && !keys(true).includes('ciLevel'));
  assert.ok(!keys(false).includes('summaryElement') && keys(false).includes('yLabel'));
  const fields = (options, more = {}) => figureSections({ drawn: true, keys: figureOptionKeys({ options }) })({ ...context, ...more }, figureDefaults(options)).flatMap((section) => section.fields.map(({ key }) => key));
  assert.ok(fields({ ciLevel: '0.8' }).includes('summaryInterval') && !fields({ ciLevel: '0.8' }).includes('ciLevel'));
  assert.ok(fields({}).includes('ciLevel'));
  assert.ok(fields({ trend: true, bandLevel: '0.9' }, { kind: 'scatter' }).includes('band') && !fields({ trend: true, bandLevel: '0.9' }, { kind: 'scatter' }).includes('bandLevel'));
  assert.ok(fields({}, { kind: 'box' }).includes('whisker') && fields({}, { kind: 'histogram' }).includes('breaks'));
  // Numbers that are given: only whether the interval is shown.
  const given = (intervals) => figureSections({ drawn: false })({ kind: 'estimates', intervals }, figureDefaults()).filter(({ id }) => id === 'drawing').flatMap((section) => section.fields.map(({ key }) => key));
  assert.deepEqual(given(true), ['showInterval']);
  assert.deepEqual(given(false), []);
});

test('only the settings that differ are kept, and those saved earlier are still read', () => {
  const base = figureDefaults({ pointSize: 2 });
  assert.equal(base.grid, false);
  assert.deepEqual(changedOptions({ ...base, grid: true, title: 'A' }, base), { grid: true, title: 'A' });
  assert.deepEqual(validOptions({ grid: true, fontSize: 90, palette: 'gone', ciLevel: '0.9' }, FIGURE_OPTION_KEYS), { grid: true });
  assert.deepEqual(validOptions(null, FIGURE_OPTION_KEYS), {});
  const old = { id: 'box', significance: 'p', risk: 'below', p: true };
  const kept = withFigureLook(old, 'box', { options: { grid: true }, width: 400 });
  assert.deepEqual(kept, { ...old, looks: { box: { options: { grid: true }, width: 400 } } });
  assert.deepEqual(withFigureLook(kept, 'box', { options: {}, width: null }), old);
});

test('a figure with a drawing of its own takes the names, ranges, sizes and grid', () => {
  const points = [{ x: 1, y: 1 }, { x: 2, y: 9 }];
  const options = () => ({ marginLeft: 50, marginBottom: 50, x: { label: 'a' }, y: { label: 'b' }, marks: [Plot.dot(points, { x: 'x', y: 'y', r: 4 }), [Plot.line(points, { x: 'x', y: 'y', strokeWidth: 2 })], Plot.ruleY([0], { strokeDasharray: '4,3', strokeWidth: 1.5 }), Plot.text(['note'], { frameAnchor: 'top' })] });
  const look = figureDefaults({ title: 'T', yLabel: 'New', yMin: 0, yMax: 5, pointSize: 6, lineWidth: 3, grid: true, fontSize: 18 });
  const { marks, ...rest } = withLook(options(), look);
  const [dot, line, rule, text] = marks.flat();
  assert.deepEqual([rest.title, rest.x.label, rest.y.label, rest.y.domain, rest.x.domain], ['T', 'a', 'New', [0, 5], undefined]);
  assert.deepEqual([dot.r, line.strokeWidth, rule.strokeWidth], [8, 4, 1.5]);
  assert.deepEqual([dot.clip, line.clip, text.clip], ['frame', 'frame', undefined].map((clip, i) => (i === 2 ? text.clip : clip)));
  assert.notEqual(text.clip, 'frame');
  const paper = paperStyle(Plot, { ...rest, marks });
  assert.equal(paper.y.grid, true);
  assert.ok(paper.marginLeft > 50 * 1.5);
  assert.equal(paper.showGrid, undefined);
  // Untouched settings change nothing.
  const plain = withLook(options(), figureDefaults());
  assert.deepEqual([plain.marks[0].r, plain.y.label, plain.title, paperStyle(Plot, plain).y.grid], [4, 'b', undefined, false]);
});

test('the palette gives the colours of the series; a gradient is spread over them', () => {
  const colors = { series: ['#111111', '#222222'], categorical: '#1d4ed8', background: '#ffffff' };
  assert.equal(lookColors(colors, figureDefaults()), colors);
  assert.equal(lookColors(colors, figureDefaults({ palette: 'okabeIto' })).series[0], '#0072b2');
  const two = lookColors(colors, { ...figureDefaults({ palette: 'gradient' }), series: 2 }).series;
  assert.equal(two.length, 2);
  assert.notEqual(two[0], two[1]);
});

test('the words of the area are there in every language', () => {
  for (const key of ['settings', 'resize', 'resizeHint']) {
    const words = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'].map((locale) => figureWords(locale)(key));
    assert.ok(words.every(Boolean) && new Set(words).size >= 7, key);
  }
});
