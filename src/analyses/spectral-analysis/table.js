// The strongest cycle of each series. The spectra themselves are in the figure.
export function spectralTables({ result, options }, { T, t }) {
  const { series, warnings } = result;
  return [{
    id: 'spectrum', title: t('spectral-analysis'),
    columns: [{ key: 'name', label: T('variable'), type: 'text' }, { key: 'frequency', label: t('spectrumDominant'), type: 'measure' }, { key: 'period', label: t('spectrumPeriod'), type: 'measure' }],
    rows: series.map(({ name, dominantFrequency, dominantPeriod }) => ({ name, frequency: dominantFrequency, period: dominantPeriod })),
    notes: [options?.spectrumMethod === 'ar' ? t('spectrumAr') : '', ...(warnings ?? []).map(String)],
  }];
}
