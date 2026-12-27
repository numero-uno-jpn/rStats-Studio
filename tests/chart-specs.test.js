import test from 'node:test';
import assert from 'node:assert/strict';
import { blandAltmanSpec } from '../src/charts/bland-altman.js';
import { legendRoom, survivalSpec } from '../src/charts/survival.js';
import { leverageSpec, qqSpec, residualsFittedSpec, scaleLocationSpec } from '../src/charts/analysis-diagnostics.js';
import { correspondenceMapSpec, screePlotSpec } from '../src/charts/correspondence-analysis.js';
import { ratioText, ratioTicks } from '../src/charts/ratio-axis.js';
import { coxphZphSpec } from '../src/charts/coxph-zph.js';
import { emmInteractionSpec, emmMeansSpec } from '../src/charts/emm.js';
import { glmCalibrationSpec, glmResidualSpec } from '../src/charts/glm.js';
import { labbeSpec } from '../src/charts/labbe.js';
import { ldaScoresSpec } from '../src/charts/lda.js';
import { linearRegressionCalibrationSpec } from '../src/charts/linear-regression.js';
import { mdsConfigurationSpec } from '../src/charts/mds.js';
import { metaAnalysisForestSpec, metaAnalysisFunnelSpec } from '../src/charts/meta-analysis.js';
import { multivariateClusterSpec, multivariateKmeansSpec, multivariatePcaSpec, multivariateSilhouetteSpec } from '../src/charts/multivariate.js';
import { networkGraphSpec } from '../src/charts/network-meta.js';
import { ordinalProbabilitiesSpec } from '../src/charts/ordinal-regression.js';
import { qualityControlSpec } from '../src/charts/quality-control.js';
import { chartBuilderSpec } from '../src/charts/chart-builder.js';
import { fewTicks, wholeTicks } from '../src/charts/time-series.js';

// A stand-in for Observable Plot: each mark records its name, data and options.
const Plot = new Proxy({}, { get: (_, name) => (data, options) => ({ mark: name, data, options }) });
const context = { width: 640, height: 360 };
const hasFixedColour = (value) => /#[0-9a-f]{3,8}\b|rgb\(/i.test(JSON.stringify(value, (key, v) => (typeof v === 'function' ? undefined : v)));

test('chart specs leave colours to PlotChart (no fixed colours)', () => {
  const ba = blandAltmanSpec(Plot, context, {
    points: [{ x: 1, y: 0.1, index: 1 }],
    lines: [{ label: 'Mean difference', value: 0, mean: true }, { label: 'Upper limit', value: 1, mean: false }],
    labels: { x: 'Mean', y: 'Difference', pair: 'Pair' },
  });
  const km = survivalSpec(Plot, context, {
    steps: [{ group: 'A', x: 0, y: 1, ymin: 1, ymax: 1 }], censor: [], groups: ['A', 'B'], showBand: true, unitDomain: true,
    labels: { x: 'Time', y: 'Survival', censored: 'Censored' },
  });
  const diagnosticsLabels = { x: 'Fitted', y: 'Residual', row: 'Row' };
  const diagnosticsData = { points: [{ x: 1, y: 0.1, row: 1 }], smooth: [{ x: 1, y: 0 }], contours: [{ x: 1, y: 0, level: 0.5, side: 'upper' }], labels: diagnosticsLabels };
  const diagnostics = [
    residualsFittedSpec(Plot, context, diagnosticsData),
    qqSpec(Plot, context, diagnosticsData),
    scaleLocationSpec(Plot, context, diagnosticsData),
    leverageSpec(Plot, context, diagnosticsData),
  ];
  const correspondence = [
    correspondenceMapSpec(Plot, context, {
      rows: [{ x: 1, y: 0.2, label: 'A', side: 'Row' }], columns: [{ x: -1, y: 0.1, label: 'B', side: 'Column' }],
      points: [{ x: 1, y: 0.2, label: 'A', side: 'Row' }, { x: -1, y: 0.1, label: 'B', side: 'Column' }],
      two: true, labels: { x: 'Dim 1', y: 'Dim 2', row: 'Row', column: 'Column', map: 'Map' },
    }),
    screePlotSpec(Plot, context, { bars: [{ dimension: 'Dim 1', inertia: 0.4, percent: 60 }], labels: { x: 'Dimension', y: 'Inertia' } }),
  ];
  const coxphZph = coxphZphSpec(Plot, context, {
    points: [{ time: 1, residual: 0.1, term: 'age', residualLabel: '0.100' }],
    labels: { x: 'Transformed time', y: 'Scaled residual' },
  });
  const emm = [
    emmMeansSpec(Plot, context, { rows: [{ 'pri.fac': 'A', 'the.emmean': 1, 'lower.CL': 0.5, 'upper.CL': 1.5, estimateLabel: '1.000' }], labels: { x: 'Estimated mean' } }),
    emmInteractionSpec(Plot, context, { lines: [{ xvar: 1, yvar: 2, tvar: 'A', yvarLabel: '2.000' }], showLegend: true, labels: { x: 'Factor', y: 'Estimate' } }),
  ];
  const glm = [
    glmCalibrationSpec(Plot, context, { points: [{ x: 1, y: 1, row: 1 }], smooth: [], reference: [{ x: 0, y: 0 }, { x: 1, y: 1 }], labels: { x: 'Fitted', y: 'Observed', row: 'Row' } }),
    glmResidualSpec(Plot, context, { points: [{ fitted: 1, residual: 0.1, row: 1 }], labels: { x: 'Fitted', y: 'Residual', row: 'Row' } }),
  ];
  const labbe = labbeSpec(Plot, context, {
    studies: [{ x: 0.2, y: 0.3, size: 5, label: 'Trial 1', xLabel: '0.2', yLabel: '0.3' }],
    identity: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
    pooled: [{ x: 0, y: 0.1, group: 'Pooled estimate' }, { x: 1, y: 0.6, group: 'Pooled estimate' }],
    labels: { x: 'Group 1', y: 'Group 2', pooled: 'Pooled estimate' },
  });
  const lda = ldaScoresSpec(Plot, context, { rows: [{ x: 1, y: 0.5, group: 'A', label: 'Row 1', predicted: 'A' }], two: true, labels: { x: 'LD1', y: 'LD2', group: 'Class' } });
  const linearRegression = [
    linearRegressionCalibrationSpec(Plot, context, { points: [{ x: 1, y: 1, row: 1 }], smooth: [], reference: [{ x: 0, y: 0 }, { x: 1, y: 1 }], labels: { x: 'Fitted', y: 'Observed', row: 'Row' } }),
  ];
  const mds = mdsConfigurationSpec(Plot, context, { rows: [{ x: 1, y: 0.5, label: 'A' }], two: true, labels: { x: 'Dim 1', y: 'Dim 2' } });
  const metaAnalysis = [
    metaAnalysisForestSpec(Plot, context, {
      studies: [{ y: 1, estimate: 0.5, lower: 0.1, upper: 0.9, label: 'Trial 1', estimateLabel: '0.500' }],
      pooled: [{ y: 0, estimate: 0.4, lower: 0.2, upper: 0.6, type: 'random', typeLabel: 'Random effects' }],
      exponentiate: false, labels: { x: 'Effect' },
    }),
    metaAnalysisFunnelSpec(Plot, context, {
      region: [{ xmin: -1, xmax: 1, y: 0 }], reference: 0, points: [{ x: 0.2, y: 0.1 }], labels: { x: 'Effect', y: 'SE', study: 'Study' },
    }),
  ];
  const multivariate = [
    multivariatePcaSpec(Plot, context, {
      observations: [{ x: 1, y: 0.5, index: 1 }], variables: [{ x: 0.5, y: 0.2, variable: 'v1', group: 'Variables' }],
      labels: { x: 'PC1', y: 'PC2', observations: 'Observations', variables: 'Variables' },
    }),
    multivariateKmeansSpec(Plot, context, {
      observations: [{ x: 1, y: 1, cluster: '1', titleLabel: 'Row 1 · Cluster 1' }],
      centers: [{ x: 1, y: 1, cluster: '1', titleLabel: 'Cluster 1 center', mark: 'C1' }],
      labels: { x: 'x', y: 'y', cluster: 'Cluster' },
    }),
    multivariateClusterSpec(Plot, context, { segments: [{ x1: 0, y1: 0, x2: 1, y2: 1 }], leaves: [{ x: 1, y: 0, label: 'A' }], labels: { observations: 'Observations', height: 'Height' } }),
    multivariateSilhouetteSpec(Plot, context, { widths: [{ observation: 1, width: 0.3, cluster: '1', titleLabel: 'Observations 1: 0.300' }], labels: { observations: 'Observations', silhouette: 'Silhouette width' } }),
  ];
  const networkMeta = networkGraphSpec(Plot, context, {
    nodes: [{ x: 0, y: 0, label: 'A' }, { x: 1, y: 1, label: 'B' }],
    edges: [{ x1: 0, y1: 0, x2: 1, y2: 1, from: 'A', to: 'B', studies: 3 }],
    labels: { studies: 'studies' },
  });
  const ordinal = ordinalProbabilitiesSpec(Plot, context, { curves: [{ x: 1, prob: 0.5, category: 'low', probLabel: '0.500' }], numeric: true, labels: { x: 'Predictor', y: 'Probability', category: 'Category' } });
  const qualityControl = [
    qualityControlSpec(Plot, context, { chartType: 'shewhart', layers: { limits: [{ x: 1, ucl: 2, center: 1, lcl: 0 }], points: [{ x: 1, y: 1, status: 'in', phase: '1', label: 'p1' }] }, labels: { x: 'Observation', y: 'Statistic' } }),
    qualityControlSpec(Plot, context, { chartType: 'cusum', layers: { boundaries: [{ y: 1 }], sums: [{ x: 1, y: 0.5, side: 'upper', violation: false }] }, labels: { x: 'Observation', y: 'Statistic' } }),
    qualityControlSpec(Plot, context, { chartType: 'ewma', layers: { smooth: [{ x: 1, ucl: 2, lcl: 0, y: 1 }], center: [{ y: 1 }], points: [{ x: 1, y: 1, phase: '1' }] }, labels: { x: 'Observation', y: 'Statistic' } }),
  ];
  const chartBuilder = [
    chartBuilderSpec(Plot, context, { kind: 'histogram', xLabel: 'x', yLabel: 'Count', needsNumericX: true, xScaleType: 'linear', yScaleType: 'linear', layers: { bars: [{ x0: 0, x1: 1, count: 3 }] } }),
    chartBuilderSpec(Plot, context, { kind: 'scatter', xLabel: 'x', yLabel: 'y', needsNumericX: true, xScaleType: 'linear', yScaleType: 'linear', xField: 'x', yField: 'y', groupField: 'g', layers: { valid: [{ x: 1, y: 2, g: 'A' }] } }),
    chartBuilderSpec(Plot, context, { kind: 'bar', xLabel: 'x', yLabel: 'Count', needsNumericX: false, xScaleType: 'linear', yScaleType: 'linear', layers: { bars: [{ x: 'A', group: null, y: 1, n: 1 }], order: ['A'], groups: [null] } }),
  ];
  for (const spec of [ba, km, ...diagnostics, ...correspondence, coxphZph, ...emm, ...glm, labbe, lda, ...linearRegression, mds, ...metaAnalysis, ...multivariate, networkMeta, ordinal, ...qualityControl, ...chartBuilder]) {
    assert.equal(hasFixedColour(spec), false);
    assert.equal(spec.color?.range, undefined, 'the series colours come from the theme');
  }
});

test('regression diagnostics: the row title uses the translated label', () => {
  const spec = residualsFittedSpec(Plot, context, {
    points: [{ x: 1, y: 0.1, row: 3 }], smooth: [], labels: { x: 'Fitted', y: 'Residual', row: 'Row' },
  });
  const dot = spec.marks.find((mark) => mark.mark === 'dot');
  assert.equal(dot.options.title({ row: 3 }), 'Row 3');
});

test('Bland–Altman: limit lines dashed, the mean difference solid, each with its name and value', () => {
  const spec = blandAltmanSpec(Plot, context, {
    points: [], lines: [{ label: 'Mean difference', value: 0, mean: true }, { label: 'Lower limit', value: -1, mean: false }],
    labels: { x: 'Mean', y: 'Difference', pair: 'Pair' },
  });
  const [mean, limits] = spec.marks.filter((mark) => mark.mark === 'ruleY');
  assert.deepEqual([mean.data.map(({ label }) => label), mean.options.strokeDasharray], [['Mean difference'], undefined]);
  assert.deepEqual([limits.data.map(({ label }) => label), limits.options.strokeDasharray], [['Lower limit'], '5,4']);
  const [names, values] = spec.marks.filter((mark) => mark.mark === 'text');
  assert.deepEqual([names.data.map(names.options.text), values.options.text], [['Mean difference', 'Lower limit'], 'text']);
  // In a narrow figure a long name is cut and kept in full as its title.
  const narrow = blandAltmanSpec(Plot, { ...context, width: 354 }, { points: [], lines: [{ label: 'A very long name of the lower limit of agreement', value: 0, text: '0' }], labels: {} });
  const cut = narrow.marks.find((mark) => mark.mark === 'text');
  assert.match(cut.options.text(cut.data[0]), /^A very.*…$/);
  assert.equal(cut.options.title, 'label');
  assert.ok(narrow.marginRight < 200);
});

test('survival: the confidence band and the 0–1 axis follow the options', () => {
  const base = { steps: [], censor: [], groups: ['A'], labels: { x: 'Time', y: 'Y', censored: 'Censored' } };
  const withBand = survivalSpec(Plot, context, { ...base, showBand: true, unitDomain: true });
  const without = survivalSpec(Plot, context, { ...base, showBand: false, unitDomain: false });
  assert.equal(withBand.marks[0].mark, 'areaY');
  assert.deepEqual(withBand.y.domain, [0, 1]);
  assert.ok(!without.marks.some((mark) => mark.mark === 'areaY'));
  assert.equal(without.y.domain, undefined);
  const two = survivalSpec(Plot, context, { ...base, steps: [{ group: 'A', x: 0, y: 1 }, { group: 'B', x: 0, y: 1 }], groups: ['A', 'B'], showBand: false, unitDomain: true });
  assert.ok(two.marginTop > withBand.marginTop, 'the legend of two groups stands above; one group has none');
  assert.deepEqual(two.marks.filter((mark) => mark.mark === 'line').map((mark) => mark.options.strokeDasharray), [undefined, '7,3', undefined], 'the groups differ in the kind of line too');
});

test('survival: the figure grows by the rows of its legend after the first', () => {
  const names = ['I, cause death', 'II, cause death', 'III, cause death', 'I, cause relapse'];
  assert.equal(legendRoom(names, { width: 1200, title: 'stage' }), 0);
  assert.equal(legendRoom(names.slice(0, 1), { width: 60, title: 'stage' }), 0);
  assert.equal(legendRoom(names, { width: 260, title: 'stage' }), 3 * 18);
});

test('spectrum charts: no fixed colours; log scale drops non-positive densities', async () => {
  const { spectrumCumulativeSpec, spectrumDensitySpec, spectrumPairSpec } = await import('../src/charts/spectrum.js');
  const density = spectrumDensitySpec(Plot, context, { rows: [{ series: 'A', freq: 0.1, spec: 2 }, { series: 'A', freq: 0.2, spec: 0 }], logY: true, labels: { x: 'Frequency', y: 'Density' } });
  const pair = spectrumPairSpec(Plot, context, { rows: [{ freq: 0.1, value: 0.5 }], domain: [0, 1], labels: { x: 'Frequency', y: 'Coherence' } });
  const cumulative = spectrumCumulativeSpec(Plot, context, { rows: [{ freq: 0, cum: 0 }], band: [{ x1: 0, y1: 0.1, x2: 0.5, y2: 1 }], labels: { x: 'Frequency', y: 'Cumulative' } });
  for (const spec of [density, pair, cumulative]) assert.equal(hasFixedColour(spec), false);
  assert.equal(density.y.type, 'log');
  assert.equal(density.marks[0].data.length, 1);
});

test('column details charts: normal curves are optional; no fixed colours; categories keep their order', async () => {
  const { boxPointsSpec, categoryCountsSpec, ecdfNormalSpec, histogramNormalSpec, normalQqSpec } = await import('../src/charts/variable-distribution.js');
  const colored = { ...context, colors: { series: ['var(--a)', 'var(--b)'] } };
  const bars = [{ x0: 0, x1: 1, count: 2 }, { x0: 1, x1: 2, count: 3 }];
  const normal = [{ x: 0, y: 1 }, { x: 2, y: 1 }];
  const withNormal = histogramNormalSpec(Plot, colored, { bars, normal, xLabel: 'x', yLabel: 'n' });
  const withoutNormal = histogramNormalSpec(Plot, colored, { bars, normal: null, xLabel: 'x', yLabel: 'n' });
  assert.equal(withNormal.marks.filter((mark) => mark.mark === 'line').length, 1);
  assert.equal(withoutNormal.marks.filter((mark) => mark.mark === 'line').length, 0);
  assert.equal(withNormal.marks.find((mark) => mark.mark === 'line').options.stroke, 'var(--b)', 'the normal curve takes the theme colour');
  const ecdf = ecdfNormalSpec(Plot, colored, { steps: [{ x: 0, y: 0.5 }], normal: null, xLabel: 'x', yLabel: 'F' });
  assert.deepEqual(ecdf.y.domain, [0, 1]);
  const qq = normalQqSpec(Plot, colored, { points: [{ x: 0, y: 1 }], line: normal, xLabel: 'z', yLabel: 'x' });
  const box = boxPointsSpec(Plot, colored, { box: { lower: 0, q1: 1, median: 2, q3: 3, upper: 4 }, outliers: [9], points: [{ value: 1, offset: 0.2 }], mean: 2, sd: 1, xLabel: 'x' });
  const counts = categoryCountsSpec(Plot, colored, { rows: [{ level: 'High', count: 3 }, { level: 'Low', count: 5 }], xLabel: 'Severity', yLabel: 'n' });
  assert.deepEqual(counts.x.domain, ['High', 'Low']);
  for (const spec of [withNormal, ecdf, qq, box, counts]) assert.equal(hasFixedColour(spec), false);
});

test('ticks of hazard ratios are plain decimals, all of them over a narrow range', () => {
  assert.deepEqual([0.86, 0.9, 1, 0.1 + 0.2].map(ratioText), ['0.86', '0.9', '1', '0.3']);
  assert.deepEqual(ratioTicks([0.77, 1.11]), [0.8, 0.85, 0.9, 0.95, 1, 1.05, 1.1]);
  assert.deepEqual(ratioTicks([0.18, 22]), [0.2, 0.5, 1, 2, 5, 10, 20]);
  assert.ok(ratioTicks([1e-9, 1e9]).length <= 10);
});

test('time series ticks are round, inside the range and never alone', () => {
  assert.deepEqual(fewTicks(-4.5, 4.6), [-4, -2, 0, 2, 4]);
  assert.deepEqual(fewTicks(68, 108), [70, 80, 90, 100]);
  assert.deepEqual(fewTicks(3, 3), [3]);
  for (const [low, high] of [[0.013, 0.94], [-1234, 987], [83.2, 95.1], [1e-7, 3e-7]]) {
    const ticks = fewTicks(low, high);
    assert.ok(ticks.length >= 2 && ticks.length <= 5, `${low}..${high}: ${ticks}`);
    assert.ok(ticks.every((value) => value >= low && value <= high));
  }
  assert.deepEqual(wholeTicks(4), [1, 2, 3, 4]);
  assert.deepEqual(wholeTicks(15), [2, 4, 6, 8, 10, 12, 14]);
});
