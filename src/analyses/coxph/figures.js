import { subgroupFigure } from '../subgroup-output.js';

/** The hazard ratios in the subgroups. The others have a chart of their own. */
export const figures = (record, { T, W, t, locale }) => subgroupFigure(record, { T, W, locale, ratio: t('hazardRatio'), confLevel: record.result.confLevel });
