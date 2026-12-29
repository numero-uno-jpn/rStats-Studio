<script setup>
// The sign-in and the licence for companies at the bottom of the Research Notebook: the panel, its dialog and what they do.
// Loaded only where VITE_ACCOUNT is 1 (.env): not in the published app yet.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import AccountDialog from './AccountDialog.vue';
import AccountPanel from './AccountPanel.vue';
import { useAccount } from '../composables/useAccount.js';
import { notify } from '../composables/useNotifications.js';
import { accountText } from '../i18n/account.js';
import { ACCOUNT_SAMPLES } from '../services/account/samples.js';

const props = defineProps({ locale: { type: String, default: 'en' } });
const { user, account, failed, starting, busy, problem, note, page, start, turnTo, close, ...does } = useAccount({ language: () => props.locale });
// Development server only: the panel with made-up answers, to look at each state.
const PREVIEW = import.meta.env.DEV;
const sample = ref('');

function act(action) {
  if (sample.value) return;
  if (does[action]) does[action]();
  else notify(accountText(props.locale).later); // buying and managing: docs/account/PLAN.ja.md §6, the third step
}
// Back from a mail of ours: the language is in the address, and the app has its own setting for it.
function tidyAddress() {
  const url = new URL(location.href);
  if (!url.searchParams.has('lang')) return;
  url.searchParams.delete('lang');
  history.replaceState(history.state, '', url);
}
const waiting = (on) => document.documentElement.classList.toggle('is-account-busy', on);
watch(busy, (name) => waiting(Boolean(name)));
// Signing out may fail with the dialog closed.
watch(problem, (name) => { if (name && !page.value) notify(accountText(props.locale).problems[name], { tone: 'error' }); });
onMounted(() => { tidyAddress(); void start(); });
onBeforeUnmount(() => waiting(false));
</script>

<template>
  <label v-if="PREVIEW" class="account-preview">試し表示 <select v-model="sample"><option value="">本物</option><option v-for="(_, name) in ACCOUNT_SAMPLES" :key="name">{{ name }}</option></select></label>
  <AccountPanel v-if="sample" :locale="locale" v-bind="ACCOUNT_SAMPLES[sample]" />
  <AccountPanel v-else :locale="locale" :user="user" :account="account" :failed="failed" :starting="starting" :busy="page ? '' : busy" @action="act" />
  <AccountDialog :page="page" :email="user?.email" :busy="busy" :problem="problem" :note="note" :locale="locale"
    @google="does.google()" @submit="does.submit($event)" @turn="turnTo" @confirmed="does.confirmed()" @resend="does.resend()" @other="does.signOut()" @close="close" />
</template>

<style>
.account-preview { flex: none; margin-top: auto; padding-top: 8px; font-size: 14px; }
.account-preview + .account-panel { margin-top: 6px; }
.is-account-busy, .is-account-busy * { cursor: progress !important; }
/* The pressed button turns until it is done. */
[data-busy]::before {
  content: ''; flex: none; width: 1em; height: 1em; margin-right: 6px; border: 2px solid currentcolor; border-right-color: transparent;
  border-radius: 50%; animation: account-busy .8s linear infinite;
}
@keyframes account-busy { to { transform: rotate(1turn); } }
</style>
