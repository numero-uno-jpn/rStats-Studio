import { computed, ref } from 'vue';
import { readDataFile } from '../services/rstats-io.js';

/**
 * Importing a data file: reading it with rStats.js /io, reader settings, preview, sheet
 * choice, and confirming or cancelling the replacement. The import dialog's focus handling
 * stays in App.
 */
export function useDataImport(ctx) {
  const {
    applyDatasetDefaults, commitDatasetChange, importDialogOpener, locale, t,
  } = ctx;
  const pendingDataset = ref(null);

  const pendingImportFile = ref(null);

  const importOptionsJson = ref('{}');

  const appliedImportOptionsJson = ref('{}');

  const importSettingsError = ref('');

  const importSettingsBusy = ref(false);

  const importOptionsDirty = computed(() => importOptionsJson.value.trim() !== appliedImportOptionsJson.value.trim());

  const importReaderLabels = computed(() => ({
  en:{common:"Common reader options",delimiter:"Delimiter",automatic:"Automatic",comma:"Comma",semicolon:"Semicolon",tab:"Tab",encoding:"Text encoding",rowNames:"Row-name column (0 = none)",dates:"Date handling",iso:"ISO text",number:"Numeric dates",userNa:"Retain user-missing codes"},
  ja:{common:"基本的な読み込み設定",delimiter:"区切り文字",automatic:"自動",comma:"カンマ",semicolon:"セミコロン",tab:"タブ",encoding:"文字コード",rowNames:"行名の列（0は無効）",dates:"日付の扱い",iso:"ISO形式の文字列",number:"数値日付",userNa:"ユーザー欠損コードを保持"},
  zh:{common:"常用读取选项",delimiter:"分隔符",automatic:"自动",comma:"逗号",semicolon:"分号",tab:"制表符",encoding:"文本编码",rowNames:"行名列（0表示无）",dates:"日期处理",iso:"ISO文本",number:"数值日期",userNa:"保留用户缺失代码"},
  ko:{common:"일반 읽기 옵션",delimiter:"구분자",automatic:"자동",comma:"쉼표",semicolon:"세미콜론",tab:"탭",encoding:"텍스트 인코딩",rowNames:"행 이름 열 (0은 없음)",dates:"날짜 처리",iso:"ISO 텍스트",number:"숫자 날짜",userNa:"사용자 결측 코드 유지"},
  es:{common:"Opciones habituales de lectura",delimiter:"Delimitador",automatic:"Automático",comma:"Coma",semicolon:"Punto y coma",tab:"Tabulación",encoding:"Codificación de texto",rowNames:"Columna de nombres de fila (0 = ninguna)",dates:"Tratamiento de fechas",iso:"Texto ISO",number:"Fechas numéricas",userNa:"Conservar códigos de valores ausentes definidos por el usuario"},
  de:{common:"Häufige Leseoptionen",delimiter:"Trennzeichen",automatic:"Automatisch",comma:"Komma",semicolon:"Semikolon",tab:"Tabulator",encoding:"Textkodierung",rowNames:"Spalte für Zeilennamen (0 = keine)",dates:"Datumsbehandlung",iso:"ISO-Text",number:"Numerische Datumswerte",userNa:"Benutzerdefinierte Fehlwertcodes beibehalten"},
  fr:{common:"Options de lecture courantes",delimiter:"Délimiteur",automatic:"Automatique",comma:"Virgule",semicolon:"Point-virgule",tab:"Tabulation",encoding:"Encodage du texte",rowNames:"Colonne des noms de lignes (0 = aucune)",dates:"Traitement des dates",iso:"Texte ISO",number:"Dates numériques",userNa:"Conserver les codes de valeurs manquantes utilisateur"},
  "pt-BR":{common:"Opções comuns de leitura",delimiter:"Delimitador",automatic:"Automático",comma:"Vírgula",semicolon:"Ponto e vírgula",tab:"Tabulação",encoding:"Codificação de texto",rowNames:"Coluna de nomes das linhas (0 = nenhuma)",dates:"Tratamento de datas",iso:"Texto ISO",number:"Datas numéricas",userNa:"Manter códigos de valores ausentes definidos pelo usuário"}
  })[locale.value] || {});

  const parsedImportOptions = computed(() => { try { return JSON.parse(importOptionsJson.value || "{}"); } catch { return {}; } });

  const importFileExtension = computed(() => (pendingImportFile.value?.name?.split(".").pop() || "").toLowerCase());

  const importDelimiter = computed(() => parsedImportOptions.value.delimited?.sep ?? "");

  const importEncoding = computed(() => parsedImportOptions.value.delimited?.encoding ?? "");

  const importRowNames = computed(() => parsedImportOptions.value.delimited?.rowNames ?? 0);

  const importDateMode = computed(() => (importFileExtension.value === "xlsx" ? parsedImportOptions.value.xlsx?.dates : parsedImportOptions.value.statistical?.dates) ?? "iso");

  const importUserNa = computed(() => parsedImportOptions.value.statistical?.userNa === true);

  async function importDataFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const trigger = event.target.closest('.file-button');
    if (trigger) {
      trigger.setAttribute('tabindex', '-1');
      importDialogOpener.value = trigger;
    }
    importOptionsJson.value = '{}';
    appliedImportOptionsJson.value = '{}';
    importSettingsError.value = '';
    try {
      pendingImportFile.value = file;
      pendingDataset.value = await readDataFile(file, {});
    } catch (error) {
      pendingImportFile.value = null;
      window.alert(t('importError') + ' ' + error.message);
    } finally {
      event.target.value = '';
    }
  }

  function updateImportReaderOption(section, key, value) {
    let options;
    try { options = parseImportOptions(); } catch { return; }
    const current = { ...(options[section] || {}) };
    if (value === "" || value === null || value === undefined || (value === 0 && key === "rowNames")) delete current[key];
    else current[key] = value;
    if (Object.keys(current).length) options[section] = current;
    else delete options[section];
    importOptionsJson.value = JSON.stringify(options, null, 2);
  }

  function updateImportDelimiter(value) { updateImportReaderOption("delimited", "sep", value); }

  function updateImportEncoding(value) { updateImportReaderOption("delimited", "encoding", value); }

  function updateImportRowNames(value) { const column = Number(value); if (Number.isInteger(column) && column >= 0) updateImportReaderOption("delimited", "rowNames", column); }

  function updateImportDateMode(value) {
    const section = importFileExtension.value === "xlsx" ? "xlsx" : "statistical";
    updateImportReaderOption(section, "dates", value);
  }

  function updateImportUserNa(value) { updateImportReaderOption("statistical", "userNa", value); }

  function parseImportOptions() {
    const options = JSON.parse(importOptionsJson.value || '{}');
    if (!options || typeof options !== 'object' || Array.isArray(options)) throw new Error(t('importOptionsInvalid'));
    for (const key of ['delimited', 'xlsx', 'statistical']) {
      if (options[key] !== undefined && (!options[key] || typeof options[key] !== 'object' || Array.isArray(options[key]))) {
        throw new Error(t('importOptionsInvalid'));
      }
    }
    return options;
  }

  async function applyImportSettings() {
    if (!pendingImportFile.value || importSettingsBusy.value) return;
    importSettingsBusy.value = true;
    importSettingsError.value = '';
    try {
      const options = parseImportOptions();
      const preview = await readDataFile(pendingImportFile.value, options);
      pendingDataset.value = preview;
      const canonical = JSON.stringify(options, null, 2);
      importOptionsJson.value = canonical;
      appliedImportOptionsJson.value = canonical;
    } catch (error) {
      importSettingsError.value = error.message || String(error);
    } finally {
      importSettingsBusy.value = false;
    }
  }

  async function changeImportSheet(sheet) {
    if (!pendingImportFile.value) return;
    try {
      const options = parseImportOptions();
      options.xlsx = { ...(options.xlsx || {}), sheet };
      importOptionsJson.value = JSON.stringify(options, null, 2);
      await applyImportSettings();
    } catch (error) {
      importSettingsError.value = error.message || String(error);
    }
  }

  function confirmImport() {
    if (!pendingDataset.value) return;
    const imported = pendingDataset.value;
    commitDatasetChange(imported, { auditAction: 'data-import' });
    applyDatasetDefaults(imported);
    pendingDataset.value = null;
    pendingImportFile.value = null;
    importOptionsJson.value = '{}';
    appliedImportOptionsJson.value = '{}';
    importSettingsError.value = '';
    section.value = 'data';
  }

  function cancelImport() {
    pendingDataset.value = null;
    pendingImportFile.value = null;
    importOptionsJson.value = '{}';
    appliedImportOptionsJson.value = '{}';
    importSettingsError.value = '';
  }
  return {
    pendingDataset, pendingImportFile, importOptionsJson, appliedImportOptionsJson, importSettingsError,
    importSettingsBusy, importOptionsDirty, importReaderLabels, parsedImportOptions, importFileExtension,
    importDelimiter, importEncoding, importRowNames, importDateMode, importUserNa, importDataFile,
    updateImportReaderOption, updateImportDelimiter, updateImportEncoding, updateImportRowNames,
    updateImportDateMode, updateImportUserNa, parseImportOptions, applyImportSettings, changeImportSheet,
    confirmImport, cancelImport,
  };
}
