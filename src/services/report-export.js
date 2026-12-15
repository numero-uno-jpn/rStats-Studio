const reportLabels = {
  en: { report:'Research report',analysis:'Analysis',noResult:'No saved result is available for this block.',contents:'Contents',dataset:'Dataset',name:'Name',revision:'Revision',rows:'Rows',variables:'Variables',introduction:'Introduction',result:'Result',comment:'Commentary',options:'Analysis settings',provenance:'Reproducibility information',sourceBlock:'Source Notebook block',datasetRevision:'Dataset revision',engine:'Engine',runAt:'Run timestamp',created:'Created',locale:'Locale',printHint:'To create a PDF, open the browser print dialog and choose “Save as PDF”.',plotNote:'Plot data is preserved in the report snapshot and remains available in the project Notebook; this HTML export currently includes the saved text/table output only.' },
  ja: { report:'研究レポート',analysis:'解析',noResult:'このブロックに保存済みの結果はありません。',contents:'目次',dataset:'データセット',name:'名称',revision:'リビジョン',rows:'行数',variables:'変数数',introduction:'序文',result:'解析結果',comment:'コメント・考察',options:'解析設定',provenance:'再現性情報',sourceBlock:'元Notebookブロック',datasetRevision:'データセットrevision',engine:'計算エンジン',runAt:'実行日時',created:'作成日時',locale:'言語',printHint:'PDFを作成するには、ブラウザーの印刷画面で「PDFに保存」を選択してください。',plotNote:'図表データはレポートスナップショットに保存され、プロジェクトNotebookでも利用できます。現在のHTML出力には保存済みのテキスト／表のみを含みます。' },
  zh: { report:'研究报告',analysis:'分析',noResult:'此区块没有可用的已保存结果。',contents:'目录',dataset:'数据集',name:'名称',revision:'版本',rows:'行数',variables:'变量数',introduction:'引言',result:'分析结果',comment:'说明与评论',options:'分析设置',provenance:'可复现性信息',sourceBlock:'源Notebook区块',datasetRevision:'数据集版本',engine:'计算引擎',runAt:'运行时间',created:'创建时间',locale:'语言',printHint:'要创建PDF，请打开浏览器打印对话框并选择“另存为PDF”。',plotNote:'图表数据保存在报告快照中，也可在项目Notebook中使用；当前HTML导出仅包含已保存的文本和表格。' },
  ko: { report:'연구 보고서',analysis:'분석',noResult:'이 블록에 저장된 결과가 없습니다.',contents:'목차',dataset:'데이터 세트',name:'이름',revision:'리비전',rows:'행 수',variables:'변수 수',introduction:'서론',result:'분석 결과',comment:'주석 및 해석',options:'분석 설정',provenance:'재현성 정보',sourceBlock:'원본 Notebook 블록',datasetRevision:'데이터 세트 리비전',engine:'계산 엔진',runAt:'실행 시각',created:'생성 시각',locale:'언어',printHint:'PDF를 만들려면 브라우저 인쇄 대화상자에서 “PDF로 저장”을 선택하세요.',plotNote:'그림 데이터는 보고서 스냅샷에 보존되며 프로젝트 Notebook에서도 사용할 수 있습니다. 현재 HTML에는 저장된 텍스트와 표만 포함됩니다.' },
  es: { report:'Informe de investigación',analysis:'Análisis',noResult:'No hay un resultado guardado para este bloque.',contents:'Contenido',dataset:'Conjunto de datos',name:'Nombre',revision:'Revisión',rows:'Filas',variables:'Variables',introduction:'Introducción',result:'Resultado',comment:'Comentario',options:'Configuración del análisis',provenance:'Información de reproducibilidad',sourceBlock:'Bloque de origen del Notebook',datasetRevision:'Revisión del conjunto de datos',engine:'Motor',runAt:'Fecha de ejecución',created:'Creado',locale:'Idioma',printHint:'Para crear un PDF, abra el diálogo de impresión del navegador y elija “Guardar como PDF”.',plotNote:'Los datos de los gráficos se conservan en la instantánea del informe y en el Notebook del proyecto; este HTML incluye solo texto y tablas guardados.' },
  de: { report:'Forschungsbericht',analysis:'Analyse',noResult:'Für diesen Block ist kein gespeichertes Ergebnis vorhanden.',contents:'Inhalt',dataset:'Datensatz',name:'Name',revision:'Revision',rows:'Zeilen',variables:'Variablen',introduction:'Einleitung',result:'Ergebnis',comment:'Kommentar',options:'Analyseeinstellungen',provenance:'Reproduzierbarkeitsinformationen',sourceBlock:'Quellblock im Notebook',datasetRevision:'Datensatzrevision',engine:'Engine',runAt:'Ausführungszeitpunkt',created:'Erstellt',locale:'Sprache',printHint:'Für ein PDF öffnen Sie den Druckdialog des Browsers und wählen „Als PDF speichern“.',plotNote:'Diagrammdaten bleiben im Berichtssnapshot und im Projekt-Notebook erhalten; dieser HTML-Export enthält derzeit nur gespeicherte Text- und Tabellenausgaben.' },
  fr: { report:'Rapport de recherche',analysis:'Analyse',noResult:'Aucun résultat enregistré pour ce bloc.',contents:'Sommaire',dataset:'Jeu de données',name:'Nom',revision:'Révision',rows:'Lignes',variables:'Variables',introduction:'Introduction',result:'Résultat',comment:'Commentaire',options:'Paramètres de l’analyse',provenance:'Informations de reproductibilité',sourceBlock:'Bloc source du Notebook',datasetRevision:'Révision du jeu de données',engine:'Moteur',runAt:'Date d’exécution',created:'Créé',locale:'Langue',printHint:'Pour créer un PDF, ouvrez la boîte de dialogue d’impression et choisissez « Enregistrer au format PDF ».',plotNote:'Les données des graphiques sont conservées dans la capture du rapport et le Notebook du projet ; cet HTML contient actuellement uniquement les textes et tableaux enregistrés.' },
  'pt-BR': { report:'Relatório de pesquisa',analysis:'Análise',noResult:'Não há resultado salvo para este bloco.',contents:'Sumário',dataset:'Conjunto de dados',name:'Nome',revision:'Revisão',rows:'Linhas',variables:'Variáveis',introduction:'Introdução',result:'Resultado',comment:'Comentário',options:'Configurações da análise',provenance:'Informações de reprodutibilidade',sourceBlock:'Bloco de origem do Notebook',datasetRevision:'Revisão do conjunto de dados',engine:'Mecanismo',runAt:'Data da execução',created:'Criado',locale:'Idioma',printHint:'Para criar um PDF, abra a caixa de impressão do navegador e escolha “Salvar como PDF”.',plotNote:'Os dados dos gráficos são preservados na captura do relatório e no Notebook do projeto; este HTML inclui apenas texto e tabelas salvos.' },
};

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function getResultText(snapshot, locale) {
  const result = snapshot?.result;
  if (!result) return reportLabels[locale]?.noResult || reportLabels.en.noResult;
  const formatted = result.formattedByLocale;
  if (typeof formatted === 'string') return formatted;
  if (formatted && typeof formatted === 'object') {
    const localized = formatted[locale] || formatted.en || Object.values(formatted).find((value) => typeof value === 'string');
    if (localized) return localized;
  }
  if (typeof result.formatted === 'string') return result.formatted;
  if (typeof result.text === 'string') return result.text;
  return JSON.stringify(result.summary ?? result, null, 2);
}

function renderSection(section, locale, labels, index) {
  const snapshot = section.snapshot || {};
  const result = section.includeResult
    ? '<h3>' + escapeHtml(labels.result) + '</h3><pre class="result">' + escapeHtml(getResultText(snapshot, locale)) + '</pre>'
    : '';
  const comment = section.includeComment && section.comment
    ? '<h3>' + escapeHtml(labels.comment) + '</h3><p class="comment">' + escapeHtml(section.comment) + '</p>'
    : '';
  const options = section.includeOptions && snapshot.options
    ? '<h3>' + escapeHtml(labels.options) + '</h3><pre>' + escapeHtml(JSON.stringify(snapshot.options, null, 2)) + '</pre>'
    : '';
  const provenance = section.includeProvenance
    ? '<h3>' + escapeHtml(labels.provenance) + '</h3><dl>'
      + '<dt>' + escapeHtml(labels.sourceBlock) + '</dt><dd>' + escapeHtml(section.sourceBlockId) + '</dd>'
      + '<dt>' + escapeHtml(labels.datasetRevision) + '</dt><dd>' + escapeHtml(section.sourceDatasetRevision ?? '—') + '</dd>'
      + '<dt>' + escapeHtml(labels.engine) + '</dt><dd>' + escapeHtml(snapshot.engineName || 'rStats.js') + ' ' + escapeHtml(snapshot.engineVersion || '—') + '</dd>'
      + '<dt>' + escapeHtml(labels.runAt) + '</dt><dd>' + escapeHtml(snapshot.runAt || snapshot.updatedAt || snapshot.createdAt || '—') + '</dd>'
      + '</dl>'
    : '';
  const plotNote = snapshot.result?.plotData
    ? '<p class="plot-note">' + escapeHtml(labels.plotNote) + '</p>'
    : '';
  return '<section class="report-section"><h2>' + (index + 1) + '. ' + escapeHtml(section.title || snapshot.title || snapshot.section || labels.analysis) + '</h2>'
    + '<p class="source">' + escapeHtml(labels.sourceBlock) + ': ' + escapeHtml(section.sourceBlockId) + '</p>'
    + result + comment + options + provenance + plotNote + '</section>';
}

export function serializeReportHtml(report, locale = 'en') {
  const labels = reportLabels[locale] || reportLabels.en;
  const sections = (report.sections || []).filter((section) => section.included !== false);
  const contents = sections.map((section, index) => renderSection(section, locale, labels, index)).join('\n');
  const toc = report.includeToc
    ? '<nav class="toc"><h2>' + escapeHtml(labels.contents) + '</h2><ol>' + sections.map((section) => '<li>' + escapeHtml(section.title || section.snapshot?.title || section.snapshot?.section || labels.analysis) + '</li>').join('') + '</ol></nav>'
    : '';
  const dataset = report.includeDatasetSummary
    ? '<section class="dataset-summary"><h2>' + escapeHtml(labels.dataset) + '</h2><dl>'
      + '<dt>' + escapeHtml(labels.name) + '</dt><dd>' + escapeHtml(report.dataset?.name || '—') + '</dd>'
      + '<dt>' + escapeHtml(labels.revision) + '</dt><dd>' + escapeHtml(report.dataset?.revision ?? '—') + '</dd>'
      + '<dt>' + escapeHtml(labels.rows) + '</dt><dd>' + escapeHtml(report.dataset?.rows ?? '—') + '</dd>'
      + '<dt>' + escapeHtml(labels.variables) + '</dt><dd>' + escapeHtml(report.dataset?.variables ?? '—') + '</dd>'
      + '</dl></section>'
    : '';
  const author = report.author ? '<p class="author">' + escapeHtml(report.author) + '</p>' : '';
  const subtitle = report.subtitle ? '<p class="subtitle">' + escapeHtml(report.subtitle) + '</p>' : '';
  const introduction = report.introduction ? '<section class="introduction"><h2>' + escapeHtml(labels.introduction) + '</h2><p>' + escapeHtml(report.introduction) + '</p></section>' : '';
  return '<!doctype html><html lang="' + escapeHtml(locale) + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'
    + escapeHtml(report.title || labels.report) + '</title><style>'
    + 'body{font:15px/1.6 system-ui,sans-serif;color:#182635;max-width:900px;margin:40px auto;padding:0 28px}h1{font-size:30px;line-height:1.2;margin:0 0 8px}h2{font-size:21px;margin:28px 0 10px;border-bottom:1px solid #d8e0e8;padding-bottom:6px}h3{font-size:14px;margin:18px 0 6px}p{white-space:pre-wrap}.subtitle{font-size:18px;color:#526477}.author,.source,.plot-note{font-size:12px;color:#64748b}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#f5f7fa;border:1px solid #dce3ea;border-radius:6px;padding:12px;font:12px/1.55 ui-monospace,monospace}dl{display:grid;grid-template-columns:160px 1fr;gap:4px 12px;font-size:12px}dt{font-weight:700;color:#526477}dd{margin:0;overflow-wrap:anywhere}.report-section{break-inside:avoid-page;margin:30px 0}.report-section+.report-section{break-before:page}.toc{break-after:page}.result{max-height:none}.comment{border-left:3px solid #8ba8c3;padding-left:12px}.print-hint{font-size:11px;color:#64748b;margin-top:40px}@media print{body{max-width:none;margin:0;padding:0 12mm}a{color:inherit;text-decoration:none}.report-section{break-inside:avoid-page}.report-section+.report-section{break-before:page}}'
    + '</style></head><body><header><h1>' + escapeHtml(report.title || labels.report) + '</h1>' + subtitle + author
    + '<p class="source">' + escapeHtml(labels.created) + ': ' + escapeHtml(report.createdAt || '—') + ' · ' + escapeHtml(labels.locale) + ': ' + escapeHtml(locale) + '</p></header>'
    + dataset + introduction + toc + contents
    + '<p class="print-hint">To create a PDF, open the browser print dialog and choose “Save as PDF”.</p></body></html>';
}

export function downloadReportHtml(report, locale = 'en') {
  const html = serializeReportHtml(report, locale);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const filename = (report.title || 'rstats-studio-report').normalize('NFKD')
    .replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'rstats-studio-report';
  anchor.href = url;
  anchor.download = filename + '.html';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
