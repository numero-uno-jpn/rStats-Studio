import { columnsIn } from '../../services/result-names.js';
import { coefficientNames, withNames } from '../coefficient-names.js';
import { ratioUnit } from '../table-shared.js';
import { changedColumn } from './changes.js';
import { inflationTable } from '../collinearity.js';
import { subgroupTable } from '../subgroup-output.js';
import { warningTexts } from '../../services/engine-warnings.js';

const TIES = { efron: 'Efron', breslow: 'Breslow', exact: 'exact' };

/** The score tests of the proportional hazards (cox.zph): each term, and all of them together. */
function proportionalTable({ phDiagnostics: tests }, { T, t, format, title, named }) {
  if (!tests?.rowNames?.length) return [];
  return [{
    id: 'proportional', title,
    columns: [{ key: 'name', label: T('term'), type: 'text' }, { key: 'statistic', label: 'χ²', type: 'statistic' }, { key: 'df', label: T('df'), type: 'df' }, { key: 'p', label: t('p'), type: 'p' }],
    rows: tests.rowNames.map((term, i) => ({ name: term === 'GLOBAL' ? t('global') : named(term), statistic: tests.chisq?.[i], df: tests.df?.[i], p: tests.p?.[i] })),
    notes: [T('phTime', { scale: T(`phTime.${tests.transform}`) }), t('phDiagnosticsInterpretation'), ...warningTexts(tests.warnings, format.locale)],
  }];
}

/** The tables of a Cox regression: the hazard ratios and the fit. The values are those of rStats.js. */
export function coxTables(record, { T, t, format }) {
  const { result, options = {}, tableLocale: locale } = record;
  const { values: fit } = result;
  const formula = String(result.formula ?? fit.formula ?? '');
  const columns = columnsIn(record);
  const named = (text) => text.split(',').map((part) => withNames(part.trim(), columns)).join(' / ');
  const outcome = named(formula.match(/\bSurv\s*\(([^)]*)\)/i)?.[1] ?? '') || t('dependent');
  const strata = [...formula.matchAll(/\bstrata\s*\(([^)]*)\)/gi)].map(([, inner]) => named(inner));
  // rStats.js keeps the model's own standard errors beside the robust ones, which z and p rest on.
  const errors = fit.usedRobust ? fit.robustSe : fit.stdError;
  const { changes } = result;
  const changedTerm = (name) => {
    const alias = changedColumn(changes, name);
    return alias && T('coxAfter', { name: withNames(alias, columns) });
  };
  const rows = coefficientNames(fit, columns, T).map((given, i) => {
    const name = changedTerm(fit.coefNames[i]) || given;
    const estimate = fit.coefficients[i];
    if (!Number.isFinite(estimate)) return { name, estimate: t('notEstimable') };
    const ratio = Math.exp(estimate);
    return { name, estimate, stdError: errors[i], ratio, limits: [fit.lower[i], fit.upper[i]], statistic: fit.zValue[i], p: fit.pValue[i], unit: errors[i] || undefined, ratioUnit: ratioUnit(ratio, errors[i]) };
  });
  // The likelihood ratio test takes the rows as independent, which robust errors are chosen not to.
  const whole = fit.usedRobust ? 'wald' : 'lr';
  const model = fit.usedRobust ? fit.waldtest : fit.logtest;
  const leftOut = changes ? changes.left : (fit.dataUsage?.nInput ?? fit.n) - (fit.dataUsage?.nUsed ?? fit.n);
  const level = Number(100 * (fit.confLevel ?? result.confLevel)).toLocaleString(locale, { maximumFractionDigits: 4 });
  return [
    {
      id: 'coefficients',
      title: T('cox', { name: outcome }),
      columns: [
        { key: 'name', label: T('term'), type: 'text' },
        { key: 'estimate', label: t('estimate'), type: 'estimate', tip: 'logCoefficient' },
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
        ...(changes?.columns ?? []).map(({ alias, n }) => T('coxAfterNote', { name: withNames(alias, columns), n })),
        fit.usedRobust ? T('robustSe') : '',
        leftOut > 0 ? T('rowsLeftOut', { n: leftOut }) : '',
        ...warningTexts(fit.warnings, format.locale),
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
      rows: [{ n: changes?.n ?? fit.n, events: fit.nevent, statistic: model?.statistic, df: model?.df, p: model?.pValue }],
      notes: [T(`modelTest.${whole}`)],
    },
    ...proportionalTable(result, { T, t, format, title: t('phDiagnosticsTitle'), named: (term) => changedTerm(term) || withNames(term, columns) }),
    ...inflationTable(result.inflation, { T, title: T('vif', { name: outcome }), named: (term) => changedTerm(term) || withNames(term, columns) }),
    ...(result.subgroups ? [subgroupTable(record, { T, t, level, ratio: t('hazardRatio') })] : []),
  ];
}
