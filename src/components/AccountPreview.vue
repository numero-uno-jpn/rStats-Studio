<script setup>
// Development server only: the account area with made-up answers, one state at a time. Replaced when signing in works.
import { ref } from 'vue';
import AccountPanel from './AccountPanel.vue';
import { ACCOUNT_SAMPLES } from '../services/account/samples.js';

defineProps({ locale: { type: String, default: 'en' } });
const kind = ref('signedOut');
const LEADS = { signIn: 'none', signOut: 'signedOut', verify: 'none', retry: 'renews', buy: 'renews' };
</script>

<template>
  <label class="account-preview">試し表示 <select v-model="kind"><option v-for="(_, name) in ACCOUNT_SAMPLES" :key="name">{{ name }}</option></select></label>
  <AccountPanel :locale="locale" v-bind="ACCOUNT_SAMPLES[kind]" @action="kind = LEADS[$event] ?? kind" />
</template>

<style scoped>
.account-preview { flex: none; margin-top: auto; padding-top: 8px; font-size: 14px; }
.account-preview + .account-panel { margin-top: 6px; }
</style>
