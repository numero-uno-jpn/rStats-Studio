// The words of the "Save / copy" menu of a result (components/ResultExportMenu.vue).
// [en, ja, zh, ko, es, de, fr, pt-BR]
const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];

export const RESULT_EXPORT_TEXTS = {
  menu: ['Save / copy', '保存・コピー', '保存 / 复制', '저장 / 복사', 'Guardar / copiar', 'Speichern / kopieren', 'Enregistrer / copier', 'Salvar / copiar'],
  busy: ['Preparing the report…', 'レポートを準備しています…', '正在准备报告…', '보고서를 준비하는 중…', 'Preparando el informe…', 'Bericht wird vorbereitet…', 'Préparation du rapport…', 'Preparando o relatório…'],
  result: ['Result', '結果', '结果', '결과', 'Resultado', 'Ergebnis', 'Résultat', 'Resultado'],
  copyResultNote: ['The output as text', '出力の文章', '文本形式的输出', '텍스트 출력', 'La salida como texto', 'Die Ausgabe als Text', 'La sortie sous forme de texte', 'A saída como texto'],
  saveResultNote: ['Values and settings, to reproduce the analysis (JSON)', '解析を再現するための値と設定 (JSON)', '用于重现分析的数值和设置 (JSON)', '분석을 재현하기 위한 값과 설정 (JSON)', 'Valores y ajustes para reproducir el análisis (JSON)', 'Werte und Einstellungen zum Reproduzieren der Analyse (JSON)', 'Valeurs et réglages pour reproduire l’analyse (JSON)', 'Valores e configurações para reproduzir a análise (JSON)'],
  report: ['Report of this analysis', 'この解析のレポート', '本次分析的报告', '이 분석의 보고서', 'Informe de este análisis', 'Bericht zu dieser Analyse', 'Rapport de cette analyse', 'Relatório desta análise'],
  copyReport: ['Copy report', 'レポートをコピー', '复制报告', '보고서 복사', 'Copiar informe', 'Bericht kopieren', 'Copier le rapport', 'Copiar relatório'],
  copyReportNote: ['Tables and figures, to paste into Word and the like', '表と図。Word などに貼り付けられます', '表格和图形，可粘贴到 Word 等软件', '표와 그림. Word 등에 붙여 넣을 수 있습니다', 'Tablas y figuras, para pegar en Word y similares', 'Tabellen und Abbildungen zum Einfügen in Word usw.', 'Tableaux et figures, à coller dans Word, etc.', 'Tabelas e figuras, para colar no Word etc.'],
  saveReport: ['Download report', 'レポートをダウンロード', '下载报告', '보고서 다운로드', 'Descargar informe', 'Bericht herunterladen', 'Télécharger le rapport', 'Baixar relatório'],
  saveReportNote: ['A page that opens in the browser (HTML)', 'ブラウザで開けるファイル (HTML)', '可在浏览器中打开的文件 (HTML)', '브라우저에서 열 수 있는 파일 (HTML)', 'Un archivo que se abre en el navegador (HTML)', 'Eine Datei, die sich im Browser öffnen lässt (HTML)', 'Un fichier qui s’ouvre dans le navigateur (HTML)', 'Um arquivo que abre no navegador (HTML)'],
  log: ['To report a problem', '不具合の報告用', '用于报告问题', '문제 신고용', 'Para informar de un problema', 'Um ein Problem zu melden', 'Pour signaler un problème', 'Para relatar um problema'],
  'copy-log': ['Copy the log of operations', '操作の記録をコピー', '复制操作记录', '조작 기록 복사', 'Copiar el registro de operaciones', 'Protokoll der Bedienung kopieren', 'Copier le journal des opérations', 'Copiar o registro de operações'],
  'save-log': ['Download the log of operations', '操作の記録をダウンロード', '下载操作记录', '조작 기록 다운로드', 'Descargar el registro de operaciones', 'Protokoll der Bedienung herunterladen', 'Télécharger le journal des opérations', 'Baixar o registro de operações'],
  logNote: ['What you did in this analysis, settings, column names, errors and the output. The rows of the data are not in it.', 'この分析での操作、設定、列の名前、エラー、結果の出力。データの行は入りません', '您在此分析中的操作、设置、列名、错误和输出。不含数据行', '이 분석에서의 조작, 설정, 열 이름, 오류, 출력. 데이터 행은 포함되지 않습니다', 'Lo que hizo en este análisis, los ajustes, los nombres de las columnas, los errores y la salida. No incluye las filas de los datos.', 'Ihre Schritte in dieser Analyse, Einstellungen, Spaltennamen, Fehler und die Ausgabe. Die Datenzeilen sind nicht enthalten.', 'Vos actions dans cette analyse, les réglages, les noms des colonnes, les erreurs et la sortie. Les lignes de données n’y figurent pas.', 'O que você fez nesta análise, configurações, nomes das colunas, erros e a saída. As linhas dos dados não são incluídas.'],
  logCopied: ['Copied the log of operations.', '操作の記録をコピーしました。', '已复制操作记录。', '조작 기록을 복사했습니다.', 'Se copió el registro de operaciones.', 'Das Protokoll der Bedienung wurde kopiert.', 'Le journal des opérations a été copié.', 'O registro de operações foi copiado.'],
  resultCopied: ['Copied the result.', '結果をコピーしました。', '已复制结果。', '결과를 복사했습니다.', 'Se copió el resultado.', 'Das Ergebnis wurde kopiert.', 'Le résultat a été copié.', 'O resultado foi copiado.'],
  reportCopied: ['Copied the report.', 'レポートをコピーしました。', '已复制报告。', '보고서를 복사했습니다.', 'Se copió el informe.', 'Der Bericht wurde kopiert.', 'Le rapport a été copié.', 'O relatório foi copiado.'],
  copyFailed: ['It could not be copied. Try the download instead.', 'コピーできませんでした。ダウンロードをお試しください。', '无法复制。请改用下载。', '복사하지 못했습니다. 다운로드를 이용해 주세요.', 'No se pudo copiar. Pruebe con la descarga.', 'Das Kopieren ist fehlgeschlagen. Bitte verwenden Sie den Download.', 'La copie a échoué. Essayez le téléchargement.', 'Não foi possível copiar. Tente baixar.'],
  reportFailed: ['The report could not be made.', 'レポートを作れませんでした。', '无法生成报告。', '보고서를 만들지 못했습니다.', 'No se pudo crear el informe.', 'Der Bericht konnte nicht erstellt werden.', 'Le rapport n’a pas pu être créé.', 'Não foi possível criar o relatório.'],
};

export function resultExportText(locale) {
  const index = Math.max(0, LOCALES.indexOf(locale));
  return (key) => RESULT_EXPORT_TEXTS[key]?.[index] ?? RESULT_EXPORT_TEXTS[key]?.[0] ?? key;
}
