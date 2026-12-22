// Purpose "which factors go with an outcome": one regression by what the outcome is (an amount, two values, a count, an
// order, categories), or its form for several rows per person. The columns are never dropped or chosen by p-values.
import { orderedLevels } from '../data-definitions.js';
import { toAnalysisData } from '../analysisData.js';
import { T, choice, columnsOf, distinct, isBlank, isNumeric, kindOf, nameOf, sampleOf, shapeLines, describeShape, unitStep, valuesOf } from './flow.js';

const KINDS = ['continuous', 'ordinal', 'binary', 'nominal'];
// Fewer people per coefficient than this: said, not forbidden.
const FEW = 10;
// A score with more steps than this is taken as an amount.
const STEPS = 10;

/** Categories as the forms of the analyses have it: by the measurement level or the type of the column. */
const isFactor = (variable) => !isNumeric(variable) || ['nominal', 'ordinal'].includes(variable.role);

/**
 * The categories of a column among some rows, as the values themselves (rStats.js level lists hold values, not text): in
 * their defined order; without one, sorted, or as they appear with `sorted: false` (as the analyses of tables take them).
 */
export function typedLevels(variable, rows, { sorted = true } = {}) {
  const raw = new Map();
  for (const row of rows) { const value = row[variable.name]; if (!isBlank(value) && !raw.has(String(value))) raw.set(String(value), isNumeric(variable) ? Number(value) : value); }
  const defined = variable.levels?.length > 0;
  const levels = orderedLevels(variable, [...raw.keys()]).map((level) => raw.get(level));
  if (defined || !sorted) return levels;
  return levels.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

/** The columns that can say who a row belongs to: identifiers first, then others whose values repeat. */
function personChoices(dataset, outcome) {
  const repeats = (variable) => { const count = distinct(valuesOf(dataset, variable)); return count >= 2 && count < dataset.rows.length; };
  const list = dataset.variables.filter((variable) => variable !== outcome && repeats(variable) && variable.type !== 'number');
  return [...list.filter((variable) => variable.role === 'id'), ...list.filter((variable) => variable.role !== 'id')];
}

/** What the data say about a model with these factors: { rows, missing, terms, lines, blocked }. */
function modelFacts(dataset, outcome, kind, factors, extra) {
  const columns = [outcome, ...factors, ...extra];
  const rows = dataset.rows.filter((row) => columns.every((column) => !isBlank(row[column.name])));
  const missing = dataset.rows.filter((row) => !isBlank(row[outcome.name])).length - rows.length;
  const count = (variable) => distinct(rows.map((row) => row[variable.name]));
  const terms = factors.reduce((sum, variable) => sum + (isFactor(variable) ? Math.max(0, count(variable) - 1) : 1), 0);
  const lines = [T('regressionSeeRows', { count: rows.length }), ...(missing > 0 ? [T('regressionSeeMissing', { count: missing })] : []), T('regressionSeeTerms', { count: terms })];
  const facts = { rows, missing, terms, lines };
  const constant = [outcome, ...factors].filter((variable) => count(variable) < 2);
  if (constant.length) return { ...facts, blocked: true, lines: [T('regressionSeeConstant', { names: { list: constant.map(nameOf) } })] };
  if (rows.length <= terms + 2) return { ...facts, blocked: true, lines: [...lines, T('regressionSeeTooFew')] };
  let informative = rows.length;
  if (kind === 'binary' || kind === 'nominal') {
    const sizes = new Map();
    for (const row of rows) sizes.set(String(row[outcome.name]), (sizes.get(String(row[outcome.name])) ?? 0) + 1);
    informative = Math.min(...sizes.values());
    lines.push(T('regressionSeeSmaller', { count: informative }));
  }
  if (informative / terms < FEW) lines.push(T('regressionSeeUnstable', { per: informative / terms }));
  if (kind === 'binary') {
    for (const variable of factors.filter(isFactor)) {
      const seen = new Map();
      for (const row of rows) { const level = String(row[variable.name]); seen.set(level, (seen.get(level) ?? new Set()).add(String(row[outcome.name]))); }
      const single = [...seen].filter(([, results]) => results.size === 1).map(([level]) => level);
      if (single.length) lines.push(T('regressionSeeSeparate', { name: nameOf(variable), levels: { list: single.slice(0, 5), more: single.length > 5 } }));
    }
  }
  return { ...facts, warning: lines.length > 2 + (missing > 0 ? 1 : 0) + (['binary', 'nominal'].includes(kind) ? 1 : 0) };
}

const countTable = (rows, variable) => {
  const levels = typedLevels(variable, rows);
  const total = rows.filter((row) => !isBlank(row[variable.name])).length;
  return { type: 'table', head: ['n (%)'], rows: levels.map((level) => { const count = rows.filter((row) => String(row[variable.name]) === String(level)).length; return { label: String(level), cells: [{ count, percent: (100 * count) / total }] }; }) };
};

// The settings of the dedicated analyses that an earlier use may have left changed.
const LINEAR = { regressionModelType: 'linear', regressionConfidence: 0.95, regressionWeights: '', regressionNaAction: 'omit', regressionIntercept: true, regressionContrasts: {}, regressionLevels: {}, regressionEmmEnabled: false };
const GLM = { glmWeights: '', glmOffset: '', glmNaAction: 'omit', glmStart: '', glmEpsilon: 1e-8, glmMaxit: 25, glmFactorContrast: 'contr.treatment', glmLevels: '', glmShowConfint: true, glmConfidence: 0.95, glmConfintTest: 'LRT', glmShowAnova: true, glmAnovaTest: 'default', glmDispersion: '' };
const ORDINAL = { regressionModelType: 'ordinal', ordinalMethod: 'logistic', ordinalNaAction: 'omit', ordinalWeights: '', ordinalOffset: '', ordinalStart: '', ordinalMaxit: 2000, ordinalReltol: 1e-15, ordinalContrasts: '{}', ordinalPlotType: 'prob', ordinalPlotN: 101, ordinalPlotFrom: '', ordinalPlotTo: '', ordinalPlotAt: '{}' };

/** The analyses, for { dataset, outcome, factors, rows, event, person, length, family }. */
function analysisOf(test, about) {
  const { dataset, outcome, factors, rows, event, person, length, family } = about;
  const { keyFor } = toAnalysisData(dataset);
  const y = keyFor(outcome.id);
  const terms = factors.map((variable) => (isFactor(variable) ? `factor(${keyFor(variable.id)})` : keyFor(variable.id)));
  const generated = (fn, { response, group, ...example } = {}) => ({
    section: 'rs:' + fn, key: 'sig-01',
    example: {
      ...example, slots: { response: outcome.name, predictors: factors.map((variable) => variable.name), ...(group ? { group } : {}) },
      // A number without a level list would be read as categories, one for each value: [] says that it is an amount.
      levels: { ...(response ? { [outcome.name]: response } : {}), ...Object.fromEntries(factors.map((variable) => [variable.name, isFactor(variable) ? typedLevels(variable, rows) : []])) },
    },
  });
  // The other value first: the model is about the last one.
  const eventLast = () => typedLevels(outcome, rows).sort((a, b) => Number(String(a) === event) - Number(String(b) === event));
  const offset = length ? { columns: { 'options.offset': length.name } } : {};
  switch (test) {
    case 'linear-regression': {
      const listed = factors.find((variable) => !isFactor(variable)) ?? factors.find(isNumeric)
        ?? dataset.variables.find((variable) => isNumeric(variable) && variable !== outcome && variable.role === 'continuous');
      // The screen wants a numeric column beside the formula; without any, the same model in the other screen.
      if (!listed) return { section: 'glm', settings: { ...GLM, glmResponseVariable: outcome.id, glmPredictorVariables: factors.map((variable) => variable.id), glmFamily: 'gaussian', glmLink: 'identity', glmFormula: `${y} ~ ${terms.join(' + ')}` } };
      return { section: 'regression', settings: { ...LINEAR, outcomeVariable: outcome.id, predictorVariable: listed.id, regressionFormula: `${y} ~ ${terms.join(' + ')}` } };
    }
    case 'logistic-regression': {
      if (!zeroOne(outcome, rows)) return generated('glm', { response: eventLast(), values: { 'options.family': 'binomial' } });
      return { section: 'glm', settings: { ...GLM, glmResponseVariable: outcome.id, glmPredictorVariables: factors.map((variable) => variable.id), glmFamily: 'binomial', glmLink: 'logit', glmFormula: `${event === '1' ? y : `I(1 - ${y})`} ~ ${terms.join(' + ')}` } };
    }
    case 'quasi-poisson': case 'poisson':
      return { section: 'glm', settings: { ...GLM, glmResponseVariable: outcome.id, glmPredictorVariables: factors.map((variable) => variable.id), glmFamily: test === 'poisson' ? test : 'quasipoisson', glmLink: 'log', glmFormula: `${y} ~ ${[...terms, ...(length ? [`offset(log(${keyFor(length.id)}))`] : [])].join(' + ')}` } };
    case 'negative-binomial': return generated('glmNb');
    case 'ordinal-logistic': {
      // factor() in a formula does not work there: the level lists make categories of coded numbers.
      const levels = Object.fromEntries([outcome, ...factors.filter(isFactor)].map((variable) => [keyFor(variable.id), typedLevels(variable, rows).map(String)]));
      return { section: 'regression', settings: { ...ORDINAL, ordinalResponseVariable: outcome.id, ordinalPredictorVariables: factors.map((variable) => variable.id), ordinalPlotVariable: factors[0].id, ordinalFormula: `${y} ~ ${factors.map((variable) => keyFor(variable.id)).join(' + ')}`, ordinalLevels: JSON.stringify(levels) } };
    }
    case 'multinomial': return generated('multinom');
    case 'linear-mixed': return generated('lmer', { group: person.name });
    case 'logistic-mixed': return generated('glmer', { group: person.name, response: eventLast(), values: { 'options.family': 'binomial', 'options.link': 'logit' } });
    case 'poisson-mixed': return generated('glmer', { group: person.name, response: [], values: { 'options.family': 'poisson', 'options.link': 'log' }, ...offset });
    case 'ordinal-mixed': return generated('clmm', { group: person.name, response: typedLevels(outcome, rows) });
    default: return generated('geeglm', { response: family === 'binomial' ? eventLast() : [], columns: { 'options.id': person.name, ...offset.columns }, values: { 'options.corstr': 'exchangeable', 'options.family': family } });
  }
}
const zeroOne = (outcome, rows) => isNumeric(outcome) && rows.every((row) => [0, 1].includes(Number(row[outcome.name])));

// Where the first screen shows no p-values: the functions that take its result further.
const FOLLOW = { multinomial: ['multinomSummary', 'multinomConfint'], 'linear-mixed': ['lmerSummary', 'confintLmer'], 'logistic-mixed': ['glmerSummary', 'confintGlmer'], 'poisson-mixed': ['glmerSummary', 'confintGlmer'], 'ordinal-mixed': ['clmmSummary'], gee: ['geeSummary'] };
const REASONS = {
  'linear-regression': 'regressionReasonLinear', 'logistic-regression': 'regressionReasonLogistic', 'quasi-poisson': 'regressionReasonCount', 'ordinal-logistic': 'regressionReasonOrdinal', multinomial: 'regressionReasonMultinomial',
  'linear-mixed': 'regressionReasonMixed', 'logistic-mixed': 'regressionReasonMixed', 'ordinal-mixed': 'regressionReasonMixed', gee: 'regressionReasonGee',
};
const SCALE = { 'logistic-regression': 'regressionLimitOdds', 'logistic-mixed': 'regressionLimitOdds', 'ordinal-logistic': 'regressionLimitOrdinal', 'ordinal-mixed': 'regressionLimitOrdinal', multinomial: 'regressionLimitOdds', 'quasi-poisson': 'regressionLimitRate', poisson: 'regressionLimitRate', 'negative-binomial': 'regressionLimitRate', 'poisson-mixed': 'regressionLimitRate', 'linear-regression': 'regressionLimitLinear', 'linear-mixed': 'regressionLimitLinear' };

export const regressionFlow = {
  id: 'regression',
  scales: ['outcome'],
  areas: [],
  keys: ['outcome', 'unit', 'person', 'factors', 'measure', 'exposure', 'length', 'event', 'complete'],
  after: { outcome: ['factors', 'measure', 'exposure', 'length', 'event', 'complete'], unit: ['person', 'length'], person: [], factors: [], measure: ['exposure', 'length'], exposure: ['length'], length: [], event: ['complete'], complete: [] },
  steps({ dataset, answers, rs }) {
    const columns = columnsOf(dataset, KINDS);
    const steps = [{ id: 'outcome', title: T('regressionOutcomeTitle'), items: [{ type: 'column', key: 'outcome', legend: T('regressionOutcome'), options: columns, empty: T('testWizardNoColumns') }] }];
    const outcome = columns.find((item) => item.variable.id === answers.outcome)?.variable;
    if (!outcome) return steps;
    const stop = (text, rest = {}) => [...steps, { id: 'stop', items: [{ type: 'note', text }], ...rest }];
    const toSurvival = { go: [{ label: T('regressionSurvivalGo'), purpose: 'survival', answers: {} }], title: T('regressionSurvivalTitle') };
    const name = nameOf(outcome);
    const known = dataset.rows.filter((row) => !isBlank(row[outcome.name]));
    const values = known.map((row) => row[outcome.name]);
    let kind = kindOf(outcome, values);
    // Points with many steps: a coefficient for each step would say little.
    const manySteps = kind === 'ordinal' && isNumeric(outcome) && distinct(values) > STEPS;
    if (manySteps) kind = 'continuous';

    steps.push(unitStep(dataset, known));
    if (!answers.unit) return steps;
    const many = answers.unit === 'many';
    let person = null;
    if (many) {
      if (kind === 'nominal') return stop(T('regressionStopNominal'));
      const people = personChoices(dataset, outcome);
      steps.push({ id: 'person', about: [answers.outcome], title: T('regressionPersonTitle'), items: [{ type: 'select', key: 'person', label: T('regressionPerson'), options: people.map((variable) => ({ value: variable.id, label: nameOf(variable) })), empty: T('regressionPersonNone') }] });
      person = people.find((variable) => variable.id === answers.person) ?? null;
      if (!person) return steps;
    }

    const options = columns.map((item) => item.variable).filter((variable) => variable !== outcome && variable !== person);
    const factors = options.filter((variable) => (answers.factors ?? []).includes(variable.id));
    const card = { id: 'factors', about: [answers.outcome, answers.unit, answers.person], title: T('regressionFactorsTitle', { name }), items: [{ type: 'note', text: T('regressionFactorsNote') }, { type: 'several', key: 'factors', legend: T('regressionFactors'), options, empty: T('regressionFactorsNone') }] };
    steps.push(card);
    if (!factors.length) return steps;
    const facts = modelFacts(dataset, outcome, kind, factors, person ? [person] : []);
    card.items.push({ type: 'seen', lines: facts.lines, warning: Boolean(facts.blocked || facts.warning), status: Boolean(facts.blocked) });
    if (facts.blocked) return steps;
    const about = { dataset, outcome, factors, rows: facts.rows, person };
    const coded = factors.filter((variable) => isNumeric(variable) && isFactor(variable) && distinct(facts.rows.map((row) => row[variable.name])) > 2);

    let test;
    let sound = [];
    let discouraged = [];
    let data;
    const lines = [];
    let reason;
    if (kind === 'binary') {
      data = countTable(known, outcome);
      const levels = data.rows.map((row) => row.label);
      steps.push({
        id: 'event', about: [answers.outcome, answers.unit], title: name, data,
        items: [
          choice('event', T('regressionEvent'), levels.map((level) => ({ value: level, label: level }))),
          ...(answers.event === undefined ? [] : [choice('complete', T('regressionComplete', { level: answers.event }), [{ value: 'yes', label: T('regressionCompleteYes') }, { value: 'no', label: T('regressionCompleteNo') }])]),
        ],
      });
      if (!answers.event || !answers.complete) return steps;
      if (answers.complete === 'no') return stop(T('regressionSurvival'), toSurvival);
      Object.assign(about, { event: answers.event, family: 'binomial' });
      test = many ? 'logistic-mixed' : 'logistic-regression';
      sound = many ? [test, 'gee'] : [test];
      lines.push(T('regressionEventLine', { level: answers.event }));
    } else if (kind === 'continuous') {
      const sample = sampleOf(rs, name, values);
      data = { type: 'histogram', name, groups: [sample] };
      const whole = !manySteps && sample.values.length > 0 && sample.values.every((value) => Number.isInteger(value) && value >= 0);
      let shape = null;
      try { shape = describeShape(rs, [sample.values]); } catch { /* the histogram without words */ }
      steps.push({
        id: 'measure', about: [answers.outcome], title: T('regressionMeasureTitle', { name }), data,
        items: [
          { type: 'seen', lines: shapeLines(shape) },
          choice('measure', T('regressionMeasure'), [
            { value: 'amount', label: T('regressionAmount'), help: T('regressionAmountHelp') },
            ...(whole ? [{ value: 'count', label: T('regressionCount'), help: T('regressionCountHelp') }] : []),
            { value: 'time', label: T('regressionTime'), help: T('regressionTimeHelp') },
            { value: 'unsure', label: T('testWizardDesignUnsure') },
          ]),
          ...(answers.measure === 'unsure' ? [{ type: 'seen', status: true, lines: [T(whole ? 'regressionMeasureGuideCount' : 'regressionMeasureGuide')] }] : []),
        ],
      });
      if (!answers.measure || answers.measure === 'unsure') return steps;
      if (answers.measure === 'time') return stop(T('regressionSurvival'), toSurvival);
      if (answers.measure === 'count' && whole) {
        const lengths = options.filter((variable) => isNumeric(variable) && variable.role === 'continuous' && !factors.includes(variable));
        const length = lengths.find((variable) => variable.id === answers.length) ?? null;
        const items = [choice('exposure', T('regressionExposure'), [{ value: 'same', label: T('regressionExposureSame') }, { value: 'different', label: T('regressionExposureDifferent') }])];
        if (answers.exposure === 'different') {
          if (many) items.push({ type: 'note', text: T('regressionLengthLog') });
          items.push({ type: 'select', key: 'length', label: T(many ? 'regressionLengthLogged' : 'regressionLength'), options: lengths.map((variable) => ({ value: variable.id, label: nameOf(variable) })), empty: T('regressionLengthNone') });
        }
        const impossible = length && !many ? facts.rows.filter((row) => !isBlank(row[length.name]) && !(Number(row[length.name]) > 0)).length : 0;
        if (impossible) items.push({ type: 'seen', status: true, warning: true, lines: [T('regressionLengthZero', { count: impossible })] });
        steps.push({ id: 'exposure', about: [answers.outcome, answers.unit, answers.measure], title: T('regressionExposureTitle'), items });
        if (!answers.exposure || (answers.exposure === 'different' && !length) || impossible) return steps;
        Object.assign(about, { length: answers.exposure === 'different' ? length : null, family: 'poisson' });
        test = many ? 'gee' : 'quasi-poisson';
        // The form of glm.nb takes the logarithm of the lengths only, so it is offered when they are all the same.
        sound = many ? [test, 'poisson-mixed'] : [test, ...(about.length ? [] : ['negative-binomial'])];
        discouraged = many ? [] : ['poisson'];
        reason = many ? 'regressionReasonGeeCount' : null;
      } else {
        about.family = 'gaussian';
        // The form of lmer reads coded categories as amounts; that of GEE does not.
        const asAmounts = many && coded.length > 0;
        test = !many ? 'linear-regression' : asAmounts ? 'gee' : 'linear-mixed';
        sound = many && !asAmounts ? [test, 'gee'] : [test];
        if (manySteps) lines.push(T('regressionManySteps'));
        if (asAmounts) lines.push(T('regressionCodedGee', { names: { list: coded.map(nameOf) } }));
      }
    } else if (kind === 'ordinal') {
      data = countTable(known, outcome);
      test = many ? 'ordinal-mixed' : 'ordinal-logistic';
      sound = [test];
      if (!many && isNumeric(outcome)) discouraged = ['linear-regression'];
      lines.push(T('testWizardOrderShown', { order: data.rows.map((row) => row.label).join(' → ') }));
    } else {
      const wrong = coded.filter((variable) => variable.role === 'nominal');
      if (wrong.length) return stop(T('regressionStopCoded', { names: { list: wrong.map(nameOf) } }));
      data = countTable(known, outcome);
      test = 'multinomial';
      sound = [test];
      // rStats.js takes the first level in sorted order as the reference.
      lines.push(T('regressionBaseline', { level: String(typedLevels({ ...outcome, levels: undefined }, facts.rows)[0]) }));
    }

    const chosen = answers.test ?? test;
    const viaForm = chosen === 'logistic-regression' && !zeroOne(outcome, facts.rows);
    const follow = viaForm ? ['glmSummary', 'glmConfint'] : FOLLOW[chosen];
    return [...steps, {
      id: 'result', test, data, options: { sound, discouraged },
      reasons: [T(reason ?? REASONS[test])],
      lines: [
        ...lines,
        ...(follow ? [T('regressionFollow', { functions: { list: follow } })] : []),
        ...(chosen === 'negative-binomial' ? [T('regressionFollowNone')] : []),
        ...(chosen === 'ordinal-logistic' ? [T('regressionOrdinalT')] : []),
      ],
      limits: [T('regressionLimitAdjust'), T(chosen === 'gee' ? { gaussian: 'regressionLimitLinear', binomial: 'regressionLimitOdds', poisson: 'regressionLimitRate' }[about.family] : SCALE[chosen]), ...(chosen === 'gee' ? [T('regressionLimitGee')] : chosen === 'poisson-mixed' ? [T('regressionAgainstPoisson')] : [])],
      note: ['ordinal-logistic', 'negative-binomial'].includes(chosen) || follow ? null : undefined,
      against: (item) => (item === 'poisson' ? T('regressionAgainstPoisson') : discouraged.includes(item) ? T('regressionAgainstLinear') : null),
      open: (item) => analysisOf(item, about),
    }];
  },
};
