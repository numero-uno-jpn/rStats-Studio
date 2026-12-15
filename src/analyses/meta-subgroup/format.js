import { createTranslator } from '../../i18n/messages.js';

export function formatMetaSubgroupSummary(fit, localeCode, exponentiate, subgroupName) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(exponentiate ? Math.exp(value) : value) : '—';
  const raw = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const p = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.format(value)) : '—';
  const rows = fit.levels.map((level, i) => [level, fit['k.w'][i], fmt(fit['TE.common.w'][i]), raw(fit['seTE.common.w'][i]), fmt(fit['TE.random.w'][i]), raw(fit['seTE.random.w'][i]), raw(fit['tau2.w'][i]), raw(fit['Q.w'][i])].join('  |  '));
  return [t('meta-subgroup'), t('studies') + ': ' + fit.levels.reduce((sum, _, i) => sum + fit['k.w'][i], 0) + '  |  ' + t('metaSubgroupVariable') + ': ' + subgroupName,
    [t('subgroup'), t('studies'), t('metaCommon'), t('standardError'), t('metaRandom'), t('standardError'), t('tauSquared'), t('cochranQ')].join('  | '),
    ...rows,
    t('metaBetweenSubgroupCommon') + ': Q = ' + raw(fit['Q.b.common']) + ', df = ' + fit['df.Q.b'] + ', p = ' + p(fit['pval.Q.b.common']),
    t('metaBetweenSubgroupRandom') + ': Q = ' + raw(fit['Q.b.random']) + ', df = ' + fit['df.Q.b'] + ', p = ' + p(fit['pval.Q.b.random']),
    t('metaWithinSubgroupQ') + ': ' + raw(fit['Q.w.common']) + '  |  ' + t('tauSquared') + ': ' + raw(fit.tau2),
    ...(fit.warnings?.length ? ['', ...fit.warnings] : [])].join('\n');
}

/** Formatted output for one locale (see analyses/registry.js). */
export function format(result, code, { api }) {
  return result.kind === 'meta-subgroup'
    ? formatMetaSubgroupSummary(result.values, code, result.exponentiate, result.subgroupName)
    : api.formatResult(result.values, code);
}
