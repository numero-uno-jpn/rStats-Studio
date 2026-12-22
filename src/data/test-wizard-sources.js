// What a recommendation of the wizard rests on: test → [{ text, url }], one or two papers. Author, year, title and journal
// of each were compared with the record of its DOI at Crossref (2026-12-22). Shown on the conclusion; nothing is loaded
// from there unless a person follows the link.
const paper = (text, doi) => ({ text, url: 'https://doi.org/' + doi });
const welch = paper('Delacre, Lakens & Leys (2017)', '10.5334/irsp.82');
const welchAnova = paper('Welch (1951)', '10.1093/biomet/38.3-4.330');
const brunnerMunzel = paper('Brunner & Munzel (2000)', '10.1002/(SICI)1521-4036(200001)42:1%3C17::AID-BIMJ17%3E3.0.CO;2-U');
const campbell = paper('Campbell (2007)', '10.1002/sim.2832');
const wilcoxon = paper('Wilcoxon (1945)', '10.2307/3001968');
const dunn = paper('Dunn (1964)', '10.1080/00401706.1964.10490181');
const stuart = paper('Stuart (1955)', '10.1093/biomet/42.3-4.412');
const tost = paper('Lakens (2017)', '10.1177/1948550617697177');
const schuirmann = paper('Schuirmann (1987)', '10.1007/BF01068419');
const consort = paper('Piaggio et al. (2012), CONSORT', '10.1001/jama.2012.87802');
const miettinen = paper('Miettinen & Nurminen (1985)', '10.1002/sim.4780040211');
const correlation = paper('Schober, Boer & Schwarte (2018)', '10.1213/ANE.0000000000002864');
const mixed = paper('Laird & Ware (1982)', '10.2307/2529876');
const lme4 = paper('Bates et al. (2015)', '10.18637/jss.v067.i01');
const ordinal = paper('McCullagh (1980)', '10.1111/j.2517-6161.1980.tb01109.x');
const cox = paper('Cox (1972)', '10.1111/j.2517-6161.1972.tb00899.x');
const competing = paper('Austin, Lee & Fine (2016)', '10.1161/CIRCULATIONAHA.115.017719');
const fineGray = paper('Fine & Gray (1999)', '10.1080/01621459.1999.10474144');
const kaplanMeier = paper('Kaplan & Meier (1958)', '10.1080/01621459.1958.10501452');
const icc = [paper('Shrout & Fleiss (1979)', '10.1037/0033-2909.86.2.420'), paper('Koo & Li (2016)', '10.1016/j.jcm.2016.02.012')];
const blandAltman = paper('Bland & Altman (1986)', '10.1016/S0140-6736(86)90837-8');
const blandAltman1999 = paper('Bland & Altman (1999)', '10.1177/096228029900800204');
const alpha = paper('Sijtsma (2009)', '10.1007/s11336-008-9101-0');
const stard = paper('Bossuyt et al. (2015), STARD', '10.1136/bmj.h5527');
const hartungKnapp = paper('IntHout, Ioannidis & Borm (2014)', '10.1186/1471-2288-14-25');
const randomEffects = paper('DerSimonian & Laird (1986)', '10.1016/0197-2456(86)90046-2');
const sampleSize = paper('Lakens (2022)', '10.1525/collabra.33267');
const glmPaper = paper('Nelder & Wedderburn (1972)', '10.2307/2344614');
const pooled = [randomEffects, hartungKnapp];

export const testWizardSources = {
  chisq: [paper('Cochran (1954)', '10.2307/3001616')], 'cochran-armitage': [paper('Armitage (1955)', '10.2307/3001775')], jonckheere: [paper('Jonckheere (1954)', '10.1093/biomet/41.1-2.133')],
  'logistic-regression': [paper('Cox (1958)', '10.1111/j.2517-6161.1958.tb00292.x'), glmPaper], 'quasi-poisson': [paper('Wedderburn (1974)', '10.1093/biomet/61.3.439')], poisson: [glmPaper],
  'welch-t': [welch], 'welch-anova': [welchAnova], 'brunner-munzel': [brunnerMunzel], 'n-1-chisq': [campbell],
  'kruskal-wallis': [paper('Kruskal & Wallis (1952)', '10.1080/01621459.1952.10483441'), dunn], dunnett: [paper('Dunnett (1955)', '10.1080/01621459.1955.10501294')], 'dunn-control': [dunn],
  'signed-rank': [wilcoxon], 'one-sample-signed-rank': [wilcoxon], friedman: [paper('Friedman (1937)', '10.1080/01621459.1937.10503522')], mcnemar: [paper('McNemar (1947)', '10.1007/BF02295996')],
  'cochran-q': [paper('Cochran (1950)', '10.1093/biomet/37.3-4.256')], 'stuart-maxwell': [stuart], binom: [paper('Clopper & Pearson (1934)', '10.1093/biomet/26.4.404')],
  'equivalence-welch': [schuirmann, tost], 'equivalence-paired-t': [schuirmann, tost], 'equivalence-ratio': [schuirmann], 'noninferiority-welch': [consort], 'noninferiority-rank': [consort], 'noninferiority-shares': [miettinen, consort],
  pearson: [correlation], spearman: [paper('Spearman (1904)', '10.2307/1412159'), correlation], kendall: [paper('Kendall (1938)', '10.1093/biomet/30.1-2.81')],
  'ordinal-logistic': [ordinal], 'ordinal-mixed': [ordinal], 'linear-mixed': [mixed, lme4], 'logistic-mixed': [lme4], 'poisson-mixed': [lme4], gee: [paper('Liang & Zeger (1986)', '10.1093/biomet/73.1.13')],
  'kaplan-meier': [kaplanMeier], logrank: [kaplanMeier], coxph: [cox], 'cumulative-incidence': [competing], gray: [competing], 'fine-gray': [fineGray, competing], 'cause-specific-cox': [competing],
  'cohen-kappa': [paper('Cohen (1960)', '10.1177/001316446002000104')], 'fleiss-kappa': [paper('Fleiss (1971)', '10.1037/h0031619')], icc, 'icc-incomplete': icc,
  'bland-altman': [blandAltman, blandAltman1999], 'bland-altman-regression': [blandAltman1999], 'bland-altman-repeated': [paper('Bland & Altman (2007)', '10.1080/10543400701329422')],
  'cronbach-alpha': [paper('Cronbach (1951)', '10.1007/BF02310555'), alpha], omega: [alpha],
  'diagnostic-2x2': [stard], roc: [paper('Hanley & McNeil (1982)', '10.1148/radiology.143.1.7063747'), stard], 'roc-delong': [paper('DeLong, DeLong & Clarke-Pearson (1988)', '10.2307/2531595')],
  'meta-md': pooled, 'meta-smd': pooled, 'meta-rr': pooled, 'meta-or': pooled, 'meta-generic': pooled, 'meta-irr': [hartungKnapp], 'meta-glmm': [hartungKnapp],
  ...Object.fromEntries(['means', 'shares', 'means-same', 'means-not-worse', 'shares-same', 'shares-not-worse', 'anova', 'paired-mean', 'paired-share', 'paired-share-large', 'correlation', 'estimate-mean', 'estimate-share'].map((name) => ['planning-' + name, [sampleSize]])),
};
