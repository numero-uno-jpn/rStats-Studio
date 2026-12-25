import { directText } from '../../i18n/direct-entry.js';
import { anovaTables } from '../group-comparison/table.js';
import { tables as ttestTables } from '../ttests/table.js';

/** The tables of the t-test or the analysis of variance, for groups of which only the mean, SD and size were typed. */
export function tables(record, tools) {
  const { T } = tools;
  const { result } = record;
  const D = directText(record.tableLocale);
  // The words in the place of the columns of the data.
  const value = { id: 'value', label: result.testInfo?.mode === 'oneSample' ? result.groups[0] : D('typedValues') };
  const words = { ...record, inputSnapshot: null, tableVariables: [value, { id: 'group', label: D('axis.group') }], options: { outcomeVariable: 'value', groupVariable: 'group' } };
  const [summary, ...rest] = (result.kind === 'anova' ? anovaTables : ttestTables)(words, tools);
  const { effect } = result;
  return [
    { ...summary, notes: [T('typedMeans')] },
    ...rest,
    ...(Number.isFinite(effect?.value) ? [{
      id: 'effects',
      title: T('effectsOf', { name: value.label }),
      columns: [{ key: 'name', label: T('measure'), type: 'text' }, { key: 'estimate', label: T('estimate'), type: 'estimate' }, { key: 'interval', label: T('ci', { level: Number((100 * effect.confLevel).toFixed(4)).toLocaleString(record.tableLocale) }), type: 'interval' }],
      rows: [{ name: T('cohensD'), estimate: effect.value, interval: effect.confInt, unit: 1 }],
      notes: [T(result.testInfo.mode === 'oneSample' ? 'cohensDOne' : 'cohensDTwo')],
    }] : []),
  ];
}
