import { columnPositions } from '../../services/result-names.js';
import { coefficientNames, withNames } from '../coefficient-names.js';
import { nameOfColumn, ratioUnit } from '../table-shared.js';
import { inflationTable } from '../collinearity.js';

const TIES = { efron: 'Efron', breslow: 'Breslow', exact: 'exact' };

/** What the hazard ratios of the subgroups compare: "Treatment: B compared with A", or per unit of a numeric column. */
export function contrastText(record, T) {
  const { exposureId, contrast } = record.result.subgroups;
  const name = nameOfColumn(record, exposureId);
  return contrast ? T('subgroupContrast', { name, ...contrast }) : T('subgroupPerUnit', { name });
}

function subgroupTable(record, { T, t, level }) {
  const { rows, tests, robust } = record.result.subgroups;
  const line = (row, name) => ({ name, n: row.n, events: row.events, ratio: row.ratio, limits: [row.lower, row.upper], p: '', ratioUnit: ratioUnit(row.ratio, row.stdError) });
  return {
    id: 'subgroups',
    title: T('subgroups', { name: nameOfColumn(record, record.result.subgroups.exposureId) }),
    columns: [
      { key: 'name', label: T('subgroup'), type: 'text' },
      { key: 'n', label: 'n', type: 'integer' },
      { key: 'events', label: t('events'), type: 'integer' },
      { key: 'ratio', label: t('hazardRatio'), type: 'estimate', unit: 'ratioUnit' },
      { key: 'limits', label: T('ci', { level }), type: 'interval', unit: 'ratioUnit' },
      ...(robust ? [] : [{ key: 'p', label: T('pInteraction'), type: 'p' }]),
    ],
    rows: [
      line(rows[0], T('allRows')),
      ...tests.flatMap((test) => [
        { name: nameOfColumn(record, test.columnId), n: '', events: '', ratio: '', limits: '', p: test.p },
        ...rows.filter(({ columnId }) => columnId === test.columnId).map((row) => line(row, `\u2003${row.level}`)),
      ]),
    ],
    notes: [contrastText(record, T), T('subgroupModel'), robust ? T('subgroupNoTest') : T('subgroupTest')],
  };
}

/** The tables of a Cox regression: the hazard ratios and the fit. The values are those of rStats.js. */
export function coxTables(record, { T, t }) {
  const { result, options = {}, tableLocale: locale } = record;
  const { values: fit } = result;
  const formula = String(result.formula ?? fit.formula ?? '');
  const columns = columnPositions(record, formula);
  const named = (text) => text.split(',').map((part) => withNames(part.trim(), columns)).join(' / ');
  const outcome = named(formula.match(/\bSurv\s*\(([^)]*)\)/i)?.[1] ?? '') || t('dependent');
  const strata = [...formula.matchAll(/\bstrata\s*\(([^)]*)\)/gi)].map(([, inner]) => named(inner));
  // rStats.js keeps the model's own standard errors beside the robust ones, which z and p rest on.
  const errors = fit.usedRobust ? fit.robustSe : fit.stdError;
  const rows = coefficientNames(fit, columns, T).map((name, i) => {
    const estimate = fit.coefficients[i];
    if (!Number.isFinite(estimate)) return { name, estimate: t('notEstimable') };
    const ratio = Math.exp(estimate);
    return { name, estimate, stdError: errors[i], ratio, limits: [fit.lower[i], fit.upper[i]], statistic: fit.zValue[i], p: fit.pValue[i], unit: errors[i] || undefined, ratioUnit: ratioUnit(ratio, errors[i]) };
  });
  // The likelihood ratio test takes the rows as independent, which robust errors are chosen not to.
  const whole = fit.usedRobust ? 'wald' : 'lr';
  const model = fit.usedRobust ? fit.waldtest : fit.logtest;
  const leftOut = (fit.dataUsage?.nInput ?? fit.n) - (fit.dataUsage?.nUsed ?? fit.n);
  const level = Number(100 * (fit.confLevel ?? result.confLevel)).toLocaleString(locale, { maximumFractionDigits: 4 });
  return [
    {
      id: 'coefficients',
      title: T('cox', { name: outcome }),
      columns: [
        { key: 'name', label: T('term'), type: 'text' },
        { key: 'estimate', label: t('estimate'), type: 'estimate' },
        { key: 'stdError', label: t('stdError'), type: 'estimate' },
        { key: 'ratio', label: t('hazardRatio'), type: 'estimate', unit: 'ratioUnit' },
        { key: 'limits', label: T('ci', { level }), type: 'interval', unit: 'ratioUnit' },
        { key: 'statistic', label: 'z', type: 'statistic' },
        { key: 'p', label: t('p'), type: 'p' },
      ],
      rows,
      notes: [
        ...strata.map((name) => T('stratified', { name })),
        TIES[options.coxTies] ? T('ties', { method: TIES[options.coxTies] }) : '',
        fit.usedRobust ? T('robustSe') : '',
        leftOut > 0 ? T('rowsLeftOut', { n: leftOut }) : '',
        ...(fit.warnings ?? []).map(String),
      ],
    },
    {
      id: 'fit',
      title: T('fit', { name: outcome }),
      columns: [
        { key: 'n', label: 'n', type: 'integer' },
        { key: 'events', label: t('events'), type: 'integer' },
        { key: 'statistic', label: 'χ²', type: 'statistic' },
        { key: 'df', label: T('df'), type: 'df' },
        { key: 'p', label: t('p'), type: 'p' },
      ],
      rows: [{ n: fit.n, events: fit.nevent, statistic: model?.statistic, df: model?.df, p: model?.pValue }],
      notes: [T(`modelTest.${whole}`)],
    },
    ...inflationTable(result.inflation, { T, title: T('vif', { name: outcome }), named: (term) => withNames(term, columns) }),
    ...(result.subgroups ? [subgroupTable(record, { T, t, level })] : []),
  ];
}
