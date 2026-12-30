<script setup>
// The bottom of the Research Notebook: who is signed in, the licence for companies, and the way to it.
// The app works the same without it (docs/account/PLAN.ja.md).
import { computed, ref, watch } from 'vue';
import AppIcon from './AppIcon.vue';
import { notify } from '../composables/useNotifications.js';
import { accountText } from '../i18n/account.js';
import { APP_ADDRESS, offersSharing, shareLinks } from '../services/account/share.js';
import { accountView } from '../services/account/status.js';

const props = defineProps({
  locale: { type: String, default: 'en' },
  user: { type: Object, default: null },
  account: { type: Object, default: null },
  failed: { type: Boolean, default: false },
  starting: { type: Boolean, default: false },
  busy: { type: String, default: '' }, // the action under way
});
const emit = defineEmits(['action']);
const text = computed(() => accountText(props.locale));
const view = computed(() => accountView(props));
const day = computed(() => (view.value.until ? new Intl.DateTimeFormat(props.locale, { dateStyle: 'long' }).format(new Date(view.value.until)) : ''));
const message = computed(() => text.value.kinds[view.value.kind].replace('{date}', day.value));
const urgent = computed(() => ['problem', 'expired', 'failed'].includes(view.value.kind));
const links = computed(() => (offersSharing(view.value.kind) ? shareLinks(props.locale, text.value.share.text) : []));
async function copyLink() {
  const { copied, failed } = text.value.share;
  try { await navigator.clipboard.writeText(APP_ADDRESS); notify(copied, { tone: 'success' }); } catch { notify(failed, { tone: 'error' }); }
}
const photoBroken = ref(false);
const element = ref(null);
defineExpose({ focus: () => element.value?.focus({ preventScroll: true }) });
watch(() => props.account?.photo, () => { photoBroken.value = false; });
</script>

<template>
  <section ref="element" class="account-panel" tabindex="-1" :aria-label="text.label" :data-account="view.kind">
    <p v-if="user" class="account-person">
      <img v-if="account?.photo && !photoBroken" :src="account.photo" alt="" width="24" height="24" referrerpolicy="no-referrer" @error="photoBroken = true">
      <AppIcon v-else name="person" />
      <span :title="user.email">{{ user.email }}</span>
    </p>
    <p class="account-message" role="status"><AppIcon v-if="urgent" name="stale" /> {{ message }}</p>
    <div v-if="view.actions.length" class="account-actions">
      <button v-for="action in view.actions" :key="action" type="button" class="ui-button ui-button--dense" :data-action="action" :data-busy="busy === action || null" :aria-busy="busy === action || null" :aria-disabled="busy ? 'true' : null"
        :class="['signOut', 'leave'].includes(action) ? 'ui-button--text' : ['buy', 'signIn'].includes(action) ? 'ui-button--primary' : 'ui-button--secondary'"
        @click="busy || emit('action', action)">{{ text.actions[action] }}</button>
    </div>
    <div v-if="links.length" class="account-share">
      <p id="account-share-label">{{ text.share.label }}</p>
      <ul aria-labelledby="account-share-label">
        <li v-for="link in links" :key="link.id"><a :href="link.href" target="_blank" rel="noopener noreferrer" :data-share="link.id">{{ link.name }}</a></li>
        <li><button type="button" data-share="copy" @click="copyLink">{{ text.share.copy }}</button></li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.account-panel { flex: none; display: flex; flex-direction: column; gap: 6px; margin-top: auto; padding: 8px 10px; border-radius: 6px; background: var(--theme-account-bg); font-size: 14px; line-height: 1.5; }
.account-panel:focus:not(:focus-visible) { outline: none; }
.account-panel p { margin: 0; }
.account-person { display: flex; align-items: center; gap: 7px; min-width: 0; font-weight: 700; }
.account-person img { flex: none; border-radius: 50%; }
.account-person span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.account-message { color: var(--theme-text-secondary); }
.account-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.account-share { padding-top: 6px; border-top: 1px solid var(--theme-border); }
.account-share p { color: var(--theme-text-secondary); }
.account-share ul { display: flex; flex-wrap: wrap; gap: 0 14px; margin: 0; padding: 0; list-style: none; }
.account-share :is(a, button) { display: inline-block; padding: 3px 0; border: 0; background: none; color: var(--theme-brand-primary); font: inherit; text-decoration: underline; text-underline-offset: 2px; cursor: pointer; }
</style>
