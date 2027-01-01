// The demos that play by themselves: the tab of the right pane, the cards and the player.
const demoMessages = {
  en: {
    tab: 'Demos', tabs: 'Analysis log and demos', intro: 'The app operates itself to show how it is used. Your data and analyses stay as they are. All data in the demos are synthetic.',
    play: 'Play', seconds: 'About {n} seconds', loading: 'Getting ready…', failed: 'The demo could not be loaded. Check the connection.', again: 'Try again', narrow: 'Demos play on a wider screen.',
    pause: 'Pause', resume: 'Continue', next: 'One step', speed: 'Speed', usual: 'Normal', fast: 'Fast', restart: 'From the start', close: 'Close', step: 'Step {at} of {of}',
    ended: 'This is the end of the demo.', replay: 'Watch again', stopped: 'This demo could not be played to the end.',
    demos: {
      'compare-groups': { title: 'Compare two groups and make a report', text: 'Choose the columns, read the result and put it into a report.' },
      'table-one': { title: 'Make a Table 1', text: 'A table of patient characteristics by group.' },
      chart: { title: 'Make a chart and refine it', text: 'Draw a scatter plot, colour the groups and add a title.' },
    },
  },
  ja: {
    tab: 'デモの自動再生', tabs: '解析の記録とデモ', intro: 'アプリが自分で動いて、使い方を見せます。あなたのデータと解析の記録は変わりません。デモのデータは、すべて合成データです。',
    play: '再生', seconds: '約 {n} 秒', loading: '準備しています…', failed: 'デモを読み込めませんでした。接続を確かめてください。', again: 'もう一度', narrow: 'デモは、広い画面で再生できます。',
    pause: '一時停止', resume: '続ける', next: '1 手進む', speed: '速さ', usual: 'ふつう', fast: '速い', restart: '初めから', close: '閉じる', step: '{of} 手のうち {at} 手目',
    ended: 'デモはここまでです。', replay: 'もう一度見る', stopped: 'このデモは最後まで再生できませんでした。',
    demos: {
      'compare-groups': { title: '2 つの群を比べて、レポートにする', text: '列を選び、結果を読み、レポートにまとめます。' },
      'table-one': { title: 'Table 1 (患者背景の表) を作る', text: '群ごとの患者背景を、1 つの表にします。' },
      chart: { title: 'グラフを作って整える', text: '散布図を描き、群で色を分け、題名を付けます。' },
    },
  },
  zh: {
    tab: '演示', tabs: '分析记录与演示', intro: '应用会自动操作，展示使用方法。您的数据和分析记录不会改变。演示中的数据均为合成数据。',
    play: '播放', seconds: '约 {n} 秒', loading: '正在准备…', failed: '无法加载演示。请检查网络连接。', again: '重试', narrow: '请在较宽的屏幕上播放演示。',
    pause: '暂停', resume: '继续', next: '前进一步', speed: '速度', usual: '正常', fast: '快', restart: '从头开始', close: '关闭', step: '第 {at} 步，共 {of} 步',
    ended: '演示到此结束。', replay: '再看一遍', stopped: '此演示未能播放到最后。',
    demos: {
      'compare-groups': { title: '比较两组并生成报告', text: '选择列，查看结果，并整理成报告。' },
      'table-one': { title: '制作 Table 1 (基线特征表)', text: '将各组的患者特征汇总为一张表。' },
      chart: { title: '制作并完善图表', text: '绘制散点图，按组着色，并添加标题。' },
    },
  },
  ko: {
    tab: '데모', tabs: '분석 기록과 데모', intro: '앱이 스스로 움직이며 사용법을 보여 줍니다. 사용자의 데이터와 분석 기록은 바뀌지 않습니다. 데모의 데이터는 모두 합성 데이터입니다.',
    play: '재생', seconds: '약 {n}초', loading: '준비하고 있습니다…', failed: '데모를 불러오지 못했습니다. 연결을 확인하세요.', again: '다시 시도', narrow: '데모는 넓은 화면에서 재생할 수 있습니다.',
    pause: '일시 정지', resume: '계속', next: '한 단계 진행', speed: '속도', usual: '보통', fast: '빠르게', restart: '처음부터', close: '닫기', step: '{of}단계 중 {at}단계',
    ended: '데모가 끝났습니다.', replay: '다시 보기', stopped: '이 데모를 끝까지 재생하지 못했습니다.',
    demos: {
      'compare-groups': { title: '두 그룹을 비교하고 보고서 만들기', text: '열을 선택하고 결과를 읽은 뒤 보고서로 정리합니다.' },
      'table-one': { title: 'Table 1 (환자 특성 표) 만들기', text: '그룹별 환자 특성을 하나의 표로 만듭니다.' },
      chart: { title: '그래프를 만들고 다듬기', text: '산점도를 그리고 그룹별로 색을 나누고 제목을 붙입니다.' },
    },
  },
  es: {
    tab: 'Demos', tabs: 'Registro de análisis y demos', intro: 'La aplicación se maneja sola para mostrar cómo se usa. Sus datos y análisis no cambian. Todos los datos de las demos son sintéticos.',
    play: 'Reproducir', seconds: 'Unos {n} segundos', loading: 'Preparando…', failed: 'No se pudo cargar la demo. Compruebe la conexión.', again: 'Reintentar', narrow: 'Las demos se reproducen en una pantalla más ancha.',
    pause: 'Pausar', resume: 'Continuar', next: 'Un paso', speed: 'Velocidad', usual: 'Normal', fast: 'Rápida', restart: 'Desde el principio', close: 'Cerrar', step: 'Paso {at} de {of}',
    ended: 'Fin de la demo.', replay: 'Ver de nuevo', stopped: 'Esta demo no se pudo reproducir hasta el final.',
    demos: {
      'compare-groups': { title: 'Comparar dos grupos y crear un informe', text: 'Elija las columnas, lea el resultado e inclúyalo en un informe.' },
      'table-one': { title: 'Crear una Table 1', text: 'Una tabla de características de los pacientes por grupo.' },
      chart: { title: 'Crear y mejorar un gráfico', text: 'Dibuje un diagrama de dispersión, coloree los grupos y añada un título.' },
    },
  },
  de: {
    tab: 'Demos', tabs: 'Analyseprotokoll und Demos', intro: 'Die App bedient sich selbst und zeigt so, wie man sie verwendet. Ihre Daten und Analysen bleiben unverändert. Alle Daten in den Demos sind synthetisch.',
    play: 'Abspielen', seconds: 'Etwa {n} Sekunden', loading: 'Wird vorbereitet…', failed: 'Die Demo konnte nicht geladen werden. Prüfen Sie die Verbindung.', again: 'Erneut versuchen', narrow: 'Demos lassen sich auf einem breiteren Bildschirm abspielen.',
    pause: 'Anhalten', resume: 'Fortsetzen', next: 'Ein Schritt', speed: 'Tempo', usual: 'Normal', fast: 'Schnell', restart: 'Von vorn', close: 'Schließen', step: 'Schritt {at} von {of}',
    ended: 'Die Demo ist zu Ende.', replay: 'Noch einmal ansehen', stopped: 'Diese Demo konnte nicht bis zum Ende abgespielt werden.',
    demos: {
      'compare-groups': { title: 'Zwei Gruppen vergleichen und einen Bericht erstellen', text: 'Spalten wählen, das Ergebnis lesen und in einen Bericht aufnehmen.' },
      'table-one': { title: 'Eine Table 1 erstellen', text: 'Eine Tabelle der Patientenmerkmale nach Gruppen.' },
      chart: { title: 'Ein Diagramm erstellen und anpassen', text: 'Ein Streudiagramm zeichnen, Gruppen einfärben und einen Titel ergänzen.' },
    },
  },
  fr: {
    tab: 'Démos', tabs: 'Journal d’analyse et démos', intro: 'L’application se manipule elle-même pour montrer comment l’utiliser. Vos données et vos analyses restent inchangées. Toutes les données des démos sont synthétiques.',
    play: 'Lire', seconds: 'Environ {n} secondes', loading: 'Préparation…', failed: 'La démo n’a pas pu être chargée. Vérifiez la connexion.', again: 'Réessayer', narrow: 'Les démos se lisent sur un écran plus large.',
    pause: 'Pause', resume: 'Reprendre', next: 'Une étape', speed: 'Vitesse', usual: 'Normale', fast: 'Rapide', restart: 'Depuis le début', close: 'Fermer', step: 'Étape {at} sur {of}',
    ended: 'La démo est terminée.', replay: 'Revoir', stopped: 'Cette démo n’a pas pu être lue jusqu’au bout.',
    demos: {
      'compare-groups': { title: 'Comparer deux groupes et créer un rapport', text: 'Choisir les colonnes, lire le résultat et l’ajouter à un rapport.' },
      'table-one': { title: 'Créer une Table 1', text: 'Un tableau des caractéristiques des patients par groupe.' },
      chart: { title: 'Créer un graphique et l’améliorer', text: 'Tracer un nuage de points, colorer les groupes et ajouter un titre.' },
    },
  },
  'pt-BR': {
    tab: 'Demonstrações', tabs: 'Registro de análises e demonstrações', intro: 'O aplicativo opera sozinho para mostrar como é usado. Seus dados e suas análises não mudam. Todos os dados das demonstrações são sintéticos.',
    play: 'Reproduzir', seconds: 'Cerca de {n} segundos', loading: 'Preparando…', failed: 'Não foi possível carregar a demonstração. Verifique a conexão.', again: 'Tentar de novo', narrow: 'As demonstrações são reproduzidas em uma tela mais larga.',
    pause: 'Pausar', resume: 'Continuar', next: 'Um passo', speed: 'Velocidade', usual: 'Normal', fast: 'Rápida', restart: 'Do início', close: 'Fechar', step: 'Passo {at} de {of}',
    ended: 'Fim da demonstração.', replay: 'Ver de novo', stopped: 'Não foi possível reproduzir esta demonstração até o fim.',
    demos: {
      'compare-groups': { title: 'Comparar dois grupos e criar um relatório', text: 'Escolha as colunas, leia o resultado e inclua-o em um relatório.' },
      'table-one': { title: 'Criar uma Table 1', text: 'Uma tabela das características dos pacientes por grupo.' },
      chart: { title: 'Criar e aprimorar um gráfico', text: 'Desenhe um gráfico de dispersão, dê cores aos grupos e adicione um título.' },
    },
  },
};
export const DEMO_LOCALES = Object.keys(demoMessages);
export const demoCopy = (locale) => demoMessages[locale] ?? demoMessages.en;
