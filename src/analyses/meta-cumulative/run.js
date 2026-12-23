import { rowHasNumber } from '../shared.js';
import { orderedByTime } from '../../services/time-order.js';
import { variableChecks } from '../require-variables.js';

export async function run({ api, executionDataset, executionLocale, getOption, locale, t }) {
  let result;
  const check = variableChecks({ executionDataset, getOption, t, executionLocale });
  const effect = check.variable('metaEffectVariable', 'metaEffectVariable', { numeric: true });
  const se = check.variable('metaSeVariable', 'metaSeVariable', { numeric: true });
  const study = executionDataset.variables.find((v) => v.id === getOption('metaStudyVariable'));
  const order = check.variable('metaCumulativeOrderVariable', 'metaCumulativeOrder', { optional: true });
  const usable = (row) => rowHasNumber(row[effect.name]) && rowHasNumber(row[se.name]);
  const paired = orderedByTime(executionDataset, order, { locale: locale.value, required: usable })
    .filter(({ row }) => usable(row)).map(({ row }) => ({ row, effect: Number(row[effect.name]), se: Number(row[se.name]) }));
  if (paired.length < 2) throw new Error(t('metaCumulativeNeedsTwoStudies'));
  if (paired.some((item) => item.se <= 0)) throw new Error(t('metaRegressionPositiveSe'));
  const studyLabels = paired.map((item, i) => study && item.row[study.name] !== null && item.row[study.name] !== '' ? String(item.row[study.name]) : 'Study ' + (i + 1));
  const metaOptions = { methodTau: getOption('metaTauMethod'), methodTauCi: getOption('metaTauCiMethod'), methodRandomCi: getOption('metaRandomCiMethod'), studlab: studyLabels };
  const overall = api.tests.metagen(paired.map((item) => item.effect), paired.map((item) => item.se), metaOptions);
  const cumulative = api.tests.metacum(overall, { pooled: getOption('metaCumulativePooled') });
  const orderName = order ? (order.label || order.name) : '';
  result = { kind: 'meta-cumulative', values: overall, cumulative, studyLabels, pooled: getOption('metaCumulativePooled'), exponentiate: getOption('metaCumulativeExponentiate'), orderName };
  return result;
}
