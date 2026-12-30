<script setup>
// The sign-in and the licence for companies at the bottom of the Research Notebook: the panel, its dialog and what they do.
// Loaded only where VITE_ACCOUNT is 1 (.env): not in the published app yet.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import AccountDialog from './AccountDialog.vue';
import AccountPanel from './AccountPanel.vue';
import { useAccount } from '../composables/useAccount.js';
import { notify } from '../composables/useNotifications.js';
import { accountText } from '../i18n/account.js';
import { supportedLocales } from '../i18n/messages.js';
import { ACCOUNT_SAMPLES, SAMPLE_NAMES } from '../services/account/samples.js';
import { accountView } from '../services/account/status.js';

const props = defineProps({
  locale: { type: String, default: 'en' },
  settingsOpen: { type: Boolean, default: false }, // the settings have a place for closing the account: #settings-account
});
const emit = defineEmits(['closeSettings']);
const { user, account, failed, starting, busy, problem, note, page, link, start, awaitLicence, linkPressed, returned, turnTo, close, ...does } = useAccount({
  language: () => props.locale, opening: () => accountText(props.locale).opening,
  left: () => notify(accountText(props.locale).left, { tone: 'success', timeout: 10_000 }),
});
const early = computed(() => accountView({ user: user.value, account: account.value }).kind === 'ends');
// Development server only: the panel with made-up answers, to look at each state.
const PREVIEW = import.meta.env.DEV;
const sample = ref('');
const sampleLocale = ref(''); // '': the language of the app

// The settings close first: the focus is then back on their button when the dialog of the account closes.
async function askToLeave() {
  emit('closeSettings');
  await nextTick();
  await nextTick();
  does.leave();
}
function act(action) {
  if (!sample.value) does[action]?.();
}
// Back from a mail of ours (`lang`: the app has its own setting for it) or from paying (`paid`).
function tidyAddress() {
  const url = new URL(location.href);
  const paid = url.searchParams.has('paid');
  if (!paid && !url.searchParams.has('lang')) return false;
  for (const name of ['lang', 'paid']) url.searchParams.delete(name);
  history.replaceState(history.state, '', url);
  return paid;
}
const onVisible = () => { if (document.visibilityState === 'visible') returned(); };
// The pressed button may be gone when it is done ("Sign in"): the focus then goes to the panel, not to the top of the page.
const panel = ref(null);
let here = false; // the focus was last in the panel or its dialog
const onFocus = ({ target }) => { here = Boolean(target.closest?.('.account-panel, .account-dialog')); };
watch([page, user, account, failed], () => {
  requestAnimationFrame(() => { if (here && !page.value && document.activeElement === document.body) panel.value?.focus(); });
}, { flush: 'post' });
const waiting = (on) => document.documentElement.classList.toggle('is-account-busy', on);
watch(busy, (name) => waiting(Boolean(name)));
// Signing out may fail with the dialog closed.
watch(problem, (name) => { if (name && !page.value) notify(accountText(props.locale).problems[name], { tone: 'error' }); });
onMounted(async () => {
  document.addEventListener('visibilitychange', onVisible);
  document.addEventListener('focusin', onFocus);
  const paid = tidyAddress();
  if (paid) notify(accountText(props.locale).thanks, { tone: 'success', timeout: 10_000 });
  await start();
  if (paid) await awaitLicence();
});
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', onVisible);
  document.removeEventListener('focusin', onFocus);
  waiting(false);
});
</script>

<template>
  <div v-if="PREVIEW" class="account-preview">
    <label>試し表示 <select v-model="sample"><option value="">本物</option><option v-for="(_, name) in ACCOUNT_SAMPLES" :key="name" :value="name">{{ SAMPLE_NAMES[name] }}</option></select></label>
    <label>言語 <select v-model="sampleLocale"><option value="">アプリと同じ</option><option v-for="item in supportedLocales" :key="item.code" :value="item.code">{{ item.code }}</option></select></label>
  </div>
  <AccountPanel v-if="sample" :locale="sampleLocale || locale" v-bind="ACCOUNT_SAMPLES[sample]" />
  <AccountPanel v-else ref="panel" :locale="sampleLocale || locale" :user="user" :account="account" :failed="failed" :starting="starting" :busy="page ? '' : busy" @action="act" />
  <!-- Rarely needed and not to be undone: at the end of the settings, not beside the buttons of every day. -->
  <Teleport v-if="settingsOpen && user && account" defer to="#settings-account">
    <div class="settings-section account-leave"><button type="button" class="ui-button ui-button--dense ui-button--secondary" aria-describedby="account-leave-note" @click="askToLeave">{{ accountText(locale).actions.leave }}</button>
      <p id="account-leave-note">{{ accountText(locale).leaveNote }}</p></div>
  </Teleport>
  <!-- Outside the Notebook: on a narrow screen that is a drawer, which goes away when the window gets wider. -->
  <Teleport to="body"><AccountDialog :page="page" :link="link" :link-pressed="linkPressed" :early="early" :email="user?.email" :busy="busy" :problem="problem" :note="note" :locale="locale"
    @google="does.google()" @submit="does.submit($event)" @turn="turnTo" @confirmed="does.confirmed()" @resend="does.resend()" @other="does.signOut()" @pay="does.pay()" @leave="does.leaveNow()" @close="close" /></Teleport>
</template>

<style>
.account-preview { display: flex; flex-wrap: wrap; gap: 4px 12px; flex: none; margin-top: auto; padding-top: 8px; font-size: 14px; }
.account-leave p { margin: 6px 0 0; color: var(--theme-text-secondary); font-size: 14px; }
.account-preview + .account-panel { margin-top: 6px; }
.is-account-busy, .is-account-busy * { cursor: progress !important; }
/* The pressed button turns until it is done. */
[data-busy]::before {
  content: ''; flex: none; width: 1em; height: 1em; margin-right: 6px; border: 2px solid currentcolor; border-right-color: transparent;
  border-radius: 50%; animation: account-busy .8s linear infinite;
}
@keyframes account-busy { to { transform: rotate(1turn); } }
</style>
