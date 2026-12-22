// The button that opens the wizard, and its title: apart from the wizard's own words, which are loaded with it.
const codes = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];
const open = ['Find an analysis with the wizard', '分析をウィザードで選ぶ', '用向导选择分析', '마법사로 분석 선택', 'Elegir el análisis con el asistente', 'Analyse mit dem Assistenten finden', 'Choisir l’analyse avec l’assistant', 'Escolher a análise com o assistente'];
export const testWizardOpenLabel = (locale) => open[Math.max(0, codes.indexOf(locale))];
