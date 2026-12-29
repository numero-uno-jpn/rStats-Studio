// Charts with one bar or line per row of the data.
import { chartKindText } from '../i18n/chart-kinds.js';

/** From here on, no screen or page has room for one line per row. */
export const NOT_TOLD_APART = 50_000;

/** What stands with such a chart of `n` rows: they cannot be told apart, and what shows them better; or ''. */
export const rowsNote = (n, locale) => (n > NOT_TOLD_APART ? chartKindText(locale)('text.notToldApart', { n }) : '');
