import { FEW_CLUSTERS } from '../table-shared.js';
import { missingGroupAlone, missingTable } from '../missing-by-group.js';
import { warningTexts } from '../../services/engine-warnings.js';

/** The tables of a difference in differences: the effect, the means behind it, the course over time and the groups at the start. */
export function didTables({ result, tableLocale }, { T, t, format }) {
  const { baseline, cluster, confLevel, covariates, effect, events, left, levels, means, missing, n, outcome, start, time, warnings } = result.did;
  const level = Number(100 * confLevel).toLocaleString(tableLocale, { maximumFractionDigits: 4 });
  const named = (group) => (group ? T('didTreated', { name: levels[1] }) : T('psControl', { name: levels[0] }));
  const limits = { key: 'limits', label: T('ci', { level }), type: 'interval' };
  const numbers = ({ estimate, stdError, lower, upper, p }) => ({ estimate, stdError, limits: [lower, upper], p, unit: stdError });
  // A cluster can have people of both groups: the degrees of freedom count each one once.
  const clusters = cluster ? cluster.df + 1 : null;
  const errors = cluster ? T('didClustered', { name: cluster.name, treated: cluster.counts[1], control: cluster.counts[0] }) : T('didRobust');
  const cell = ({ mean, sd }) => `${format.cell(mean, 'estimate', sd)} (${format.cell(sd, 'estimate', sd)})`;
  const spread = Math.min(...means.flat().map(({ sd }) => sd).filter((sd) => sd > 0));
  const change = ([before, after]) => after.mean - before.mean;
  const plain = (value) => format.cell(value, 'estimate', Number.isFinite(spread) ? spread : value);

  return [
    {
      id: 'effect', title: T('didEffect', { name: outcome }),
      columns: [
        { key: 'name', label: '', type: 'text' }, { key: 'estimate', label: T('estimate'), type: 'estimate' }, limits, { key: 'p', label: t('p'), type: 'p' },
        { key: 'stdError', label: t('standardError'), type: 'estimate' }, { key: 'statistic', label: 't', type: 'statistic' }, { key: 'df', label: T('df'), type: 'integer' },
      ],
      rows: [{ name: T('did'), ...numbers(effect), statistic: effect.statistic, df: result.values.df }],
      notes: [
        T('didMeaning', { treated: levels[1], control: levels[0], time, start }),
        covariates.length ? T('didAdjusted', { names: covariates.join(', ') }) : '', errors,
        cluster && clusters < FEW_CLUSTERS ? T('fewClusters', { n: clusters }) : '',
        `n = ${n}`, left ? T('rowsLeftOut', { n: left }) : '', missingGroupAlone(missing, T), T('didParallel'), ...warningTexts(warnings, format.locale),
      ],
    },
    ...missingTable(missing, { T, format, named }),
    {
      id: 'means', title: T('didMeans', { name: outcome }),
      columns: [
        { key: 'name', label: T('psGroup'), type: 'text' }, { key: 'nBefore', label: 'n', type: 'integer' }, { key: 'before', label: T('didBefore', { start }), type: 'estimate' },
        { key: 'nAfter', label: 'n', type: 'integer' }, { key: 'after', label: T('didAfter', { start }), type: 'estimate' }, { key: 'change', label: T('didChange'), type: 'estimate' },
      ],
      rows: [
        ...[1, 0].map((group) => ({ name: named(group), nBefore: means[group][0].n, before: cell(means[group][0]), nAfter: means[group][1].n, after: cell(means[group][1]), change: plain(change(means[group])) })),
        { name: T('did'), nBefore: '', before: '', nAfter: '', after: '', change: plain(change(means[1]) - change(means[0])) },
      ],
      notes: [T('didMeansNote')],
    },
    ...(events ? [{
      id: 'events', title: T('didEvents'),
      columns: [{ key: 'name', label: time, type: 'text' }, { key: 'estimate', label: T('estimate'), type: 'estimate' }, limits, { key: 'p', label: t('p'), type: 'p' }],
      rows: events.rows.flatMap((row, i) => {
        const line = { name: row.time, ...(row.none ? { estimate: t('notEstimable'), limits: '', p: '' } : numbers(row)) };
        const heading = i === 0 || row.before !== events.rows[i - 1].before ? [{ name: T(row.before ? 'didEarlier' : 'didLater'), estimate: '', limits: '', p: '' }] : [];
        return [...heading, line];
      }),
      notes: [T('didEventsNote', { base: events.base }), events.rows.some(({ before }) => before) ? T('didEarlierNote') : T('didNoEarlier'), events.left ? T('didEventsLeft', { n: events.left }) : '', errors],
    }] : []),
    {
      id: 'baseline', title: T('didBaseline'),
      columns: [{ key: 'name', label: '', type: 'text' }, { key: 'treated', label: named(1), type: 'estimate' }, { key: 'control', label: named(0), type: 'estimate' }, { key: 'difference', label: T('psSmd'), type: 'estimate', tip: 'smd' }],
      rows: baseline.map(({ name, category, groups, difference }) => {
        const shown = (summary) => (category ? `${format.number(100 * summary.mean, 1)}%` : cell(summary));
        return { name, treated: shown(groups[1]), control: shown(groups[0]), difference: format.number(difference, 3) };
      }),
      notes: [T('psCells'), T('didBaselineNote')],
    },
  ];
}
