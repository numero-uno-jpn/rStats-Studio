import { optionText } from '../../i18n/options/index.js';
import { rowHasNumber } from '../shared.js';
import { variableChecks } from '../require-variables.js';

export async function run({ api, executionDataset, executionLocale, getOption, locale, t }) {
  let result;
  const O = optionText(executionLocale);
  const check = variableChecks({ executionDataset, getOption, t, executionLocale });
  const effect = check.variable('metaEffectVariable', 'metaEffectVariable', { numeric: true });
  const se = check.variable('metaSeVariable', 'metaSeVariable', { numeric: true });
  const moderator = check.variable('metaModeratorVariable', 'metaRegressionModerator', { numeric: true });
  const others = [...new Set(getOption('metaMoreModeratorVariables') ?? [])].map((id) => executionDataset.variables.find((variable) => variable.id === id)).filter(Boolean);
  if (others.some((variable) => !['number', 'integer'].includes(variable.type) || [effect.id, se.id, moderator.id].includes(variable.id))) throw new Error(O('meta.problem.moderators'));
  const moderators = [moderator, ...others];
  const columns = [effect, se, ...moderators];
  const paired = executionDataset.rows.filter((row) => columns.every(({ name }) => rowHasNumber(row[name])))
    .map((row) => ({ effect: Number(row[effect.name]), se: Number(row[se.name]), moderators: moderators.map(({ name }) => Number(row[name])) }));
  if (paired.length < 3) throw new Error(t('metaRegressionNeedsThreeStudies'));
  if (paired.length < moderators.length + 2) throw new Error(O('meta.problem.studies', { n: moderators.length + 2, moderators: moderators.length }));
  if (paired.some((item) => item.se <= 0)) throw new Error(t('metaRegressionPositiveSe'));
  if (moderators.some((_, at) => new Set(paired.map((item) => item.moderators[at])).size < 2)) throw new Error(t('metaRegressionModeratorVaries'));
  const confidence = Number(getOption('metaPooledConfidence') ?? 0.95);
  if (!(confidence > 0 && confidence < 1)) throw new Error(t('metaConfidenceInvalid'));
  const baseFit = api.tests.metagen(paired.map((item) => item.effect), paired.map((item) => item.se), {
    methodTau: getOption('metaTauMethod'), methodTauCi: getOption('metaTauCiMethod'), methodRandomCi: getOption('metaRandomCiMethod'), levelMa: confidence,
  });
  const fit = api.tests.metareg(baseFit, paired.map((item) => item.moderators));
  // A moderator that follows from the others is left out by the function, and its numbers would stand under another name.
  if (fit.beta.rowNames.length !== moderators.length + 1) throw new Error(O('meta.problem.overlap'));
  // They come without names of their own.
  moderators.forEach((variable, at) => { fit.beta.rowNames[at + 1] = variable.label || variable.name; });
  result = { kind: 'meta-regression', values: fit, moderatorName: moderators.map((variable) => variable.label || variable.name).join(', '), exponentiate: getOption('metaRegExponentiate'), omitted: executionDataset.rows.length - paired.length };
  return result;
}
