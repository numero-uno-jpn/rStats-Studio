import { limitsOf } from '../../services/limits.js';
import { missingGroupAlone, missingTable } from '../missing-by-group.js';
import { ratioUnit } from '../table-shared.js';
import { warningTexts } from '../../services/engine-warnings.js';

const LARGE = 0.1;
export const isLarge = (difference) => Math.abs(difference) >= LARGE;

/** The scores that both groups have, before the adjustment, and how many people of each group lie outside. Null without scores. */
function commonRange({ scores, treat }) {
  if (!scores || !treat) return null;
  const own = [0, 1].map((group) => Array.from(scores).filter((_, i) => treat[i] === group));
  const [control, treated] = own.map((values) => limitsOf(values));
  const [low, high] = [Math.max(control[0], treated[0]), Math.min(control[1], treated[1])];
  return { low, high, outside: own.map((values) => values.filter((score) => score < low || score > high).length) };
}

/** The tables of a propensity score analysis: the people, the balance of the covariates and the weights. The values are those of rStats.js. */
export function propensityTables({ result, tableLocale }, { T, t, format }) {
  const { design } = result;
  const { groups, terms } = design;
  const matching = design.method === 'match';
  const named = (group) => T(group ? 'psTreated' : 'psControl', { name: groups[group].level });
  // The people the effect is asked for: some of them can be left without a partner.
  const asked = groups[design.estimand === 'ATC' ? 0 : 1];
  const leftOut = design.total - design.places.length;
  const { number } = format;

  const people = {
    id: 'people', title: T('psPeopleOnly'),
    columns: [
      { key: 'name', label: T('psGroup'), type: 'text' },
      { key: 'n', label: 'n', type: 'integer' },
      ...(matching ? [{ key: 'kept', label: T('psMatched'), type: 'integer' }, { key: 'left', label: T('psUnmatched'), type: 'integer' }] : []),
    ],
    rows: [1, 0].map((group) => {
      const { n, kept } = groups[group];
      return { name: named(group), n, kept, left: n - kept };
    }),
    notes: [
      T(`psFor.${design.estimand}`),
      matching ? T('psMatching', { ratio: design.ratio, caliper: design.caliper ? T('psCaliper', { value: String(design.caliper).replace('.', format.point) }) : T('psNoCaliper') }) : '',
      matching ? T('psInOrder') : '',
      matching && asked.n > asked.kept ? T('psLeft', { n: asked.n - asked.kept, total: asked.n, level: asked.level }) : '',
      leftOut > 0 ? T('rowsLeftOut', { n: leftOut }) : '', missingGroupAlone(design.missing, T),
      ...warningTexts(design.warnings, format.locale),
    ],
  };

  const missing = missingTable(design.missing, { T, format, named });
  const common = commonRange(design);
  const scores = groups[0].scores ? [{
    id: 'scores', title: T('psScores'),
    columns: [
      { key: 'name', label: T('psGroup'), type: 'text' },
      { key: 'low', label: T('psMin'), type: 'ratio' }, { key: 'high', label: T('psMax'), type: 'ratio' },
      { key: 'below', label: T('psBelow'), type: 'integer' }, { key: 'above', label: T('psAbove'), type: 'integer' },
      ...(common ? [{ key: 'outside', label: T('psOutsideCommon'), type: 'integer' }] : []),
    ],
    rows: [1, 0].map((group) => {
      const { scores: [low, high], below, above } = groups[group];
      return { name: named(group), low, high, below, above, outside: common?.outside[group] };
    }),
    notes: [common ? (common.low <= common.high ? T('psCommon', { low: number(common.low, 3), high: number(common.high, 3) }) : T('psNoCommon')) : '', groups.some(({ below, above }) => below || above) ? T('psOutside') : ''],
  }] : [];

  const cell = ({ mean, sd }, category) => (category ? `${number(100 * mean, 1)}%` : `${format.cell(mean, 'estimate', sd)} (${format.cell(sd, 'estimate', sd)})`);
  // The mark stands before the number, so that the decimal points stay below each other.
  const difference = (value) => (isLarge(value) ? '* ' : '') + number(value, 3);
  const large = (key) => terms.filter((term) => isLarge(term[key])).length;
  const balance = {
    id: 'balance', title: T('psBalance'),
    columns: [
      { key: 'name', label: T('psCovariate'), type: 'text' },
      { key: 'smdBefore', label: T('psBefore', { what: T('psSmd') }), type: 'estimate', tip: 'smd' },
      { key: 'smdAfter', label: T('psAfter', { what: T('psSmd') }), type: 'estimate' },
      { key: 'ratioBefore', label: T('psBefore', { what: T('psRatio') }), type: 'statistic' },
      { key: 'ratioAfter', label: T('psAfter', { what: T('psRatio') }), type: 'statistic' },
    ],
    rows: terms.map((term) => ({
      name: term.name, smdBefore: difference(term.smdBefore), smdAfter: difference(term.smdAfter),
      ratioBefore: term.category ? '' : term.ratioBefore, ratioAfter: term.category ? '' : term.ratioAfter,
    })),
    notes: [T('psCount', { total: terms.length, before: large('smdBefore'), after: large('smdAfter') }), T('psLarge'), T('psDirection'), T('psUnmeasured')],
  };
  const background = {
    id: 'background', title: T('psBackground'),
    columns: [
      { key: 'name', label: T('psCovariate'), type: 'text' },
      ...[['Before', 'psBefore'], ['After', 'psAfter']].flatMap(([when, words]) => [1, 0].map((group) => ({ key: `${group ? 'treated' : 'control'}${when}`, label: T(words, { what: groups[group].level }), type: 'estimate' }))),
    ],
    rows: terms.map(({ name, category, before, after }) => ({
      name, treatedBefore: cell(before[1], category), controlBefore: cell(before[0], category), treatedAfter: cell(after[1], category), controlAfter: cell(after[0], category),
    })),
    notes: [T('psCells')],
  };
  const compared = result.outcome ? outcomeTables(result, { T, t, format, locale: tableLocale, named }) : [];
  if (matching) return [people, ...missing, balance, background, ...scores, ...compared];

  const weights = {
    id: 'weights', title: T('psWeights'),
    columns: [
      { key: 'name', label: T('psGroup'), type: 'text' }, { key: 'n', label: 'n', type: 'integer' }, { key: 'ess', label: T('psEss'), type: 'estimate' },
      { key: 'mean', label: T('psMean'), type: 'statistic' },
      { key: 'min', label: T('psMin'), type: 'statistic' }, { key: 'max', label: T('psMax'), type: 'statistic' },
      { key: 'cv', label: T('psCv'), type: 'statistic' },
    ],
    rows: [1, 0].map((group) => {
      const { n, weights: { range, mean, cv, ess } } = groups[group];
      return { name: named(group), n, mean, cv, min: range[0], max: range[1], ess: number(ess, 1) };
    }),
    notes: [
      design.converged === false ? T('psNotConverged') : '',
      design.trim ? T(design.trim.lower ? 'psTrimmedBoth' : 'psTrimmed', { share: number(100 * design.trim.share, 0) }) : '',
      design.stabilized ? T('psStable') : '', T('psEssNote'),
    ],
  };
  return [people, ...missing, balance, background, weights, ...scores, ...compared];
}

const MEASURES = { continuous: 'psDifference', binary: 'psOddsRatio', survival: 'psHazardRatio' };

/** The outcome before and after the adjustment; for a matched yes/no outcome also what the sets say within themselves. */
function outcomeTables({ design, outcome }, { T, t, format, locale, named }) {
  const { type, effects, within } = outcome;
  const { number } = format;
  const matching = design.method === 'match';
  const level = Number(100 * outcome.confLevel).toLocaleString(locale, { maximumFractionDigits: 4 });
  const [shown, summary] = { continuous: [({ mean, sd }) => format.cell(mean, 'estimate', sd), 'psOutcomeMeans'], binary: [({ mean }) => `${number(100 * mean, 1)}%`, 'psOutcomeShares'], survival: [({ events, n }) => `${events} / ${n}`, 'psOutcomeEvents'] }[type];
  const numbers = ({ estimate, stdError, lower, upper, p }) => ({ estimate, limits: [lower, upper], p, unit: type === 'continuous' ? stdError : ratioUnit(estimate, stdError) });
  const none = { estimate: t('notEstimable'), limits: '', p: '' };
  const measure = [
    { key: 'estimate', label: T(MEASURES[type]), type: 'estimate' }, { key: 'limits', label: T('ci', { level }), type: 'interval' }, { key: 'p', label: t('p'), type: 'p' },
  ];
  const title = { name: type === 'continuous' ? outcome.name : `${outcome.name} = ${outcome.event}` };
  const whenOf = (line) => T(line.when === 'before' ? 'before' : 'after');
  const groupsOf = (line) => ({ treated: shown(line.groups[1]), control: shown(line.groups[0]) });
  // A yes/no outcome in three measures, each before and after. (Records made before 2026-12-26 have the odds ratio only.)
  const inRisks = effects.every((line) => line.risks);
  const percent = ({ estimate, stdError, lower, upper, p }) => ({ estimate: 100 * estimate, limits: [100 * lower, 100 * upper], p, unit: 100 * stdError });
  const measures = [
    ['psRiskDifference', (line) => line.risks.difference, percent], ['psRiskRatio', (line) => line.risks.ratio, numbers], ['psOddsRatio', (line) => line, numbers],
  ];
  return [
    {
      id: 'outcome', title: T('psOutcome', title),
      columns: [
        { key: 'name', label: '', type: 'text' }, ...(inRisks ? [{ ...measure[0], label: T('psEstimate') }, ...measure.slice(1)] : measure),
        { key: 'treated', label: named(1), type: 'estimate' }, { key: 'control', label: named(0), type: 'estimate' },
      ],
      rows: inRisks
        ? measures.flatMap(([key, valuesOf, written]) => [
          { name: T(key), estimate: '', limits: '', p: '', treated: '', control: '' },
          ...effects.map((line) => ({ name: whenOf(line), ...(valuesOf(line).none ? none : written(valuesOf(line))), ...groupsOf(line) })),
        ])
        : effects.map((line) => ({ name: whenOf(line), ...(line.none ? none : numbers(line)), ...groupsOf(line) })),
      notes: [
        T(`psFor.${design.estimand}`),
        type === 'continuous' || inRisks ? T('psDifferenceNote') : '', type === 'continuous' ? '' : T('psRatioNote'), T(summary),
        // Records made before 2026-12-27 took the weights as fixed, and do not say why.
        ...(matching ? [T('psErrorsSets')] : outcome.errors === 'psErrorsEstimated' ? [T('psErrorsEstimated')] : [T('psErrorsRobust'), outcome.errors ? T(outcome.errors) : '']),
        effects.some((line) => line.none) ? T('psNoRatio') : '',
        outcome.missing ? T('psOutcomeMissing', { n: outcome.missing }) : '',
        outcome.broken ? T('psBroken', { n: outcome.broken }) : '',
        T('psUnmeasured'), ...warningTexts(outcome.warnings, format.locale),
      ],
    },
    ...(outcome.curves ? [{
      id: 'survival', title: T('psMedians', title),
      columns: [{ key: 'name', label: '', type: 'text' }, { key: 'n', label: 'n', type: 'integer' }, { key: 'events', label: t('events'), type: 'integer' }, { key: 'median', label: T('psMedian'), type: 'estimate' }, { key: 'limits', label: T('ci', { level }), type: 'text' }],
      rows: effects.flatMap((line) => [
        { name: whenOf(line), n: '', events: '', median: '', limits: '' },
        ...[1, 0].map((group) => {
          const [median, ...limits] = outcome.curves[line.when].medians[group];
          const written = (value) => format.cell(value, 'estimate', value);
          return { name: named(group), n: line.groups[group].n, events: line.groups[group].events, median, limits: limits.length ? `[${limits.map(written).join(format.point === ',' ? '; ' : ', ')}]` : '' };
        }),
      ]),
      notes: [T('psMedianNote'), T(!matching ? 'psCurveWeights' : outcome.curves.after.bounded ? 'psCurveSets' : 'psNoBand')],
    }] : []),
    ...(within ? [{
      id: 'within', title: T('psWithin', title), columns: [{ key: 'name', label: '', type: 'text' }, ...measure],
      rows: within.rows.length ? within.rows.map((row) => ({ name: T(`psWithin.${row.id}`), ...numbers(row) })) : [{ name: T('psWithin.conditional'), ...none }],
      notes: [T('psWithinNote'), T('psSets', { n: within.sets }), within.left ? T('psSetsLeft', { n: within.left }) : '', within.rows.length ? '' : T('psNoRatio')],
    }] : []),
  ];
}
