// Purpose "what do several studies say together": a random-effects meta-analysis by what the columns hold. One row is one
// study. The columns are chosen one by one, never guessed from their names; the test of heterogeneity decides nothing.
import { T, choice, columnOf, distinct, isBlank, isNumeric, nameOf, valuesOf } from './flow.js';

const FEW_STUDIES = 5;
const FUNNEL_STUDIES = 10;
const SHOWN = 6;

// The columns each kind of data needs, with the words of their labels; `check` finds impossible rows.
const whole = (value) => Number.isInteger(value) && value >= 0;
const size = (value) => Number.isInteger(value) && value > 0;
const FIELDS = {
  means: { fields: ['mean1', 'sd1', 'n1', 'mean2', 'sd2', 'n2'], check: (v) => v.sd1 > 0 && v.sd2 > 0 && size(v.n1) && size(v.n2) },
  counts: { fields: ['event1', 'n1', 'event2', 'n2'], check: (v) => whole(v.event1) && whole(v.event2) && size(v.n1) && size(v.n2) && v.event1 <= v.n1 && v.event2 <= v.n2 },
  rates: { fields: ['event1', 'time1', 'event2', 'time2'], check: (v) => whole(v.event1) && whole(v.event2) && v.time1 > 0 && v.time2 > 0 },
  effect: { fields: ['effect', 'se'], check: (v) => v.se > 0 },
  mean: { fields: ['mean', 'sd', 'n'], check: (v) => v.sd > 0 && size(v.n) },
  proportion: { fields: ['event', 'n'], check: (v) => whole(v.event) && size(v.n) && v.event <= v.n },
  rate: { fields: ['event', 'time'], check: (v) => whole(v.event) && v.time > 0 },
  correlation: { fields: ['r', 'n'], check: (v) => Math.abs(v.r) < 1 && size(v.n) && v.n > 3 },
};
const TWO_GROUPS = ['means', 'counts', 'rates'];
const ALL_FIELDS = [...new Set(Object.values(FIELDS).flatMap((kind) => kind.fields))];

/** The studies with every number: { studies: [{ label, values }], missing, impossible }. */
function studiesOf(dataset, kind, columns, label) {
  const { fields, check } = FIELDS[kind];
  const studies = [];
  let missing = 0;
  let impossible = 0;
  dataset.rows.forEach((row, index) => {
    if (fields.every((field) => isBlank(row[columns[field].name]))) return;
    if (fields.some((field) => isBlank(row[columns[field].name]) || !Number.isFinite(Number(row[columns[field].name])))) { missing += 1; return; }
    const values = Object.fromEntries(fields.map((field) => [field, Number(row[columns[field].name])]));
    if (!check(values)) impossible += 1;
    studies.push({ label: label && !isBlank(row[label.name]) ? String(row[label.name]) : String(index + 1), values });
  });
  return { studies, missing, impossible };
}

const columnsStep = (dataset, kind, answers) => {
  const { fields } = FIELDS[kind];
  const numbers = dataset.variables.filter((variable) => isNumeric(variable) && variable.role !== 'id');
  const names = dataset.variables.filter((variable) => !isNumeric(variable) || variable.role === 'id');
  const items = [];
  if (TWO_GROUPS.includes(kind)) items.push({ type: 'note', text: T('metaTwoGroupsNote') });
  for (const field of fields) items.push({ type: 'select', key: field, label: T('metaField.' + field), options: numbers.map((variable) => ({ value: variable.id, label: nameOf(variable) })), empty: T('metaNoNumbers') });
  if (names.length) items.push({ type: 'select', key: 'study', label: T('metaField.study'), options: [{ value: 'none', label: T('metaNoStudy') }, ...names.map((variable) => ({ value: variable.id, label: nameOf(variable) }))] });
  const chosen = fields.filter((field) => columnOf(dataset, answers[field]));
  // The numbers of the columns chosen so far, so that a wrong column is noticed.
  const data = chosen.length ? {
    type: 'table', head: chosen.map((field) => nameOf(columnOf(dataset, answers[field]))),
    rows: dataset.rows.slice(0, SHOWN).map((row, i) => { const label = columnOf(dataset, answers.study); return { label: label && !isBlank(row[label.name]) ? String(row[label.name]) : String(i + 1), cells: chosen.map((field) => { const value = row[columnOf(dataset, answers[field]).name]; return isBlank(value) ? '' : value; }) }; }),
    note: dataset.rows.length > SHOWN ? T('metaFirstRows', { count: SHOWN }) : null,
  } : undefined;
  return { id: 'columns', about: [kind], title: T('metaColumnsTitle'), data, items };
};

const HK = { 'options.methodTau': 'REML', 'options.methodRandomCi': 'HK' };

/** The analysis of a method for { kind, columns, label, scale }. */
function analysisOf(test, { kind, columns, label, scale }) {
  if (kind === 'effect') {
    return { section: 'meta', settings: { metaInputMode: 'continuous', metaEffectVariable: columns.effect.id, metaSeVariable: columns.se.id, metaStudyVariable: label?.id ?? '', metaTauMethod: 'REML', metaTauCiMethod: 'QP', metaRandomCiMethod: 'HK', metaConfidence: 0.95, metaPrediction: true, metaExponentiate: scale === 'log' } };
  }
  const pick = (map, labelled = true) => ({ ...Object.fromEntries(Object.entries(map).map(([path, field]) => [path, columns[field].name])), ...(labelled && label ? { 'options.studlab': label.name } : {}) });
  const open = (fn, map, values, labelled) => ({ section: 'rs:' + fn, key: 'sig-01', example: { columns: pick(map, labelled), values } });
  // The functions of one group take their options as one object, without study names.
  const whole = (options) => ({ options: { ...options, methodTau: 'REML', methodRandomCi: 'HK' } });
  const two = { e1: 'event1', n1: 'n1', e2: 'event2', n2: 'n2' };
  const times = { e1: 'event1', t1: 'time1', e2: 'event2', t2: 'time2' };
  const means = { n1: 'n1', m1: 'mean1', sd1: 'sd1', n2: 'n2', m2: 'mean2', sd2: 'sd2' };
  switch (test) {
    case 'meta-md': return open('metacont', means, { ...HK, 'options.sm': 'MD' });
    case 'meta-smd': return open('metacont', means, { ...HK, 'options.sm': 'SMD' });
    case 'meta-rr': return open('metabin', two, { ...HK, 'options.sm': 'RR' });
    case 'meta-or': return open('metabin', two, { ...HK, 'options.sm': 'OR' });
    case 'meta-rd': return open('metabin', two, { ...HK, 'options.sm': 'RD' });
    case 'meta-irr': return open('metainc', times, { ...HK, 'options.sm': 'IRR' });
    case 'meta-ird': return open('metainc', times, { ...HK, 'options.sm': 'IRD' });
    case 'meta-glmm': return open('metapropGlmm', { event: 'event', n: 'n' }, { 'options.methodRandomCi': 'HK' });
    case 'meta-logit': return open('metaprop', { event: 'event', n: 'n' }, whole({ sm: 'PLOGIT' }), false);
    case 'meta-freeman-tukey': return open('metaprop', { event: 'event', n: 'n' }, whole({ sm: 'PFT' }), false);
    case 'meta-correlation': return open('metacor', { cor: 'r', n: 'n' }, whole({ sm: 'ZCOR' }), false);
    case 'meta-mean': return open('metamean', { n: 'n', mean: 'mean', sd: 'sd' }, whole({ sm: 'MRAW' }), false);
    default: return open('metarate', { event: 'event', time: 'time' }, whole({ sm: 'IRLN' }), false);
  }
}

// How to read the pooled number, by method.
const SCALE = {
  'meta-smd': 'metaLimitSmd', 'meta-or': 'metaLimitOr', 'meta-rr': 'metaLimitRr', 'meta-irr': 'metaLimitLog', 'meta-glmm': 'metaLimitLogit', 'meta-logit': 'metaLimitLogit',
  'meta-freeman-tukey': 'metaAgainstFreeman', 'meta-correlation': 'metaLimitZ', 'meta-rate': 'metaLimitLogRate',
};

/** The question about the measure: { step } while it is asked, with the methods when it is answered. */
function measureStep(kind, answers, data) {
  if (kind === 'means') {
    const step = {
      id: 'measure', about: [kind], title: T('metaScaleTitle'), data,
      items: [
        choice('measure', T('metaScale'), [{ value: 'same', label: T('metaScaleSame'), help: T('metaScaleSameHelp') }, { value: 'different', label: T('metaScaleDifferent'), help: T('metaScaleDifferentHelp') }, { value: 'unsure', label: T('testWizardDesignUnsure') }]),
        ...(answers.measure === 'unsure' ? [{ type: 'seen', status: true, lines: [T('metaScaleGuide')] }] : []),
      ],
    };
    if (answers.measure === 'same') return { step, sound: ['meta-md', 'meta-smd'], reason: 'metaReasonMd' };
    if (answers.measure === 'different') return { step, sound: ['meta-smd'], discouraged: ['meta-md'], reason: 'metaReasonSmd' };
    return { step };
  }
  if (kind === 'counts') {
    const step = { id: 'measure', about: [kind], title: T('metaDesignTitle'), items: [choice('measure', T('metaDesign'), [{ value: 'followed', label: T('metaDesignFollowed'), help: T('metaDesignFollowedHelp') }, { value: 'case-control', label: T('metaDesignCase'), help: T('metaDesignCaseHelp') }, { value: 'unsure', label: T('testWizardDesignUnsure') }]), ...(answers.measure === 'unsure' ? [{ type: 'seen', status: true, lines: [T('metaDesignGuide')] }] : [])] };
    if (answers.measure === 'followed') return { step, sound: ['meta-rr', 'meta-or', 'meta-rd'], reason: 'metaReasonRr' };
    if (answers.measure === 'case-control') return { step, sound: ['meta-or'], discouraged: ['meta-rr'], reason: 'metaReasonOr' };
    return { step };
  }
  if (kind === 'effect') {
    const step = { id: 'measure', about: [kind], title: T('metaEffectTitle'), data, items: [choice('measure', T('metaEffect'), [{ value: 'difference', label: T('metaEffectDifference'), help: T('metaEffectDifferenceHelp') }, { value: 'log', label: T('metaEffectLog'), help: T('metaEffectLogHelp') }, { value: 'ratio', label: T('metaEffectRatio'), help: T('metaEffectRatioHelp') }, { value: 'unsure', label: T('testWizardDesignUnsure') }]), ...(answers.measure === 'unsure' ? [{ type: 'seen', status: true, lines: [T('metaEffectGuide')] }] : [])] };
    if (answers.measure === 'ratio') return { step, stop: 'metaStopRatio' };
    if (['difference', 'log'].includes(answers.measure)) return { step, sound: ['meta-generic'], reason: 'metaReasonGeneric' };
    return { step };
  }
  return {
    rates: { sound: ['meta-irr', 'meta-ird'], reason: 'metaReasonIrr' },
    mean: { sound: ['meta-mean'], reason: 'metaReasonOne' },
    proportion: { sound: ['meta-glmm', 'meta-logit'], discouraged: ['meta-freeman-tukey'], reason: 'metaReasonGlmm' },
    rate: { sound: ['meta-rate'], reason: 'metaReasonOne' },
    correlation: { sound: ['meta-correlation'], reason: 'metaReasonCorrelation' },
  }[kind];
}

// One group, compared with nothing: the screens print no test.
const UNTESTED = ['mean', 'proportion', 'rate'];
const AGAINST = { 'meta-md': 'metaAgainstMd', 'meta-rr': 'metaAgainstRr', 'meta-freeman-tukey': 'metaAgainstFreeman' };

export const metaFlow = {
  id: 'meta',
  keys: ['kind', ...ALL_FIELDS, 'study', 'repeated', 'measure'],
  after: { ...Object.fromEntries(ALL_FIELDS.map((field) => [field, []])), study: ['repeated'], repeated: [], measure: [] },
  steps({ dataset, answers }) {
    const option = (value) => ({ value, label: T('metaKind.' + value), help: T('metaKindHelp.' + value) });
    const steps = [{ id: 'kind', title: T('metaKindTitle'), items: [{ ...choice('kind', T('metaKind'), Object.keys(FIELDS).map(option)), columns: true }] }];
    const kind = FIELDS[answers.kind] ? answers.kind : null;
    if (!kind) return steps;
    const stop = (text) => [...steps, { id: 'stop', items: [{ type: 'note', text }] }];
    const { fields } = FIELDS[kind];
    const card = columnsStep(dataset, kind, answers);
    steps.push(card);
    const columns = Object.fromEntries(fields.map((field) => [field, columnOf(dataset, answers[field])]));
    const asksStudy = card.items.some((item) => item.key === 'study');
    if (fields.some((field) => !columns[field]) || (asksStudy && !answers.study)) return steps;
    if (new Set(fields.map((field) => columns[field].id)).size < fields.length) {
      card.items.push({ type: 'seen', status: true, warning: true, lines: [T('metaSameColumn')] });
      return steps;
    }
    const label = columnOf(dataset, answers.study);
    const { studies, missing, impossible } = studiesOf(dataset, kind, columns, label);
    const used = [T('metaStudies', { count: studies.length }), ...(missing ? [T('metaMissing', { count: missing })] : [])];
    card.items.push({ type: 'seen', status: impossible > 0, warning: impossible > 0 || missing > 0, lines: [...used, ...(impossible ? [T('metaImpossible.' + kind, { count: impossible })] : [])] });
    if (impossible) return steps;
    if (studies.length < 2) return stop(T('metaTooFew'));
    const sum = (field) => studies.reduce((total, study) => total + study.values[field], 0);
    const events = { counts: ['event1', 'event2'], rates: ['event1', 'event2'], proportion: ['event'], rate: ['event'] }[kind];
    if (events && events.every((field) => sum(field) === 0)) return stop(T('metaNoEvents'));

    // Two rows of one study are not two studies.
    const labels = label ? studies.map((study) => study.label) : [];
    if (label && distinct(valuesOf(dataset, label)) > 0 && new Set(labels).size < labels.length) {
      const twice = [...new Set(labels.filter((name, i) => labels.indexOf(name) !== i))];
      steps.push({
        id: 'repeated', about: fields.map((field) => answers[field]).concat(answers.study), title: T('metaRepeatedTitle'),
        items: [{ type: 'seen', warning: true, lines: [T('metaRepeatedSeen', { names: { list: twice.slice(0, 5), more: twice.length > 5 } })] }, choice('repeated', T('metaRepeated'), [{ value: 'different', label: T('metaRepeatedDifferent') }, { value: 'same', label: T('metaRepeatedSame') }])],
      });
      if (!answers.repeated) return steps;
      if (answers.repeated === 'same') return stop(T('metaRepeatedStop'));
    }

    const { step, stop: reasonToStop, sound, discouraged = [], reason } = measureStep(kind, answers, card.data);
    if (step) steps.push(step);
    if (reasonToStop) return stop(T(reasonToStop));
    if (!sound) return steps;
    const test = sound[0];
    const chosen = answers.test ?? test;
    const k = studies.length;
    const zero = kind === 'counts' || kind === 'rates' ? studies.filter(({ values }) => values.event1 === 0 || values.event2 === 0) : [];
    const none = zero.filter(({ values }) => values.event1 === 0 && values.event2 === 0).length;
    const edge = kind === 'proportion' ? studies.filter(({ values }) => values.event === 0 || values.event === values.n).length : 0;
    const scale = kind === 'effect' && answers.measure === 'log' ? 'metaLimitExp' : SCALE[chosen];
    return [...steps, {
      id: 'result', test, options: { sound, discouraged }, reasons: [T(reason), T('metaReasonRandom')],
      lines: [
        T('metaStudies', { count: k }),
        ...(k < FEW_STUDIES ? [T('metaFew')] : []),
        ...(zero.length ? [T('metaZero', { count: zero.length })] : []),
        ...(none && ['meta-rr', 'meta-or'].includes(chosen) ? [T('metaZeroBoth', { count: none })] : []),
        ...(edge ? [T('metaEdge', { count: edge })] : []),
        ...(UNTESTED.includes(kind) ? [T('metaNoTest')] : []),
        T(k < FUNNEL_STUDIES ? 'metaNextFew' : 'metaNext'),
      ],
      note: UNTESTED.includes(kind) ? null : undefined,
      limits: [T('metaLimitRows'), T('metaLimitQuality'), T('metaLimitHartung'), ...(scale ? [T(scale)] : [])],
      against: (name) => (discouraged.includes(name) ? T(AGAINST[name]) : null),
      open: (name) => analysisOf(name, { kind, columns, label, scale: answers.measure }),
    }];
  },
};
