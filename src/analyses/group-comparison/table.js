import { joinRemarks } from '../../i18n/result-tables.js';
import { nameOfColumn, percent, smallestUnit } from '../table-shared.js';
import { warningTexts } from '../../services/engine-warnings.js';

/** The tables of a one-way ANOVA: the groups, the F test and the pairs. The values are those of rStats.js. */
export function anovaTables(record, { T, t, format }) {
  const { result, options = {} } = record;
  const { values, groupSummary, pairwise = [], sampleInfo: info = {} } = result;
  const outcome = nameOfColumn(record, options.outcomeVariable) || t('dependent');
  const meanOf = new Map(groupSummary.map((item) => [item.group, item.mean]));
  const unit = smallestUnit(groupSummary.map((item) => item.sd));
  const missing = (info.missingOutcome ?? 0);
  const invalid = (info.invalidOutcome ?? 0);
  const noGroup = (info.missingGroup ?? 0) + (info.invalidGroup ?? 0);
  const why = [...(missing + invalid ? [T('leftOutWhy', { missing, invalid })] : []), ...(noGroup ? [T('groupMissing', { n: noGroup })] : [])];
  // rStats.js compares the later group with the earlier one; its statistic is the studentized range q
  // (the difference over its standard error, times √2).
  const pairs = pairwise.map((pair) => {
    const difference = meanOf.get(String(pair.group2)) - meanOf.get(String(pair.group1));
    return { pair: `${pair.group2} − ${pair.group1}`, difference, statistic: pair.statistic, p: pair.pValue, interval: pair.confInt, unit: Math.SQRT2 * Math.abs(difference / pair.statistic) || unit };
  });
  return [
    {
      id: 'summary',
      title: T('summary', { name: outcome }),
      columns: [
        { key: 'name', label: nameOfColumn(record, options.groupVariable) || t('group'), type: 'text' },
        { key: 'n', label: 'n', type: 'integer' },
        { key: 'mean', label: t('mean'), type: 'estimate' },
        { key: 'sd', label: t('sd'), type: 'estimate' },
      ],
      rows: groupSummary.map(({ group, n, mean, sd }) => ({ name: group, n, mean, sd, unit })),
      notes: [],
    },
    {
      id: 'test',
      title: T('comparison', { name: outcome }),
      columns: [
        { key: 'statistic', label: values.statisticName ?? 'F', type: 'statistic' },
        { key: 'df1', label: `${T('df')} 1`, type: 'df' },
        { key: 'df2', label: `${T('df')} 2`, type: 'df' },
        { key: 'p', label: t('p'), type: 'p' },
      ],
      rows: [{ statistic: values.statistic, df1: values.parameter?.[0], df2: values.parameter?.[1], p: values.pValue }],
      notes: [
        t(result.varEqual ? 'anovaClassical' : 'anovaWelch'),
        info.excludedRows ? `${T('rowsLeftOut', { n: info.excludedRows })}${why.length ? ` (${joinRemarks(record.tableLocale, why)})` : ''}` : '',
        ...warningTexts(values.warnings, format.locale),
      ],
    },
    ...(result.effects ? [{
      id: 'effects',
      title: T('effectsOf', { name: outcome }),
      columns: [{ key: 'name', label: T('measure'), type: 'text' }, { key: 'estimate', label: T('estimate'), type: 'ratio' }, { key: 'interval', label: T('ci', { level: percent(result.effects.confLevel, record.tableLocale) }), type: 'interval' }],
      rows: result.effects.rows.map(({ id, estimate, confInt }) => ({ name: { eta: 'η²', omega: 'ω²' }[id], estimate, interval: confInt, unit: 0.1 })),
      notes: [T('etaNote'), result.varEqual ? '' : T('etaWelch')],
    }] : []),
    ...(pairs.length ? [{
      id: 'pairs',
      title: T('pairs', { name: outcome }),
      columns: [
        { key: 'pair', label: T('pair'), type: 'text' },
        { key: 'difference', label: T('meanDifference'), type: 'estimate' },
        ...(pairs.some(({ interval }) => interval) ? [{ key: 'interval', label: T('ci', { level: percent(result.confLevel, record.tableLocale) }), type: 'interval' }] : []),
        { key: 'statistic', label: 'q', type: 'statistic' },
        { key: 'p', label: t('p'), type: 'p' },
      ],
      rows: pairs,
      notes: [joinRemarks(record.tableLocale, [t(result.postHocChoice === 'tukey' ? 'anovaTukey' : 'anovaGamesHowell'), T('adjusted')])],
    }] : []),
  ];
}
