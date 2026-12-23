import { exampleChartOptions } from '../charts/chart-options.js';
import { chartKindText } from '../i18n/chart-kinds.js';
import { presetLabel } from './analysis-presets.js';

/**
 * Examples for each chart type ("Load example" in the chart tool), loaded by useAnalysisPresets like those of the
 * analyses and written in the same form (data/analysis-presets.js): data, `columns` (fields to override), settings.
 *
 * - kind: the chart type (charts/chart-types.js)
 * - settings: x, y and group (columns), those of the ROC curve and the correlograms (TOOL_SETTINGS), and any of
 *   charts/chart-options.js. What is not named here is at its default (exampleChartOptions). Leave out the looks
 *   (LOOK_OPTIONS): they stay as the user has them.
 * - without data: only the settings (the CONSORT diagram is drawn from typed numbers)
 * - textKey: a key of i18n/chart-kinds.js for the menu label; otherwise "<data name> — <columns>"
 */
const col = (column) => ({ column });
const penguins = { sample: 'palmer-penguins' };
const iris = { sample: 'iris' };
const students = { sample: 'student-performance' };
const made = (dataset) => ({ dataset });

export const chartExamples = [
  // Distributions
  { id: 'chart-histogram', kind: 'histogram', data: penguins, settings: { x: col('flipper_length_mm'), group: col('species'), arrangement: 'stack' } },
  { id: 'chart-density', kind: 'density', data: penguins, settings: { x: col('bill_length_mm'), group: col('species'), normalReference: false } },
  { id: 'chart-ecdf', kind: 'ecdf', data: penguins, settings: { x: col('body_mass_g'), group: col('sex') } },
  { id: 'chart-qq', kind: 'qq', data: iris, settings: { x: col('sepal.width') } },
  { id: 'chart-box', kind: 'box', data: penguins, settings: { x: col('species'), y: col('body_mass_g'), boxPoints: 'all' } },
  { id: 'chart-ridgeline', kind: 'ridgeline', data: iris, settings: { x: col('petal.length'), group: col('class') } },
  { id: 'chart-pyramid', kind: 'pyramid', data: made('town-population'), settings: { x: col('age'), group: col('sex'), y: col('people'), pyramidWidth: 5 } },
  { id: 'chart-histogram3d', kind: 'histogram3d', data: iris, settings: { x: col('petal.length'), group: col('class') } },
  // Comparisons
  { id: 'chart-summary', kind: 'summary', data: penguins, settings: { x: col('species'), y: col('body_mass_g'), group: col('sex') } },
  { id: 'chart-bar', kind: 'bar', data: penguins, settings: { x: col('island'), group: col('species'), barArrangement: 'stack' } },
  { id: 'chart-dumbbell', kind: 'dumbbell', data: made('clinic-control-rates'), settings: { x: col('controlled_before'), y: col('controlled_after'), labelBy: col('clinic') } },
  { id: 'chart-waterfall', kind: 'waterfall', data: made('tumour-response-trial'), settings: { x: col('tumour_before'), y: col('tumour_after'), labelBy: col('patient'), waterfallNames: 'axis' } },
  { id: 'chart-heatmap', kind: 'heatmap', data: students, settings: { x: col('reason'), group: col('Mjob'), y: col('G3') } },
  // Parts of a whole
  { id: 'chart-pie', kind: 'pie', data: penguins, settings: { x: col('species') } },
  { id: 'chart-pareto', kind: 'pareto', data: made('ward-incident-reports'), settings: { x: col('cause'), y: col('reports') } },
  { id: 'chart-treemap', kind: 'treemap', data: penguins, settings: { columns: [col('island'), col('species')] } },
  { id: 'chart-mosaic', kind: 'mosaic', data: students, settings: { x: col('reason'), group: col('school') } },
  { id: 'chart-funnel', kind: 'funnel', data: made('care-cascade'), settings: { x: col('step'), y: col('people') } },
  // Relations
  { id: 'chart-scatter', kind: 'scatter', data: penguins, settings: { x: col('flipper_length_mm'), y: col('body_mass_g'), group: col('species'), trend: true, fitByGroup: false } },
  { id: 'chart-bubble', kind: 'bubble', data: made('clinic-control-rates'), settings: { x: col('mean_age'), y: col('controlled_after'), sizeBy: col('patients'), group: col('region'), pointNames: col('clinic') } },
  { id: 'chart-line', kind: 'line', data: made('blood-pressure-follow-up'), settings: { x: col('month'), y: col('systolic'), group: col('arm'), lineRepeat: 'mean' } },
  { id: 'chart-contour', kind: 'contour', data: penguins, settings: { x: col('bill_length_mm'), y: col('bill_depth_mm') } },
  { id: 'chart-parallel', kind: 'parallel', data: iris, settings: { columns: [col('sepal.length'), col('sepal.width'), col('petal.length'), col('petal.width')], group: col('class') } },
  { id: 'chart-scatter3d', kind: 'scatter3d', data: iris, settings: { columns: [col('sepal.length'), col('sepal.width'), col('petal.length')], group: col('class') } },
  // Flows and overlaps
  { id: 'chart-sankey', kind: 'sankey', data: made('patient-pathways'), settings: { x: col('from'), group: col('to'), y: col('patients') } },
  { id: 'chart-alluvial', kind: 'alluvial', data: made('symptom-severity-visits'), settings: { columns: [col('start'), col('month_3'), col('month_6')], y: col('patients') } },
  { id: 'chart-chord', kind: 'chord', data: made('ward-transfers'), settings: { x: col('from'), group: col('to'), y: col('transfers') } },
  { id: 'chart-venn', kind: 'venn', data: students, settings: { columns: [col('internet'), col('famsup'), col('activities')], vennValue1: 'yes', vennValue2: 'yes', vennValue3: 'yes' } },
  // Medical research
  { id: 'chart-consort', kind: 'consort', textKey: 'example.consort', settings: {} },
  { id: 'chart-balance', kind: 'balance', data: made('treated-older-patients'), settings: { group: col('treatment'), columns: [col('age'), col('sex'), col('bmi'), col('diabetes'), col('systolic')] } },
  { id: 'chart-datecount', kind: 'datecount', data: made('outbreak-line-list'), settings: { x: col('onset'), group: col('classification') } },
  { id: 'chart-swimmer', kind: 'swimmer', data: made('tumour-response-trial'), settings: { x: col('months'), group: col('arm'), columns: [col('response'), col('progression')], labelBy: col('patient') } },
  // Time
  { id: 'chart-timeline', kind: 'timeline', data: made('daily-heat-visits'), settings: { x: col('date'), columns: [col('visits')], timeTrend: 'moving', timeWindow: 7 } },
  { id: 'chart-acf', kind: 'acf', data: made('daily-heat-visits'), settings: { x: col('temperature') } },
  { id: 'chart-pacf', kind: 'pacf', data: made('daily-heat-visits'), settings: { x: col('temperature') } },
  { id: 'chart-ccf', kind: 'ccf', data: made('daily-heat-visits'), settings: { x: col('temperature'), y: col('visits') } },
  // Diagnosis
  { id: 'chart-roc', kind: 'roc', data: { sample: 'breast-cancer-wisconsin-diagnostic' }, settings: { x: col('Diagnosis'), y: col('radius1'), positiveLevel: 'M' } },
];

export const chartExamplesFor = (kind) => chartExamples.filter((example) => example.kind === kind);

export const chartExampleLabel = (example, t, locale) => (example.textKey ? chartKindText(locale)(example.textKey) : presetLabel(example, t, locale));

/** The settings of the chart tool that are not in charts/chart-options.js, at their defaults. */
export const TOOL_SETTINGS = { positiveLevel: '', rocDirection: 'auto', acfType: 'correlation', naAction: 'fail', lagMax: '' };

/**
 * What the chart tool opens for an example: { kind, x, y, group, tool, options }.
 * @param settings the example's, with the columns' ids (resolvePresetSettings)
 * @param current the options of this chart type now (their looks are kept)
 */
export function chartExampleRequest({ kind }, { x = '', y = '', group = '', ...settings }, current) {
  const tool = Object.fromEntries(Object.entries(TOOL_SETTINGS).map(([key, value]) => [key, settings[key] ?? value]));
  const options = Object.fromEntries(Object.entries(settings).filter(([key]) => !(key in TOOL_SETTINGS)));
  return { kind, x, y, group, tool, options: exampleChartOptions(current, options) };
}
