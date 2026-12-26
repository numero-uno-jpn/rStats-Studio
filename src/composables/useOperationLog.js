// Writes down what is done in the app (services/operation-log.js), for "Copy / download the log" in the menu of a result.
import { onBeforeUnmount, onErrorCaptured, onMounted, watch } from 'vue';
import { createOperationLog, differenceLines, loggedSettings, operationLogText, settingDifferences } from '../services/operation-log.js';
import { RSTATS_ENGINE_NAME, RSTATS_ENGINE_VERSION, STUDIO_VERSION } from '../services/rstats.js';
import { ownSettings } from '../services/section-options.js';
import { snapshotAnalysisOptions } from '../services/notebook.js';

const CONTROLS = 'button, a, summary, [role="menuitem"], [role="tab"], [role="option"], input[type="checkbox"], input[type="radio"]';
const words = (text) => (text ?? '').replace(/\s+/g, ' ').trim().slice(0, 80);
// Nothing of the data sheet is written down.
const IN_THE_DATA = '.worksheet-host';

export function useOperationLog({ analysisError, analysisErrorDetail, analysisOptionRefs, analysisResult, analysisSpecRevision, analysisStatus, cardStatus, dataset, locale, resultLocale, section, settingsChanged }) {
  const log = createOperationLog();
  const settingsNow = () => loggedSettings(ownSettings(section.value, snapshotAnalysisOptions(analysisOptionRefs)), dataset.value.variables);
  const say = (what, detail) => log.add(section.value, what, detail);
  let known = settingsNow();

  watch(section, (id) => { known = settingsNow(); log.add(id, 'opened the analysis'); });
  watch(analysisSpecRevision, () => {
    const settings = settingsNow();
    const lines = differenceLines(settingDifferences(known, settings));
    known = settings;
    if (lines.length) say('settings', lines.join('\n'));
  }, { flush: 'post' });
  watch(analysisStatus, (status, before) => {
    if (status === 'running') say('run', JSON.stringify(settingsNow()));
    else if (before === 'running' && status === 'done') say('result', analysisResult.value?.title ?? '');
    else if (status === 'error') say('error', [analysisError.value, analysisErrorDetail.value].filter(Boolean).join('\n'));
    else if (before === 'running') say('run ended without a result');
  }, { flush: 'sync' });
  watch(() => analysisResult.value?.id, (id) => { if (id && analysisStatus.value !== 'running') say('shown', `${analysisResult.value.title ?? ''} (${analysisResult.value.createdAt ?? ''})`); }, { flush: 'post' });
  watch(() => [cardStatus.value?.state ?? null, settingsChanged.value], ([state, changed]) => { if (state) say('state of the result', `${state}${changed ? ', settings changed since' : ''}`); });
  watch(dataset, (now, before) => {
    if (now.id !== before.id) { log.add(null, 'data opened', `${now.name ?? ''}: ${now.rows.length} rows, ${now.variables.length} columns`); return; }
    const names = new Map(before.variables.map(({ id, name }) => [id, name]));
    const renamed = now.variables.filter(({ id, name }) => names.has(id) && names.get(id) !== name).map(({ id, name }) => `renamed "${names.get(id)}" -> "${name}"`);
    log.add(null, 'data changed', [`revision ${before.revision} -> ${now.revision}, ${now.rows.length} rows, ${now.variables.length} columns`, ...renamed].join('\n'));
  });

  function onClick(event) {
    const control = event.target?.closest?.(CONTROLS);
    if (!control || control.closest(IN_THE_DATA)) return;
    const name = words(control.getAttribute('aria-label')) || words(control.labels?.[0]?.textContent) || words(control.textContent) || control.className;
    say('click', `"${name}"${control.type === 'checkbox' || control.type === 'radio' ? ` ${control.checked ? 'on' : 'off'}` : ''}`);
  }
  const reason = (error) => (error?.stack ? String(error.stack) : String(error?.message ?? error));
  const onError = (event) => log.add(null, 'error of the app', reason(event.error ?? event.message));
  const onRejection = (event) => log.add(null, 'error of the app', reason(event.reason));
  onMounted(() => {
    document.addEventListener('click', onClick, true);
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
  });
  onBeforeUnmount(() => {
    document.removeEventListener('click', onClick, true);
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onRejection);
  });
  onErrorCaptured((error, _, info) => { log.add(null, 'error of the app', `${info}\n${reason(error)}`); });

  /** The log of the analysis on the screen, as text. */
  function operationLog() {
    const { value: record } = analysisResult;
    const { value: data } = dataset;
    const settings = settingsNow();
    const facts = [
      ['App', [`rStats Studio ${STUDIO_VERSION}, ${RSTATS_ENGINE_NAME} ${RSTATS_ENGINE_VERSION}`, `language ${locale.value}, results ${resultLocale.value}`, `window ${window.innerWidth} x ${window.innerHeight}`, navigator.userAgent]],
      ['Data', [`${data.name ?? ''}: ${data.rows.length} rows, revision ${data.revision}`, ...(data.rowFilter?.expression ? [`rows used: ${data.rowFilter.expression}`] : []),
        ...data.variables.map(({ name, type, role, excluded }) => `- ${name} (${[type, role, excluded && 'not used'].filter(Boolean).join(', ')})`)]],
      ['Settings on the screen', JSON.stringify(settings, null, 2)],
    ];
    if (analysisError.value) facts.push(['Error shown', [analysisError.value, analysisErrorDetail.value].filter(Boolean)]);
    if (record) {
      const differences = differenceLines(settingDifferences(loggedSettings(ownSettings(record.section, record.options), [...(record.inputSnapshot?.dataset?.variables ?? []), ...data.variables]), settings));
      facts.push(['Result shown', [`${record.title ?? ''}, calculated ${record.updatedAt ?? record.createdAt ?? ''} with ${record.engineVersion ?? ''}`, `state: ${cardStatus.value?.state ?? ''}`, `settings changed since: ${settingsChanged.value ? 'yes' : 'no'}`,
        ...(record.errorMessage ? [`error: ${record.errorMessage}`] : [])]]);
      facts.push(['Settings of the result -> settings on the screen', differences.length ? differences : 'the same']);
      const output = record.result?.formattedByLocale?.[resultLocale.value] ?? record.result?.formatted;
      if (output) facts.push(['Output', output]);
    }
    return operationLogText({ section: section.value, madeAt: new Date(), facts, entries: log.of(section.value) });
  }
  return { operationLog };
}
