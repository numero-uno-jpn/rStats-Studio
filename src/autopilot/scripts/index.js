// The scripts: what is shown in a film or in the pictures of a manual. Selectors, never words of the app, so that a script
// runs in all 8 languages; the captions are in Japanese and English (others see the English).
import compareGroups from './compare-groups.js';
import tableOne from './table-one.js';
import chart from './chart.js';

/** { id, title: { en, ja }, steps } */
export const SCRIPTS = [compareGroups, tableOne, chart];
