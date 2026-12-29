// The words about the code of an analysis in reports (services/analysis-code.js).
// [en, ja, zh, ko, es, de, fr, pt-BR]
const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];

export const REPORT_CODE_TEXTS = {
  code: ['Code (JavaScript)', '計算のコード (JavaScript)', '计算代码 (JavaScript)', '계산 코드 (JavaScript)', 'Código (JavaScript)', 'Code (JavaScript)', 'Code (JavaScript)', 'Código (JavaScript)'],
  codeR: ['Code (R)', '計算のコード (R)', '计算代码 (R)', '계산 코드 (R)', 'Código (R)', 'Code (R)', 'Code (R)', 'Código (R)'],
  someR: [
    'Some of the calculations have no R code. The code names them and says why.',
    '一部の計算には、R のコードがありません。どの計算かと、その理由は、コードの中に書いてあります。',
    '部分计算没有 R 代码。代码中注明了是哪些计算及其原因。',
    '일부 계산에는 R 코드가 없습니다. 어떤 계산인지와 그 이유는 코드 안에 적혀 있습니다.',
    'Algunos de los cálculos no tienen código R. El propio código indica cuáles y por qué.',
    'Für einige der Berechnungen gibt es keinen R-Code. Im Code steht, welche es sind und warum.',
    'Certains calculs n’ont pas de code R. Le code indique lesquels et pourquoi.',
    'Alguns dos cálculos não têm código R. O próprio código indica quais e por quê.',
  ],
  noR: [
    'There is no R code for this analysis.',
    'この分析には、R のコードがありません。',
    '此分析没有 R 代码。',
    '이 분석에는 R 코드가 없습니다.',
    'No hay código R para este análisis.',
    'Für diese Analyse gibt es keinen R-Code.',
    'Il n’y a pas de code R pour cette analyse.',
    'Não há código R para esta análise.',
  ],
  data: [
    'The code reads a file of the data, which is not in this report. Save it as JSON with “Export as text file…” in the data menu, with only the rows used in the analysis.',
    'コードは、データのファイルを読み込みます。データはこのレポートに入っていません。データのメニューの「テキストファイルに書き出す…」で、分析に使った行だけを JSON で保存してください。',
    '代码会读取数据文件，而本报告不包含数据。请在数据菜单中选择“导出为文本文件…”，以 JSON 格式只保存分析所用的行。',
    '코드는 데이터 파일을 읽습니다. 데이터는 이 보고서에 들어 있지 않습니다. 데이터 메뉴의 텍스트 파일로 내보내기에서 분석에 사용한 행만 JSON으로 저장하세요.',
    'El código lee un archivo con los datos, que no están en este informe. Guárdelos en formato JSON desde el menú de datos, exportando a un archivo de texto, solo con las filas usadas en el análisis.',
    'Der Code liest eine Datei mit den Daten, die nicht in diesem Bericht stehen. Speichern Sie sie im Datenmenü über den Export als Textdatei im JSON-Format, nur mit den in der Analyse verwendeten Zeilen.',
    'Le code lit un fichier de données, qui ne figurent pas dans ce rapport. Enregistrez-les au format JSON depuis le menu des données, par l’export en fichier texte, avec les seules lignes utilisées dans l’analyse.',
    'O código lê um arquivo com os dados, que não estão neste relatório. Salve-os em JSON pelo menu de dados, exportando para arquivo de texto, somente com as linhas usadas na análise.',
  ],
};

// In place of `data`, when the code has values of the data, or calculated from them, written in it.
REPORT_CODE_TEXTS.dataSome = [
  'The code reads a file of the data. Save it as JSON with “Export as text file…” in the data menu, with only the rows used in the analysis.',
  'コードは、データのファイルを読み込みます。データのメニューの「テキストファイルに書き出す…」で、分析に使った行だけを JSON で保存してください。',
  '代码会读取数据文件。请在数据菜单中选择“导出为文本文件…”，以 JSON 格式只保存分析所用的行。',
  '코드는 데이터 파일을 읽습니다. 데이터 메뉴의 텍스트 파일로 내보내기에서 분석에 사용한 행만 JSON으로 저장하세요.',
  'El código lee un archivo con los datos. Guárdelos en formato JSON desde el menú de datos, exportando a un archivo de texto, solo con las filas usadas en el análisis.',
  'Der Code liest eine Datei mit den Daten. Speichern Sie sie im Datenmenü über den Export als Textdatei im JSON-Format, nur mit den in der Analyse verwendeten Zeilen.',
  'Le code lit un fichier de données. Enregistrez-les au format JSON depuis le menu des données, par l’export en fichier texte, avec les seules lignes utilisées dans l’analyse.',
  'O código lê um arquivo com os dados. Salve-os em JSON pelo menu de dados, exportando para arquivo de texto, somente com as linhas usadas na análise.',
];
REPORT_CODE_TEXTS.values = [
  'Some values of the data, or values calculated from them, are written in this code. Check them before you give it to others.',
  'このコードには、データの値か、データから計算した値が書かれている所があります。人に渡す前に確かめてください。',
  '此代码中写有部分数据值，或由数据计算得到的数值。提供给他人之前请先确认。',
  '이 코드에는 데이터의 값이나 데이터에서 계산한 값이 적힌 부분이 있습니다. 다른 사람에게 주기 전에 확인하세요.',
  'En este código hay escritos algunos valores de los datos o calculados a partir de ellos. Revíselos antes de dárselo a otras personas.',
  'In diesem Code stehen einige Werte der Daten oder daraus berechnete Werte. Prüfen Sie sie, bevor Sie ihn weitergeben.',
  'Ce code contient des valeurs des données ou calculées à partir de celles-ci. Vérifiez-les avant de le transmettre.',
  'Este código contém alguns valores dos dados ou calculados a partir deles. Verifique-os antes de passá-lo a outras pessoas.',
];

export function reportCodeText(locale) {
  const index = Math.max(0, LOCALES.indexOf(locale));
  return (key) => REPORT_CODE_TEXTS[key]?.[index] ?? key;
}
