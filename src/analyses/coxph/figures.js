import { createTranslator } from '../../i18n/messages.js';
import { estimateText } from '../contingency/figures.js';
import { subgroupFigure } from '../subgroup-output.js';
import { coxTables } from './table.js';

/** The hazard ratios of the model, and those in the subgroups. */
export function figures(record, { T, W, t, format, locale }) {
  const { confLevel } = record.result;
  const [{ rows }] = coxTables(record, { T: W, t, format });
  const lines = rows.filter(({ ratio }) => Number.isFinite(ratio)).map(({ name, ratio, limits }) => {
    const item = { name, estimate: ratio, lower: limits[0], upper: limits[1] };
    return { ...item, text: estimateText(item) };
  });
  const level = Number((100 * confLevel).toFixed(2));
  return [
    ...(lines.length ? [{ id: 'hazardRatios', label: t('hazardRatio'), labelIn: (other) => createTranslator(other)('hazardRatio'), kind: 'estimates', height: Math.max(180, 80 + 40 * lines.length), options: {},
      payload: { layers: { rows: lines, reference: 1, log: true }, xLabel: `${t('hazardRatio')} (${W('ci', { level })})`, bareLabels: { xLabel: t('hazardRatio') }, yLabel: '', numeric: true } }] : []),
    ...subgroupFigure(record, { T, W, locale, ratio: t('hazardRatio'), confLevel }),
  ];
}
