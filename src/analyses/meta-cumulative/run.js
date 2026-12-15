import { formatMetaCumulativeSummary } from './format.js';
import { rowHasNumber } from '../shared.js';
import { variableChecks } from '../require-variables.js';

export async function run({ api, executionDataset, executionLocale, getOption, locale, t }) {
  let result;
  const check = variableChecks({ executionDataset, getOption, t, executionLocale });
  const effect = check.variable('metaEffectVariable', 'metaEffectVariable', { numeric: true });
  const se = check.variable('metaSeVariable', 'metaSeVariable', { numeric: true });
  const study = executionDataset.variables.find((v) => v.id === getOption('metaStudyVariable'));
  const order = check.variable('metaCumulativeOrderVariable', 'metaCumulativeOrder', { optional: true });
  let paired = executionDataset.rows.map((row) => ({ row, effect: Number(row[effect.name]), se: Number(row[se.name]), order: order ? row[order.name] : null }))
    .filter((item) => rowHasNumber(item.row[effect.name]) && rowHasNumber(item.row[se.name]));
  if (paired.length < 2) throw new Error(t('metaCumulativeNeedsTwoStudies'));
  if (paired.some((item) => item.se <= 0)) throw new Error(t('metaRegressionPositiveSe'));
  if (order) paired.sort((a, b) => {
    const av = a.order, bv = b.order;
    if (av === null || av === undefined || av === '') return bv === null || bv === undefined || bv === '' ? 0 : 1;
    if (bv === null || bv === undefined || bv === '') return -1;
    if (typeof av === 'number' && typeof bv === 'number') return av - bv;
    return String(av).localeCompare(String(bv), locale.value, { numeric: true });
  });
  const metaOptions = { methodTau: getOption('metaTauMethod'), methodTauCi: getOption('metaTauCiMethod'), methodRandomCi: getOption('metaRandomCiMethod') };
  const overall = api.tests.metagen(paired.map((item) => item.effect), paired.map((item) => item.se), metaOptions);
  const cumulative = api.tests.metacum(overall, { pooled: getOption('metaCumulativePooled') });
  const studyLabels = paired.map((item, i) => study && item.row[study.name] !== null && item.row[study.name] !== '' ? String(item.row[study.name]) : 'Study ' + (i + 1));
  const orderName = order ? (order.label || order.name) : '';
  result = { kind: 'meta-cumulative', values: overall, cumulative, studyLabels, pooled: getOption('metaCumulativePooled'), exponentiate: getOption('metaCumulativeExponentiate'), orderName,
    formatted: formatMetaCumulativeSummary(overall, cumulative, studyLabels, locale.value, getOption('metaCumulativePooled'), getOption('metaCumulativeExponentiate'), orderName) };
  return result;
}
