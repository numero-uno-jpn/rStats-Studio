import { computed, ref, toRaw } from 'vue';
import { directText } from '../i18n/direct-entry.js';
import { formatOfPasted } from '../services/pasted-data.js';
import { MAX_COLUMNS } from '../services/many-columns.js';
import { mixedColumns, withNumbers } from '../services/mixed-columns.js';
import { readData } from '../services/read-data.js';
import { importReaderLabelMessages } from '../i18n/app-copy.js';
import { importText } from '../i18n/import-warnings.js';
import { notify } from './useNotifications.js';

/**
 * Importing a data file: reading it with rStats.js /io, reader settings, preview, sheet
 * choice, and confirming or cancelling the replacement. The import dialog's focus handling
 * stays in App.
 */
export function useDataImport(ctx) {
  const {
    applyDatasetDefaults, commitDatasetChange, importDialogOpener, locale, section, t,
  } = ctx;
  // The data as read, and the columns of text among them to take as numbers (chosen in the dialog).
  const readDataset = ref(null);
  const numberColumns = ref([]);
  const setRead = (next) => { numberColumns.value = []; readDataset.value = next; };
  const pendingDataset = computed(() => (numberColumns.value.length ? withNumbers(toRaw(readDataset.value), numberColumns.value) : readDataset.value));
  const importMixed = computed(() => (readDataset.value ? mixedColumns(toRaw(readDataset.value)) : []));
  function readAsNumbers(id, chosen) {
    numberColumns.value = [...numberColumns.value.filter((item) => item !== id), ...(chosen ? [id] : [])];
  }

  // Another sheet or separator may give fewer columns, so the dialog stays open and only the import itself is held back.
  const importTooWide = computed(() => (pendingDataset.value?.variables.length ?? 0) > MAX_COLUMNS);

  const pendingImportFile = ref(null);

  const importOptionsJson = ref('{}');

  const appliedImportOptionsJson = ref('{}');

  const importSettingsError = ref('');

  const importSettingsBusy = ref(false);

  // Only the file asked for last may fill the dialog: reading a large one takes seconds, in which another is chosen or all is cancelled.
  let request = 0;
  function newRequest() {
    importSettingsBusy.value = false;
    return ++request;
  }

  const importOptionsDirty = computed(() => importOptionsJson.value.trim() !== appliedImportOptionsJson.value.trim());

  const importReaderLabels = computed(() => importReaderLabelMessages[locale.value] || {});

  const parsedImportOptions = computed(() => { try { return JSON.parse(importOptionsJson.value || "{}"); } catch { return {}; } });

  const importFileExtension = computed(() => (pendingImportFile.value?.name?.split(".").pop() || "").toLowerCase());

  const importDelimiter = computed(() => parsedImportOptions.value.delimited?.sep ?? "");

  const importEncoding = computed(() => parsedImportOptions.value.delimited?.encoding ?? "");

  const importRowNames = computed(() => parsedImportOptions.value.delimited?.rowNames ?? 0);

  const importDateMode = computed(() => (importFileExtension.value === "xlsx" ? parsedImportOptions.value.xlsx?.dates : parsedImportOptions.value.statistical?.dates) ?? "iso");

  const importUserNa = computed(() => parsedImportOptions.value.statistical?.userNa === true);

  /** Opens the import dialog with data pasted as text: CSV, TSV, JSON or YAML, told by the text itself (services/pasted-data.js). */
  async function importPastedText(text, name) {
    const { extension, options, problem } = await formatOfPasted(text);
    if (problem) return;
    importDialogOpener.value = document.querySelector('.data-menu-button');
    await openImport(new File([text], `${name}.${extension}`, { type: 'text/plain' }), options);
  }
  async function importDataFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    // Focus returns to what opened the file chooser: the Data menu button (or an older file button).
    const trigger = event.target.closest('.file-button') ?? event.target.closest('.data-menu')?.querySelector('.data-menu-button');
    if (trigger) {
      trigger.setAttribute('tabindex', '-1');
      importDialogOpener.value = trigger;
    }
    event.target.value = '';
    await openImport(file);
  }
  async function openImport(file, options = {}) {
    const mine = newRequest();
    importOptionsJson.value = JSON.stringify(options, null, 2);
    appliedImportOptionsJson.value = importOptionsJson.value;
    importSettingsError.value = '';
    try {
      pendingImportFile.value = file;
      const read = await readData(file, options, { locale: locale.value });
      if (mine === request) setRead(read);
    } catch (error) {
      if (mine !== request) return;
      pendingImportFile.value = null;
      notify(t('importError') + ' ' + (error.reason ? directText(locale.value)(error.reason) : importText(error.message, locale.value)), { tone: 'error' });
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
    const mine = newRequest();
    importSettingsBusy.value = true;
    importSettingsError.value = '';
    try {
      const options = parseImportOptions();
      const asked = importOptionsJson.value;
      const preview = await readData(pendingImportFile.value, options, { locale: locale.value });
      if (mine !== request) return;
      setRead(preview);
      const canonical = JSON.stringify(options, null, 2);
      // Changed while the file was read: that stays, as settings not applied yet.
      if (importOptionsJson.value === asked) importOptionsJson.value = canonical;
      appliedImportOptionsJson.value = canonical;
    } catch (error) {
      if (mine === request) importSettingsError.value = importText(error.message || String(error), locale.value);
    } finally {
      if (mine === request) importSettingsBusy.value = false;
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
      importSettingsError.value = importText(error.message || String(error), locale.value);
    }
  }

  async function changeImportEncoding(encoding) {
    updateImportEncoding(encoding);
    await applyImportSettings();
  }

  async function changeImportNaText(keep) {
    if (!pendingImportFile.value) return;
    try {
      const { naText, ...options } = parseImportOptions();
      importOptionsJson.value = JSON.stringify(keep ? { ...options, naText: true } : options, null, 2);
      await applyImportSettings();
    } catch (error) {
      importSettingsError.value = importText(error.message || String(error), locale.value);
    }
  }

  function confirmImport() {
    if (!pendingDataset.value || importTooWide.value) return;
    newRequest();
    const imported = pendingDataset.value;
    commitDatasetChange(imported, { auditAction: 'data-import' });
    applyDatasetDefaults(imported);
    setRead(null);
    pendingImportFile.value = null;
    importOptionsJson.value = '{}';
    appliedImportOptionsJson.value = '{}';
    importSettingsError.value = '';
    section.value = 'data';
  }

  function cancelImport() {
    newRequest();
    setRead(null);
    pendingImportFile.value = null;
    importOptionsJson.value = '{}';
    appliedImportOptionsJson.value = '{}';
    importSettingsError.value = '';
  }
  return {
    pendingDataset, importMixed, numberColumns, readAsNumbers, importTooWide, pendingImportFile, importOptionsJson, appliedImportOptionsJson, importSettingsError,
    importSettingsBusy, importOptionsDirty, importReaderLabels, parsedImportOptions, importFileExtension,
    importDelimiter, importEncoding, importRowNames, importDateMode, importUserNa, importDataFile, importPastedText,
    updateImportReaderOption, updateImportDelimiter, updateImportEncoding, updateImportRowNames,
    updateImportDateMode, updateImportUserNa, parseImportOptions, applyImportSettings, changeImportSheet, changeImportEncoding, changeImportNaText,
    confirmImport, cancelImport,
  };
}
