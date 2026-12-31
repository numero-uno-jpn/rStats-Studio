// Purpose "do measurements or raters agree": kappa for categories, intraclass correlation for scores, Bland–Altman for
// two ways of measuring, Cronbach's alpha for the items of a questionnaire. The columns are what is compared; one row is
// one person or thing that was rated.
import { orderedLevels } from '../data-definitions.js';
import { quoteColumnName, quoteText as quoted } from '../row-filter.js';
import { MAX_GROUPS } from '../test-wizard.js';
import { T, choice, columnOf, distinct, isBlank, isNumeric, levelsKey, nameOf, orderStep, leftOut, unitStep, valuesOf } from './flow.js';

// Whole numbers with up to this many different values may be codes, steps or amounts: that is asked.
const FEW_VALUES = 10;
const complete = (rows, columns) => rows.filter((row) => columns.every((column) => !isBlank(row[column.name])));
const generated = (fn, example) => ({ section: 'rs:' + fn, key: 'sig-01', example });
const numericOrder = (levels) => [...levels].sort((a, b) => Number(a) - Number(b));

// The columns that can be chosen: not only those with two or more values, since a rater may give one answer to all.
const ratingColumns = (dataset) => dataset.variables.filter((variable) => {
  if (variable.role === 'id') return false;
  const count = distinct(valuesOf(dataset, variable));
  return count >= 1 && (isNumeric(variable) || count <= MAX_GROUPS);
});

/** What the columns hold together: { numeric, levels, scale }. scale: 'names' | 'steps' | 'amount', or null: to be asked. */
function scaleOf(dataset, columns, { what, meaning }) {
  const numeric = columns.every(isNumeric);
  const values = columns.flatMap((column) => valuesOf(dataset, column));
  const observed = orderedLevels(columns.find((column) => column.levels?.length) ?? columns[0], values);
  const levels = numeric ? numericOrder(observed) : observed;
  const roles = columns.map((column) => column.role);
  if (levels.length <= 2) return { numeric, levels, scale: what === 'methods' && numeric && roles.includes('continuous') && !levels.every((level) => Number.isInteger(Number(level))) ? 'amount' : 'names' };
  if (!numeric) return roles.includes('ordinal') ? { numeric, levels, scale: 'steps' } : { numeric, levels, scale: meaning === 'amount' ? null : meaning ?? null, asked: true };
  if (roles.every((role) => role === 'ordinal')) return { numeric, levels, scale: 'steps' };
  if (levels.length > FEW_VALUES || !levels.every((level) => Number.isInteger(Number(level)))) return { numeric, levels, scale: 'amount' };
  return { numeric, levels, scale: meaning ?? null, asked: true };
}

function pairTable(rows, [first, second], levels) {
  return {
    type: 'table', head: levels.map((level) => `${nameOf(second)}: ${level}`),
    rows: levels.map((level) => ({ label: `${nameOf(first)}: ${level}`, cells: levels.map((other) => ({ count: rows.filter((row) => String(row[first.name]) === level && String(row[second.name]) === other).length })) })),
  };
}
const countTable = (dataset, columns, levels) => ({
  type: 'table', head: columns.map(nameOf),
  rows: levels.map((level) => ({ label: level, cells: columns.map((column) => ({ count: valuesOf(dataset, column).filter((value) => !isBlank(value) && String(value) === level).length })) })),
});
/** Differences against means of two columns of numbers, with the mean difference and the limits of agreement. */
function differenceFigure(rs, rows, [first, second]) {
  if (rows.length < 3) return undefined;
  try {
    const fit = rs.tests.blandAltman(rows.map((row) => Number(row[first.name])), rows.map((row) => Number(row[second.name])));
    return {
      type: 'scatter', points: fit.means.map((x, i) => ({ x, y: fit.diffs[i] })), xName: T('agreementAxisMean'), yName: `${nameOf(first)} − ${nameOf(second)}`,
      levels: [{ y: fit.meanDiff }, { y: fit.lowerLimit, dashed: true }, { y: fit.upperLimit, dashed: true }],
    };
  } catch { return undefined; }
}
// What the figure shows, in words (no test): do the differences, or their spread, change with the size of the values?
function describeSpread(rs, rows, [first, second]) {
  try {
    const fit = rs.tests.blandAltman(rows.map((row) => Number(row[first.name])), rows.map((row) => Number(row[second.name])));
    const { cor } = rs.descriptive;
    const clear = (values) => rows.length >= 20 && Math.abs(cor(fit.means, values, { method: 'spearman' })) >= 0.3;
    return clear(fit.diffs.map((value) => Math.abs(value - fit.meanDiff))) ? 'agreementSeenWider' : clear(fit.diffs) ? 'agreementSeenShift' : 'agreementSeenSteady';
  } catch { return 'agreementSeenSteady'; }
}
/** Items that go down when the sum of the others goes up. */
function oppositeItems(rs, rows, columns) {
  return columns.filter((column) => {
    try {
      const own = rows.map((row) => Number(row[column.name]));
      const rest = rows.map((row) => columns.reduce((sum, other) => sum + (other === column ? 0 : Number(row[other.name])), 0));
      return rs.tests.corTest(own, rest).estimate < 0;
    } catch { return false; }
  });
}

export const agreementFlow = {
  id: 'agreement',
  keys: ['what', 'columns', 'meaning', 'unit', 'subject', 'truth', 'spread', 'raters', 'offset', 'use', 'reversed'],
  after: { what: ['meaning', 'subject', 'truth', 'spread', 'raters', 'offset', 'use', 'reversed'], columns: ['meaning', 'subject', 'spread', 'reversed'], meaning: [], unit: ['subject', 'truth'], subject: [], truth: [], spread: [], raters: [], offset: [], use: [], reversed: [] },
  steps({ dataset, answers, rs }) {
    const { what } = answers;
    const steps = [{
      id: 'what', title: T('agreementWhatTitle'),
      items: [choice('what', T('testWizardPurposeQuestion'), [
        { value: 'raters', label: T('agreementRaters'), help: T('agreementRatersHelp') }, { value: 'methods', label: T('agreementMethods'), help: T('agreementMethodsHelp') },
        { value: 'retest', label: T('agreementRetest'), help: T('agreementRetestHelp') }, { value: 'items', label: T('agreementItems'), help: T('agreementItemsHelp') },
      ])],
    }];
    if (!what) return steps;
    const stop = (text, more = {}) => [...steps, { id: 'stop', items: [{ type: 'note', text }], ...more }];

    const options = ratingColumns(dataset);
    const columns = options.filter((variable) => answers.columns?.includes(variable.id));
    const numeric = columns.every(isNumeric);
    const hint = columns.length < 2 ? null : what === 'methods' && columns.length > 2 ? 'agreementTwoOnly' : !numeric && columns.some(isNumeric) ? 'agreementMixed' : null;
    steps.push({
      id: 'columns', title: T({ raters: 'agreementColumnsRaters', methods: 'agreementColumnsMethods', retest: 'agreementColumnsRetest', items: 'agreementColumnsItems' }[what]),
      items: [
        { type: 'several', key: 'columns', legend: T(what === 'methods' ? 'agreementChooseTwo' : 'agreementChooseMore'), options: options.length < 2 ? [] : options, empty: T('agreementNoColumns') },
        { type: 'note', text: T('agreementLayout') }, ...(hint ? [{ type: 'seen', status: true, warning: true, lines: [T(hint)] }] : []),
        ...(columns.length === 1 ? [{ type: 'seen', status: true, lines: [T('agreementOneMore')] }] : []),
      ],
    });
    if (columns.length < 2 || hint) return steps;
    const [first, second] = columns;
    const names = columns.map((column) => column.name);
    const { levels, scale, asked } = scaleOf(dataset, columns, answers);
    const rows = complete(dataset.rows, columns);
    const filter = T('agreementStopMissing', { left: dataset.rows.length - rows.length, expression: columns.map((column) => `!is.na(${quoteColumnName(column.name)})`).join(' & ') });
    if (rows.length < 2) return stop(T('agreementStopTooFew'));
    if (new Set(rows.flatMap((row) => names.map((name) => String(row[name])))).size < 2) return stop(T('testWizardOneValue'));
    // Words → numbers, as an expression for a new column (missing cells stay missing).
    const coding = levels.slice(0, -1).reduceRight((rest, level, i) => `ifelse(${quoteColumnName(first.name)} == ${quoted(level)}, ${i + 1}, ${rest})`, String(levels.length));

    if (what === 'items') {
      if (!numeric) return stop(T('agreementStopItemWords', { expression: coding }));
      steps.push(unitStep(dataset, rows, leftOut(dataset, rows)));
      if (!answers.unit) return steps;
      if (answers.unit === 'many') return stop(T('agreementStopMany'));
      const opposite = oppositeItems(rs, rows, columns);
      const [low, high] = [Number(levels[0]), Number(levels.at(-1))].sort((a, b) => a - b);
      steps.push({
        id: 'reversed', title: T('agreementReversedTitle'), data: levels.length <= FEW_VALUES ? countTable(dataset, columns, levels) : undefined,
        items: [
          { type: 'seen', warning: Boolean(opposite.length), lines: [opposite.length ? T('agreementSeenOpposite', { items: { list: opposite.map(nameOf) } }) : T('agreementSeenSame')] },
          choice('reversed', T('agreementReversedQuestion'), [{ value: 'none', label: T('agreementReversedNone') }, { value: 'done', label: T('agreementReversedDone') }, { value: 'some', label: T('agreementReversedSome') }]),
        ],
      });
      if (!answers.reversed) return steps;
      if (answers.reversed === 'some') return stop(T('agreementStopReversed', { low, high, expression: `${low + high} - ${quoteColumnName((opposite[0] ?? first).name)}` }));
      // Alpha takes no missing value; omega does (correlations of the pairs that are there), but needs three items.
      const gaps = rows.length < dataset.rows.length;
      if (gaps && columns.length < 3) return stop(filter);
      const test = gaps ? 'omega' : 'cronbach-alpha';
      const chosen = answers.test ?? test;
      return [...steps, {
        id: 'result', test, reasons: [T(gaps ? 'agreementReasonOmegaGaps' : 'agreementReasonAlpha')],
        lines: [T('testWizardRowsUsed', { count: gaps ? dataset.rows.length : rows.length }), ...(chosen === 'omega' ? [T('agreementReadOmega')] : [])],
        limits: [...(opposite.length ? [T('agreementLimitOpposite', { items: { list: opposite.map(nameOf) } })] : []), T('agreementLimitAlpha'), T('agreementLimitAlphaItems'), T('agreementLimitCutoff')],
        note: T('agreementNoteNoTest'), options: { sound: gaps ? ['omega'] : ['cronbach-alpha', ...(columns.length >= 3 ? ['omega'] : [])], discouraged: [] },
        open: (item) => (item === 'omega' ? generated('omega', { columns: { x: names }, values: { 'options.nfactors': 1 } }) : generated('cronbachAlpha', { columns: { x: names } })),
      }];
    }

    if (asked) {
      steps.push({
        id: 'meaning', title: T('agreementMeaningTitle'), data: countTable(dataset, columns, levels),
        items: [choice('meaning', T('agreementMeaningQuestion'), [
          { value: 'steps', label: T('agreementMeaningSteps'), help: T('agreementMeaningStepsHelp') }, ...(!numeric ? [] : [{ value: 'amount', label: T('agreementMeaningAmount'), help: T('agreementMeaningAmountHelp') }]), { value: 'names', label: T('agreementMeaningNames'), help: T('agreementMeaningNamesHelp') },
        ])],
      });
      if (!scale) return steps;
    }
    if (scale === 'steps' && !numeric) {
      const holder = columns.find((column) => column.levels?.length) ?? first;
      steps.push({ ...orderStep(dataset, holder), items: [{ type: 'note', text: T('testWizardOrderHelp') }, { type: 'order', key: levelsKey(holder), legend: nameOf(holder), levels }] });
      if (!answers[levelsKey(holder)]) return steps;
    }
    steps.push(unitStep(dataset, rows, leftOut(dataset, rows)));
    if (!answers.unit) return steps;
    const two = columns.length === 2;
    const amounts = what === 'methods' && scale === 'amount';
    if (answers.unit === 'many' && !(two && scale === 'amount' && what !== 'raters')) return stop(T('agreementStopMany'));
    const blandAltman = { section: 'bland-altman', settings: { blandAltmanXVariable: first.id, blandAltmanYVariable: second.id, blandAltmanTwo: 1.96, blandAltmanMode: 1, blandAltmanConfLevel: 0.95 } };
    const differences = two && numeric ? differenceFigure(rs, rows, columns) : undefined;
    const direction = T('agreementDirection', { first: nameOf(first), second: nameOf(second) });

    if (answers.unit === 'many') {
      const candidates = dataset.variables.filter((variable) => {
        if (columns.includes(variable)) return false;
        const count = distinct(rows.map((row) => row[variable.name]));
        return count >= 2 && count < rows.filter((row) => !isBlank(row[variable.name])).length && (variable.role === 'id' || !isNumeric(variable) || valuesOf(dataset, variable).every((value) => isBlank(value) || Number.isInteger(Number(value))));
      });
      steps.push({ id: 'subject', title: T('agreementSubjectTitle'), items: [{ type: 'select', key: 'subject', label: T('agreementSubjectLabel'), options: candidates.map((variable) => ({ value: variable.id, label: nameOf(variable) })), empty: T('agreementNoSubject') }] });
      const subject = candidates.find((variable) => variable.id === answers.subject);
      if (!subject) return steps;
      // Of the rows that are compared: the others are left out anyway.
      const nameless = rows.filter((row) => isBlank(row[subject.name])).length;
      if (nameless) return stop(T('agreementStopMissing', { left: nameless, expression: `!is.na(${quoteColumnName(subject.name)})` }));
      steps.push({ id: 'truth', title: T('agreementTruthTitle'), items: [choice('truth', T('agreementTruthQuestion'), [{ value: 'varying', label: T('agreementTruthVarying'), help: T('agreementTruthVaryingHelp') }, { value: 'constant', label: T('agreementTruthConstant'), help: T('agreementTruthConstantHelp') }, { value: 'unsure', label: T('testWizardDesignUnsure') }])] });
      if (!answers.truth) return steps;
      const constant = answers.truth === 'constant';
      return [...steps, {
        id: 'result', test: 'bland-altman-repeated', data: differences, reasons: [T('agreementReasonRepeated'), ...(answers.truth === 'unsure' ? [T('agreementReasonTruthUnsure')] : [])], lines: [direction],
        limits: [T('agreementLimitAcceptable'), T('agreementLimitCorrelation'), T('agreementLimitSubjects', { count: distinct(rows.map((row) => row[subject.name])) })], note: T('agreementNoteNoTest'),
        options: { sound: ['bland-altman-repeated'], discouraged: [] },
        open: () => generated('blandAltmanRepeated', { columns: { x: first.name, y: second.name, subject: subject.name }, values: { 'options.trueValue': constant ? 'constant' : 'varying', 'options.method': 'zou' } }),
      }];
    }

    if (amounts) {
      const seen = describeSpread(rs, rows, columns);
      steps.push({
        id: 'spread', title: T('agreementSpreadTitle'), data: differences,
        items: [
          { type: 'note', text: T('agreementSpreadHelp', { first: nameOf(first), second: nameOf(second) }) },
          { type: 'seen', lines: [T(seen)] },
          choice('spread', T('agreementSpreadQuestion'), [{ value: 'steady', label: T('agreementSpreadSteady') }, { value: 'changes', label: T('agreementSpreadChanges') }, { value: 'unsure', label: T('tableOneWizardBeliefUnsure') }]),
        ],
      });
      if (!answers.spread) return steps;
      const changes = answers.spread === 'changes' || (answers.spread === 'unsure' && seen !== 'agreementSeenSteady');
      const test = changes && rows.length >= 3 ? 'bland-altman-regression' : 'bland-altman';
      return [...steps, {
        id: 'result', test, data: differences, reasons: [...(answers.spread === 'unsure' ? [T(seen)] : []), T(test === 'bland-altman' ? 'agreementReasonBlandAltman' : 'agreementReasonRegression')], lines: [direction],
        limits: [T('agreementLimitAcceptable'), ...(answers.spread === 'unsure' ? [T('agreementLimitSpread')] : []), T('agreementLimitUnits'), T('agreementLimitCorrelation')], note: T('agreementNoteNoTest'),
        options: { sound: rows.length >= 3 ? [test, test === 'bland-altman' ? 'bland-altman-regression' : 'bland-altman'] : [test], discouraged: [] },
        open: (item) => (item === 'bland-altman' ? blandAltman : generated('blandAltmanRegression', { columns: { x: first.name, y: second.name } })),
      }];
    }

    if (scale !== 'amount' && two) {
      const ordered = scale === 'steps';
      // The order of the categories belongs to the first column of `ratings` in the form (generated/form-state.js).
      const kappa = (weight) => generated('kappa2', { columns: { ratings: names }, values: { ratings: { columns: columns.map((column) => column.id), column: first.id }, 'options.weight': weight }, levels: { [first.name]: levels } });
      const test = ordered ? 'weighted-kappa' : 'cohen-kappa';
      const same = rows.filter((row) => String(row[first.name]) === String(row[second.name])).length;
      return [...steps, {
        id: 'result', test, data: pairTable(rows, columns, levels), reasons: [T(ordered ? 'agreementReasonWeighted' : 'agreementReasonKappa')],
        lines: [T('agreementSeenSameCount', { same, count: rows.length, percent: Number(((100 * same) / rows.length).toPrecision(3)) }), ...(ordered ? [T('testWizardOrderShown', { order: levels.join(' → ') })] : [])],
        limits: [...(ordered ? [T('agreementLimitWeights')] : []), T('agreementLimitPrevalence'), T('agreementLimitKappaP'), T('agreementLimitCutoff'), ...(numeric && ordered ? [T('agreementLimitCorrelation')] : [])], note: T('agreementNoteKappa'),
        options: ordered ? { sound: ['weighted-kappa', 'weighted-kappa-linear'], discouraged: ['cohen-kappa'] } : { sound: ['cohen-kappa'], discouraged: [] },
        against: (item) => (ordered && item === 'cohen-kappa' ? T('agreementAgainstUnweighted') : null),
        open: (item) => kappa({ 'weighted-kappa': 'squared', 'weighted-kappa-linear': 'equal', 'cohen-kappa': 'unweighted' }[item]),
      }];
    }
    // Each pair of raters, for categories that cannot be put into the methods for three or more.
    const pairs = columns.slice(0, 3).flatMap((a, i) => columns.slice(0, 3).slice(i + 1).map((b) => ({ label: T('agreementComparePair', { first: nameOf(a), second: nameOf(b) }), purpose: 'agreement', answers: { ...answers, columns: [a.id, b.id] } })));
    if (scale === 'names' || !numeric) {
      if (!numeric) return stop(T('agreementStopWords', { expression: coding }), { go: pairs });
      if (rows.length < dataset.rows.length) return stop(filter, { go: pairs });
      return [...steps, {
        id: 'result', test: 'fleiss-kappa', data: countTable(dataset, columns, levels), reasons: [T('agreementReasonFleiss')],
        limits: [T('agreementLimitPrevalence'), T('agreementLimitKappaP'), T('agreementLimitCutoff')], note: T('agreementNoteKappa'), options: { sound: ['fleiss-kappa'], discouraged: [] },
        open: () => generated('kappamFleiss', { columns: { ratings: names } }),
      }];
    }

    // Scores and amounts: the intraclass correlation. Its form follows from three plain questions.
    const retest = what === 'retest';
    if (!retest) {
      steps.push({ id: 'raters', title: T('agreementWhoTitle'), items: [choice('raters', T('agreementWhoQuestion'), [{ value: 'same', label: T('agreementWhoSame'), help: T('agreementWhoSameHelp') }, { value: 'different', label: T('agreementWhoDifferent'), help: T('agreementWhoDifferentHelp') }, { value: 'unsure', label: T('testWizardDesignUnsure') }])] });
      if (!answers.raters) return steps;
    }
    const oneway = !retest && answers.raters !== 'same';
    if (!retest && !oneway) {
      steps.push({ id: 'offset', title: T('agreementOffsetTitle'), items: [choice('offset', T('agreementOffsetQuestion'), [{ value: 'yes', label: T('agreementOffsetYes'), help: T('agreementOffsetYesHelp') }, { value: 'no', label: T('agreementOffsetNo'), help: T('agreementOffsetNoHelp') }, { value: 'unsure', label: T('testWizardDesignUnsure') }])] });
      if (!answers.offset) return steps;
    }
    steps.push({ id: 'use', title: T('agreementUseTitle'), items: [choice('use', T('agreementUseQuestion'), [{ value: 'single', label: T('agreementUseSingle'), help: T('agreementUseSingleHelp') }, { value: 'average', label: T('agreementUseAverage', { count: columns.length }), help: T('agreementUseAverageHelp') }])] });
    if (!answers.use) return steps;
    const consistency = !oneway && !retest && answers.offset === 'no';
    const average = answers.use === 'average';
    const form = `ICC(${oneway ? '1' : consistency ? 'C' : 'A'}${oneway && !average ? '' : `,${average ? 'k' : '1'}`})`;
    const row = `ICC${oneway ? 1 : consistency ? 3 : 2}${average ? 'k' : ''}`;
    // icc takes complete rows only; ICC (Shrout and Fleiss's six forms) also takes rows with gaps.
    const gaps = rows.length < dataset.rows.length;
    const test = gaps ? 'icc-incomplete' : 'icc';
    const chosen = answers.test ?? test;
    const isIcc = chosen === test;
    return [...steps, {
      id: 'result', test, data: differences,
      reasons: [T(oneway ? 'agreementReasonOneway' : consistency ? 'agreementReasonConsistency' : 'agreementReasonAbsolute'), ...(answers.raters === 'unsure' && !retest ? [T('agreementReasonRatersUnsure')] : []), ...(answers.offset === 'unsure' && !oneway && !retest ? [T('agreementReasonOffsetUnsure')] : [])],
      lines: isIcc ? [T('agreementForm', { form }), ...(gaps ? [T('agreementReadRow', { row })] : [])] : [direction],
      limits: isIcc ? [T('agreementLimitIccSpread'), ...(average ? [T('agreementLimitAverage')] : []), ...(retest || oneway ? [] : [T('agreementLimitOtherRaters')]), T('agreementLimitCutoff'), T('agreementLimitCorrelation')] : [T('agreementLimitAcceptable'), T('agreementLimitCorrelation')],
      note: T(isIcc ? 'agreementNoteKappa' : 'agreementNoteNoTest'), options: { sound: [test, ...(two && differences ? ['bland-altman'] : [])], discouraged: [] },
      open: (item) => (item === 'bland-altman' ? blandAltman : gaps ? generated('ICC', { columns: { x: names } })
        : generated('icc', { columns: { ratings: names }, values: { 'options.model': oneway ? 'oneway' : 'twoway', ...(oneway ? {} : { 'options.type': consistency ? 'consistency' : 'agreement' }), 'options.unit': average ? 'average' : 'single' } })),
    }];
  },
};
