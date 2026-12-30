// The words of the first screen (components/StartGuide.vue).
// [en, ja, zh, ko, es, de, fr, pt-BR]
const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];

export const START_TEXTS = {
  title: ['Getting started', 'はじめに', '开始使用', '시작하기', 'Primeros pasos', 'Erste Schritte', 'Premiers pas', 'Primeiros passos'],
  about: ['Bring in your data to run tests and make tables and charts. Your data do not leave this browser.', 'データを読み込んで、検定、表、グラフを作れます。データはこのブラウザーの外に送りません。', '导入数据后，即可进行检验、制作表格和图表。数据不会发送到此浏览器之外。', '데이터를 불러와 검정을 하고 표와 그래프를 만들 수 있습니다. 데이터는 이 브라우저 밖으로 보내지 않습니다.', 'Cargue sus datos para hacer pruebas, tablas y gráficos. Sus datos no salen de este navegador.', 'Laden Sie Ihre Daten, um Tests zu rechnen und Tabellen und Diagramme zu erstellen. Ihre Daten verlassen diesen Browser nicht.', 'Chargez vos données pour faire des tests, des tableaux et des graphiques. Vos données ne quittent pas ce navigateur.', 'Carregue seus dados para fazer testes, tabelas e gráficos. Seus dados não saem deste navegador.'],
  sampleNow: ['The data shown now are a made-up sample.', '今、表に出ているのは、練習用の架空のデータです。', '当前显示的是练习用的虚构数据。', '지금 표에 보이는 것은 연습용 가상 데이터입니다.', 'Los datos que se ven ahora son un ejemplo ficticio.', 'Die jetzt gezeigten Daten sind ein erfundenes Beispiel.', 'Les données affichées sont un exemple fictif.', 'Os dados exibidos agora são um exemplo fictício.'],
  file: ['Open my data file…', '自分のデータを読み込む…', '打开我的数据文件…', '내 데이터 파일 열기…', 'Abrir mi archivo de datos…', 'Meine Datendatei öffnen…', 'Ouvrir mon fichier de données…', 'Abrir meu arquivo de dados…'],
  paste: ['Paste a table…', '表を貼り付ける…', '粘贴表格…', '표 붙여넣기…', 'Pegar una tabla…', 'Tabelle einfügen…', 'Coller un tableau…', 'Colar uma tabela…'],
  sample: ['Try with this sample', 'このサンプルで試す', '用此示例试用', '이 예제로 해 보기', 'Probar con este ejemplo', 'Mit diesem Beispiel ausprobieren', 'Essayer avec cet exemple', 'Experimentar com este exemplo'],
  close: ['Close this guide', '案内を閉じる', '关闭指南', '안내 닫기', 'Cerrar esta guía', 'Hinweis schließen', 'Fermer ce guide', 'Fechar este guia'],
  last: ['Your last work', '前回の続き', '上次的工作', '지난번 작업', 'Su último trabajo', 'Ihre letzte Arbeit', 'Votre dernier travail', 'Seu último trabalho'],
  resume: ['Resume', '再開', '继续', '이어서 하기', 'Reanudar', 'Fortsetzen', 'Reprendre', 'Retomar'],
  others: ['Other saved work…', 'ほかの保存した作業…', '其他已保存的工作…', '다른 저장된 작업…', 'Otros trabajos guardados…', 'Andere gespeicherte Arbeiten…', 'Autres travaux enregistrés…', 'Outros trabalhos salvos…'],
};

/** The words in a language: startText('ja')('close'). */
export function startText(locale) {
  const index = Math.max(0, LOCALES.indexOf(locale));
  return (key) => START_TEXTS[key]?.[index] ?? key;
}
