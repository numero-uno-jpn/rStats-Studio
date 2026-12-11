const VERSION = '1.44.0';
const CDN = 'https://cdn.jsdelivr.net/npm/@numero-uno-jpn/rstats@' + VERSION;
let apiPromise;
let plotPromise;

export function loadRStatsPlot() {
  if (!plotPromise) {
    plotPromise = import(/* @vite-ignore */ CDN + '/dist/entries/plot.js').catch((error) => {
      plotPromise = undefined;
      throw new Error('rStats.js plot data functions could not be loaded: ' + error.message);
    });
  }
  return plotPromise;
}

export function loadRStats() {
  if (!apiPromise) {
    apiPromise = Promise.all([
      import(/* @vite-ignore */ CDN + '/dist/rstats.js'),
      import(/* @vite-ignore */ CDN + '/dist/entries/format.js'),
      import(/* @vite-ignore */ CDN + '/dist/entries/locales.js'),
      import(/* @vite-ignore */ CDN + '/dist/entries/tests.js'),
     ]).then(([core, formatApi, extraLocales, tests]) => ({
      core,
      tests,
      toBlocks(result, localeCode) {
        const localeFactories = {
          en: formatApi.localeEn,
          ja: formatApi.localeJa,
          zh: extraLocales.localeZh,
          ko: extraLocales.localeKo,
          es: extraLocales.localeEs,
          de: extraLocales.localeDe,
          fr: extraLocales.localeFr,
          'pt-BR': extraLocales.localePt,
        };
        const locale = (localeFactories[localeCode] || formatApi.localeEn)();
        const resolve = (value) => {
          if (Array.isArray(value)) return value.map(resolve);
          if (value && typeof value === 'object') {
            const keys = Object.keys(value);
            const isText = (keys.length === 1 && ['label', 'term'].includes(keys[0]))
              || (keys.includes('msg') && keys.every((key) => ['msg', 'params'].includes(key)))
              || (keys.includes('join') && keys.every((key) => ['join', 'sep'].includes(key)))
              || (keys.includes('explain') && keys.every((key) => ['explain', 'family'].includes(key)));
            if (isText) return formatApi.resolveText(value, locale);
            return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, resolve(item)]));
          }
          return value;
        };
        return formatApi.toBlocks(result).filter((block) => !block.developer).map(resolve);
      },
      formatResult(result, localeCode) {
        const localeFactories = {
          en: formatApi.localeEn,
          ja: formatApi.localeJa,
          zh: extraLocales.localeZh,
          ko: extraLocales.localeKo,
          es: extraLocales.localeEs,
          de: extraLocales.localeDe,
          fr: extraLocales.localeFr,
          'pt-BR': extraLocales.localePt,
        };
        const factory = localeFactories[localeCode] || formatApi.localeEn;
        return formatApi.format(result, { locale: factory() });
      },
    })).catch((error) => {
      apiPromise = undefined;
      throw new Error('rStats.js could not be loaded: ' + error.message);
    });
  }
  return apiPromise;
}

export function summarize(values, rs) {
  const clean = values.filter((v) => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v))).map(Number);
  if (!clean.length) throw new Error('No numeric observations are available.');
  return { n: clean.length, mean: rs.mean(clean), sd: clean.length > 1 ? rs.sd(clean) : null, median: rs.median(clean), min: Math.min(...clean), max: Math.max(...clean) };
}