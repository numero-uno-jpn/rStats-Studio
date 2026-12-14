<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import { loadRStats, loadRStatsArea, loadRStatsPlot } from '../services/rstats.js';
import { getPngExportDimensions } from '../services/chart-export.js';

const props = defineProps({
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
});
const host = ref(null);
const chartType = ref('histogram');
const xVariableId = ref('');
const yVariableId = ref('');
const groupVariableId = ref('');
const xScale = ref('linear');
const yScale = ref('linear');
const showTrend = ref(false);
const showNormalReference = ref(true);
const positiveLevel = ref('');
const rocDirection = ref('auto');
const acfType = ref('correlation');
const naAction = ref('fail');
const lagMax = ref('');
const chartSummary = ref('');
const chartError = ref('');
const chartStatus = ref('idle');
let renderVersion = 0;
let plotModule = null;
let rStatsPlotModule = null;
let rStatsTestModule = null;
let rStatsTimeseriesModule = null;

const t = computed(() => createTranslator(props.locale));
const numericVariables = computed(() => props.dataset.variables.filter((v) => ['number', 'integer'].includes(v.type) && v.role === 'continuous'));
const categoricalVariables = computed(() => props.dataset.variables.filter((v) => v.role !== 'id' && (['nominal', 'ordinal'].includes(v.role) || ['factor', 'text'].includes(v.type))));
const barVariables = computed(() => categoricalVariables.value.length ? categoricalVariables.value : props.dataset.variables.filter((v) => v.role !== 'id'));
const xVariable = computed(() => props.dataset.variables.find((v) => v.id === xVariableId.value));
const yVariable = computed(() => props.dataset.variables.find((v) => v.id === yVariableId.value));
const groupVariable = computed(() => props.dataset.variables.find((v) => v.id === groupVariableId.value));
const responseLevels = computed(() => {
  if (!xVariable.value) return [];
  return [...new Set(props.dataset.rows.map((row) => row[xVariable.value.name]).filter((value) => value !== null && value !== undefined && value !== '').map(String))].sort();
});

function initializeVariables() {
  const allowedX = chartType.value === 'bar' ? barVariables.value : chartType.value === 'roc' ? categoricalVariables.value : numericVariables.value;
  if (!allowedX.some((v) => v.id === xVariableId.value)) {
    xVariableId.value = allowedX[0]?.id || '';
  }
  if (!yVariableId.value || !numericVariables.value.some((v) => v.id === yVariableId.value)) {
    yVariableId.value = numericVariables.value[1]?.id || numericVariables.value[0]?.id || '';
  }
  if (chartType.value === 'roc' && responseLevels.value.length && !responseLevels.value.includes(positiveLevel.value)) {
    positiveLevel.value = responseLevels.value[responseLevels.value.length - 1];
  }
  if (groupVariableId.value && !categoricalVariables.value.some((v) => v.id === groupVariableId.value)) {
    groupVariableId.value = '';
  }
}

function validRows() {
  // Plot builders consume at most X, Y and grouping variables. Copying every
  // column for every row made chart updates scale with the full dataset width,
  // even when a histogram only needs one column.
  const names = [...new Set([
    xVariable.value?.name,
    yVariable.value?.name,
    groupVariable.value?.name,
  ].filter(Boolean))];
  return props.dataset.rows.map((row) => {
    const item = {};
    for (const name of names) {
      const value = row[name];
      item[name] = value === '' ? null : value;
    }
    return item;
  });
}

async function renderChart() {
  const version = ++renderVersion;
  if (!host.value) return;
  initializeVariables();
  chartError.value = '';
  chartSummary.value = '';
  chartStatus.value = 'loading';
  try {
    if (!plotModule) plotModule = await import('@observablehq/plot');
    if (version !== renderVersion || !host.value) return;
    const Plot = plotModule;
    const data = validRows();
    const width = Math.max(240, Math.floor(host.value.clientWidth || 640));
    let marks = [];
    let xLabel = xVariable.value?.label || xVariable.value?.name || '';
    let yLabel = yVariable.value?.label || yVariable.value?.name || '';
    let needsNumericX = false;
    let xScaleValues = [];
    let yScaleValues = [];
    if (chartType.value === 'histogram') {
      if (!xVariable.value || !['number', 'integer'].includes(xVariable.value.type)) throw new Error(t.value('chartNeedsNumericX'));
      needsNumericX = true;
      const values = data.map((row) => row[xVariable.value.name]).filter((value) => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value))).map(Number);
      if (!values.length) throw new Error(t.value('noNumeric'));
      xScaleValues = values;
      if (!rStatsPlotModule) rStatsPlotModule = await loadRStatsPlot();
      const histogram = rStatsPlotModule.histPlotData(values);
      marks = [Plot.rectY(histogram.layers.bars, { x1: 'x0', x2: 'x1', y: 'count' }), Plot.ruleY([0])];
      yScaleValues = histogram.layers.bars.map((bar) => Number(bar.count));
      yLabel = t.value('count');
    } else if (chartType.value === 'density' || chartType.value === 'ecdf' || chartType.value === 'qq') {
      if (!xVariable.value) throw new Error(t.value('chartNeedsNumericX'));
      const values = data.map((row) => row[xVariable.value.name]).filter((value) => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value))).map(Number);
      if (values.length < 2) throw new Error(t.value('chartNeedsTwoObservations'));
      xScaleValues = values;
      if (!rStatsPlotModule) rStatsPlotModule = await loadRStatsPlot();
      const plotData = chartType.value === 'density'
        ? rStatsPlotModule.densityPlotData(values)
        : chartType.value === 'ecdf'
          ? rStatsPlotModule.ecdfPlotData(values)
          : rStatsPlotModule.qqPlotData(values);
      if (chartType.value === 'density') {
        yScaleValues = plotData.layers.curve.map((point) => Number(point.y));
        marks = [Plot.areaY(plotData.layers.curve, { x: 'x', y: 'y', fill: 'currentColor', fillOpacity: 0.12 }), Plot.line(plotData.layers.curve, { x: 'x', y: 'y' })];
        if (showNormalReference.value) {
          const api = await loadRStats();
          const mean = api.core.mean(values);
          const sd = api.core.sd(values);
          if (Number.isFinite(mean) && Number.isFinite(sd) && sd > 0) {
            const reference = plotData.layers.curve.map((point) => ({ x: point.x, y: api.core.dnorm(point.x, { mean, sd }) }));
            yScaleValues.push(...reference.map((point) => point.y));
            marks.push(Plot.line(reference, { x: 'x', y: 'y', stroke: 'currentColor', strokeDasharray: '5,4', strokeOpacity: 0.7 }));
            chartSummary.value = t.value('normalReferenceDescription') + ' (mean = ' + mean.toPrecision(4) + ', SD = ' + sd.toPrecision(4) + ')';
          } else {
            chartSummary.value = t.value('normalReferenceUnavailable');
          }
        }
        yLabel = plotData.meta?.yLabel || t.value('density');
      } else if (chartType.value === 'ecdf') {
        yScaleValues = plotData.layers.steps.map((point) => Number(point.y));
        marks = [Plot.line(plotData.layers.steps, { x: 'x', y: 'y', curve: 'step-after' })];
        yLabel = plotData.meta?.yLabel || t.value('cumulativeProbability');
      } else {
        xScaleValues = plotData.layers.points.map((point) => Number(point.x));
        yScaleValues = plotData.layers.points.map((point) => Number(point.y));
        marks = [Plot.dot(plotData.layers.points, { x: 'x', y: 'y' }), Plot.line(plotData.layers.line, { x: 'x', y: 'y', stroke: 'currentColor' })];
        xLabel = t.value('theoreticalQuantile');
        yLabel = xVariable.value.label || xVariable.value.name;
      }
      needsNumericX = true;
    } else if (chartType.value === 'roc') {
      if (!xVariable.value || !yVariable.value) throw new Error(t.value('rocNeedsPredictor'));
      const observedLevels = responseLevels.value;
      if (observedLevels.length !== 2) throw new Error(t.value('rocNeedsBinaryOutcome'));
      if (!positiveLevel.value || !observedLevels.includes(positiveLevel.value)) throw new Error(t.value('rocNeedsBinaryOutcome'));
      const controlLevel = observedLevels.find((level) => level !== positiveLevel.value);
      const response = data.map((row) => row[xVariable.value.name] === null ? null : String(row[xVariable.value.name]));
      const predictor = data.map((row) => row[yVariable.value.name] === null ? NaN : Number(row[yVariable.value.name]));
      if (!rStatsTestModule) rStatsTestModule = await loadRStatsArea('tests');
      if (!rStatsPlotModule) rStatsPlotModule = await loadRStatsPlot();
      const fit = rStatsTestModule.roc(response, predictor, { levels: [controlLevel, positiveLevel.value], direction: rocDirection.value === 'higher' ? '<' : rocDirection.value === 'lower' ? '>' : 'auto' });
      const rocData = rStatsPlotModule.rocPlotData(fit);
      marks = [
        Plot.line(rocData.layers.diagonal, { x: 'x', y: 'y', stroke: 'currentColor', strokeOpacity: 0.45, strokeDasharray: '4,4' }),
        Plot.line(rocData.layers.curve, { x: 'x', y: 'y', stroke: 'currentColor', strokeWidth: 2 }),
        Plot.dot(rocData.layers.best, { x: 'x', y: 'y', fill: 'currentColor', r: 4 }),
      ];
      xLabel = t.value('falsePositiveRate');
      yLabel = t.value('sensitivity');
      xScaleValues = rocData.layers.curve.map((point) => Number(point.x));
      yScaleValues = rocData.layers.curve.map((point) => Number(point.y));
      chartSummary.value = t.value('auc') + ': ' + Number(rocData.meta.auc).toFixed(3);
    } else if (chartType.value === 'ccf') {
      if (!xVariable.value || !yVariable.value || xVariable.value.id === yVariable.value.id) throw new Error(t.value('chartNeedsTwoNumeric'));
      const xValues = data.map((row) => row[xVariable.value.name] === null ? NaN : Number(row[xVariable.value.name]));
      const yValues = data.map((row) => row[yVariable.value.name] === null ? NaN : Number(row[yVariable.value.name]));
      if (xValues.filter(Number.isFinite).length < 2 || yValues.filter(Number.isFinite).length < 2) throw new Error(t.value('chartNeedsTwoObservations'));
      const lagValue = Number(lagMax.value);
      const lagOption = Number.isInteger(lagValue) && lagValue > 0 ? { lagMax: lagValue } : {};
      if (!rStatsTimeseriesModule) rStatsTimeseriesModule = await loadRStatsArea('timeseries');
      if (!rStatsPlotModule) rStatsPlotModule = await loadRStatsPlot();
      const fit = rStatsTimeseriesModule.ccf(xValues, yValues, { type: acfType.value, naAction: naAction.value, ...lagOption });
      const correlationData = rStatsPlotModule.acfPlotData(fit);
      marks = [
        Plot.areaY(correlationData.layers.band, { x: 'lag', y1: 'lower', y2: 'upper', fill: 'currentColor', fillOpacity: 0.12 }),
        Plot.ruleX(correlationData.layers.bars, { x: 'lag', y1: 0, y2: 'acf', stroke: 'currentColor' }),
        Plot.ruleY([0]),
      ];
      xLabel = t.value('lag');
      yLabel = acfType.value === 'covariance' ? t.value('crossCovariance') : t.value('crossCorrelation');
      xScaleValues = correlationData.layers.bars.map((point) => Number(point.lag));
      yScaleValues = correlationData.layers.bars.map((point) => Number(point.acf)).concat(correlationData.layers.band.flatMap((point) => [Number(point.lower), Number(point.upper)]));
      needsNumericX = true;
      chartSummary.value = t.value('observationsUsed') + ': ' + fit.nUsed;
    } else if (chartType.value === 'acf' || chartType.value === 'pacf') {
      if (!xVariable.value) throw new Error(t.value('chartNeedsNumericX'));
      const values = data.map((row) => row[xVariable.value.name] === null ? NaN : Number(row[xVariable.value.name]));
      if (values.filter(Number.isFinite).length < 2) throw new Error(t.value('chartNeedsTwoObservations'));
      const lagValue = Number(lagMax.value);
      const lagOption = Number.isInteger(lagValue) && lagValue > 0 ? { lagMax: lagValue } : {};
      if (!rStatsTimeseriesModule) rStatsTimeseriesModule = await loadRStatsArea('timeseries');
      if (!rStatsPlotModule) rStatsPlotModule = await loadRStatsPlot();
      const fit = chartType.value === 'acf'
        ? rStatsTimeseriesModule.acf(values, { type: acfType.value, naAction: naAction.value, ...lagOption })
        : rStatsTimeseriesModule.pacf(values, { naAction: naAction.value, ...lagOption });
      const correlationData = rStatsPlotModule.acfPlotData(fit);
      marks = [
        Plot.areaY(correlationData.layers.band, { x: 'lag', y1: 'lower', y2: 'upper', fill: 'currentColor', fillOpacity: 0.12 }),
        Plot.ruleX(correlationData.layers.bars, { x: 'lag', y1: 0, y2: 'acf', stroke: 'currentColor' }),
        Plot.ruleY([0]),
      ];
      xLabel = correlationData.meta.xLabel;
      yLabel = chartType.value === 'acf' && acfType.value === 'covariance' ? t.value('autocovariance') : correlationData.meta.yLabel;
      xScaleValues = correlationData.layers.bars.map((point) => Number(point.lag));
      yScaleValues = correlationData.layers.bars.map((point) => Number(point.acf)).concat(correlationData.layers.band.flatMap((point) => [Number(point.lower), Number(point.upper)]));
      needsNumericX = true;
      chartSummary.value = t.value('observationsUsed') + ': ' + fit.nUsed;
    } else if (chartType.value === 'bar') {
      if (!xVariable.value) throw new Error(t.value('chartNeedsX'));
      marks = [Plot.barY(data.filter((row) => row[xVariable.value.name] !== null), Plot.groupX({ y: 'count' }, { x: xVariable.value.name, sort: { x: '-y' } }))];
      yLabel = t.value('count');
    } else if (chartType.value === 'box') {
      if (!yVariable.value) throw new Error(t.value('noNumeric'));
      const valid = data.filter((row) => Number.isFinite(Number(row[yVariable.value.name])) && row[yVariable.value.name] !== null);
      if (!valid.length) throw new Error(t.value('chartNeedsTwoObservations'));
      if (!rStatsPlotModule) rStatsPlotModule = await loadRStatsPlot();
      const observedGroups = groupVariable.value
        ? [...new Set(valid.map((row) => String(row[groupVariable.value.name])).filter((value) => value !== 'null' && value !== 'undefined' && value !== ''))]
        : [];
      const useGrouping = Boolean(groupVariable.value && observedGroups.length);
      const groups = useGrouping ? observedGroups : [t.value('allObservations')];
      const groupedValues = Object.fromEntries(groups.map((group) => [
        group,
        valid.filter((row) => useGrouping ? String(row[groupVariable.value.name]) === group : true).map((row) => Number(row[yVariable.value.name])),
      ]));
      const boxData = rStatsPlotModule.boxplotData(groupedValues);
      const boxes = boxData.layers.boxes;
      const outliers = boxData.layers.outliers;
      yScaleValues = boxes.flatMap((box) => [box.lower, box.q1, box.median, box.q3, box.upper]).concat(outliers.map((point) => point.y));
      marks = [
        Plot.ruleX(boxes, { x: 'group', y1: 'lower', y2: 'upper', stroke: 'currentColor' }),
        Plot.rectY(boxes, { x: 'group', y1: 'q1', y2: 'q3', fill: 'currentColor', fillOpacity: 0.14, inset: 10 }),
        Plot.tickY(boxes, { x: 'group', y: 'median', stroke: 'currentColor', strokeWidth: 2 }),
        Plot.dot(outliers, { x: 'group', y: 'y', fill: 'currentColor' }),
      ];
      xLabel = useGrouping ? (groupVariable.value.label || groupVariable.value.name) : t.value('allObservations');
    } else if (chartType.value === 'scatter') {
      if (!xVariable.value || !yVariable.value || xVariable.value.id === yVariable.value.id) throw new Error(t.value('chartNeedsTwoNumeric'));
      needsNumericX = true;
      const valid = data.filter((row) => Number.isFinite(Number(row[xVariable.value.name])) && Number.isFinite(Number(row[yVariable.value.name])) && row[xVariable.value.name] !== null && row[yVariable.value.name] !== null);
      xScaleValues = valid.map((row) => Number(row[xVariable.value.name]));
      yScaleValues = valid.map((row) => Number(row[yVariable.value.name]));
      const points = Plot.dot(valid, { x: xVariable.value.name, y: yVariable.value.name, ...(groupVariable.value ? { fill: groupVariable.value.name } : {}) });
      marks = [points];
      if (showTrend.value && valid.length >= 3) {
        if (!rStatsTestModule) rStatsTestModule = await loadRStatsArea('tests');
        if (!rStatsPlotModule) rStatsPlotModule = await loadRStatsPlot();
        const groups = groupVariable.value
          ? [...new Set(valid.map((row) => row[groupVariable.value.name]).filter((value) => value !== null && value !== undefined && value !== ''))]
          : [null];
        const bands = [];
        for (const group of groups) {
          const subset = groupVariable.value
            ? valid.filter((row) => row[groupVariable.value.name] === group)
            : valid;
          const xs = subset.map((row) => Number(row[xVariable.value.name]));
          const ys = subset.map((row) => Number(row[yVariable.value.name]));
          if (subset.length < 3 || new Set(xs).size < 2) continue;
          const fit = rStatsTestModule.lm(xs, ys);
          const min = Math.min(...xs);
          const max = Math.max(...xs);
          const grid = Array.from({ length: 80 }, (_, i) => min + (max - min) * i / 79);
          const band = rStatsPlotModule.predictionBandData(fit, grid).layers.band;
          bands.push(...band.map((point) => ({ ...point, ...(groupVariable.value ? { group } : {}) })));
        }
        if (bands.length) {
          marks = [
            Plot.areaY(bands, { x: 'x', y1: 'confLower', y2: 'confUpper', ...(groupVariable.value ? { z: 'group', fill: 'group' } : { fill: 'currentColor' }), fillOpacity: 0.14 }),
            Plot.line(bands, { x: 'x', y: 'fit', ...(groupVariable.value ? { z: 'group', stroke: 'group' } : { stroke: 'currentColor' }) }),
            points,
          ];
        }
      }
    } else if (chartType.value === 'line') {
      if (!xVariable.value || !yVariable.value || xVariable.value.id === yVariable.value.id) throw new Error(t.value('chartNeedsTwoNumeric'));
      needsNumericX = true;
      const valid = data.filter((row) => Number.isFinite(Number(row[xVariable.value.name])) && Number.isFinite(Number(row[yVariable.value.name])) && row[xVariable.value.name] !== null && row[yVariable.value.name] !== null);
      xScaleValues = valid.map((row) => Number(row[xVariable.value.name]));
      yScaleValues = valid.map((row) => Number(row[yVariable.value.name]));
      marks = [Plot.line(valid, { x: xVariable.value.name, y: yVariable.value.name, ...(groupVariable.value ? { z: groupVariable.value.name, stroke: groupVariable.value.name } : {}) }), Plot.dot(valid, { x: xVariable.value.name, y: yVariable.value.name, r: 2, ...(groupVariable.value ? { fill: groupVariable.value.name } : {}) })];
    }
    const validateScale = (values, scale, axis) => {
      if (scale === 'log' && values.some((value) => Number.isFinite(value) && value <= 0)) throw new Error(t.value('chartLogScalePositive').replace('{axis}', axis));
    };
    if (!['roc', 'acf', 'pacf', 'ccf'].includes(chartType.value)) {
      validateScale(xScaleValues, xScale.value, t.value('xAxis'));
      validateScale(yScaleValues, yScale.value, t.value('yAxis'));
    }
    if (version !== renderVersion || !host.value) return;
    const svg = Plot.plot({
      width,
      height: 330,
      marginLeft: 58,
      marginBottom: 52,
      grid: true,
      x: { label: xLabel, ...(needsNumericX ? { nice: true, type: ['roc', 'acf', 'pacf', 'ccf'].includes(chartType.value) ? 'linear' : xScale.value } : {}) },
      y: { label: yLabel, nice: true, type: ['roc', 'acf', 'pacf', 'ccf'].includes(chartType.value) ? 'linear' : yScale.value },
      marks,
    });
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', t.value('chartTitle') + ': ' + t.value(chartType.value === 'bar' ? 'barChart' : chartType.value === 'box' ? 'boxplot' : chartType.value === 'scatter' ? 'scatterplot' : chartType.value === 'line' ? 'lineChart' : chartType.value === 'density' ? 'densityPlot' : chartType.value === 'ecdf' ? 'ecdfPlot' : chartType.value === 'qq' ? 'qqPlot' : chartType.value === 'roc' ? 'rocPlot' : chartType.value === 'acf' ? 'acfPlot' : chartType.value === 'pacf' ? 'pacfPlot' : chartType.value === 'ccf' ? 'ccfPlot' : 'histogram'));
    host.value.replaceChildren(svg);
    chartStatus.value = 'ready';
  } catch (error) {
    if (version !== renderVersion) return;
    chartError.value = error.message || String(error);
    chartStatus.value = 'error';
    host.value?.replaceChildren();
  }
}

function serializeChartSvg(svg) {
  const clone = svg.cloneNode(true);
  const bounds = svg.getBoundingClientRect();
  const width = Math.max(1, Math.ceil(bounds.width || Number(svg.getAttribute('width')) || 640));
  const height = Math.max(1, Math.ceil(bounds.height || Number(svg.getAttribute('height')) || 330));
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  const styleProperties = [
    'color', 'font-family', 'font-size', 'font-weight', 'font-style', 'letter-spacing',
    'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin',
    'opacity', 'text-anchor', 'dominant-baseline', 'shape-rendering',
  ];
  const sourceNodes = [svg, ...svg.querySelectorAll('*')];
  const cloneNodes = [clone, ...clone.querySelectorAll('*')];
  sourceNodes.forEach((node, index) => {
    const computed = window.getComputedStyle(node);
    styleProperties.forEach((property) => {
      const value = computed.getPropertyValue(property);
      if (value) cloneNodes[index].style.setProperty(property, value);
    });
  });
  return { source: new XMLSerializer().serializeToString(clone), width, height };
}

function triggerChartDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadChart() {
  const svg = host.value?.querySelector('svg');
  if (!svg) return;
  const { source } = serializeChartSvg(svg);
  triggerChartDownload(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }), 'rstats-studio-chart.svg');
}

async function downloadChartPng() {
  const svg = host.value?.querySelector('svg');
  if (!svg) return;
  let svgUrl = '';
  try {
    const { source, width, height } = serializeChartSvg(svg);
    svgUrl = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }));
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error(t.value('chartPngExportError')));
      image.src = svgUrl;
    });
    const dimensions = getPngExportDimensions(width, height);
    const canvas = document.createElement('canvas');
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error(t.value('chartPngExportError'));
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw new Error(t.value('chartPngExportError'));
    triggerChartDownload(png, 'rstats-studio-chart.png');
  } catch (error) {
    chartError.value = error.message || t.value('chartPngExportError');
  } finally {
    if (svgUrl) URL.revokeObjectURL(svgUrl);
  }
}

watch(() => [props.dataset.revision, props.dataset.variables.map((v) => v.id + ':' + v.type + ':' + v.role).join('|'), chartType.value, xVariableId.value, yVariableId.value, groupVariableId.value, xScale.value, yScale.value, showTrend.value, showNormalReference.value, positiveLevel.value, rocDirection.value, acfType.value, naAction.value, lagMax.value, props.locale], renderChart);
function handleResize() { renderChart(); }
onMounted(() => { renderChart(); window.addEventListener('resize', handleResize); });
onBeforeUnmount(() => { window.removeEventListener('resize', handleResize); renderVersion += 1; host.value?.replaceChildren(); });
</script>

<template>
  <section class="chart-builder" aria-labelledby="chart-builder-title" :data-chart-status="chartStatus">
    <div class="chart-builder-heading">
      <div><span class="eyebrow">{{ t('workspace') }}</span><h2 id="chart-builder-title">{{ t('chartTitle') }}</h2></div>
      <div class="chart-export-actions">
        <button class="button button-secondary" :disabled="chartStatus !== 'ready'" @click="downloadChart">{{ t('downloadChart') }}</button>
        <button class="button button-secondary" :disabled="chartStatus !== 'ready'" @click="downloadChartPng">{{ t('downloadChartPng') }}</button>
      </div>
    </div>
    <div class="chart-controls">
      <label><span>{{ t('chartType') }}</span><select v-model="chartType"><option value="histogram">{{ t('histogram') }}</option><option value="density">{{ t('densityPlot') }}</option><option value="ecdf">{{ t('ecdfPlot') }}</option><option value="qq">{{ t('qqPlot') }}</option><option value="bar">{{ t('barChart') }}</option><option value="box">{{ t('boxplot') }}</option><option value="scatter">{{ t('scatterplot') }}</option><option value="line">{{ t('lineChart') }}</option><option value="roc">{{ t('rocPlot') }}</option><option value="acf">{{ t('acfPlot') }}</option><option value="pacf">{{ t('pacfPlot') }}</option><option value="ccf">{{ t('ccfPlot') }}</option></select></label>
      <label v-if="chartType !== 'box'"><span>{{ t(chartType === 'roc' ? 'rocOutcome' : chartType === 'ccf' ? 'seriesX' : ['acf','pacf'].includes(chartType) ? 'seriesVariable' : 'xAxis') }}</span><select v-model="xVariableId"><option v-for="v in (chartType === 'bar' ? barVariables : chartType === 'roc' ? categoricalVariables : numericVariables)" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></label>
      <label v-if="['scatter','line','box','roc','ccf'].includes(chartType)"><span>{{ t(chartType === 'roc' ? 'rocPredictor' : chartType === 'ccf' ? 'seriesY' : 'yAxis') }}</span><select v-model="yVariableId"><option v-for="v in numericVariables" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></label>
      <label v-if="['box', 'scatter', 'line'].includes(chartType)"><span>{{ t('groupBy') }}</span><select v-model="groupVariableId"><option value="">{{ t('none') }}</option><option v-for="v in categoricalVariables" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></label>
      <label v-if="['acf','pacf','ccf'].includes(chartType)"><span>{{ t('lagMax') }}</span><input v-model.number="lagMax" type="number" min="1" :max="Math.max(1, dataset.rows.length - 1)" :placeholder="t('automatic')"></label>
      <label v-if="['acf','ccf'].includes(chartType)"><span>{{ t(chartType === 'ccf' ? 'ccfType' : 'acfType') }}</span><select v-model="acfType"><option value="correlation">{{ t('correlation') }}</option><option value="covariance">{{ t(chartType === 'ccf' ? 'crossCovariance' : 'autocovariance') }}</option></select></label>
      <label v-if="['acf','pacf','ccf'].includes(chartType)"><span>{{ t('missingValues') }}</span><select v-model="naAction"><option value="fail">{{ t('missingFail') }}</option><option value="pass">{{ t('missingPairwise') }}</option></select></label>
      <label v-if="chartType === 'roc' && responseLevels.length"><span>{{ t('positiveClass') }}</span><select v-model="positiveLevel"><option v-for="level in responseLevels" :key="level" :value="level">{{ level }}</option></select></label>
      <label v-if="chartType === 'roc'"><span>{{ t('rocDirection') }}</span><select v-model="rocDirection"><option value="auto">{{ t('directionAuto') }}</option><option value="higher">{{ t('casesHigher') }}</option><option value="lower">{{ t('casesLower') }}</option></select></label>
      <label v-if="chartType === 'scatter'" class="chart-checkbox"><input v-model="showTrend" type="checkbox"> <span>{{ t('showLinearFit') }}</span></label>
      <label v-if="chartType === 'density'" class="chart-checkbox"><input v-model="showNormalReference" type="checkbox"> <span>{{ t('normalReferenceCurve') }}</span></label>
      <label v-if="!['bar', 'box', 'roc', 'acf', 'pacf', 'ccf'].includes(chartType)"><span>{{ t('xScale') }}</span><select v-model="xScale"><option value="linear">{{ t('scaleLinear') }}</option><option value="log">{{ t('scaleLog') }}</option><option value="sqrt">{{ t('scaleSqrt') }}</option><option value="symlog">{{ t('scaleSymlog') }}</option></select></label>
      <label v-if="!['roc','acf','pacf','ccf'].includes(chartType)"><span>{{ t('yScale') }}</span><select v-model="yScale"><option value="linear">{{ t('scaleLinear') }}</option><option value="log">{{ t('scaleLog') }}</option><option value="sqrt">{{ t('scaleSqrt') }}</option><option value="symlog">{{ t('scaleSymlog') }}</option></select></label>
    </div>
    <p v-if="chartSummary" class="chart-summary">{{ chartSummary }}</p>
    <div ref="host" class="chart-plot" :aria-busy="chartStatus==='loading'"></div>
    <p v-if="chartError" class="chart-error" role="alert">{{ chartError }}</p>
    <p v-else class="chart-hint">{{ ['acf','pacf','ccf'].includes(chartType) ? t('timeOrderHint') : t('chartHint') }}</p>
  </section>
</template>
