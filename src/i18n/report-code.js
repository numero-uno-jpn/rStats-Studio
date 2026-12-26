// The words about the code of an analysis in reports (services/analysis-code.js, services/report-rmd.js).
// [en, ja, zh, ko, es, de, fr, pt-BR]
const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];

export const REPORT_CODE_TEXTS = {
  code: ['Code', '計算のコード', '计算代码', '계산 코드', 'Código', 'Code', 'Code', 'Código'],
  js: ['The calculation as it was run (JavaScript)', '実行した計算 (JavaScript)', '实际执行的计算 (JavaScript)', '실행한 계산 (JavaScript)', 'El cálculo tal como se ejecutó (JavaScript)', 'Die Berechnung, wie sie ausgeführt wurde (JavaScript)', 'Le calcul tel qu’il a été exécuté (JavaScript)', 'O cálculo como foi executado (JavaScript)'],
  r: ['The same calculation in R', '同じ計算を R でする場合', '用 R 进行相同的计算', '같은 계산을 R로 할 경우', 'El mismo cálculo en R', 'Dieselbe Berechnung in R', 'Le même calcul en R', 'O mesmo cálculo em R'],
  data: [
    'The code reads a file of the data, which is not in this report. Save it with “Export as text file…” in the data menu: JSON for JavaScript, CSV for R, with only the rows used in the analysis.',
    'コードは、データのファイルを読み込みます。データはこのレポートに入っていません。データのメニューの「テキストファイルに書き出す…」で、JavaScript 用には JSON、R 用には CSV で、分析に使った行だけを保存してください。',
    '代码会读取数据文件，而本报告不包含数据。请在数据菜单中选择“导出为文本文件…”保存分析所用的行：JavaScript 使用 JSON，R 使用 CSV。',
    '코드는 데이터 파일을 읽습니다. 데이터는 이 보고서에 들어 있지 않습니다. 데이터 메뉴의 텍스트 파일로 내보내기에서 분석에 사용한 행만 JavaScript용은 JSON, R용은 CSV로 저장하세요.',
    'El código lee un archivo con los datos, que no están en este informe. Guárdelos desde el menú de datos, exportando a un archivo de texto: JSON para JavaScript y CSV para R, solo con las filas usadas en el análisis.',
    'Der Code liest eine Datei mit den Daten, die nicht in diesem Bericht stehen. Speichern Sie sie im Datenmenü über den Export als Textdatei: JSON für JavaScript, CSV für R, nur mit den in der Analyse verwendeten Zeilen.',
    'Le code lit un fichier de données, qui ne figurent pas dans ce rapport. Enregistrez-les depuis le menu des données, par l’export en fichier texte : JSON pour JavaScript, CSV pour R, avec les seules lignes utilisées dans l’analyse.',
    'O código lê um arquivo com os dados, que não estão neste relatório. Salve-os pelo menu de dados, exportando para arquivo de texto: JSON para JavaScript e CSV para R, somente com as linhas usadas na análise.',
  ],
  someR: ['There is no R code yet for a part of this analysis; the comments in the code name it.', 'この分析の一部には、まだ R のコードがありません。どの部分かは、コードの中のコメントに書いてあります。', '本分析的一部分尚无 R 代码，具体部分见代码中的注释。', '이 분석의 일부에는 아직 R 코드가 없습니다. 어느 부분인지는 코드의 주석에 적혀 있습니다.', 'Una parte de este análisis aún no tiene código en R; los comentarios del código la indican.', 'Für einen Teil dieser Analyse gibt es noch keinen R-Code; die Kommentare im Code nennen ihn.', 'Une partie de cette analyse n’a pas encore de code R ; les commentaires du code l’indiquent.', 'Uma parte desta análise ainda não tem código em R; os comentários no código a indicam.'],
  noR: ['There is no R code for this analysis yet.', 'この分析には、まだ R のコードがありません。', '本分析尚无 R 代码。', '이 분석에는 아직 R 코드가 없습니다.', 'Este análisis aún no tiene código en R.', 'Für diese Analyse gibt es noch keinen R-Code.', 'Cette analyse n’a pas encore de code R.', 'Esta análise ainda não tem código em R.'],
  noData: ['The data of this analysis are no longer kept, so the code is shown without being run.', 'この分析に使ったデータが残っていないので、コードは表示だけで、実行しません。', '本分析所用的数据已不再保留，因此仅显示代码而不执行。', '이 분석에 사용한 데이터가 남아 있지 않아 코드는 표시만 하고 실행하지 않습니다.', 'Los datos de este análisis ya no se conservan, por lo que el código se muestra sin ejecutarse.', 'Die Daten dieser Analyse sind nicht mehr vorhanden; der Code wird daher nur angezeigt und nicht ausgeführt.', 'Les données de cette analyse ne sont plus conservées ; le code est donc affiché sans être exécuté.', 'Os dados desta análise não estão mais guardados; por isso o código é mostrado sem ser executado.'],
  appResult: ['Result in the app', 'アプリでの結果', '应用中的结果', '앱의 결과', 'Resultado en la aplicación', 'Ergebnis in der App', 'Résultat dans l’application', 'Resultado no aplicativo'],
  rmd: ['Download as R Markdown', 'R Markdown でダウンロード', '下载为 R Markdown', 'R Markdown으로 다운로드', 'Descargar como R Markdown', 'Als R Markdown herunterladen', 'Télécharger en R Markdown', 'Baixar como R Markdown'],
  rmdNote: ['Runs the same calculation in R. The columns used in the analysis are in the file.', 'R で同じ計算ができるファイル。分析に使った列のデータも入ります', '可在 R 中进行相同计算的文件，其中包含分析所用列的数据', 'R에서 같은 계산을 할 수 있는 파일. 분석에 사용한 열의 데이터도 들어갑니다', 'Hace el mismo cálculo en R. El archivo contiene las columnas usadas en el análisis', 'Führt dieselbe Berechnung in R aus. Die in der Analyse verwendeten Spalten stehen in der Datei', 'Refait le même calcul en R. Le fichier contient les colonnes utilisées dans l’analyse', 'Faz o mesmo cálculo em R. O arquivo contém as colunas usadas na análise'],
};

export function reportCodeText(locale) {
  const index = Math.max(0, LOCALES.indexOf(locale));
  return (key) => REPORT_CODE_TEXTS[key]?.[index] ?? key;
}
