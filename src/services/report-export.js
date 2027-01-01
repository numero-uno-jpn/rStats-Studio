import { reportCodeText } from '../i18n/report-code.js';
import { hasNumbers } from './analysis-code.js';
import { reportOutline } from './report-outline.js';
import { resultTableText } from '../i18n/result-tables.js';
import { reportStateText } from '../i18n/report-state.js';
import { safeSvg } from './safe-svg.js';

export const reportLabels = {
  en: { report:'Research report',analysis:'Analysis',noResult:'No saved result is available for this block.',contents:'Contents',dataset:'Dataset',name:'Name',revision:'Revision',rows:'Rows',variables:'Variables',introduction:'Introduction',result:'Result',comment:'Commentary',options:'Analysis settings',provenance:'Reproducibility information',datasetRevision:'Dataset revision',engine:'Engine',runAt:'Run timestamp',created:'Created',locale:'Locale',printHint:'To create a PDF, open the browser print dialog and choose “Save as PDF”.',plotNote:'Plot data is preserved in the report snapshot and remains available in the project Notebook; one or more plot shapes could not be rendered in this HTML export.',figuresSkipped:'Figures left out because they are too large for the report: {n}. They remain in the Notebook.' },
  ja: { report:'研究レポート',analysis:'解析',noResult:'このブロックに保存済みの結果はありません。',contents:'目次',dataset:'データセット',name:'名称',revision:'リビジョン',rows:'行数',variables:'変数数',introduction:'序文',result:'解析結果',comment:'コメント・考察',options:'解析設定',provenance:'再現性情報',datasetRevision:'データセットrevision',engine:'計算エンジン',runAt:'実行日時',created:'作成日時',locale:'言語',printHint:'PDFを作成するには、ブラウザーの印刷画面で「PDFに保存」を選択してください。',plotNote:'図表データはレポートスナップショットとプロジェクトNotebookに保存されています。HTMLで描画できない図表形式が含まれています。',figuresSkipped:'レポートには大きすぎるため入れなかった図: {n} 個。図は Notebook に残っています。' },
  zh: { report:'研究报告',analysis:'分析',noResult:'此区块没有可用的已保存结果。',contents:'目录',dataset:'数据集',name:'名称',revision:'版本',rows:'行数',variables:'变量数',introduction:'引言',result:'分析结果',comment:'说明与评论',options:'分析设置',provenance:'可复现性信息',datasetRevision:'数据集版本',engine:'计算引擎',runAt:'运行时间',created:'创建时间',locale:'语言',printHint:'要创建PDF，请打开浏览器打印对话框并选择“另存为PDF”。',plotNote:'图表数据保存在报告快照和项目Notebook中；此HTML导出包含无法绘制的图表格式。',figuresSkipped:'因过大而未放入报告的图: {n} 个。这些图仍保留在 Notebook 中。' },
  ko: { report:'연구 보고서',analysis:'분석',noResult:'이 블록에 저장된 결과가 없습니다.',contents:'목차',dataset:'데이터 세트',name:'이름',revision:'리비전',rows:'행 수',variables:'변수 수',introduction:'서론',result:'분석 결과',comment:'주석 및 해석',options:'분석 설정',provenance:'재현성 정보',datasetRevision:'데이터 세트 리비전',engine:'계산 엔진',runAt:'실행 시각',created:'생성 시각',locale:'언어',printHint:'PDF를 만들려면 브라우저 인쇄 대화상자에서 “PDF로 저장”을 선택하세요.',plotNote:'그림 데이터는 보고서 스냅샷과 프로젝트 Notebook에 보존됩니다. HTML에서 렌더링할 수 없는 그림 형식이 포함되어 있습니다.',figuresSkipped:'보고서에 넣기에 너무 커서 제외한 그림: {n}개. 그림은 Notebook에 남아 있습니다.' },
  es: { report:'Informe de investigación',analysis:'Análisis',noResult:'No hay un resultado guardado para este bloque.',contents:'Contenido',dataset:'Conjunto de datos',name:'Nombre',revision:'Revisión',rows:'Filas',variables:'Variables',introduction:'Introducción',result:'Resultado',comment:'Comentario',options:'Configuración del análisis',provenance:'Información de reproducibilidad',datasetRevision:'Revisión del conjunto de datos',engine:'Motor',runAt:'Fecha de ejecución',created:'Creado',locale:'Idioma',printHint:'Para crear un PDF, abra el diálogo de impresión del navegador y elija “Guardar como PDF”.',plotNote:'Los datos de los gráficos se conservan en el informe y en el Notebook; uno o más formatos no se pudieron representar en este HTML.',figuresSkipped:'Figuras omitidas por ser demasiado grandes para el informe: {n}. Siguen disponibles en el Notebook.' },
  de: { report:'Forschungsbericht',analysis:'Analyse',noResult:'Für diesen Block ist kein gespeichertes Ergebnis vorhanden.',contents:'Inhalt',dataset:'Datensatz',name:'Name',revision:'Revision',rows:'Zeilen',variables:'Variablen',introduction:'Einleitung',result:'Ergebnis',comment:'Kommentar',options:'Analyseeinstellungen',provenance:'Reproduzierbarkeitsinformationen',datasetRevision:'Datensatzrevision',engine:'Engine',runAt:'Ausführungszeitpunkt',created:'Erstellt',locale:'Sprache',printHint:'Für ein PDF öffnen Sie den Druckdialog des Browsers und wählen „Als PDF speichern“.',plotNote:'Diagrammdaten bleiben im Berichtssnapshot und im Projekt-Notebook erhalten; mindestens ein Diagrammformat kann in diesem HTML nicht dargestellt werden.',figuresSkipped:'Wegen ihrer Größe nicht in den Bericht aufgenommene Abbildungen: {n}. Sie bleiben im Notebook erhalten.' },
  fr: { report:'Rapport de recherche',analysis:'Analyse',noResult:'Aucun résultat enregistré pour ce bloc.',contents:'Sommaire',dataset:'Jeu de données',name:'Nom',revision:'Révision',rows:'Lignes',variables:'Variables',introduction:'Introduction',result:'Résultat',comment:'Commentaire',options:'Paramètres de l’analyse',provenance:'Informations de reproductibilité',datasetRevision:'Révision du jeu de données',engine:'Moteur',runAt:'Date d’exécution',created:'Créé',locale:'Langue',printHint:'Pour créer un PDF, ouvrez la boîte de dialogue d’impression et choisissez « Enregistrer au format PDF ».',plotNote:'Les données des graphiques sont conservées dans le rapport et le Notebook ; au moins un format de graphique ne peut pas être affiché dans ce HTML.',figuresSkipped:'Figures omises car trop volumineuses pour le rapport : {n}. Elles restent dans le Notebook.' },
  'pt-BR': { report:'Relatório de pesquisa',analysis:'Análise',noResult:'Não há resultado salvo para este bloco.',contents:'Sumário',dataset:'Conjunto de dados',name:'Nome',revision:'Revisão',rows:'Linhas',variables:'Variáveis',introduction:'Introdução',result:'Resultado',comment:'Comentário',options:'Configurações da análise',provenance:'Informações de reprodutibilidade',datasetRevision:'Revisão do conjunto de dados',engine:'Mecanismo',runAt:'Data da execução',created:'Criado',locale:'Idioma',printHint:'Para criar um PDF, abra a caixa de impressão do navegador e escolha “Salvar como PDF”.',plotNote:'Os dados dos gráficos são preservados no relatório e no Notebook; um ou mais formatos não puderam ser exibidos neste HTML.',figuresSkipped:'Figuras omitidas por serem grandes demais para o relatório: {n}. Elas continuam no Notebook.' },
};

const figuresFailed = {
  en: 'Figures left out because they could not be drawn: {n}.',
  ja: '描けなかったため入れなかった図: {n} 個。',
  zh: '因无法绘制而未放入报告的图: {n} 个。',
  ko: '그릴 수 없어서 제외한 그림: {n}개.',
  es: 'Figuras omitidas porque no se pudieron dibujar: {n}.',
  de: 'Abbildungen, die nicht gezeichnet werden konnten und daher fehlen: {n}.',
  fr: 'Figures omises car elles n’ont pas pu être tracées : {n}.',
  'pt-BR': 'Figuras omitidas porque não puderam ser desenhadas: {n}.',
};

/** A time as the clock of the reader shows it. */
function timeText(value, locale) {
  const time = value ? new Date(value) : null;
  return time && !Number.isNaN(time.getTime()) ? time.toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' }) : '—';
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

export function getResultText(snapshot, locale) {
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


// The tables of an article, saved as text with the section; reports saved earlier have none.
function renderTables(snapshot, locale) {
  const tables = snapshot.result?.tables?.[locale] ?? snapshot.result?.tables?.en ?? [];
  return tables.map(({ title, header, body, pads, notes, text }) => {
    const side = (index) => (text[index] ? ' class="text"' : '');
    const row = (cells, at) => '<tr>' + cells.map((cell, index) => {
      const tag = text[index] && index === 0 ? 'th' : 'td';
      const pad = pads?.[at]?.[index];
      return `<${tag}${tag === 'th' ? ' scope="row"' : ''}${side(index)}>${escapeHtml(cell)}${pad ? `<span class="pad" aria-hidden="true">${escapeHtml(pad)}</span>` : ''}</${tag}>`;
    }).join('') + '</tr>';
    return '<div class="paper"><table>' + (title ? '<caption>' + escapeHtml(title) + '</caption>' : '') + '<thead><tr>' + header.map((cell, index) => `<th scope="col"${side(index)}>${escapeHtml(cell)}</th>`).join('') + '</tr></thead><tbody>'
      + body.map(row).join('') + '</tbody></table>' + notes.map((note) => '<p class="paper-note">' + escapeHtml(note) + '</p>').join('') + '</div>';
  }).join('');
}

function finiteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

// Coordinates are returned by rStats.js; this function only renders them.
function renderPlotSvg(plotData, title) {
  const layers = plotData?.layers;
  if (!layers || typeof layers !== 'object') return '';
  const entries = Object.entries(layers).filter(([, rows]) => Array.isArray(rows) && rows.length);
  const series = [];
  for (const [name, rows] of entries) {
    const points = rows.flatMap((row) => {
      if (!row || typeof row !== 'object') return [];
      const x = finiteNumber(row.x) ? row.x : finiteNumber(row.estimate) ? row.estimate
        : finiteNumber(row.xmin) && finiteNumber(row.xmax) ? (row.xmin + row.xmax) / 2 : null;
      const y = finiteNumber(row.y) ? row.y : null;
      return x === null || y === null ? [] : [{
        x, y, lower: finiteNumber(row.lower) ? row.lower : null,
        upper: finiteNumber(row.upper) ? row.upper : null,
        xmin: finiteNumber(row.xmin) ? row.xmin : null,
        xmax: finiteNumber(row.xmax) ? row.xmax : null,
      }];
    });
    if (points.length) series.push({ name, points });
  }
  if (!series.length) return '';
  const allX = series.flatMap((item) => item.points.flatMap((p) => [p.x, p.lower, p.upper, p.xmin, p.xmax].filter(finiteNumber)));
  const allY = series.flatMap((item) => item.points.map((p) => p.y));
  let minX = allX.reduce((minimum, value) => Math.min(minimum, value), Infinity);
  let maxX = allX.reduce((maximum, value) => Math.max(maximum, value), -Infinity);
  let minY = allY.reduce((minimum, value) => Math.min(minimum, value), Infinity);
  let maxY = allY.reduce((maximum, value) => Math.max(maximum, value), -Infinity);
  if (maxX === minX) { minX -= 0.5; maxX += 0.5; }
  if (maxY === minY) { minY -= 0.5; maxY += 0.5; }
  const x = (value) => 48 + 704 * (value - minX) / (maxX - minX);
  const y = (value) => 332 - 284 * (value - minY) / (maxY - minY);
  const marks = series.map(({ name, points }, index) => {
    const color = ['#245b83', '#a45b24', '#39734b', '#76539a', '#8b4858'][index % 5];
    const intervals = points.filter((p) => p.lower !== null && p.upper !== null)
      .map((p) => '<line x1="' + x(p.lower) + '" x2="' + x(p.upper) + '" y1="' + y(p.y) + '" y2="' + y(p.y) + '" stroke="' + color + '" stroke-width="2"/>').join('');
    const bounds = points.filter((p) => p.xmin !== null && p.xmax !== null)
      .map((p) => '<line x1="' + x(p.xmin) + '" x2="' + x(p.xmax) + '" y1="' + y(p.y) + '" y2="' + y(p.y) + '" stroke="' + color + '" stroke-opacity=".45"/>').join('');
    const lineLayer = /line|curve|history|mean|forecast|fitted|smooth|series|trend/i.test(name);
    const line = lineLayer && points.length > 1 ? '<polyline points="' + points.map((p) => x(p.x) + ',' + y(p.y)).join(' ') + '" fill="none" stroke="' + color + '" stroke-width="1.8"/>' : '';
    const dots = points.map((p) => '<circle cx="' + x(p.x) + '" cy="' + y(p.y) + '" r="3.5" fill="' + color + '"/>').join('');
    return '<g aria-label="' + escapeHtml(name) + '">' + intervals + bounds + line + dots + '</g>';
  }).join('');
  return '<figure class="report-plot"><figcaption>' + escapeHtml(title) + '</figcaption>'
    + '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 370" role="img" aria-label="' + escapeHtml(title) + '">'
    + '<line x1="48" y1="332" x2="752" y2="332" stroke="#526477"/><line x1="48" y1="48" x2="48" y2="332" stroke="#526477"/>'
    + marks + '</svg></figure>';
}

/** The code as it was run, and the same in R. */
function renderCode({ snapshot: { code }, includeCode, includeRCode = true }, locale, sub) {
  if (!code) return '';
  const say = reportCodeText(locale);
  const part = (title, text, notes) => sub(escapeHtml(say(title)))
    + notes.map((key) => '<p class="code-note">' + escapeHtml(say(key)) + '</p>').join('')
    + (text ? '<pre class="code">' + escapeHtml(text) + '</pre>' : '');
  const { js, r } = code;
  // Never "the data are not in this report" when the code has some of them.
  const dataNotes = (text, reads) => (hasNumbers(text) ? [...(reads ? ['dataSome'] : []), 'values'] : reads ? ['data'] : []);
  return (includeCode ? part('code', js, dataNotes(js, js.includes('const data = '))) : '')
    + (r && includeRCode ? part('codeR', r.code, !r.code ? ['noR'] : [...(r.complete ? [] : ['someR']), ...dataNotes(r.code, r.code.includes('jsonlite::fromJSON('))]) : '');
}
// A figure as it is drawn, or as a picture for word processors (composables/useResultExport.js).
const drawingOf = ({ title, svg, picture }) => (/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(picture?.src)
  ? `<img alt="${escapeHtml(title)}" width="${escapeHtml(picture.width)}" src="${picture.src}">`
  : safeSvg(svg));
/** The id of a section in the page: the preview goes to it (components/ReportBuilder.vue). */
export const reportSectionId = (section) => 'section-' + section.id;
const titleOf = (section, labels) => section.title || section.snapshot?.title || section.snapshot?.section || labels.analysis;
// `number` null: the only section of a report that has its title (report-section.js, `singleReport`).
// The headings of a part (level 2) are one lower than those of a chapter.
function renderSection({ section, number, level }, locale, labels) {
  const headingAt = (step) => (text) => `<h${level + step}>${text}</h${level + step}>`;
  const [head, sub, small] = [headingAt(1), headingAt(2), headingAt(3)];
  const snapshot = section.snapshot || {};
  const state = reportStateText(snapshot.state, locale);
  const heading = (number === null ? '' : head(number + '. ' + escapeHtml(titleOf(section, labels))))
    + (state ? '<p class="state-note">' + escapeHtml(state) + '</p>' : '');
  const tables = renderTables(snapshot, locale);
  const result = section.includeResult
    ? sub(escapeHtml(labels.result)) + tables + (tables ? small(escapeHtml(resultTableText(locale)('output'))) : '') + '<pre class="result">' + escapeHtml(getResultText(snapshot, locale)) + '</pre>'
    : '';
  const comment = section.includeComment && section.comment
    ? sub(escapeHtml(labels.comment)) + '<p class="comment">' + escapeHtml(section.comment) + '</p>'
    : '';
  const options = section.includeOptions && snapshot.options
    ? sub(escapeHtml(labels.options)) + '<pre>' + escapeHtml(JSON.stringify(snapshot.options, null, 2)) + '</pre>'
    : '';
  const code = renderCode({ ...section, snapshot }, locale, sub);
  const provenance = section.includeProvenance
    ? sub(escapeHtml(labels.provenance)) + '<dl>'
      + '<dt>' + escapeHtml(labels.datasetRevision) + '</dt><dd>' + escapeHtml(section.sourceDatasetRevision ?? '—') + '</dd>'
      + '<dt>' + escapeHtml(labels.engine) + '</dt><dd>' + escapeHtml(snapshot.engineName || 'rStats.js') + ' ' + escapeHtml(snapshot.engineVersion || '—') + '</dd>'
      + '<dt>' + escapeHtml(labels.runAt) + '</dt><dd>' + escapeHtml(timeText(snapshot.runAt || snapshot.updatedAt || snapshot.createdAt, locale)) + '</dd>'
      + '</dl>'
    : '';
  const notes = (snapshot.notes?.[locale] ?? snapshot.notes?.en ?? []).map((text) => '<p class="paper-note">' + escapeHtml(text) + '</p>').join('');
  const open = `<section class="report-section${level > 1 ? ' report-part' : ''}" id="${escapeHtml(reportSectionId(section))}">`;
  if (snapshot.kind) {
    // A single figure has the title of its section.
    const figures = snapshot.figures.map((figure, _, { length }) => '<figure class="report-plot">' + (length > 1 ? '<figcaption>' + escapeHtml(figure.title) + '</figcaption>' : '') + drawingOf(figure) + '</figure>').join('');
    const missing = snapshot.figuresFailed > 0 ? '<p class="plot-note">' + escapeHtml((figuresFailed[locale] ?? figuresFailed.en).replace('{n}', snapshot.figuresFailed)) + '</p>' : '';
    return open + heading + tables + figures + notes + missing + comment + provenance + '</section>';
  }
  if (Array.isArray(snapshot.figures)) {
    const figures = snapshot.figures.map((figure) => '<figure class="report-plot"><figcaption>' + escapeHtml(figure.title) + '</figcaption>' + drawingOf(figure) + '</figure>').join('');
    const note = (text, n) => (n > 0 ? '<p class="plot-note">' + escapeHtml(text.replace('{n}', n)) + '</p>' : '');
    const skippedNote = note(labels.figuresSkipped, snapshot.figuresSkipped) + note(figuresFailed[locale] ?? figuresFailed.en, snapshot.figuresFailed);
    return open + heading
      + result + figures + notes + comment + options + code + provenance + skippedNote + '</section>';
  }
  // Reports saved before figures were stored: a simple drawing of the saved plot data.
  const plotItems = Array.isArray(snapshot.result?.plots) && snapshot.result.plots.length
    ? snapshot.result.plots
    : snapshot.result?.plotData ? [{ name: 'plot', plotData: snapshot.result.plotData }] : [];
  const renderedPlots = plotItems.map((item) => renderPlotSvg(
    item.plotData, (section.title || snapshot.title || labels.analysis) + (item.name && item.name !== 'plot' ? ' — ' + item.name : ''),
  )).filter(Boolean);
  const plotSvgs = renderedPlots.join('');
  const plotNote = plotItems.length > renderedPlots.length
    ? '<p class="plot-note">' + escapeHtml(labels.plotNote) + '</p>'
    : '';
  return open + heading
    + result + plotSvgs + notes + comment + options + code + provenance + plotNote + '</section>';
}

export function serializeReportHtml(report, locale = 'en') {
  const labels = reportLabels[locale] || reportLabels.en;
  const outline = report.single ? report.sections.map((section) => ({ section, number: null, level: 1 })) : reportOutline(report.sections);
  const contents = outline.map((item) => renderSection(item, locale, labels)).join('\n');
  const toc = report.includeToc
    ? '<nav class="toc"><h2>' + escapeHtml(labels.contents) + '</h2><ol>' + outline.map(({ section, number, level }) => `<li${level > 1 ? ' class="part"' : ''}>${number}. ${escapeHtml(titleOf(section, labels))}</li>`).join('') + '</ol></nav>'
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
  return '<!doctype html><html lang="' + escapeHtml(locale) + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    // Nothing in the page runs, and nothing is read from elsewhere: a project it is made from may come from someone else.
    + `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">` + '<title>'
    + escapeHtml(report.title || labels.report) + '</title><style>'
    + '.report-plot{margin:22px 0;break-inside:avoid-page}.report-plot figcaption{font-weight:650;margin-bottom:8px}.report-plot svg{display:block;width:100%;height:auto;max-height:520px;background:#fff;border:1px solid #dce3ea;border-radius:6px}.report-plot circle{stroke:#fff;stroke-width:.7}'
    + 'body{font:15px/1.6 system-ui,sans-serif;color:#182635;max-width:900px;margin:40px auto;padding:0 28px}h1{font-size:30px;line-height:1.2;margin:0 0 8px}h2{font-size:21px;margin:28px 0 10px;border-bottom:1px solid #d8e0e8;padding-bottom:6px}h3{font-size:14px;margin:18px 0 6px}p{white-space:pre-wrap}.subtitle{font-size:18px;color:#526477}.author,.source,.plot-note{font-size:12px;color:#64748b}.state-note{margin:0 0 14px;padding:8px 12px;border-left:4px solid #b45309;background:#fff7e6;color:#6b3d05}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#f5f7fa;border:1px solid #dce3ea;border-radius:6px;padding:12px;font:12px/1.55 ui-monospace,monospace}dl{display:grid;grid-template-columns:160px 1fr;gap:4px 12px;font-size:12px}dt{font-weight:700;color:#526477}dd{margin:0;overflow-wrap:anywhere}.report-section{break-inside:avoid-page;margin:30px 0}.report-section+.report-section:not(.report-part){break-before:page}.toc{break-after:page}.toc ol{list-style:none;padding-left:0}.toc .part{padding-left:1.6em}.result{max-height:none}.comment{border-left:3px solid #8ba8c3;padding-left:12px}.print-hint{font-size:11px;color:#64748b;margin-top:40px}@media print{body{max-width:none;margin:0;padding:0 12mm}a{color:inherit;text-decoration:none}.report-section{break-inside:avoid-page}.report-section+.report-section:not(.report-part){break-before:page}}'
    + '.paper{margin:14px 0 22px;overflow-x:auto;break-inside:avoid-page}.paper table{border-collapse:collapse;border-block:2px solid;font-variant-numeric:tabular-nums}.paper caption{padding:0 0 6px;text-align:left;font-weight:650;white-space:nowrap}.paper th,.paper td{padding:6px 12px;text-align:right;vertical-align:bottom}.paper td,.paper tbody th{white-space:nowrap}.paper .text{text-align:left}.paper thead th{border-bottom:1px solid}.paper tbody th{font-weight:400}.paper .pad{visibility:hidden}.paper-note{margin:6px 0 0;font-size:13px}h4,h5{margin:18px 0 6px;font-size:14px}.report-part>h3:first-child{font-size:18px;border-bottom:1px solid #d8e0e8;padding-bottom:4px}'
    + '</style></head><body><header><h1>' + escapeHtml(report.title || labels.report) + '</h1>' + subtitle + author
    + '<p class="source">' + escapeHtml(labels.created) + ': ' + escapeHtml(timeText(report.createdAt, locale)) + ' · ' + escapeHtml(labels.locale) + ': ' + escapeHtml(locale) + '</p></header>'
    + dataset + introduction + toc + contents
    + '<p class="print-hint">' + escapeHtml(labels.printHint) + '</p></body></html>';
}

/** The report as plain text, for where a page cannot be pasted: the output, the comment and where it is from. */
export function reportPlainText(report, locale = 'en') {
  const labels = reportLabels[locale] || reportLabels.en;
  const parts = [report.title || labels.report];
  if (report.includeDatasetSummary) parts.push(`${labels.dataset}: ${report.dataset?.name || '—'} (${labels.rows}: ${report.dataset?.rows ?? '—'})`);
  for (const { snapshot, comment } of report.sections) {
    const state = reportStateText(snapshot.state, locale);
    if (state) parts.push(state);
    parts.push(getResultText(snapshot, locale));
    if (comment) parts.push(`${labels.comment}\n${comment}`);
    parts.push(`${labels.engine}: ${snapshot.engineName || 'rStats.js'} ${snapshot.engineVersion || '—'}\n${labels.runAt}: ${timeText(snapshot.runAt || snapshot.updatedAt || snapshot.createdAt, locale)}`);
  }
  return parts.join('\n\n') + '\n';
}

export function downloadReportHtml(report, locale = 'en', name = '') {
  const html = serializeReportHtml(report, locale);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const filename = name || (report.title || 'rstats-studio-report').normalize('NFKD')
    .replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'rstats-studio-report';
  anchor.href = url;
  anchor.download = filename + '.html';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
