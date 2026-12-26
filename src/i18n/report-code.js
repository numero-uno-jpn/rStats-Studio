// The words about the code of an analysis in reports (services/analysis-code.js).
// [en, ja, zh, ko, es, de, fr, pt-BR]
const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];

export const REPORT_CODE_TEXTS = {
  code: ['Code (JavaScript)', '計算のコード (JavaScript)', '计算代码 (JavaScript)', '계산 코드 (JavaScript)', 'Código (JavaScript)', 'Code (JavaScript)', 'Code (JavaScript)', 'Código (JavaScript)'],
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

export function reportCodeText(locale) {
  const index = Math.max(0, LOCALES.indexOf(locale));
  return (key) => REPORT_CODE_TEXTS[key]?.[index] ?? key;
}
