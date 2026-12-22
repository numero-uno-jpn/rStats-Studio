// Purpose "how well does a test find a disease": sensitivity and specificity of a test with two results, the ROC curve of
// a test with numbers, and DeLong's comparison of two such tests in the same people. The true answer comes first.
import { orderedLevels } from '../data-definitions.js';
import { quoteColumnName } from '../row-filter.js';
import { T, choice, columnOf, columnsOf, isBlank, isNumeric, nameOf, sampleOf, unitStep, valuesOf } from './flow.js';

const complete = (rows, columns) => rows.filter((row) => columns.every((column) => !isBlank(row[column.name])));
const quoted = (value) => (value.includes('"') ? `'${value}'` : `"${value}"`);
const percent = (value) => Number((100 * value).toFixed(1));
const FEW = 30;

export const diagnosticFlow = {
  id: 'diagnostic',
  scales: ['markers'],
  noCodes: true,
  words: true,
  keys: ['truth', 'disease', 'markers', 'unit', 'sampling', 'positive', 'direction', 'direction2'],
  after: { truth: ['disease', 'markers', 'positive', 'direction', 'direction2'], disease: ['direction', 'direction2'], markers: ['positive', 'direction', 'direction2'], unit: [], sampling: [], positive: [], direction: [], direction2: [] },
  steps({ dataset, answers, rs }) {
    const steps = [{
      id: 'truth', title: T('diagnosticTruthTitle'),
      items: [{ type: 'column', key: 'truth', legend: T('diagnosticTruthQuestion'), options: columnsOf(dataset, ['binary']), empty: T('diagnosticNoTruth') }, { type: 'note', text: T('diagnosticTruthHelp') }],
    }];
    const truth = columnOf(dataset, answers.truth);
    if (!truth) return steps;
    const stop = (text, more = {}) => [...steps, { id: 'stop', items: [{ type: 'note', text }], ...more }];
    const known = valuesOf(dataset, truth).filter((value) => !isBlank(value)).map(String);
    const levels = orderedLevels(truth, known);
    steps.push({
      id: 'disease', title: nameOf(truth), items: [choice('disease', T('diagnosticDiseaseQuestion'), levels.map((level) => ({ value: level, label: level })))],
      data: { type: 'table', head: ['n (%)'], rows: levels.map((level) => { const count = known.filter((value) => value === level).length; return { label: level, cells: [{ count, percent: (100 * count) / known.length }] }; }) },
    });
    if (!levels.includes(answers.disease)) return steps;
    const disease = answers.disease;
    const healthy = levels.find((level) => level !== disease);

    const choices = columnsOf(dataset, ['continuous', 'ordinal', 'binary']).filter(({ variable }) => variable.id !== truth.id);
    const markers = choices.filter(({ variable }) => answers.markers?.includes(variable.id));
    steps.push({
      id: 'markers', title: T('diagnosticMarkersTitle'),
      items: [
        { type: 'several', key: 'markers', legend: T('diagnosticMarkersQuestion'), options: choices.map((item) => item.variable), empty: T('diagnosticNoMarkers') }, { type: 'note', text: T('diagnosticMarkersHelp') },
        ...(markers.length > 2 ? [{ type: 'seen', status: true, warning: true, lines: [T('diagnosticTwoOnly')] }] : []),
      ],
    });
    if (!markers.length || markers.length > 2) return steps;
    const columns = markers.map((item) => item.variable);
    const alone = columns.map((column) => ({ label: T('diagnosticOnly', { name: nameOf(column) }), purpose: 'diagnostic', answers: { ...answers, markers: [column.id] } }));
    const words = markers.find((item) => item.kind === 'ordinal' && !isNumeric(item.variable))?.variable;
    if (words) {
      const order = orderedLevels(words, valuesOf(dataset, words));
      const expression = order.slice(0, -1).reduceRight((rest, level, i) => `ifelse(${quoteColumnName(words.name)} == ${quoted(level)}, ${i + 1}, ${rest})`, String(order.length));
      return stop(T('diagnosticStopWords', { name: nameOf(words), expression }));
    }
    const binary = markers.filter((item) => item.kind === 'binary').length;
    if (markers.length === 2 && binary) return stop(T('diagnosticStopTwoBinary'), { go: alone });

    const rows = complete(dataset.rows, [truth, ...columns]);
    const isSick = (row) => String(row[truth.name]) === disease;
    const sick = rows.filter(isSick);
    const well = rows.filter((row) => !isSick(row));
    if (sick.length < 2 || well.length < 2) return stop(T('diagnosticStopTooFew', { sick: sick.length, well: well.length }));
    steps.push(unitStep(dataset, rows));
    if (!answers.unit) return steps;
    if (answers.unit === 'many') return stop(T('diagnosticStopMany'));

    steps.push({
      id: 'sampling', title: T('diagnosticSamplingTitle'),
      items: [choice('sampling', T('diagnosticSamplingQuestion'), [
        { value: 'together', label: T('diagnosticSamplingTogether'), help: T('diagnosticSamplingTogetherHelp') }, { value: 'separate', label: T('diagnosticSamplingSeparate'), help: T('diagnosticSamplingSeparateHelp') },
        { value: 'later', label: T('diagnosticSamplingLater'), help: T('diagnosticSamplingLaterHelp') }, { value: 'unsure', label: T('testWizardDesignUnsure') },
      ])],
    });
    if (!answers.sampling) return steps;
    if (answers.sampling === 'later') return stop(T('diagnosticStopLater'), { open: [{ label: T('diagnosticOpenTimeRoc'), analysis: { section: 'rs:timeROC' } }] });
    const together = answers.sampling === 'together';
    const numbers = T('diagnosticSeenPeople', { sick: sick.length, well: well.length });
    const common = [
      ...(Math.min(sick.length, well.length) < FEW ? [T('diagnosticLimitFew')] : []),
      ...(together ? [] : [T('diagnosticLimitSpectrum')]), T('diagnosticLimitTruth'),
    ];

    if (binary) {
      const [marker] = columns;
      const results = orderedLevels(marker, rows.map((row) => row[marker.name]));
      if (results.length < 2) return stop(T('testWizardOneValue'));
      const count = (group, level) => group.filter((row) => String(row[marker.name]) === level).length;
      const table = (order) => ({
        type: 'table', head: [`${nameOf(truth)}: ${disease}`, `${nameOf(truth)}: ${healthy}`],
        rows: order.map((level) => ({ label: `${nameOf(marker)}: ${level}`, cells: [sick, well].map((group) => ({ count: count(group, level), percent: (100 * count(group, level)) / group.length })) })),
      });
      steps.push({ id: 'positive', title: nameOf(marker), data: table(results), items: [choice('positive', T('diagnosticPositiveQuestion'), results.map((level) => ({ value: level, label: level })))] });
      if (!results.includes(answers.positive)) return steps;
      const order = [answers.positive, results.find((level) => level !== answers.positive)];
      // Rows: test positive, negative; columns: disease present, absent (as epiR's epi.tests).
      let accuracy = null;
      try { accuracy = rs.tests.diagnosticTests(order.map((level) => [count(sick, level), count(well, level)])); } catch { /* the table is shown without them */ }
      const line = (key, measure) => T(key, { value: percent(measure.estimate), low: percent(measure.confInt[0]), high: percent(measure.confInt[1]) });
      return [...steps, {
        id: 'result', test: 'diagnostic-2x2', data: table(order), reasons: [T('diagnosticReasonBinary')],
        lines: [...(accuracy ? [line('diagnosticSensitivity', accuracy.sensitivity), line('diagnosticSpecificity', accuracy.specificity), ...(together ? [line('diagnosticPpv', accuracy.ppv), line('diagnosticNpv', accuracy.npv)] : [])] : []), numbers, T('diagnosticReadTable', { disease, healthy, positive: answers.positive, negative: order[1] })],
        limits: [T(together ? 'diagnosticLimitPrevalence' : 'diagnosticLimitNoPredictive'), ...common], note: T('diagnosticNoteInterval'),
        options: { sound: ['diagnostic-2x2'], discouraged: [] },
        open: () => ({ section: 'contingency', settings: { contingencyRowVariable: marker.id, contingencyColumnVariable: truth.id, contingencyTest: 'accuracy', contingencyPositive: String(answers.positive), contingencyDisease: String(disease) } }),
      }];
    }

    const samples = columns.map((column) => ({ type: 'histogram', name: nameOf(column), groups: [[disease, sick], [healthy, well]].map(([label, group]) => sampleOf(rs, label, group.map((row) => row[column.name]))), centres: ['median'] }));
    const data = samples.length === 1 ? samples[0] : { type: 'list', figures: samples };
    const ask = (key, i) => {
      const [a, b] = samples[i].groups.map((group) => group.cell.median);
      return [
        { type: 'seen', lines: [T(a > b ? 'diagnosticSeenHigher' : a < b ? 'diagnosticSeenLower' : 'diagnosticSeenEqual', { name: samples[i].name, disease, healthy, sick: a, well: b })] },
        choice(key, T('diagnosticDirectionQuestion', { name: samples[i].name }), [{ value: '<', label: T('diagnosticDirectionHigh') }, { value: '>', label: T('diagnosticDirectionLow') }]),
      ];
    };
    steps.push({ id: 'direction', title: T('diagnosticDirectionTitle'), data, items: [...ask('direction', 0), ...(columns.length === 2 && answers.direction ? ask('direction2', 1) : []), { type: 'note', text: T('diagnosticDirectionHelp') }] });
    if (!answers.direction || (columns.length === 2 && !answers.direction2)) return steps;
    // The form gives one direction to both curves.
    if (columns.length === 2 && answers.direction !== answers.direction2) {
      return stop(T('diagnosticStopDirections', { name: nameOf(columns[1]), expression: `0 - ${quoteColumnName(columns[1].name)}` }), { go: alone.map((item, i) => ({ ...item, answers: { ...item.answers, direction: [answers.direction, answers.direction2][i], direction2: undefined } })) });
    }
    const areas = columns.flatMap((column) => {
      try {
        const fit = rs.tests.ciAuc(rs.tests.roc(rows.map((row) => String(row[truth.name])), rows.map((row) => Number(row[column.name])), { levels: [healthy, disease], direction: answers.direction }));
        return [T('diagnosticAuc', { name: nameOf(column), value: fit.estimate, low: fit.confInt[0], high: fit.confInt[1] })];
      } catch { return []; }
    });
    const two = columns.length === 2;
    const [section, key] = two ? ['rs:rocTest', 'sig-02'] : ['rs:roc', 'sig-01'];
    const values = { 'options.direction': answers.direction, 'options.levels': [healthy, disease], ...(two ? { 'options.paired': true } : {}) };
    const predictors = two ? { predictor1: columns[0].name, predictor2: columns[1].name } : { predictor: columns[0].name };
    return [...steps, {
      id: 'result', test: two ? 'roc-delong' : 'roc', data, reasons: [T(two ? 'diagnosticReasonDelong' : 'diagnosticReasonRoc')], lines: [...areas, numbers],
      limits: [...(two ? [T('diagnosticLimitDelong')] : [T('diagnosticLimitCutoff')]), T('diagnosticLimitAuc'), ...common], note: two ? undefined : T('diagnosticNoteInterval'),
      options: { sound: [two ? 'roc-delong' : 'roc'], discouraged: [] },
      open: () => ({ section, key, example: { columns: { response: truth.name, ...predictors }, values } }),
    }];
  },
};
