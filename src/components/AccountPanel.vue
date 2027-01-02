<script setup>
// The bottom of the Research Notebook: who is signed in, the licence for companies, and the way to it.
// The app works the same without it (docs/account/PLAN.ja.md).
import { computed, ref, watch } from 'vue';
import AppIcon from './AppIcon.vue';
import InfoTip from './InfoTip.vue';
import { notify } from '../composables/useNotifications.js';
import { accountText } from '../i18n/account.js';
import { accountPageLinks } from '../i18n/account-pages.js';
import { optionText } from '../i18n/options/index.js';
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
// The services' own logos, unchanged (assets/share/README.md), by the id of the link.
const logos = Object.fromEntries(Object.entries(import.meta.glob('../assets/share/*.{png,svg}', { eager: true, query: '?url', import: 'default' }))
  .map(([path, url]) => [path.split('/').pop().split('.')[0], url]));
const text = computed(() => accountText(props.locale));
const view = computed(() => accountView(props));
const day = computed(() => (view.value.until ? new Intl.DateTimeFormat(props.locale, { dateStyle: 'long' }).format(new Date(view.value.until)) : ''));
const message = computed(() => text.value.kinds[view.value.kind].replace('{date}', day.value));
// Beside the price or "Commercial use requires payment": what counts as commercial, and the page with the details.
const pricing = computed(() => (['signedOut', 'none', 'expired'].includes(view.value.kind) ? accountPageLinks(props.locale, ['pricing'])[0] : null));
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
    <div class="account-message">
      <p role="status"><AppIcon v-if="urgent" name="stale" /> {{ message }}</p>
      <InfoTip v-if="pricing" hover placement="top" :label="optionText(locale)('about', { name: view.kind === 'expired' ? text.kinds.none : message })">
        <dl class="account-commercial">
          <div><dt>{{ text.commercial.paid }}</dt><dd>{{ text.commercial.paidUse }}</dd></div>
          <div><dt>{{ text.commercial.free }}</dt><dd>{{ text.commercial.freeUse }}</dd></div>
        </dl>
        <a class="account-commercial-more" :href="pricing.href" target="_blank" rel="noopener">{{ pricing.name }} <AppIcon name="external" /></a>
      </InfoTip>
    </div>
    <div v-if="view.actions.length" class="account-actions">
      <button v-for="action in view.actions" :key="action" type="button" class="ui-button ui-button--dense" :data-action="action" :data-busy="busy === action || null" :aria-busy="busy === action || null" :aria-disabled="busy ? 'true' : null"
        :class="action === 'signOut' ? 'ui-button--text' : ['buy', 'signIn'].includes(action) ? 'ui-button--primary' : 'ui-button--secondary'"
        @click="busy || emit('action', action)">{{ text.actions[action] }}</button>
    </div>
    <div v-if="links.length" class="account-share">
      <ul :aria-label="text.share.label">
        <li v-for="link in links" :key="link.id"><a :href="link.href" target="_blank" rel="noopener noreferrer" :data-share="link.id" :aria-label="link.name" :title="link.name"><img :src="logos[link.id]" alt="" width="24" height="24"></a></li>
        <li><button type="button" data-share="copy" :aria-label="text.share.copy" :title="text.share.copy" @click="copyLink"><AppIcon name="link" /></button></li>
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
.account-message { display: flex; align-items: center; gap: 4px; color: var(--theme-text-secondary); }
.account-commercial { display: grid; gap: 6px; margin: 0 0 8px; }
.account-commercial dt { font-weight: 700; }
.account-commercial dd { margin: 0; }
.account-commercial-more { color: var(--theme-brand-primary); }
.account-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.account-share { padding-top: 8px; border-top: 1px solid var(--theme-border); }
.account-share ul { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0; padding: 0; list-style: none; }
/* White in every theme: the logos are not recoloured, and some are black. */
.account-share :is(a, button) { display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border: 1px solid var(--theme-border); border-radius: 6px; background: #fff; }
.account-share button { background: var(--theme-btn-secondary-bg); color: var(--theme-text-primary); font-size: 16px; cursor: pointer; }
.account-share :is(a, button):hover { border-color: var(--theme-brand-primary); }
.account-share img { width: 24px; height: 24px; object-fit: contain; }
</style>
