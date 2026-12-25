// Difference in differences: how much more the treated group changed than the control group, from before to after the start of the
// treatment. A linear model with the group, every point in time and the covariates; the variance is robust, within clusters
// where they are named. Models, variances and tests are those of rStats.js.
import { optionText } from '../../i18n/options/index.js';
import { loadRStatsArea } from '../../services/rstats.js';
import { formulaLevels, orderedLevels } from '../../services/data-definitions.js';
import { isAmount, shortColumns, termsOf, usablePlaces } from '../../services/propensity.js';
import { present } from '../../charts/chart-names.js';
import { weightedSummary } from '../propensity/design.js';
import { AnalysisInputError, variableChecks } from '../require-variables.js';

const nameOf = (variable) => variable.label || variable.name;
const isNumber = (value) => present(value) && Number.isFinite(Number(value));

export async function run({ executionDataset, executionLocale, getOption, api, rs, t }) {
  const O = optionText(executionLocale);
  const check = variableChecks({ executionDataset, getOption, t: (key) => O(`label.${key}`) ?? t(key), executionLocale });
  const fail = (key, values) => { throw new AnalysisInputError(O(`did.problem.${key}`, values)); };
  const outcome = check.variable('didOutcomeVariable', 'didOutcomeVariable', { numeric: true });
  const time = check.variable('didTimeVariable', 'didTimeVariable');
  const group = check.variable('didGroupVariable', 'didGroupVariable');
  const cluster = check.variable('didClusterVariable', 'didClusterVariable', { optional: true });
  const covariates = getOption('didCovariates').map((id) => executionDataset.variables.find((variable) => variable.id === id))
    .filter((variable) => variable && ![outcome, time, group].some(({ id }) => id === variable.id));
  const confLevel = Number(getOption('didConfidence'));
  if (!(confLevel > 0 && confLevel < 1)) fail('confidence');
  const groups = orderedLevels(group, executionDataset.rows.map((row) => row[group.name])).map(String);
  check.groups(group, 'didGroupVariable', groups, 'exactlyTwo');
  const treated = String(getOption('didTreatedValue'));
  if (!groups.includes(treated)) fail('treated');
  const levels = [groups.find((level) => level !== treated), treated];

  // The rows with everything the model needs.
  const rows = usablePlaces(executionDataset.rows, group, covariates).map((at) => executionDataset.rows[at])
    .filter((row) => isNumber(row[outcome.name]) && present(row[time.name]) && (!cluster || present(row[cluster.name])));
  const times = orderedLevels(time, rows.map((row) => row[time.name])).map(String);
  if (times.length < 2) fail('oneTime', { name: nameOf(time) });
  if (times.length > 100) fail('manyTimes', { name: nameOf(time), n: times.length });
  const first = times.indexOf(String(getOption('didFirstTreated')));
  if (first < 0) fail('start');
  if (first === 0) fail('noBefore', { value: times[0] });
  const y = rows.map((row) => Number(row[outcome.name]));
  const g = rows.map((row) => Number(String(row[group.name]) === treated));
  const at = rows.map((row) => times.indexOf(String(row[time.name])));
  const members = (own, inTime) => [...rows.keys()].filter((i) => g[i] === own && inTime(at[i]));
  for (const own of [0, 1]) {
    for (const [when, inTime] of [['before', (k) => k < first], ['after', (k) => k >= first]]) if (!members(own, inTime).length) fail(`empty.${when}`, { level: levels[own] });
  }
  if (new Set(y).size < 2) fail('constant', { name: nameOf(outcome) });
  const clusters = cluster ? rows.map((row) => String(row[cluster.name])) : null;
  const clusterCount = [0, 1].map((own) => new Set(clusters?.filter((_, i) => g[i] === own)).size);
  if (clusters && Math.min(...clusterCount) < 2) fail('fewClusters', { name: nameOf(cluster) });
  // Fewer clusters say less: the t distribution has one degree of freedom less than there are clusters.
  const df = clusters ? new Set(clusters).size - 1 : undefined;

  const columns = shortColumns(rows, covariates);
  const order = Object.fromEntries(covariates.flatMap((variable, i) => (isAmount(variable) ? [] : [[`c${i}`, orderedLevels(variable, columns[`c${i}`]).map(String)]])));
  const termOf = termsOf(covariates);
  const spelled = { '(Intercept)': '(Intercept)', g: `${nameOf(group)}: ${treated}`, d: `${treated} × ${nameOf(time)} ≥ ${times[first]}` };
  const readable = (name) => {
    if (spelled[name]) return spelled[name];
    if (/^t\d+$/.test(name)) return `${nameOf(time)}: ${times[Number(name.slice(1))]}`;
    if (/^e\d+$/.test(name)) return `${treated} × ${nameOf(time)}: ${times[Number(name.slice(1))]}`;
    const [, key, level] = /^(c\d+)([\s\S]*)$/.exec(name) ?? [];
    return key ? termOf(level ? `${key}_${level}` : key).name : name;
  };
  const steps = times.slice(1).map((_, i) => i + 1);
  // `own`: the columns that tell how the difference between the groups changes.
  function model(own) {
    const data = { y, g, ...columns, ...Object.fromEntries(steps.map((k) => [`t${k}`, at.map((k2) => Number(k2 === k))])), ...own };
    const formula = `y ~ ${['g', ...steps.map((k) => `t${k}`), ...Object.keys(own), ...Object.keys(columns)].join(' + ')}`;
    const fit = api.tests.lm(formula, data, { levels: formulaLevels(formula, order) });
    if (!(fit.dfResidual > 0)) return null;
    const vcov = rs.vcovCL(fit, clusters ? { cluster: clusters } : {});
    const given = { vcov, ...(df ? { df } : {}) };
    const [tests, limits] = [rs.coeftest(fit, given), rs.coefci(fit, { ...given, level: confLevel })];
    const line = (name) => {
      const i = tests.names.indexOf(name);
      if (i < 0 || !Number.isFinite(tests.estimate[i])) return null;
      return { estimate: tests.estimate[i], stdError: tests.stdError[i], statistic: tests.statistic[i], p: tests.pValue[i], lower: limits.lower[i], upper: limits.upper[i] };
    };
    return { tests: { ...tests, names: tests.names.map(readable) }, line };
  }

  const main = model({ d: rows.map((_, i) => g[i] * Number(at[i] >= first)) });
  if (!main) fail('few');
  const effect = main.line('d');
  if (!effect) fail('notEstimable');

  // The difference at each time against that at the last time before the start.
  const base = first - 1;
  const both = (k) => [0, 1].every((own) => members(own, (other) => other === k).length);
  let events = null;
  if (times.length > 2 && both(base)) {
    const shown = [...times.keys()].filter((k) => k !== base && both(k));
    const apart = model(Object.fromEntries(shown.map((k) => [`e${k}`, rows.map((_, i) => g[i] * Number(at[i] === k))])));
    if (apart) events = { base: times[base], left: times.length - 1 - shown.length, rows: shown.map((k) => ({ time: times[k], before: k < first, ...(apart.line(`e${k}`) ?? { none: true }) })) };
  }

  const multivariate = await loadRStatsArea('multivariate');
  const summary = (values, places) => ({ n: places.length, ...weightedSummary(multivariate, places.map((i) => values[i]), places.map(() => 1)) });
  const means = [0, 1].map((own) => [summary(y, members(own, (k) => k < first)), summary(y, members(own, (k) => k >= first))]);

  // The groups before the start: the outcome and the covariates.
  const early = [...rows.keys()].filter((i) => at[i] < first);
  const pick = (values) => early.map((i) => values[i]);
  const { balTab } = await loadRStatsArea('causal');
  const inEarly = Object.fromEntries(Object.entries({ y, ...columns }).map(([key, values]) => [key, pick(values)]).filter(([, values]) => new Set(values).size > 1));
  const kept = Object.fromEntries(Object.entries(order).filter(([key]) => inEarly[key]).map(([key, own]) => [key, own.filter((level) => inEarly[key].includes(level))]));
  const balance = Object.keys(inEarly).length ? balTab(pick(g), inEarly, { binary: 'std', ...(Object.keys(kept).length ? { levels: kept } : {}) }) : { rows: [], diffUn: [] };
  const baseline = balance.rows.map((key, i) => {
    const term = key === 'y' ? { name: nameOf(outcome), level: null } : termOf(key);
    const cells = key === 'y' ? y : columns[`c${term.at}`];
    const values = term.level === null ? cells : cells.map((cell) => Number(cell === term.level));
    return { name: term.name, category: term.level !== null, groups: [0, 1].map((own) => summary(values, early.filter((place) => g[place] === own))), difference: balance.diffUn[i] };
  });

  return {
    kind: 'did', values: main.tests,
    did: {
      outcome: nameOf(outcome), time: nameOf(time), start: times[first], levels, confLevel, effect, events, means, baseline,
      covariates: covariates.map(nameOf), cluster: cluster ? { name: nameOf(cluster), counts: clusterCount, df } : null,
      n: rows.length, left: executionDataset.rows.length - rows.length, times,
      points: rows.map((_, i) => [at[i], y[i], g[i]]),
      warnings: [...new Set(main.tests.warnings)],
    },
  };
}
