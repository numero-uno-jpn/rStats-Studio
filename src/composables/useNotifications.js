import { reactive } from 'vue';

// App-wide messages: toasts (top centre) and confirmation dialogs, instead of the browser's
// alert() / confirm(). One shared state, rendered by AppToastHost.vue and AppDialogHost.vue.

const DEFAULT_TIMEOUT = { info: 5000, success: 4000, warning: 7000, error: 9000 };
const REPEAT_COOLDOWN_MS = 2000;

const state = reactive({ toasts: [], dialog: null });
const timers = new Map();
const held = new Map(); // id -> what holds it: 'pointer', 'focus'
const recentlyClosed = new Map(); // key -> time it was closed
let nextId = 1;

const toastKey = (message, tone) => tone + '\u0000' + message;

function schedule(toast) {
  clearTimeout(timers.get(toast.id));
  if (toast.timeout > 0 && !held.get(toast.id)?.size) timers.set(toast.id, setTimeout(() => dismissToast(toast.id), toast.timeout));
}

/**
 * Show a toast. The same message (and tone) is not stacked: while it is visible its timer is
 * restarted and a repeat count shown; just after it closed it is not shown again,
 * unless it offers something to do ("Undo").
 */
export function notify(message, { tone = 'info', action = null, timeout = DEFAULT_TIMEOUT[tone] ?? 5000 } = {}) {
  if (!message) return null;
  const key = toastKey(message, tone);
  const existing = state.toasts.find((toast) => toast.key === key);
  if (existing) {
    existing.count += 1;
    if (action) existing.action = action;
    schedule(existing);
    return existing.id;
  }
  const closedAt = recentlyClosed.get(key);
  if (closedAt && !action && Date.now() - closedAt < REPEAT_COOLDOWN_MS) return null;
  const toast = { id: nextId++, key, message, tone, action, timeout, count: 1 };
  state.toasts.push(toast);
  schedule(state.toasts[state.toasts.length - 1]);
  return toast.id;
}

export function dismissToast(id) {
  const index = state.toasts.findIndex((toast) => toast.id === id);
  if (index < 0) return;
  clearTimeout(timers.get(id));
  timers.delete(id);
  held.delete(id);
  recentlyClosed.set(state.toasts[index].key, Date.now());
  state.toasts.splice(index, 1);
}

/** Pause a toast's timer while the pointer is on it or the focus is in it (`by`: 'pointer' | 'focus'); without both it closes again. */
export function holdToast(id, by, holding) {
  const toast = state.toasts.find((item) => item.id === id);
  if (!toast) return;
  const holders = held.get(id) ?? new Set();
  if (holding) holders.add(by); else holders.delete(by);
  held.set(id, holders);
  schedule(toast);
}

/**
 * Ask for confirmation. Resolves true when confirmed, false when cancelled (button, Esc).
 * { title, message, confirmLabel, cancelLabel, danger }
 */
export function confirmDialog(options) {
  if (state.dialog) state.dialog.resolve(false);
  return new Promise((resolve) => {
    state.dialog = { ...options, resolve: (value) => { state.dialog = null; resolve(value); } };
  });
}

export function useNotifications() {
  return { state, notify, dismissToast, holdToast, confirmDialog };
}
