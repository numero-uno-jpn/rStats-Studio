<script setup>
import { columnNames, columnPositions, hasShortNames, withColumnNames } from '../services/result-names.js';
import AppIcon from './AppIcon.vue';
import { computed, inject, nextTick, ref, watch } from 'vue';
import ResultLanguageToggle from './ResultLanguageToggle.vue';
import SortableList from './SortableList.vue';
import { moveItem } from '../services/sortable.js';
import { downloadReportHtml, serializeReportHtml } from '../services/report-export.js';
import { analysisTableTexts } from '../analyses/registry.js';
import { confirmDialog } from '../composables/useNotifications.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  reports: { type: Array, default: () => [] },
  blocks: { type: Array, default: () => [] },
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  // (records) => Map of record id → { figures, skipped } (App: ReportFigureCapture).
  captureFigures: { type: Function, default: null },
});
const emit = defineEmits(['close', 'save']);
const capturingFigures = ref(false);
const dialog = ref(null);
const draft = ref(null);
const selectedReportId = ref('');
let previousFocus = null;

const labels = {
  en: { preview:'Preview',heading:'Report builder',sectionTitle:'Section title',new:'New report',delete:'Delete report',history:'Version history',restore:'Restore',confirmDelete:'Delete this report and its saved versions?',saved:'Saved reports',title:'Report title',subtitle:'Subtitle',author:'Author',intro:'Introduction',dataset:'Include dataset summary',toc:'Include contents',include:'Include section',result:'Result',comment:'Commentary',options:'Analysis settings',provenance:'Reproducibility details',changed:'Source changed since snapshot',refresh:'Refresh snapshot',add:'Add current Notebook blocks',save:'Save report',download:'Download print-ready HTML',close:'Close',empty:'No Notebook blocks are available yet.',plots:'Figures are saved with each section, as drawn in the app, when the section is added or refreshed.',resultLanguageNote:'The report is written in the result language. Figures are captured in it when a section is added or refreshed.' },
  ja: { preview:'プレビュー',heading:'レポート作成',sectionTitle:'章タイトル',new:'新規レポート',delete:'レポートを削除',history:'版履歴',restore:'復元',confirmDelete:'このレポートと保存済みの版を削除しますか？',saved:'保存済みレポート',title:'レポートタイトル',subtitle:'サブタイトル',author:'作成者',intro:'序文',dataset:'データ概要を含める',toc:'目次を含める',include:'この章を含める',result:'解析結果',comment:'コメント・考察',options:'解析設定',provenance:'再現性情報',changed:'スナップショット後に元ブロックが変更されています',refresh:'スナップショットを更新',add:'現在のNotebookから章を追加',save:'レポートを保存',download:'印刷用HTMLをダウンロード',close:'閉じる',empty:'Notebookに解析ブロックがありません。',plots:'図は、節を加えたときと更新したときに、画面と同じ形で節と一緒に保存されます。',resultLanguageNote:'レポートは結果の言語で書き出します。図は、章を足したときや取り込み直したときの結果の言語で取り込みます。' },
  zh: { preview:'预览',heading:'报告编辑器',sectionTitle:'章节标题',new:'新建报告',delete:'删除报告',history:'版本历史',restore:'恢复',confirmDelete:'删除此报告及其保存的版本？',saved:'已保存的报告',title:'报告标题',subtitle:'副标题',author:'作者',intro:'引言',dataset:'包含数据集摘要',toc:'包含目录',include:'包含此章节',result:'分析结果',comment:'说明与评论',options:'分析设置',provenance:'可复现性信息',changed:'源内容在快照后已更改',refresh:'刷新快照',add:'添加当前Notebook中的分析',save:'保存报告',download:'下载可打印HTML',close:'关闭',empty:'Notebook中尚无分析区块。',plots:'添加或更新章节时，图会按应用中的样子与该章节一起保存。',resultLanguageNote:'报告以结果语言输出。图表在添加或刷新章节时以当时的结果语言捕获。' },
  ko: { preview:'미리 보기',heading:'보고서 작성',sectionTitle:'섹션 제목',new:'새 보고서',delete:'보고서 삭제',history:'버전 기록',restore:'복원',confirmDelete:'이 보고서와 저장된 버전을 삭제할까요?',saved:'저장된 보고서',title:'보고서 제목',subtitle:'부제목',author:'작성자',intro:'서론',dataset:'데이터 요약 포함',toc:'목차 포함',include:'이 절 포함',result:'분석 결과',comment:'주석 및 해석',options:'분석 설정',provenance:'재현성 정보',changed:'스냅샷 이후 원본 블록이 변경됨',refresh:'스냅샷 새로 고침',add:'현재 Notebook 분석 추가',save:'보고서 저장',download:'인쇄용 HTML 다운로드',close:'닫기',empty:'Notebook에 분석 블록이 없습니다.',plots:'절을 추가하거나 새로 고칠 때 그림이 앱에 표시된 모습 그대로 절과 함께 저장됩니다.',resultLanguageNote:'보고서는 결과 언어로 출력합니다. 그림은 섹션을 추가하거나 새로 고칠 때의 결과 언어로 가져옵니다.' },
  es: { preview:'Vista previa',heading:'Creador de informes',sectionTitle:'Título de la sección',new:'Nuevo informe',delete:'Eliminar informe',history:'Historial de versiones',restore:'Restaurar',confirmDelete:'¿Eliminar este informe y sus versiones guardadas?',saved:'Informes guardados',title:'Título del informe',subtitle:'Subtítulo',author:'Autor',intro:'Introducción',dataset:'Incluir resumen del conjunto de datos',toc:'Incluir índice',include:'Incluir esta sección',result:'Resultado del análisis',comment:'Comentario e interpretación',options:'Configuración del análisis',provenance:'Información de reproducibilidad',changed:'La fuente cambió después de la instantánea',refresh:'Actualizar instantánea',add:'Añadir análisis actuales del Notebook',save:'Guardar informe',download:'Descargar HTML imprimible',close:'Cerrar',empty:'Aún no hay bloques de análisis en el Notebook.',plots:'Las figuras se guardan con cada sección, tal como se ven en la aplicación, al añadirla o actualizarla.',resultLanguageNote:'El informe se escribe en el idioma de los resultados. Las figuras se capturan en ese idioma al añadir o actualizar una sección.' },
  de: { preview:'Vorschau',heading:'Bericht erstellen',sectionTitle:'Abschnittstitel',new:'Neuer Bericht',delete:'Bericht löschen',history:'Versionsverlauf',restore:'Wiederherstellen',confirmDelete:'Diesen Bericht und seine gespeicherten Versionen löschen?',saved:'Gespeicherte Berichte',title:'Berichtstitel',subtitle:'Untertitel',author:'Autor',intro:'Einleitung',dataset:'Datensatzübersicht einschließen',toc:'Inhaltsverzeichnis einschließen',include:'Diesen Abschnitt einschließen',result:'Analyseergebnis',comment:'Kommentar und Interpretation',options:'Analyseeinstellungen',provenance:'Reproduzierbarkeitsinformationen',changed:'Quelle wurde seit dem Snapshot geändert',refresh:'Snapshot aktualisieren',add:'Aktuelle Notebook-Analysen hinzufügen',save:'Bericht speichern',download:'Druckfähiges HTML herunterladen',close:'Schließen',empty:'Im Notebook sind noch keine Analyseblöcke vorhanden.',plots:'Abbildungen werden beim Hinzufügen oder Aktualisieren eines Abschnitts so gespeichert, wie sie in der App erscheinen.',resultLanguageNote:'Der Bericht wird in der Ergebnissprache geschrieben. Abbildungen werden in ihr erfasst, wenn ein Abschnitt hinzugefügt oder aktualisiert wird.' },
  fr: { preview:'Aperçu',heading:'Créateur de rapport',sectionTitle:'Titre de la section',new:'Nouveau rapport',delete:'Supprimer le rapport',history:'Historique des versions',restore:'Restaurer',confirmDelete:'Supprimer ce rapport et ses versions enregistrées ?',saved:'Rapports enregistrés',title:'Titre du rapport',subtitle:'Sous-titre',author:'Auteur',intro:'Introduction',dataset:'Inclure le résumé du jeu de données',toc:'Inclure la table des matières',include:'Inclure cette section',result:'Résultat de l’analyse',comment:'Commentaire et interprétation',options:'Paramètres de l’analyse',provenance:'Informations de reproductibilité',changed:'La source a changé depuis la capture',refresh:'Actualiser la capture',add:'Ajouter les analyses actuelles du Notebook',save:'Enregistrer le rapport',download:'Télécharger le HTML imprimable',close:'Fermer',empty:'Aucun bloc d’analyse dans le Notebook pour le moment.',plots:'Les figures sont enregistrées avec chaque section, telles qu’affichées dans l’application, lors de son ajout ou de sa mise à jour.',resultLanguageNote:'Le rapport est rédigé dans la langue des résultats. Les figures sont capturées dans cette langue lorsqu’une section est ajoutée ou actualisée.' },
  'pt-BR': { preview:'Pré-visualização',heading:'Criador de relatório',sectionTitle:'Título da seção',new:'Novo relatório',delete:'Excluir relatório',history:'Histórico de versões',restore:'Restaurar',confirmDelete:'Excluir este relatório e suas versões salvas?',saved:'Relatórios salvos',title:'Título do relatório',subtitle:'Subtítulo',author:'Autor',intro:'Introdução',dataset:'Incluir resumo do conjunto de dados',toc:'Incluir sumário',include:'Incluir esta seção',result:'Resultado da análise',comment:'Comentário e interpretação',options:'Configurações da análise',provenance:'Informações de reprodutibilidade',changed:'A origem foi alterada após a captura',refresh:'Atualizar captura',add:'Adicionar análises atuais do Notebook',save:'Salvar relatório',download:'Baixar HTML para impressão',close:'Fechar',empty:'Ainda não há blocos de análise no Notebook.',plots:'As figuras são salvas com cada seção, como aparecem no aplicativo, ao adicioná-la ou atualizá-la.',resultLanguageNote:'O relatório é escrito no idioma dos resultados. As figuras são capturadas nele quando uma seção é adicionada ou atualizada.' },
};
const copy = computed(() => labels[props.locale] || labels.en);
const t = (key) => copy.value[key] || labels.en[key] || key;
const savedReports = computed(() => props.reports || []);
// The report itself (headings, result text) is written in the result language (§29); this dialog keeps the UI's.
const resultLanguage = inject('resultLanguage', null);
const resultLocale = computed(() => resultLanguage?.resultLocale.value ?? props.locale);

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}
function makeSection(record) {
  const result = record.result || {};
  const plotSnapshots = [];
  const addPlot = (name, value) => {
    if (value?.layers && typeof value.layers === 'object') {
      plotSnapshots.push({ name, plotData: clone(value) });
    }
  };
  for (const [name, value] of Object.entries(result)) addPlot(name, value);
  if (result.emm && typeof result.emm === 'object') {
    for (const [name, value] of Object.entries(result.emm)) addPlot('emm.' + name, value);
  }
  const snapshot = {
    id: record.id,
    title: record.title || record.label || record.section || 'Analysis',
    section: record.section || null,
    createdAt: record.createdAt || null,
    updatedAt: record.updatedAt || null,
    runAt: record.runAt || null,
    engineName: record.engineName || 'rStats.js',
    engineVersion: record.engineVersion || null,
    datasetId: record.datasetId || props.dataset.id || null,
    datasetRevision: record.inputRevision ?? record.datasetRevision ?? props.dataset.revision ?? null,
    locale: record.locale || props.locale,
    options: record.options ? namedOptions(record) : null,
    result: {
      formattedByLocale: result.formattedByLocale ? clone(result.formattedByLocale) : null,
      formatted: typeof result.formatted === 'string' ? result.formatted : null,
      // As they are now, in every language (services/result-table.js).
      tables: analysisTableTexts(record),
      text: typeof result.text === 'string' ? result.text : null,
      summary: result.summary ? clone(result.summary) : null,
      plotData: plotSnapshots.length ? null : (result.plotData ? clone(result.plotData) : null),
      plots: plotSnapshots,
    },
  };
  return {
    id: crypto.randomUUID(),
    sourceBlockId: record.id,
    sourceUpdatedAt: record.updatedAt || record.createdAt || null,
    sourceDatasetRevision: record.inputRevision ?? record.datasetRevision ?? props.dataset.revision ?? null,
    sourceTitle: record.title || record.label || record.section || 'Analysis',
    sourceComment: record.comment || '',
    title: record.title || record.label || record.section || 'Analysis',
    comment: record.comment || '',
    included: true,
    includeResult: true,
    includeComment: true,
    includeOptions: true,
    includeProvenance: true,
    snapshot,
  };
}
// The settings as they were, a formula with the names of the columns.
function namedOptions(record) {
  const options = clone(record.options);
  if (!hasShortNames(record.section)) return options;
  return withColumnNames(options, columnNames(columnPositions(record, JSON.stringify(options)), record.inputSnapshot?.dataset?.rows));
}
// A new report from the current Notebook blocks, with their figures.
function startDraft() {
  draft.value = createDraft();
  addFigures(props.blocks);
}
const datasetSummary = () => ({
  id: props.dataset.id || null,
  revision: props.dataset.revision ?? null,
  name: props.dataset.name || '',
  rows: props.dataset.rows.length,
  variables: props.dataset.variables.length,
});
// The summary at the head describes the data of the sections: it is taken again with them.
function followDataset(records) {
  if (records.some((record) => !record.datasetId || record.datasetId === props.dataset.id)) draft.value.dataset = datasetSummary();
}
function createDraft() {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    title: props.dataset.name ? props.dataset.name + ' — Research report' : 'Research report',
    subtitle: '',
    author: '',
    introduction: '',
    createdAt: now,
    updatedAt: now,
    locale: props.locale,
    dataset: datasetSummary(),
    includeDatasetSummary: true,
    includeToc: true,
    sections: props.blocks.map(makeSection),
  };
}
function loadReport(id) {
  const report = savedReports.value.find((item) => item.id === id);
  if (report) {
    draft.value = clone(report);
    selectedReportId.value = report.id;
  }
}
function addCurrentBlocks() {
  if (!draft.value) return;
  const known = new Set(draft.value.sections.map((section) => section.sourceBlockId));
  const records = props.blocks.filter((record) => !known.has(record.id));
  draft.value.sections.push(...records.map(makeSection));
  followDataset(records);
  addFigures(records);
}
// The figures as drawn in the app (standard colours), kept in the snapshot with the rest of it.
// The sections are looked up in the draft when the figures are ready (the draft is reactive).
async function addFigures(records) {
  if (!props.captureFigures || !records.length) return;
  capturingFigures.value = true;
  try {
    const captured = await props.captureFigures(records);
    for (const section of draft.value?.sections ?? []) {
      const entry = captured.get(section.sourceBlockId);
      if (entry) Object.assign(section.snapshot, { figures: entry.figures, figuresSkipped: entry.skipped });
    }
  } finally {
    capturingFigures.value = false;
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
    || ['stale', 'running', 'blocked', 'error'].includes(source.status));
}
function refreshSection(section) {
  const source = props.blocks.find((record) => record.id === section.sourceBlockId);
  if (!source) return;
  const refreshed = makeSection(source);
  Object.assign(section, {
    sourceUpdatedAt: refreshed.sourceUpdatedAt,
    sourceDatasetRevision: refreshed.sourceDatasetRevision,
    sourceTitle: refreshed.sourceTitle,
    sourceComment: refreshed.sourceComment,
    snapshot: refreshed.snapshot,
  });
  followDataset([source]);
  addFigures([source]);
}
// The sections are reordered with the shared list (components/SortableList.vue, §28).
function moveSection(from, to) {
  if (draft.value) draft.value.sections = moveItem(draft.value.sections, from, to);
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
}
async function deleteReport() {
  if (!draft.value || !savedReports.value.some((item) => item.id === draft.value.id)) return;
  if (!(await confirmDialog({ message: t('confirmDelete'), danger: true }))) return;
  const next = savedReports.value.filter((item) => item.id !== draft.value.id);
  emit('save', next);
  startDraft();
  selectedReportId.value = '';
}
// Preview: the same HTML as the download, rebuilt shortly after each change (sandboxed iframe).
const previewHtml = ref('');
let previewTimer = null;
watch([draft, resultLocale], () => {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => { previewHtml.value = draft.value ? serializeReportHtml(draft.value, resultLocale.value) : ''; }, 300);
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
  if (savedReports.value.length) loadReport(savedReports.value[savedReports.value.length - 1].id);
  else {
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
        <button type="button" class="button button-secondary" @click="addCurrentBlocks" :disabled="!blocks.length || capturingFigures">{{ t('add') }}</button>
        <details v-if="draft?.versions?.length" class="report-version-history"><summary>{{ t('history') }} ({{ draft.versions.length }})</summary>
          <div v-for="(version,index) in draft.versions" :key="version.savedAt + '-' + index"><span>{{ version.savedAt }}</span><button type="button" @click="restoreVersion(version)">{{ t('restore') }}</button></div>
        </details>
      </div>
      <div class="report-builder-main">
      <div v-if="draft" class="report-builder-body">
        <div class="report-cover-fields">
          <label><span>{{ t('title') }}</span><input v-model="draft.title" type="text" maxlength="180" /></label>
          <label><span>{{ t('subtitle') }}</span><input v-model="draft.subtitle" type="text" maxlength="240" /></label>
          <label><span>{{ t('author') }}</span><input v-model="draft.author" type="text" maxlength="120" /></label>
          <label class="report-introduction"><span>{{ t('intro') }}</span><textarea v-model="draft.introduction" rows="3" /></label>
        </div>
        <div class="report-global-options">
          <label><input v-model="draft.includeDatasetSummary" type="checkbox" /> {{ t('dataset') }}</label>
          <label><input v-model="draft.includeToc" type="checkbox" /> {{ t('toc') }}</label>
        </div>
        <SortableList v-if="draft.sections.length" :items="draft.sections" :item-key="(section) => section.id" :item-label="(section) => section.title || section.sourceTitle || ''"
          :label="t('heading')" :locale="locale" custom-handle list-class="report-sections" @move="moveSection">
          <template #default="{ item: section, handleProps }">
          <article class="report-section-editor">
            <header><label class="report-include"><input v-model="section.included" type="checkbox" /> {{ t('include') }}</label>
              <button type="button" class="report-section-handle" v-bind="handleProps"><AppIcon name="drag" /></button>
            </header>
            <label class="report-section-title"><span>{{ t('sectionTitle') }}</span><input v-model="section.title" type="text" maxlength="180" /></label>
            <p v-if="isSourceChanged(section)" class="report-source-changed" role="status">{{ t('changed') }} <button type="button" @click="refreshSection(section)">{{ t('refresh') }}</button></p>
            <label class="report-comment"><span>{{ t('comment') }}</span><textarea v-model="section.comment" rows="2" /></label>
            <div class="report-section-options">
              <label><input v-model="section.includeResult" type="checkbox" /> {{ t('result') }}</label>
              <label><input v-model="section.includeComment" type="checkbox" /> {{ t('comment') }}</label>
              <label><input v-model="section.includeOptions" type="checkbox" /> {{ t('options') }}</label>
              <label><input v-model="section.includeProvenance" type="checkbox" /> {{ t('provenance') }}</label>
            </div>
            <small class="report-source-id">{{ section.sourceBlockId }} · revision {{ section.sourceDatasetRevision ?? '—' }}</small>
          </article>
          </template>
        </SortableList>
        <p v-else class="report-empty">{{ t('empty') }}</p>
        <p class="report-plot-note">{{ t('plots') }}</p>
      </div>
      <section v-if="draft" class="report-preview" :aria-label="t('preview')">
        <h3 class="report-preview-heading">{{ t('preview') }}</h3>
        <iframe class="report-preview-frame" :title="t('preview')" sandbox="" :srcdoc="previewHtml"></iframe>
      </section>
      </div>
      <footer class="report-builder-footer">
        <button type="button" class="button button-secondary" @click="close">{{ t('close') }}</button>
        <button type="button" class="button button-secondary" :disabled="!draft" @click="exportReport">{{ t('download') }}</button>
        <button type="button" class="button button-primary" :disabled="!draft" @click="saveReport">{{ t('save') }}</button>
      </footer>
    </section>
  </div>
</template>
