<script setup>
import AppIcon from './AppIcon.vue';
import { computed, inject, nextTick, ref, watch } from 'vue';
import ResultLanguageToggle from './ResultLanguageToggle.vue';
import ReportSectionItem from './ReportSectionItem.vue';
import SortableList from './SortableList.vue';
import { reportCodeText } from '../i18n/report-code.js';
import { reportOutlineText } from '../i18n/report-outline.js';
import { chainRoots } from '../services/record-chains.js';
import { downloadReportHtml, reportLabels, reportSectionId, serializeReportHtml } from '../services/report-export.js';
import { commonParts, includeNewest, linkSections, moveChapter, movePart, newestIncluded, orderSections, REPORT_ORDERS, reportOutline, setIncluded, setPart, shownChapters } from '../services/report-outline.js';
import { loadWarningTexts } from '../services/engine-warnings.js';
import { figureKey, isNoteOld, reportDataset, reportSection } from '../services/report-section.js';
import { isItemSection, isOfOtherData, itemSection } from '../services/report-items.js';
import { reportItemText } from '../i18n/report-items.js';
import { confirmDialog } from '../composables/useNotifications.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  reports: { type: Array, default: () => [] },
  blocks: { type: Array, default: () => [] },
  // Tables and figures added from Table 1 and the chart builder (services/report-items.js).
  items: { type: Array, default: () => [] },
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  // (records) => Map of record id → { figures, skipped } (App: ReportFigureCapture).
  captureFigures: { type: Function, default: null },
});
const emit = defineEmits(['close', 'save', 'remove-item']);
const captures = ref(0); // going on
const capturingFigures = computed(() => captures.value > 0);
const dialog = ref(null);
const draft = ref(null);
const selectedReportId = ref('');
let previousFocus = null;

const labels = {
  en: { preview:'Preview',heading:'Report builder',sectionTitle:'Section title',new:'New report',delete:'Delete report',history:'Version history',restore:'Restore',confirmDelete:'Delete this report and its saved versions?',saved:'Saved reports',title:'Report title',subtitle:'Subtitle',author:'Author',intro:'Introduction',dataset:'Include dataset summary',toc:'Include contents',include:'Include section',result:'Result',comment:'Commentary',options:'Analysis settings',provenance:'Reproducibility details',changed:'Source changed since snapshot',refresh:'Refresh snapshot',add:'Add what is not in it yet',save:'Save report',download:'Download print-ready HTML',close:'Close',empty:'Nothing to report yet. Run an analysis, or use “Add to report” in Table 1 or the charts.',plots:'Figures are saved with each section, as drawn in the app, when the section is added or refreshed.',resultLanguageNote:'The report is written in the result language. Figures are captured in it when a section is added or refreshed.' },
  ja: { preview:'プレビュー',heading:'レポート作成',sectionTitle:'章タイトル',new:'新規レポート',delete:'レポートを削除',history:'版履歴',restore:'復元',confirmDelete:'このレポートと保存済みの版を削除しますか？',saved:'保存済みレポート',title:'レポートタイトル',subtitle:'サブタイトル',author:'作成者',intro:'序文',dataset:'データ概要を含める',toc:'目次を含める',include:'この章を含める',result:'解析結果',comment:'コメント・考察',options:'解析設定',provenance:'再現性情報',changed:'スナップショット後に元ブロックが変更されています',refresh:'スナップショットを更新',add:'まだ入っていないものを追加',save:'レポートを保存',download:'印刷用HTMLをダウンロード',close:'閉じる',empty:'レポートに載せるものがまだありません。分析を実行するか、Table 1 やグラフの「レポートに追加」を押してください。',plots:'図は、節を加えたときと更新したときに、画面と同じ形で節と一緒に保存されます。',resultLanguageNote:'レポートは結果の言語で書き出します。図は、章を足したときや取り込み直したときの結果の言語で取り込みます。' },
  zh: { preview:'预览',heading:'报告编辑器',sectionTitle:'章节标题',new:'新建报告',delete:'删除报告',history:'版本历史',restore:'恢复',confirmDelete:'删除此报告及其保存的版本？',saved:'已保存的报告',title:'报告标题',subtitle:'副标题',author:'作者',intro:'引言',dataset:'包含数据集摘要',toc:'包含目录',include:'包含此章节',result:'分析结果',comment:'说明与评论',options:'分析设置',provenance:'可复现性信息',changed:'源内容在快照后已更改',refresh:'刷新快照',add:'添加尚未包含的内容',save:'保存报告',download:'下载可打印HTML',close:'关闭',empty:'报告中尚无内容。请运行分析，或在 Table 1 或图表中点击“添加到报告”。',plots:'添加或更新章节时，图会按应用中的样子与该章节一起保存。',resultLanguageNote:'报告以结果语言输出。图表在添加或刷新章节时以当时的结果语言捕获。' },
  ko: { preview:'미리 보기',heading:'보고서 작성',sectionTitle:'섹션 제목',new:'새 보고서',delete:'보고서 삭제',history:'버전 기록',restore:'복원',confirmDelete:'이 보고서와 저장된 버전을 삭제할까요?',saved:'저장된 보고서',title:'보고서 제목',subtitle:'부제목',author:'작성자',intro:'서론',dataset:'데이터 요약 포함',toc:'목차 포함',include:'이 절 포함',result:'분석 결과',comment:'주석 및 해석',options:'분석 설정',provenance:'재현성 정보',changed:'스냅샷 이후 원본 블록이 변경됨',refresh:'스냅샷 새로 고침',add:'아직 없는 내용 추가',save:'보고서 저장',download:'인쇄용 HTML 다운로드',close:'닫기',empty:'보고서에 실을 내용이 아직 없습니다. 분석을 실행하거나 Table 1 또는 차트에서 “보고서에 추가”를 누르세요.',plots:'절을 추가하거나 새로 고칠 때 그림이 앱에 표시된 모습 그대로 절과 함께 저장됩니다.',resultLanguageNote:'보고서는 결과 언어로 출력합니다. 그림은 섹션을 추가하거나 새로 고칠 때의 결과 언어로 가져옵니다.' },
  es: { preview:'Vista previa',heading:'Creador de informes',sectionTitle:'Título de la sección',new:'Nuevo informe',delete:'Eliminar informe',history:'Historial de versiones',restore:'Restaurar',confirmDelete:'¿Eliminar este informe y sus versiones guardadas?',saved:'Informes guardados',title:'Título del informe',subtitle:'Subtítulo',author:'Autor',intro:'Introducción',dataset:'Incluir resumen del conjunto de datos',toc:'Incluir índice',include:'Incluir esta sección',result:'Resultado del análisis',comment:'Comentario e interpretación',options:'Configuración del análisis',provenance:'Información de reproducibilidad',changed:'La fuente cambió después de la instantánea',refresh:'Actualizar instantánea',add:'Añadir lo que aún falta',save:'Guardar informe',download:'Descargar HTML imprimible',close:'Cerrar',empty:'Aún no hay nada para el informe. Ejecute un análisis o use «Añadir al informe» en Table 1 o en los gráficos.',plots:'Las figuras se guardan con cada sección, tal como se ven en la aplicación, al añadirla o actualizarla.',resultLanguageNote:'El informe se escribe en el idioma de los resultados. Las figuras se capturan en ese idioma al añadir o actualizar una sección.' },
  de: { preview:'Vorschau',heading:'Bericht erstellen',sectionTitle:'Abschnittstitel',new:'Neuer Bericht',delete:'Bericht löschen',history:'Versionsverlauf',restore:'Wiederherstellen',confirmDelete:'Diesen Bericht und seine gespeicherten Versionen löschen?',saved:'Gespeicherte Berichte',title:'Berichtstitel',subtitle:'Untertitel',author:'Autor',intro:'Einleitung',dataset:'Datensatzübersicht einschließen',toc:'Inhaltsverzeichnis einschließen',include:'Diesen Abschnitt einschließen',result:'Analyseergebnis',comment:'Kommentar und Interpretation',options:'Analyseeinstellungen',provenance:'Reproduzierbarkeitsinformationen',changed:'Quelle wurde seit dem Snapshot geändert',refresh:'Snapshot aktualisieren',add:'Noch Fehlendes hinzufügen',save:'Bericht speichern',download:'Druckfähiges HTML herunterladen',close:'Schließen',empty:'Noch nichts für den Bericht vorhanden. Führen Sie eine Analyse aus oder wählen Sie „Zum Bericht hinzufügen“ bei Table 1 oder den Diagrammen.',plots:'Abbildungen werden beim Hinzufügen oder Aktualisieren eines Abschnitts so gespeichert, wie sie in der App erscheinen.',resultLanguageNote:'Der Bericht wird in der Ergebnissprache geschrieben. Abbildungen werden in ihr erfasst, wenn ein Abschnitt hinzugefügt oder aktualisiert wird.' },
  fr: { preview:'Aperçu',heading:'Créateur de rapport',sectionTitle:'Titre de la section',new:'Nouveau rapport',delete:'Supprimer le rapport',history:'Historique des versions',restore:'Restaurer',confirmDelete:'Supprimer ce rapport et ses versions enregistrées ?',saved:'Rapports enregistrés',title:'Titre du rapport',subtitle:'Sous-titre',author:'Auteur',intro:'Introduction',dataset:'Inclure le résumé du jeu de données',toc:'Inclure la table des matières',include:'Inclure cette section',result:'Résultat de l’analyse',comment:'Commentaire et interprétation',options:'Paramètres de l’analyse',provenance:'Informations de reproductibilité',changed:'La source a changé depuis la capture',refresh:'Actualiser la capture',add:'Ajouter ce qui manque encore',save:'Enregistrer le rapport',download:'Télécharger le HTML imprimable',close:'Fermer',empty:'Rien à présenter pour le moment. Lancez une analyse ou utilisez « Ajouter au rapport » dans Table 1 ou les graphiques.',plots:'Les figures sont enregistrées avec chaque section, telles qu’affichées dans l’application, lors de son ajout ou de sa mise à jour.',resultLanguageNote:'Le rapport est rédigé dans la langue des résultats. Les figures sont capturées dans cette langue lorsqu’une section est ajoutée ou actualisée.' },
  'pt-BR': { preview:'Pré-visualização',heading:'Criador de relatório',sectionTitle:'Título da seção',new:'Novo relatório',delete:'Excluir relatório',history:'Histórico de versões',restore:'Restaurar',confirmDelete:'Excluir este relatório e suas versões salvas?',saved:'Relatórios salvos',title:'Título do relatório',subtitle:'Subtítulo',author:'Autor',intro:'Introdução',dataset:'Incluir resumo do conjunto de dados',toc:'Incluir sumário',include:'Incluir esta seção',result:'Resultado da análise',comment:'Comentário e interpretação',options:'Configurações da análise',provenance:'Informações de reprodutibilidade',changed:'A origem foi alterada após a captura',refresh:'Atualizar captura',add:'Adicionar o que ainda falta',save:'Salvar relatório',download:'Baixar HTML para impressão',close:'Fechar',empty:'Ainda não há nada para o relatório. Execute uma análise ou use “Adicionar ao relatório” na Table 1 ou nos gráficos.',plots:'As figuras são salvas com cada seção, como aparecem no aplicativo, ao adicioná-la ou atualizá-la.',resultLanguageNote:'O relatório é escrito no idioma dos resultados. As figuras são capturadas nele quando uma seção é adicionada ou atualizada.' },
};
const copy = computed(() => labels[props.locale] || labels.en);
const codeText = computed(() => reportCodeText(props.locale));
const t = (key) => copy.value[key] || labels.en[key] || key;
const savedReports = computed(() => props.reports || []);
// The report itself (headings, result text) is written in the result language (§29); this dialog keeps the UI's.
const resultLanguage = inject('resultLanguage', null);
const resultLocale = computed(() => resultLanguage?.resultLocale.value ?? props.locale);

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}
// What was added by itself comes before the analyses, in the order it was added.
const sources = computed(() => [...props.items, ...props.blocks]);
// Nothing is drawn again for them: the report only says that the data are others now.
function noteOldItems() {
  for (const section of draft.value.sections) if (isItemSection(section)) section.snapshot.state = isOfOtherData(section.snapshot, props.dataset) ? 'outdated' : null;
}
function addItems(items) {
  draft.value.sections.push(...items.map((item) => itemSection(item, props.dataset)));
  arrange();
}
// The sections of these cards, put under the analyses they go on from; `sections`: all those of the report.
const linkCards = (sections, records) => linkSections(sections, chainRoots(props.blocks, props.dataset.variables), records.map(({ id }) => id));
const arrange = () => { draft.value.sections = orderSections(draft.value.sections, draft.value.order, sources.value.map(({ id }) => id)); };
const makeSection = (record) => reportSection(record, { dataset: props.dataset, locale: props.locale, records: props.blocks });
// A new report from the current Notebook blocks, with their figures.
function startDraft() {
  draft.value = createDraft();
  linkCards(draft.value.sections, props.blocks);
  arrange();
  openId.value = '';
  addFigures(props.blocks);
}
const datasetSummary = () => reportDataset(props.dataset);
// The summary at the head describes the data of the sections: it is taken again with them.
function followDataset(records) {
  if (records.some((record) => !record.datasetId || record.datasetId === props.dataset.id)) draft.value.dataset = datasetSummary();
}
function createDraft() {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    title: [props.dataset.name, (reportLabels[props.locale] || reportLabels.en).report].filter(Boolean).join(' — '),
    subtitle: '',
    author: '',
    introduction: '',
    createdAt: now,
    updatedAt: now,
    locale: props.locale,
    dataset: datasetSummary(),
    includeDatasetSummary: true,
    includeToc: true,
    order: 'record',
    sections: [...props.items.map((item) => itemSection(item, props.dataset)), ...props.blocks.map(makeSection)],
  };
}
function loadReport(id) {
  const report = savedReports.value.find((item) => item.id === id);
  if (report) {
    draft.value = clone(report);
    selectedReportId.value = report.id;
    openId.value = '';
    noteOldItems();
  }
}
function addCurrentBlocks() {
  if (!draft.value) return;
  const known = new Set(draft.value.sections.map((section) => section.sourceBlockId));
  const records = props.blocks.filter((record) => !known.has(record.id));
  // They show what the others show.
  const without = commonParts(draft.value.sections).filter(({ state }) => state === 'none');
  const added = records.map(makeSection);
  without.forEach(({ key }) => setPart(added, key, false));
  draft.value.sections.push(...added);
  linkCards(draft.value.sections, records);
  arrange();
  followDataset(records);
  addFigures(records);
  const items = props.items.filter(({ id }) => !known.has(id));
  if (items.length) addItems(items);
}
// The figures as drawn in the app (standard colours), kept in the snapshot with the rest of it.
// They belong to the sections of now: meanwhile another report can be opened, which keeps its own, or one of them be updated.
async function addFigures(records) {
  if (!props.captureFigures || !records.length) return;
  const waiting = (draft.value?.sections ?? []).map((section) => ({ section, snapshot: section.snapshot }));
  captures.value += 1;
  try {
    const captured = await props.captureFigures(records);
    for (const { section, snapshot } of waiting) {
      const entry = captured.get(section.sourceBlockId);
      if (entry && section.snapshot === snapshot) Object.assign(snapshot, { figures: entry.figures, figuresSkipped: entry.skipped, figuresFailed: entry.failed });
    }
  } finally {
    captures.value -= 1;
  }
}
function isSourceChanged(section) {
  const source = props.blocks.find((record) => record.id === section.sourceBlockId);
  if (!source) return true;
  const currentRevision = source.inputRevision ?? source.datasetRevision ?? null;
  const currentTimestamp = source.updatedAt || source.createdAt || null;
  return Boolean((section.sourceUpdatedAt && currentTimestamp !== section.sourceUpdatedAt)
    || (section.sourceDatasetRevision !== null && currentRevision !== null
      && section.sourceDatasetRevision !== currentRevision)
    || section.sourceTitle !== (source.title || source.label || source.section || 'Analysis')
    || section.sourceComment !== (source.comment || '')
    || (section.sourceFigure !== undefined && section.sourceFigure !== figureKey(source))
    || isNoteOld(section, source, { dataset: props.dataset, records: props.blocks })
    || ['stale', 'running', 'blocked', 'error'].includes(source.status));
}
// 'same', 'changed', or 'gone' when the card is no longer there.
const sourceState = (section) => (isItemSection(section) ? (section.snapshot.state ? 'old' : 'same') : !props.blocks.some((record) => record.id === section.sourceBlockId) ? 'gone' : isSourceChanged(section) ? 'changed' : 'same');
const changedSections = computed(() => draft.value?.sections.filter((section) => sourceState(section) === 'changed') ?? []);
function refreshSections(sections) {
  const sources = sections.flatMap((section) => {
    const source = props.blocks.find((record) => record.id === section.sourceBlockId);
    if (source) readAgain(section, source);
    return source ? [source] : [];
  });
  arrange();
  followDataset(sources);
  addFigures(sources);
}
function readAgain(section, source) {
  const refreshed = makeSection(source);
  Object.assign(section, {
    sourceUpdatedAt: refreshed.sourceUpdatedAt,
    sourceDatasetRevision: refreshed.sourceDatasetRevision,
    sourceTitle: refreshed.sourceTitle,
    sourceComment: refreshed.sourceComment,
    sourceFigure: refreshed.sourceFigure,
    sourceColumns: refreshed.sourceColumns,
    snapshot: refreshed.snapshot,
  });
}
// The list of chapters (§22.3): one is open at a time; an analysis that goes on from another is a part of its chapter.
const say = computed(() => reportOutlineText(props.locale));
const openId = ref('');
const hideOut = ref(false);
const chapters = computed(() => shownChapters(draft.value?.sections, hideOut.value));
const numbers = computed(() => new Map(reportOutline(draft.value?.sections).map(({ section, number }) => [section.id, number])));
const common = computed(() => commonParts(draft.value?.sections ?? []));
const reach = computed(() => newestIncluded(draft.value?.sections ?? []));
const countText = computed(() => say.value('count', { n: numbers.value.size, total: draft.value?.sections.length ?? 0 }));
const timeText = (time) => (time ? new Intl.DateTimeFormat(props.locale, { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(time)) : '');
const reachText = computed(() => (reach.value.count ? say.value('newestValue', { n: reach.value.count, time: timeText(reach.value.since) }) : say.value('newestNone')));
const partName = (key) => ({
  includeResult: () => t('result'), includeComment: () => t('comment'), includeOptions: () => t('options'),
  includeCode: () => codeText.value('code'), includeRCode: () => codeText.value('codeR'), includeProvenance: () => t('provenance'),
})[key]();
const chapterNameOf = (section) => {
  const chapter = section.partOf && draft.value.sections.find((item) => item.id === section.partOf);
  return chapter ? chapter.title || chapter.sourceTitle : '';
};
const itemProps = (section) => ({
  section, number: numbers.value.get(section.id) ?? null, open: openId.value === section.id, source: sourceState(section),
  chapterName: chapterNameOf(section), time: timeText(section.sourceUpdatedAt), t, say: say.value, partName, itemWords: isItemSection(section) ? itemWords.value : null,
  removable: props.items.some(({ id }) => id === section.sourceBlockId),
});
const itemWords = computed(() => reportItemText(props.locale));
async function removeItem(section) {
  if (!(await confirmDialog({ message: itemWords.value('confirmRemove', { name: nameOf(section) }), confirmLabel: itemWords.value('remove'), danger: true }))) return;
  emit('remove-item', section.sourceBlockId);
  draft.value.sections = draft.value.sections.filter((item) => item !== section);
}
const itemEvents = (section) => ({
  toggle: () => { openId.value = openId.value === section.id ? '' : section.id; if (openId.value) showInPreview(section); },
  include: (included) => setIncluded(draft.value.sections, section, included),
  refresh: () => refreshSections([section]),
  apart: (apart) => { section.apart = apart; },
  remove: () => removeItem(section),
});
const nameOf = (section) => section.title || section.sourceTitle || '';
// Moved by hand: the order is the reader's own from then on.
function move(sections) {
  draft.value.sections = sections;
  draft.value.order = 'own';
}
const moveChapterTo = (from, to) => move(moveChapter(draft.value.sections, from, to, hideOut.value));
const movePartTo = (chapterId, from, to) => move(movePart(draft.value.sections, chapterId, from, to, hideOut.value));
function chooseOrder(order) {
  draft.value.order = order;
  arrange();
}
const includeAll = (included) => draft.value.sections.forEach((section) => { section.included = included; });
function reachTo(event) {
  includeNewest(draft.value.sections, Number(event.target.value));
  // The slider stands at the oldest chapter that is in, which can be another one than it was put at.
  event.target.value = newestIncluded(draft.value.sections).count;
}
function saveReport() {
  if (!draft.value) return;
  const existing = savedReports.value.find((item) => item.id === draft.value.id);
  if (existing) {
    const previous = clone(existing);
    delete previous.versions;
    draft.value.versions = [
      ...(existing.versions || []),
      { savedAt: existing.updatedAt || existing.createdAt || new Date().toISOString(), snapshot: previous },
    ].slice(-5);
  } else {
    draft.value.versions = [];
  }
  draft.value.updatedAt = new Date().toISOString();
  const next = savedReports.value.filter((item) => item.id !== draft.value.id);
  next.push(clone(draft.value));
  emit('save', next);
  selectedReportId.value = draft.value.id;
}
function restoreVersion(version) {
  if (!version?.snapshot) return;
  const current = savedReports.value.find((item) => item.id === draft.value?.id);
  const restored = clone(version.snapshot);
  restored.versions = clone(current?.versions || draft.value?.versions || []);
  restored.updatedAt = new Date().toISOString();
  draft.value = restored;
  openId.value = '';
  noteOldItems();
}
async function deleteReport() {
  if (!draft.value || !savedReports.value.some((item) => item.id === draft.value.id)) return;
  if (!(await confirmDialog({ message: t('confirmDelete'), danger: true }))) return;
  const next = savedReports.value.filter((item) => item.id !== draft.value.id);
  emit('save', next);
  startDraft();
  selectedReportId.value = '';
}
// Preview: the same HTML as the download, rebuilt shortly after each change. Nothing runs in it (no allow-scripts);
// allow-same-origin lets this dialog read and set how far it is scrolled, which a new page would lose.
const previewFrame = ref(null);
let previewPlace = { report: '', top: 0, id: '', offset: 0 };
const previewPage = () => previewFrame.value?.contentDocument;
function showInPreview(section) {
  const page = previewPage();
  const target = page?.getElementById(reportSectionId(section));
  // Not scrollIntoView(): it would move the dialog too.
  if (target) page.scrollingElement.scrollTop += target.getBoundingClientRect().top;
}
function writePreview() {
  const sameReport = previewPlace.report === draft.value?.id;
  const page = previewPage();
  // The section that is read, and where it stands: what is above it (the contents, other chapters) can get longer or shorter.
  const read = sameReport ? [...page?.querySelectorAll('.report-section') ?? []].filter((item) => item.getBoundingClientRect().top <= 1).at(-1) : null;
  previewPlace = {
    report: draft.value?.id, top: sameReport ? page?.scrollingElement?.scrollTop ?? 0 : 0, id: read?.id ?? '', offset: read?.getBoundingClientRect().top ?? 0,
  };
  previewHtml.value = draft.value ? serializeReportHtml(draft.value, resultLocale.value) : '';
}
function previewLoaded() {
  const page = previewPage();
  if (!page?.scrollingElement) return;
  page.scrollingElement.scrollTop = previewPlace.top;
  const read = page.getElementById(previewPlace.id);
  if (read) page.scrollingElement.scrollTop += read.getBoundingClientRect().top - previewPlace.offset;
}
const previewHtml = ref('');
let previewTimer = null;
watch([draft, resultLocale], () => {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(writePreview, 300);
}, { deep: true });
function exportReport() {
  if (!draft.value) return;
  downloadReportHtml(draft.value, resultLocale.value);
}
function close() {
  emit('close');
  nextTick(() => previousFocus?.focus?.());
}
function trapFocus(event) {
  if (event.key !== 'Tab' || !dialog.value) return;
  const elements = [...dialog.value.querySelectorAll('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),summary')];
  if (!elements.length) return;
  const first = elements[0], last = elements[elements.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
watch(() => props.open, async (open) => {
  if (!open) return;
  previousFocus = document.activeElement;
  // A section takes its tables as text, in every language: the warnings in them have to be translated by then.
  await loadWarningTexts();
  if (!props.open) return;
  if (savedReports.value.length) {
    loadReport(savedReports.value[savedReports.value.length - 1].id);
    // "Add to report" means this one: what was added since it was saved is put into it.
    const known = new Set(draft.value.sections.map((section) => section.sourceBlockId));
    const since = props.items.filter((item) => !known.has(item.id) && item.createdAt > (draft.value.updatedAt ?? ''));
    if (since.length) addItems(since);
  } else {
    startDraft();
    selectedReportId.value = '';
  }
  await nextTick();
  dialog.value?.querySelector('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),summary')?.focus();
});
</script>

<template>
  <div v-if="open" class="report-builder-backdrop" @click.self="close">
    <section ref="dialog" class="report-builder-dialog" role="dialog" aria-modal="true" tabindex="-1"
      :aria-label="t('heading')" @keydown.esc.stop.prevent="close" @keydown="trapFocus">
      <header class="report-builder-header">
        <div><span class="eyebrow">rStats Studio</span><h2>{{ t('heading') }}</h2></div>
        <button type="button" class="icon-button" :aria-label="t('close')" @click="close"><AppIcon name="close" /></button>
      </header>
      <div class="report-builder-toolbar">
        <label v-if="savedReports.length" class="report-saved-select"><span>{{ t('saved') }}</span>
          <select :value="selectedReportId" @change="loadReport($event.target.value)">
            <option v-for="report in savedReports" :key="report.id" :value="report.id">{{ report.title }}</option>
          </select>
        </label>
        <button type="button" class="button button-secondary" @click="startDraft();selectedReportId=''">{{ t('new') }}</button>
        <ResultLanguageToggle /><small class="report-result-language-note">{{ t('resultLanguageNote') }}</small>
        <button v-if="draft && savedReports.some((item) => item.id === draft.id)" type="button" class="button button-secondary" @click="deleteReport">{{ t('delete') }}</button>
        <button type="button" class="button button-secondary" @click="addCurrentBlocks" :disabled="!sources.length || capturingFigures">{{ t('add') }}</button>
        <details v-if="draft?.versions?.length" class="report-version-history"><summary>{{ t('history') }} ({{ draft.versions.length }})</summary>
          <div v-for="(version,index) in draft.versions" :key="version.savedAt + '-' + index"><span>{{ version.savedAt }}</span><button type="button" @click="restoreVersion(version)">{{ t('restore') }}</button></div>
        </details>
      </div>
      <div class="report-builder-main">
      <div v-if="draft" class="report-builder-body">
        <label class="report-title-field"><span>{{ t('title') }}</span><input v-model="draft.title" type="text" maxlength="180" /></label>
        <details class="report-cover"><summary>{{ say('cover') }}</summary>
          <div class="report-cover-fields">
            <label><span>{{ t('subtitle') }}</span><input v-model="draft.subtitle" type="text" maxlength="240" /></label>
            <label><span>{{ t('author') }}</span><input v-model="draft.author" type="text" maxlength="120" /></label>
            <label class="report-introduction"><span>{{ t('intro') }}</span><textarea v-model="draft.introduction" rows="3" /></label>
          </div>
          <div class="report-global-options">
            <label><input v-model="draft.includeDatasetSummary" type="checkbox" /> {{ t('dataset') }}</label>
            <label><input v-model="draft.includeToc" type="checkbox" /> {{ t('toc') }}</label>
          </div>
        </details>
        <template v-if="draft.sections.length">
          <fieldset class="report-section-options report-common">
            <legend>{{ say('common') }}</legend>
            <label v-for="part in common" :key="part.key"><input type="checkbox" :data-part="part.key" :checked="part.state === 'all'" :indeterminate="part.state === 'some'" @change="setPart(draft.sections, part.key, $event.target.checked)" /> {{ partName(part.key) }}</label>
          </fieldset>
          <section class="report-chapters" :aria-label="say('chapters')">
            <div class="report-chapters-heading"><h3>{{ say('chapters') }}</h3><span class="report-count" role="status">{{ countText }}</span>
              <button type="button" class="button button-secondary" data-include="all" @click="includeAll(true)">{{ say('all') }}</button>
              <button type="button" class="button button-secondary" data-include="none" @click="includeAll(false)">{{ say('none') }}</button>
            </div>
            <div v-if="draft.sections.length > 1" class="report-chapters-tools">
              <div class="report-order-row"><label class="report-order"><span>{{ say('order') }}</span>
                <select :value="REPORT_ORDERS.includes(draft.order) ? draft.order : 'own'" @change="chooseOrder($event.target.value)">
                  <option v-if="!REPORT_ORDERS.includes(draft.order)" value="own">{{ say('own') }}</option>
                  <option v-for="order in REPORT_ORDERS" :key="order" :value="order">{{ say(order) }}</option>
                </select>
              </label>
              <label class="report-hide-out"><input v-model="hideOut" type="checkbox" /> {{ say('hide') }}</label></div>
              <label v-if="reach.total > 1" class="report-reach"><span>{{ say('newest') }}</span>
                <input type="range" min="0" :max="reach.total" step="1" :value="reach.count" :aria-valuetext="reachText" @input="reachTo" />
                <output>{{ reachText }}</output>
              </label>
            </div>
            <button v-if="changedSections.length > 1" type="button" class="button button-secondary report-update-all" :disabled="capturingFigures" @click="refreshSections(changedSections)">{{ say('updateAll', { n: changedSections.length }) }}</button>
            <SortableList v-if="chapters.length" :items="chapters" :item-key="({ section }) => section.id" :item-label="({ section }) => nameOf(section)"
              :label="say('chapters')" :locale="locale" custom-handle list-class="report-sections" @move="moveChapterTo">
              <template #default="{ item: chapter, handleProps }">
                <div class="report-chapter">
                  <ReportSectionItem v-bind="itemProps(chapter.section)" :handle-props="handleProps" v-on="itemEvents(chapter.section)" />
                  <SortableList v-if="chapter.parts.length" :items="chapter.parts" :item-key="(section) => section.id" :item-label="nameOf"
                    :label="nameOf(chapter.section)" :locale="locale" custom-handle list-class="report-parts" @move="(from, to) => movePartTo(chapter.section.id, from, to)">
                    <template #default="{ item: part, handleProps: partHandle }">
                      <ReportSectionItem v-bind="itemProps(part)" :handle-props="partHandle" v-on="itemEvents(part)" />
                    </template>
                  </SortableList>
                </div>
              </template>
            </SortableList>
            <p v-else class="report-empty">{{ say('allOut') }}</p>
          </section>
        </template>
        <p v-else class="report-empty">{{ t('empty') }}</p>
        <p class="report-plot-note">{{ t('plots') }}</p>
      </div>
      <section v-if="draft" class="report-preview" :aria-label="t('preview')">
        <h3 class="report-preview-heading">{{ t('preview') }}</h3>
        <iframe class="report-preview-frame" :title="t('preview')" sandbox="allow-same-origin" :srcdoc="previewHtml" ref="previewFrame" @load="previewLoaded"></iframe>
      </section>
      </div>
      <footer class="report-builder-footer">
        <p v-if="capturingFigures" class="report-figures-wait" role="status">{{ say('figuresWait') }}</p>
        <button type="button" class="button button-secondary" @click="close">{{ t('close') }}</button>
        <button type="button" class="button button-secondary" :disabled="!draft || capturingFigures" @click="exportReport">{{ t('download') }}</button>
        <button type="button" class="button button-primary" :disabled="!draft || capturingFigures" @click="saveReport">{{ t('save') }}</button>
      </footer>
    </section>
  </div>
</template>
