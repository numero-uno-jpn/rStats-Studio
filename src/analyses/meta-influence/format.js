import { createTranslator } from '../../i18n/messages.js';

export function formatMetaInfluenceSummary(overall, influence, baujat, studyLabels, localeCode, pooled, exponentiate) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(exponentiate ? Math.exp(value) : value) : '—';
  const raw = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const key = pooled === 'random' ? 'random' : 'common';
  const rows = studyLabels.map((label, i) => [label, fmt(influence.TE[i]), raw(influence.seTE[i]), fmt(influence.lower[i]), fmt(influence.upper[i]), raw(influence.tau2[i]), raw(influence.I2[i] * 100)].join('  |  '));
  const points = studyLabels.map((label, i) => [label, raw(baujat.x[i]), raw(baujat.y[i])].join('  |  '));
  return [t('meta-influence'), t('metaInfluenceBaseline') + ': ' + fmt(overall['TE.' + key]) + ' (' + fmt(overall['lower.' + key]) + ', ' + fmt(overall['upper.' + key]) + ')',
    t('metaInfluencePooled') + ': ' + t(pooled === 'random' ? 'metaRandom' : 'metaCommon'),
    [t('metaInfluenceOmittedStudy'), t('estimate'), t('standardError'), t('lowerCI'), t('upperCI'), t('tauSquared'), t('iSquared')].join('  | '),
    ...rows, '', t('metaBaujatTitle'), [t('study'), t('metaBaujatQContribution'), t('metaBaujatEffectInfluence')].join('  | '), ...points].join('\n');
}

/** Formatted output for one locale (see analyses/registry.js). */
export function format(result, code, { api }) {
  return result.kind === 'meta-influence'
    ? formatMetaInfluenceSummary(result.values, result.influence, result.baujat, result.studyLabels, code, result.pooled, result.exponentiate)
    : api.formatResult(result.values, code);
}
