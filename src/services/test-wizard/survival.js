// Purpose "how long until something happens": Kaplan–Meier curves, the log-rank test, Cox regression; with another event
// that makes the one of interest impossible, cumulative incidence, Gray's test, and Fine–Gray or cause-specific Cox.
import { orderedLevels } from '../data-definitions.js';
import { eventLevels } from '../event-coding.js';
import { quoteColumnName, quoteText as quoted } from '../row-filter.js';
import { groupChoices } from '../test-wizard.js';
import { toAnalysisData } from '../analysisData.js';
import { T, choice, columnOf, columnsOf, distinct, isBlank, isNumeric, missingLine, nameOf, unitStep, valuesOf } from './flow.js';

const MAX_STATUS = 8;
const NONE = '\u0000none';
const statusColumns = (dataset, time) => dataset.variables.flatMap((variable) => {
  if (variable.id === time.id || variable.role === 'id') return [];
  const count = distinct(valuesOf(dataset, variable));
  return count >= 1 && count <= MAX_STATUS ? [{ variable, kind: count === 2 ? 'binary' : 'nominal' }] : [];
});
// The figure of cumulative incidence is drawn from times rounded up to this many steps: cuminc takes minutes for
// thousands of different times. The analysis itself uses the times as they are.
const DRAWN = 200;
function drawnTimes(times) {
  if (distinct(times) <= DRAWN) return times;
  const width = times.reduce((high, time) => Math.max(high, time), 0) / DRAWN;
  return times.map((time) => Math.ceil(time / width) * width);
}

// The step function of one group: { points, people, events, median }, or null when it cannot be calculated.
function curveOf(rs, rows, facts) {
  try {
    const times = rows.map((row) => Number(row[facts.time.name]));
    const events = rows.map((row) => String(row[facts.status.name]) === facts.event).filter(Boolean).length;
    if (facts.competing.length) {
      const fit = rs.tests.cuminc(drawnTimes(times), rows.map((row) => String(row[facts.status.name])), { cencode: facts.censor ?? NONE });
      const curve = fit.curves.find((item) => item.cause === facts.event);
      const points = curve ? curve.time.map((x, i) => ({ x, y: curve.est[i] })) : [{ x: 0, y: 0 }, { x: times.reduce((high, time) => Math.max(high, time), 0), y: 0 }];
      return { points, people: rows.length, events, median: null };
    }
    const status = rows.map((row) => (String(row[facts.status.name]) === facts.event ? 1 : 0));
    const fit = rs.tests.survfit(times, status, { levels: { status: [0, 1] } });
    const points = [{ x: 0, y: 1 }, ...fit.time.map((x, i) => ({ x, y: fit.surv[i] }))];
    return { points, atRisk: fit.time.map((x, i) => ({ x, n: fit.nRisk[i] })), people: rows.length, events, median: fit.median[0][0] };
  } catch {
    return null;
  }
}
// The number of points (in order of x) for which `before(point.x)` holds.
function countUntil(points, before) {
  let [low, high] = [0, points.length];
  while (low < high) { const middle = (low + high) >> 1; if (before(points[middle].x)) low = middle + 1; else high = middle; }
  return low;
}
const heightAt = (curve, x) => curve.points[countUntil(curve.points, (at) => at <= x) - 1]?.y ?? 1;
const riskAt = (curve, x) => curve.atRisk[countUntil(curve.atRisk, (at) => at < x)]?.n ?? 0;

/** Whether two of the curves are clearly above each other at one time and below at another, where people are left. */
function seemToCross(curves) {
  return curves.some((a, i) => curves.slice(i + 1).some((b) => {
    const gaps = [...a.points, ...b.points].filter(({ x }) => riskAt(a, x) >= 5 && riskAt(b, x) >= 5).map(({ x }) => heightAt(a, x) - heightAt(b, x));
    return gaps.some((gap) => gap >= 0.05) && gaps.some((gap) => gap <= -0.05);
  }));
}

function curvesFigure(facts, curves) {
  const shown = curves.filter((item) => item.curve);
  if (!shown.length) return undefined;
  const median = !facts.competing.length;
  return {
    type: 'list', figures: [
      { type: 'curves', series: shown.map(({ label, curve }) => ({ label, points: curve.points })), xName: nameOf(facts.time), yName: median ? T('survivalAxis') : T('survivalAxisIncidence', { event: facts.event }), percent: true },
      {
        type: 'table', head: [T('survivalPeople'), T('survivalEvents'), ...(median ? [T('survivalMedian')] : [])],
        rows: shown.map(({ label, curve }) => ({ label, cells: [curve.people, { count: curve.events, percent: (100 * curve.events) / curve.people }, ...(median ? [Number.isFinite(curve.median) ? curve.median : T('survivalMedianNone')] : [])] })),
      },
    ],
  };
}

const complete = (rows, columns) => rows.filter((row) => columns.every((column) => !isBlank(row[column.name])));
const asCategories = (variable) => !isNumeric(variable) || variable.role === 'nominal';
const slopes = (dataset, variable) => (asCategories(variable) ? distinct(valuesOf(dataset, variable)) - 1 : 1);

export const survivalFlow = {
  id: 'survival',
  keys: ['time', 'status', 'event', 'censor', 'unit', 'goal', 'group', 'covariates', 'aim'],
  after: {
    time: ['status', 'event', 'censor', 'unit', 'group', 'covariates'], status: ['event', 'censor', 'group', 'covariates'], event: ['censor'], censor: [], unit: [], goal: [], group: [], covariates: [], aim: [],
  },
  steps({ dataset, answers, rs }) {
    const times = columnsOf(dataset, ['continuous', 'ordinal', 'binary']).filter(({ variable }) => isNumeric(variable));
    const steps = [{ id: 'time', title: T('survivalTimeTitle'), items: [{ type: 'column', key: 'time', legend: T('survivalTimeQuestion'), options: times, empty: T('survivalNoTime') }, { type: 'note', text: T('survivalTimeHelp') }] }];
    const time = columnOf(dataset, answers.time);
    if (!time) return steps;
    const stop = (text, more = {}) => [...steps, { id: 'stop', items: [{ type: 'note', text }], ...more }];
    const present = valuesOf(dataset, time).filter((value) => !isBlank(value)).map(Number);
    if (present.some((value) => !(value >= 0))) return stop(T('survivalStopNegative', { name: nameOf(time) }));

    steps.push({ id: 'status', title: T('survivalStatusTitle'), items: [{ type: 'column', key: 'status', legend: T('survivalStatusQuestion'), options: statusColumns(dataset, time), empty: T('survivalNoStatus') }] });
    const status = columnOf(dataset, answers.status);
    if (!status) return steps;
    const rows = complete(dataset.rows, [time, status]);
    const levels = orderedLevels(status, rows.map((row) => row[status.name]));
    if (!levels.length) return stop(T('survivalStopNoRows'));
    const counts = levels.map((level) => rows.filter((row) => String(row[status.name]) === level).length);
    const others = levels.filter((level) => level !== answers.event);
    const table = { type: 'table', head: ['n (%)'], rows: levels.map((level, i) => ({ label: level, cells: [{ count: counts[i], percent: (100 * counts[i]) / rows.length }] })) };
    steps.push({
      id: 'event', title: nameOf(status), data: table,
      items: [
        choice('event', T('survivalEventQuestion'), levels.map((level) => ({ value: level, label: level }))),
        ...(levels.length === 2 ? [{ type: 'note', text: T('survivalEventRest') }] : []),
        ...(levels.length > 2 && answers.event !== undefined ? [choice('censor', T('survivalCensorQuestion'), [
          ...others.map((level) => ({ value: level, label: level, help: T('survivalCensorOthers', { others: { list: others.filter((other) => other !== level) } }) })),
          { value: 'several', label: T('survivalCensorSeveral') }, { value: NONE, label: T('survivalCensorNone') },
        ])] : []),
      ],
    });
    if (!levels.includes(answers.event) || (levels.length > 2 && answers.censor === undefined)) return steps;
    if (levels.length > 2 && answers.censor === 'several') {
      const expression = `ifelse(${quoteColumnName(status.name)} %in% c(${others.slice(0, 2).map(quoted).join(', ')}), "censored", ${quoteColumnName(status.name)})`;
      return stop(T('survivalStopMerge', { expression }));
    }
    const censor = levels.length > 2 ? (answers.censor === NONE ? null : answers.censor) : others[0] ?? null;
    const facts = { time, status, event: answers.event, censor, competing: levels.length > 2 ? others.filter((level) => level !== censor) : [] };
    const { event, competing } = facts;

    // The generated forms take a status in words only without missing values.
    const wordsMissing = !isNumeric(status) && valuesOf(dataset, status).some(isBlank);
    const stopMissing = () => stop(T('survivalStopMissing', { name: nameOf(status), expression: `!is.na(${quoteColumnName(status.name)})` }));
    if (competing.length && censor === null && wordsMissing) return stopMissing();

    steps.push(unitStep(dataset, rows, dataset.rows.filter((row) => [time, status].some((column) => !isBlank(row[column.name]))).length - rows.length));
    if (!answers.unit) return steps;
    if (answers.unit === 'many') return stop(T('survivalStopMany'));

    const all = curveOf(rs, rows, facts);
    steps.push({
      id: 'goal', title: T('survivalGoalTitle', { event }), data: curvesFigure(facts, [{ label: event, curve: all }]),
      items: [
        { type: 'seen', lines: [T('survivalSeenCounts', { people: rows.length, events: counts[levels.indexOf(event)], event }), ...(competing.length ? [T('survivalSeenCompeting', { others: { list: competing } })] : [])] },
        choice('goal', T('survivalGoalQuestion'), [
          { value: 'curve', label: T('survivalGoalCurve') }, { value: 'groups', label: T('survivalGoalGroups'), help: T('survivalGoalGroupsHelp') }, { value: 'factors', label: T('survivalGoalFactors'), help: T('survivalGoalFactorsHelp') },
        ]),
      ],
    });
    if (!answers.goal) return steps;

    // Nobody is censored: the analysis asks for a value all the same, one that no row has.
    let nobody = 'censored';
    for (const used = new Set(valuesOf(dataset, status).map(String)); used.has(nobody);) nobody += '_';
    // The analyses. Every option a screen keeps from before is set, so that none stays behind.
    const base = { cumincTimeVariable: time.id, cumincStatusVariable: status.id, cumincStrataVariable: '', cumincRho: 0, cumincTimes: '' };
    const incidence = (group) => (censor === null
      ? { section: 'rs:cuminc', key: 'sig-01', example: { columns: { time: time.name, status: status.name, ...(group ? { 'options.group': group.name } : {}) }, values: { 'options.cencode': nobody } } }
      : { section: 'cuminc', settings: { ...base, cumincGroupVariable: group?.id ?? '', cumincCencode: censor } });
    const survival = (group) => ({ section: 'survival', settings: { survivalTimeVariable: time.id, survivalStatusVariable: status.id, survivalEventValue: event, survivalGroupVariable: group?.id ?? '', survivalFun: 'surv', survivalRho: 0, survivalStartVariable: '', survivalIdVariable: '', survivalWeightsVariable: '' } });
    const { keyFor } = toAnalysisData({ ...dataset, rows: [] });
    const alias = (variable) => keyFor(variable.id);
    const cox = (columns) => {
      const code = competing.length ? `${alias(status)} == ${isNumeric(status) ? event : quoted(event)}` : alias(status);
      const terms = columns.map((column) => (isNumeric(column) && column.role === 'nominal' ? `factor(${alias(column)})` : alias(column)));
      return { section: 'coxph', settings: { coxTimeVariable: time.id, coxStatusVariable: status.id, coxEventValue: event, coxPredictorVariables: columns.map((column) => column.id), coxStrataVariable: '', coxFormula: `Surv(${alias(time)}, ${code}) ~ ${terms.join(' + ')}`, coxRobust: false, coxSurvivalProfiles: [] } };
    };
    const common = [T(competing.length ? 'survivalLimitOtherEvents' : 'survivalLimitCompeting'), T('survivalLimitCensor')];
    const readRows = competing.length ? [T('survivalReadRows', { event })] : [];
    const few = (count, terms) => (count < 10 * terms ? [T('survivalLimitFew', { events: count, terms })] : []);

    if (answers.goal === 'curve') {
      const test = competing.length ? 'cumulative-incidence' : 'kaplan-meier';
      return [...steps, {
        id: 'result', test, data: curvesFigure(facts, [{ label: event, curve: all }]), reasons: [T(competing.length ? 'survivalReasonIncidence' : 'survivalReasonKm')], lines: readRows, limits: [...common, T('survivalLimitTail')], note: T('survivalNoteCurve'),
        options: { sound: [test], discouraged: [] }, open: () => (competing.length ? incidence(null) : survival(null)),
      }];
    }

    if (answers.goal === 'groups') {
      const options = groupChoices(dataset, time.id).filter((variable) => variable.id !== status.id);
      steps.push({ id: 'group', title: T('survivalGoalGroups'), items: [{ type: 'select', key: 'group', label: T('testWizardGroupColumn'), options: options.map((variable) => ({ value: variable.id, label: nameOf(variable) })), empty: T('testWizardNoGroups') }, { type: 'note', text: T('survivalGroupHelp') }] });
      const group = columnOf(dataset, answers.group);
      if (!group) return steps;
      const used = complete(rows, [group]);
      if (used.length < rows.length) steps.at(-1).items.push({ type: 'seen', lines: missingLine(rows.length - used.length) });
      const labels = orderedLevels(group, used.map((row) => row[group.name]));
      if (labels.length < 2) return stop(T('testWizardOneGroup'));
      const curves = labels.map((label) => ({ label, curve: curveOf(rs, used.filter((row) => String(row[group.name]) === label), facts) }));
      const eventCount = curves.reduce((sum, { curve }) => sum + (curve?.events ?? 0), 0);
      if (!eventCount) return stop(T('survivalStopNoEvents', { event }));
      const data = curvesFigure(facts, curves);
      const limits = [T('survivalLimitStart'), ...common, T('testWizardLimitConfounding')];
      if (competing.length) {
        return [...steps, {
          id: 'result', test: 'gray', data, reasons: [T('survivalReasonGray')], lines: readRows, limits, options: { sound: ['gray'], discouraged: [] }, open: () => incidence(group),
        }];
      }
      const crossing = seemToCross(curves.map(({ curve }) => curve).filter((curve) => curve?.atRisk));
      const rmst = { section: 'rs:rmst2', key: 'sig-01', example: { columns: { time: time.name, status: status.name, arm: group.name }, levels: { [status.name]: censor === null ? null : [censor, event], [group.name]: labels } } };
      // rmst2 takes two groups and no missing value.
      const canRmst = labels.length === 2 && censor !== null && used.length === dataset.rows.length && (() => {
        try {
          const column = (variable) => dataset.rows.map((row) => row[variable.name]);
          return Number.isFinite(rs.tests.rmst2(column(time).map(Number), column(status), column(group), { levels: { status: eventLevels(column(status), event), arm: labels } }).difference.estimate);
        } catch { return false; }
      })();
      const chosen = answers.test ?? 'logrank';
      return [...steps, {
        id: 'result', test: 'logrank', data, reasons: [T('survivalReasonLogrank')],
        lines: [
          ...(crossing ? [T('survivalSeenCrossing')] : []),
          ...(chosen === 'rmst' ? [T('survivalRmstDirection', { first: labels[0], second: labels[1] })] : []),
        ],
        limits: [
          ...(chosen === 'logrank' ? [T(canRmst ? 'survivalLimitLogrankRmst' : 'survivalLimitLogrank')] : chosen === 'rmst' ? [T('survivalLimitTau')] : [T('survivalLimitHazards'), ...few(eventCount, labels.length - 1)]),
          ...limits,
        ],
        options: { sound: ['logrank', 'coxph', ...(canRmst ? ['rmst'] : [])], discouraged: [] },
        open: (test) => (test === 'rmst' ? rmst : test === 'coxph' ? cox([group]) : survival(group)),
      }];
    }

    const options = columnsOf(dataset, ['continuous', 'ordinal', 'binary', 'nominal']).map((item) => item.variable).filter((variable) => ![time.id, status.id].includes(variable.id));
    steps.push({ id: 'covariates', title: T('survivalFactorsTitle'), items: [{ type: 'several', key: 'covariates', legend: T('survivalFactorsQuestion'), options, empty: T('survivalNoFactors') }, { type: 'note', text: T('survivalFactorsHelp', { events: counts[levels.indexOf(event)] }) }] });
    const columns = (answers.covariates ?? []).map((id) => columnOf(dataset, id)).filter(Boolean);
    if (!columns.length) return steps;
    const used = complete(rows, columns);
    const eventCount = used.filter((row) => String(row[status.name]) === event).length;
    if (!eventCount) return stop(T('survivalStopNoEvents', { event }));
    const constant = columns.find((column) => distinct(used.map((row) => row[column.name])) < 2);
    if (constant) return stop(T('survivalStopConstant', { name: nameOf(constant) }));
    const terms = columns.reduce((sum, column) => sum + slopes(dataset, column), 0);
    const lines = [T('testWizardRowsUsed', { count: used.length }), ...missingLine(rows.length - used.length)];
    const limits = [T('survivalLimitHazards'), ...few(eventCount, terms), T('survivalLimitObserved'), T('survivalLimitCensor')];
    if (!competing.length) {
      return [...steps, { id: 'result', test: 'coxph', reasons: [T('survivalReasonCox')], lines, limits: [...limits, T('survivalLimitCompeting')], options: { sound: ['coxph'], discouraged: [] }, open: () => cox(columns) }];
    }

    steps.push({
      id: 'aim', title: T('survivalAimTitle'),
      items: [
        { type: 'note', text: T('survivalSeenCompeting', { others: { list: competing } }) },
        choice('aim', T('survivalAimQuestion'), [
          { value: 'cause', label: T('survivalAimCause'), help: T('survivalAimCauseHelp') }, { value: 'predict', label: T('survivalAimPredict'), help: T('survivalAimPredictHelp') }, { value: 'unsure', label: T('testWizardDesignUnsure') },
        ]),
      ],
    });
    if (!answers.aim) return steps;
    // crr takes numbers only.
    const words = columns.find((column) => asCategories(column) && !(isNumeric(column) && slopes(dataset, column) === 1));
    if (answers.aim === 'predict' && words) {
      const second = orderedLevels(words, valuesOf(dataset, words))[1];
      return stop(T('survivalStopWords', { name: nameOf(words), expression: `ifelse(${quoteColumnName(words.name)} == ${quoted(second)}, 1, 0)` }), { open: [{ label: T('survivalOpenCause'), analysis: cox(columns) }] });
    }
    if (answers.aim === 'predict' && wordsMissing) return stopMissing();
    const test = answers.aim === 'predict' ? 'fine-gray' : 'cause-specific-cox';
    const chosen = answers.test ?? test;
    const fineGray = { section: 'rs:crr', key: 'sig-01', example: { columns: { time: time.name, status: status.name, cov1: columns.map((column) => column.name) }, values: { 'options.failcode': event, 'options.cencode': censor ?? nobody, 'options.names': columns.map((column) => column.name) } } };
    return [...steps, {
      id: 'result', test, reasons: [T(test === 'fine-gray' ? 'survivalReasonFineGray' : 'survivalReasonCause')], lines,
      limits: [T(chosen === 'fine-gray' ? 'survivalLimitFineGray' : 'survivalLimitCause'), ...limits],
      options: { sound: [test, ...(words || wordsMissing ? [] : [test === 'fine-gray' ? 'cause-specific-cox' : 'fine-gray'])], discouraged: [] },
      open: (item) => (item === 'fine-gray' ? fineGray : cox(columns)),
    }];
  },
};
