import { joinRemarks } from '../../i18n/result-tables.js';
import { nameOfColumn, smallestUnit } from '../table-shared.js';
import { warningTexts } from '../../services/engine-warnings.js';

/** The tables of a t-test: what was compared, and the test (services/result-table.js). The values are those of rStats.js. */
export function tables(record, { T, t, format }) {
  const { result, options = {} } = record;
  const { values, testInfo: info, groups = [] } = result;
  const outcome = nameOfColumn(record, options.outcomeVariable) || t('dependent');
  const paired = info.mode === 'paired';
  const names = info.mode === 'independent' ? groups : paired ? [outcome, nameOfColumn(record, options.pairedVariable) || t('pairedWith')] : [outcome];
  const estimates = [values.estimate].flat();
  // Results saved before 0.4 have no standard deviations; a paired test then has no means of its two columns either.
  const summary = info.summary ?? info.sampleSizes.map((n, i) => ({ n, mean: paired ? undefined : estimates[i] }));
  const hasSd = summary.every((item) => Number.isFinite(item.sd));
  const unit = smallestUnit(summary.map((item) => (hasSd ? item.sd : values.stdErr)));
  const groupName = info.mode === 'independent' ? nameOfColumn(record, options.groupVariable) || t('group') : T('variable');

  const alternative = values.alternative ?? 'two.sided';
  // An open end of a one-sided interval is null in a saved result: JSON has no infinity.
  const interval = [alternative === 'less' ? -Infinity : values.confInt?.[0], alternative === 'greater' ? Infinity : values.confInt?.[1]];
  const difference = info.mode === 'independent' ? estimates[0] - estimates[1] : estimates[0];
  const nullValue = Number(values.nullValue ?? 0);
  const shownNull = format.cell(nullValue, 'text');
  const label = info.mode === 'oneSample' ? t('mean') : `${T(paired ? 'meanOfDifferences' : 'meanDifference')} (${names[0]} − ${names[1]})`;
  const level = Number((100 * values.confLevel).toFixed(4)).toLocaleString(record.tableLocale);

  const test = info.mode === 'oneSample' ? 'one-sample-t' : paired ? 'paired-t' : /welch/i.test(values.method) ? 'welch-t' : 'student-t';
  const missing = (paired ? info.missingPairs : info.missing) ?? 0;
  const invalid = (paired ? info.invalidPairs : info.invalid) ?? 0;
  const noGroup = info.missingGroupRows ?? 0;
  const why = [...(missing + invalid ? [T('leftOutWhy', { missing, invalid })] : []), ...(noGroup ? [T('groupMissing', { n: noGroup })] : [])];
  // The records of typed means made before 2026-12-26 have it in the result itself.
  const effect = info.effect ?? result.effect;
  const { signed } = info;
  return [
    {
      id: 'summary',
      title: T('summary', { name: paired ? names.join(' / ') : outcome }),
      columns: [
        { key: 'name', label: groupName, type: 'text' },
        { key: 'n', label: 'n', type: 'integer' },
        ...(summary.some((item) => Number.isFinite(item.mean)) ? [{ key: 'mean', label: t('mean'), type: 'estimate' }] : []),
        ...(hasSd ? [{ key: 'sd', label: t('sd'), type: 'estimate' }] : []),
      ],
      rows: summary.map((item, i) => ({ name: names[i], ...item, unit })),
      notes: [],
    },
    {
      id: 'test',
      title: info.mode === 'oneSample' ? T('oneSample', { name: outcome, value: shownNull }) : T('comparison', { name: paired ? names.join(' / ') : outcome }),
      columns: [
        { key: 'difference', label, type: 'estimate' },
        { key: 'interval', label: T('ci', { level }), type: 'interval' },
        { key: 'statistic', label: 't', type: 'statistic' },
        { key: 'df', label: T('df'), type: 'df' },
        { key: 'p', label: t('p'), type: 'p' },
      ],
      rows: [{ difference, interval, statistic: values.statistic, df: values.parameter, p: values.pValue, unit: values.stdErr }],
      notes: [
        joinRemarks(record.tableLocale, [T('test.' + test), T('side.' + alternative, { value: shownNull })]),
        nullValue !== 0 && info.mode !== 'oneSample' ? T('nullDifference', { value: shownNull }) : '',
        why.length ? `${T(paired ? 'pairsLeftOut' : 'rowsLeftOut', { n: missing + invalid + noGroup })} (${joinRemarks(record.tableLocale, why)})` : '',
        ...warningTexts(values.warnings, format.locale),
      ],
    },
    ...(Number.isFinite(effect?.value) ? [{
      id: 'effects',
      title: T('effectsOf', { name: paired ? names.join(' / ') : outcome }),
      columns: [{ key: 'name', label: T('measure'), type: 'text' }, { key: 'estimate', label: T('estimate'), type: 'estimate' }, { key: 'interval', label: T('ci', { level: Number((100 * effect.confLevel).toFixed(4)).toLocaleString(record.tableLocale) }), type: 'interval' }],
      rows: [{ name: T('cohensD'), estimate: effect.value, interval: effect.confInt, unit: 1 }],
      notes: [T({ oneSample: 'cohensDOne', paired: 'cohensDPaired' }[info.mode] ?? 'cohensDTwo')],
    }] : []),
    ...(signed ? [signedTable(signed, { T, t, format, paired, value: shownNull })] : []),
  ];
}

/** Wilcoxon's signed-rank test and the sign test (services/signed-tests.js); `value`: the difference, or the value, tested. */
export function signedTable(signed, { T, t, format, paired, value }) {
  const { alternative, positive, negative, ties } = signed;
  return {
    id: 'signed', title: T('signedTests'),
    columns: [{ key: 'name', label: '', type: 'text' }, { key: 'statistic', label: T('signedStatistic'), type: 'text' }, { key: 'p', label: t('p'), type: 'p' }],
    rows: signed.sign ? [
      { name: T('signedRank'), statistic: `V = ${format.number(signed.wilcoxon.statistic, Number.isInteger(signed.wilcoxon.statistic) ? 0 : 1)}`, p: signed.wilcoxon.p },
      { name: T('signTest'), statistic: `${positive} / ${positive + negative}`, p: signed.sign.p },
    ] : [],
    notes: [
      T(paired ? 'signedCounts' : 'signedCountsOne', { positive, negative, ties, value }), alternative === 'two.sided' ? '' : T('side.' + alternative, { value }),
      signed.wilcoxon && !signed.wilcoxon.exact ? T('signedApproximate') : '', signed.ties ? T('signedTies') : '', T('signedChoice'),
    ],
  };
}
