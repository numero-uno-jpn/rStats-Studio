<script setup>
// Signing in, creating an account, a new password, and waiting for the address to be confirmed (useAccount.js).
import { computed, nextTick, ref, watch } from 'vue';
import AppIcon from './AppIcon.vue';
import { accountText } from '../i18n/account.js';
import { accountPageLinks } from '../i18n/account-pages.js';

const props = defineProps({
  page: { type: String, default: '' }, // '' (closed), 'signIn', 'register', 'reset', 'verify', 'buy', 'link', 'leave'
  link: { type: String, default: '' }, // of the page 'link'
  linkPressed: { type: Function, default: () => false }, // true: the link is not to be followed
  early: { type: Boolean, default: false }, // a licence that does not renew still runs
  email: { type: String, default: '' }, // of the person signed in
  busy: { type: String, default: '' },
  problem: { type: String, default: '' },
  note: { type: String, default: '' },
  locale: { type: String, default: 'en' },
});
const emit = defineEmits(['google', 'submit', 'turn', 'confirmed', 'resend', 'other', 'pay', 'leave', 'close']);
const text = computed(() => accountText(props.locale));
const PAGES = { buy: undefined, leave: ['pricing', 'terms'] }; // undefined: all; the others: terms and privacy
const copy = computed(() => text.value.dialog);
const pages = computed(() => accountPageLinks(props.locale, props.page in PAGES ? PAGES[props.page] : ['terms', 'privacy']));
const element = ref(null);
const address = ref('');
const password = ref('');
const others = computed(() => ['signIn', 'register', 'reset'].filter((name) => name !== props.page));

watch(() => props.page, async (page) => {
  password.value = '';
  await nextTick();
  if (!page) { if (element.value?.open) element.value.close(); return; }
  if (!element.value?.open) element.value?.showModal();
  element.value?.querySelector('[data-first]')?.focus();
}, { immediate: true });
// Nothing else is started while something is under way; the buttons keep the focus.
const press = (...event) => { if (!props.busy) emit(...event); };
</script>

<template>
  <dialog ref="element" class="account-dialog m-auto w-[min(28rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg"
    aria-labelledby="account-dialog-title" @cancel.prevent="emit('close')">
    <div v-if="page" class="flex h-[min(42rem,90vh)] flex-col gap-3 p-6">
      <h2 id="account-dialog-title" class="m-0 text-xl font-bold leading-snug">{{ copy.titles[page] }}</h2>
      <div class="account-dialog-body flex min-h-0 flex-1 flex-col gap-3 overflow-auto">
        <p v-if="problem" class="account-dialog-problem" role="alert">{{ text.problems[problem] }}</p>
        <p v-if="note" class="account-dialog-note" role="status">{{ text.notes[note] }}</p>
        <template v-if="page === 'verify'">
          <p class="m-0">{{ copy.verify.replace('{email}', () => email) }}</p>
          <p class="m-0 ui-help">{{ copy.sentNote }}</p>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="ui-button ui-button--primary" data-first data-action="confirmed" :data-busy="busy === 'confirmed' || null" :aria-busy="busy === 'confirmed' || null" :aria-disabled="busy ? 'true' : null" @click="press('confirmed')">{{ copy.confirmed }}</button>
            <button type="button" class="ui-button ui-button--secondary" data-action="resend" :data-busy="busy === 'resend' || null" :aria-busy="busy === 'resend' || null" :aria-disabled="busy ? 'true' : null" @click="press('resend')">{{ copy.resend }}</button>
            <button type="button" class="ui-button ui-button--text" data-action="other" :data-busy="busy === 'signOut' || null" :aria-busy="busy === 'signOut' || null" :aria-disabled="busy ? 'true' : null" @click="press('other')">{{ copy.other }}</button>
          </div>
        </template>
        <template v-else-if="page === 'buy'">
          <p class="account-dialog-price">{{ copy.price }}</p>
          <p class="m-0">{{ copy.free }}</p>
          <ul class="account-dialog-terms"><li v-for="term in copy.terms" :key="term">{{ term }}</li></ul>
          <p v-if="early" class="m-0">{{ copy.early }}</p>
          <p class="account-dialog-pages"><a v-for="item in pages" :key="item.page" :href="item.href" target="_blank" rel="noopener">{{ item.name }} <AppIcon name="external" /></a></p>
          <button type="button" class="ui-button ui-button--primary" data-first data-action="pay" :data-busy="busy === 'pay' || null" :aria-busy="busy === 'pay' || null" :aria-disabled="busy ? 'true' : null" @click="press('pay')">{{ copy.pay }}</button>
          <p class="m-0 ui-help">{{ copy.payNote }}</p>
        </template>
        <template v-else-if="page === 'link'">
          <p class="m-0">{{ copy.blocked }}</p>
          <a class="ui-button ui-button--primary" data-first :href="link" target="_blank" rel="noopener" @click="(busy || linkPressed()) && $event.preventDefault()">{{ copy.openLink }}</a>
        </template>
        <template v-else-if="page === 'leave'">
          <ul class="account-dialog-terms"><li v-for="point in copy.leave.points" :key="point">{{ point }}</li></ul>
          <p class="m-0">{{ copy.leave.instead }}</p>
          <p class="m-0">{{ copy.leave.kept }}</p>
          <p class="account-dialog-pages"><a v-for="item in pages" :key="item.page" :href="item.href" target="_blank" rel="noopener">{{ item.name }} <AppIcon name="external" /></a></p>
          <div><button type="button" class="ui-button ui-button--danger" data-action="leaveNow" :data-busy="busy === 'leaveNow' || null" :aria-busy="busy === 'leaveNow' || null" :aria-disabled="busy ? 'true' : null" @click="press('leave')">{{ copy.leave.yes }}</button></div>
        </template>
        <template v-else>
          <template v-if="page === 'signIn'">
            <p class="m-0 ui-help">{{ copy.lead }}</p>
            <button type="button" class="ui-button ui-button--secondary" data-first data-action="google" :data-busy="busy === 'google' || null" :aria-busy="busy === 'google' || null" :aria-disabled="busy ? 'true' : null" @click="press('google')">{{ copy.google }}</button>
            <p class="account-dialog-or">{{ copy.or }}</p>
          </template>
          <form class="flex flex-col gap-3" @submit.prevent="press('submit', { email: address, password })">
            <label class="account-dialog-field">{{ copy.email }}
              <input v-model="address" class="ui-input" type="email" name="email" autocomplete="username" required :data-first="page === 'signIn' ? null : ''"></label>
            <label v-if="page !== 'reset'" class="account-dialog-field">{{ copy.password }}
              <input v-model="password" class="ui-input" type="password" name="password" required :autocomplete="page === 'register' ? 'new-password' : 'current-password'"
                :minlength="page === 'register' ? 8 : null" :aria-describedby="page === 'register' ? 'account-password-rule' : null">
              <small v-if="page === 'register'" id="account-password-rule" class="ui-help">{{ copy.passwordRule }}</small></label>
            <button type="submit" class="ui-button ui-button--primary" data-action="submit" :data-busy="busy === 'submit' || null" :aria-busy="busy === 'submit' || null" :aria-disabled="busy ? 'true' : null">{{ copy.submits[page] }}</button>
          </form>
          <div class="flex flex-wrap gap-x-2">
            <button v-for="name in others" :key="name" type="button" class="ui-button ui-button--text ui-button--dense" :data-turn="name" :aria-disabled="busy ? 'true' : null" @click="press('turn', name)">{{ copy.turns[name] }}</button>
          </div>
          <p class="m-0 ui-help">{{ copy.privacy }}</p>
          <p class="account-dialog-pages"><a v-for="item in pages" :key="item.page" :href="item.href" target="_blank" rel="noopener">{{ item.name }} <AppIcon name="external" /></a></p>
        </template>
      </div>
      <div class="flex justify-end">
        <button type="button" class="ui-button ui-button--secondary" data-action="close" :data-first="page === 'leave' ? '' : null" @click="emit('close')">{{ copy.close }}</button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.account-dialog { box-shadow: 0 24px 60px var(--theme-shadow-large); font-size: 14px; line-height: 1.6; }
.account-dialog::backdrop { background: rgb(13 28 47 / 0.45); }
.account-dialog-body { padding: 4px; margin: -4px; } /* room for the focus outlines */
.account-dialog-field { display: flex; flex-direction: column; gap: 4px; font-weight: 700; }
.account-dialog-field small { font-weight: 400; }
.account-dialog-price { margin: 0; font-size: 18px; font-weight: 700; }
.account-dialog-terms { margin: 0; padding-left: 1.4em; list-style: disc; }
.account-dialog-terms li + li { margin-top: 4px; }
.account-dialog-pages { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; }
.account-dialog-pages a { color: var(--theme-brand-primary); }
.account-dialog-or { margin: 0; color: var(--theme-text-secondary); text-align: center; }
.account-dialog-problem, .account-dialog-note { margin: 0; padding: 8px 12px; border-left: 4px solid var(--theme-brand-primary); background: var(--theme-btn-secondary-bg); }
.account-dialog-problem { border-color: var(--color-danger); font-weight: 700; }
</style>
