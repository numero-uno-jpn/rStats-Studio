// The association in a contingency table within the levels of a third column: the Cochran–Mantel–Haenszel test and, for two by
// two, the common ratio, that of each stratum and whether they differ. The values are those of rStats.js.
import { crossTable, isPairedTest } from '../../services/contingency.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { isPresent, nameOf } from '../figures-shared.js';

/** No stratum is left, or the test cannot be calculated from them. */
export class StrataProblem extends Error {}

export const takesStrata = (test) => !isPairedTest(test) && test !== 'accuracy';
const total = (counts) => counts.flat().reduce((sum, value) => sum + value, 0);
const finite = (limits) => (limits?.some((value) => Number.isNaN(value)) ? null : limits);

/** `table`: that of crossTable() for all rows; its levels are those of each stratum. */
export function stratified({ row, column, by, rows, table, confLevel }, { core, tests }) {
  const usable = rows.filter((item) => [row, column, by].every(({ name }) => isPresent(item[name])));
  const place = (levels) => new Map(levels.map((level, i) => [String(level), i]));
  const [rowAt, columnAt] = [place(table.rows), place(table.columns)];
  const levels = orderedLevels(by, usable.map((item) => item[by.name])).map((level) => {
    const counts = table.rows.map(() => table.columns.map(() => 0));
    for (const item of usable) if (String(item[by.name]) === String(level)) counts[rowAt.get(String(item[row.name]))][columnAt.get(String(item[column.name]))] += 1;
    return { level: String(level), counts, n: total(counts) };
  });
  // mantelhaen.test needs two rows of the data in each stratum; one alone says nothing about an association.
  const used = levels.filter(({ n }) => n > 1);
  if (used.length < 2) throw new StrataProblem();
  const twoByTwo = table.rows.length === 2 && table.columns.length === 2;
  let test;
  try {
    test = tests.mantelhaenTest(used.map(({ counts }) => counts), twoByTwo ? { correct: false, confLevel } : {});
  } catch { throw new StrataProblem(); }
  if (!Number.isFinite(test.pValue)) throw new StrataProblem();
  const found = { statistic: test.statistic, df: test.parameter, p: test.pValue };
  const n = usable.length;
  const base = { name: nameOf(by), n, left: rows.length - n, single: levels.length - used.length, twoByTwo, test: found };
  if (!twoByTwo) return { ...base, levels: levels.map(({ level, n: size }) => ({ level, n: size })) };

  const groups = (counts) => [0, 1].map((j) => counts.map((line) => line[j]));
  const ratio = (counts) => {
    // Without both outcomes and both groups there is no ratio.
    if (groups(counts).some((group) => !total([group])) || counts.some((line) => !total([line]))) return { none: true };
    const { estimate, confInt } = tests.oddsRatio(groups(counts), { method: 'wald', confLevel });
    return { estimate, confInt: finite(confInt) };
  };
  const shown = levels.map(({ level, counts, n: size }) => ({ level, n: size, ...ratio(counts) }));
  // Whether the ratios differ: the logistic regression with and without the interaction, on the strata that have one.
  const informative = used.filter(({ level }) => !shown.find((item) => item.level === level).none);
  let homogeneity = null;
  if (informative.length > 1) {
    const cells = informative.flatMap(({ level, counts }) => counts.flatMap((line, i) => line.flatMap((count, j) => Array.from({ length: count }, () => ({ y: Number(i === 0), x: j, s: level })))));
    const data = Object.fromEntries(['y', 'x', 's'].map((key) => [key, cells.map((cell) => cell[key])]));
    try {
      const [plain, apart] = ['y ~ x + s', 'y ~ x * s'].map((formula) => tests.glm(formula, data, { family: 'binomial' }));
      const [statistic, df] = [Math.max(0, plain.deviance - apart.deviance), plain.dfResidual - apart.dfResidual];
      if (df > 0) homogeneity = { statistic, df, p: core.pchisq(statistic, df, { lowerTail: false }) };
    } catch { homogeneity = null; }
  }
  const all = table.rows.map((_, i) => table.columns.map((__, j) => levels.reduce((sum, { counts }) => sum + counts[i][j], 0)));
  return { ...base, confLevel, levels: shown, crude: ratio(all), common: { estimate: test.estimate, confInt: finite(test.confInt) }, homogeneity };
}
