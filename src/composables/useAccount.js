// Signing in and the licence for companies (docs/account/PLAN.ja.md). The app works the same without it: nothing here is
// loaded or asked before someone presses "Sign in", or has signed in on this browser before.
import { ref, shallowRef } from 'vue';
import { createCalls } from '../services/account/calls.js';
import { problemName } from '../services/account/problems.js';

const SERVER = import.meta.env?.DEV ? '/__license?action=' : 'https://api.emuyn.net/rstats/license.php?action=';
const HINT = 'rStatsStudioSignedIn'; // someone is signed in on this browser: worth loading Firebase at the start
const hint = {
  get: () => { try { return localStorage.getItem(HINT) === '1'; } catch { return false; } },
  set: (on) => { try { if (on) localStorage.setItem(HINT, '1'); else localStorage.removeItem(HINT); } catch { /* not available */ } },
};

/** @param language () => the language of the app @param loadAuth, server, fetch replaced by the tests */
export function useAccount({ language, loadAuth = () => import('../services/account/auth.js'), server = SERVER, fetch }) {
  const user = shallowRef(null); // { email, verified }
  const account = shallowRef(null); // the server's answer
  const failed = ref(false);
  const starting = ref(false);
  const busy = ref(''); // the action under way
  const problem = ref('');
  const note = ref('');
  const page = ref(''); // of the dialog: '' (closed), 'signIn', 'register', 'reset', 'verify'
  let auth = null;
  let loading = null;
  let turn = 0;

  const call = createCalls(server, () => auth?.token() ?? '', fetch ? { fetch } : undefined);
  // The server writes its mails in these two languages.
  const lang = () => (language() === 'ja' ? 'ja' : 'en');

  async function readAccount() {
    const mine = ++turn;
    account.value = null;
    failed.value = false;
    try {
      const answer = await call('account').catch(async (error) => {
        if (error.message !== 'sign-in') throw error;
        await auth.token(true); // the proof was from before the address was confirmed
        return call('account');
      });
      if (mine === turn) account.value = answer;
    } catch (error) {
      if (mine !== turn) return;
      failed.value = true;
      console.warn('The licence could not be checked.', error);
    }
  }
  function changed(found) {
    turn += 1; // an answer still on its way is about someone else
    user.value = found;
    account.value = null;
    failed.value = false;
    hint.set(Boolean(found));
    if (!found) { if (page.value === 'verify') turnTo('signIn'); return; }
    if (!found.verified) { if (page.value) turnTo('verify'); return; }
    close();
    void readAccount();
  }
  /** Loads Firebase, once; resolves when it knows who is signed in. A failure may be tried again. */
  function ready() {
    loading ??= (async () => {
      const { createAuth } = await loadAuth();
      await new Promise((resolve) => { auth = createAuth((found) => { changed(found); resolve(); }); });
    })().catch((error) => { loading = null; auth = null; console.warn(error); throw new Error('network'); });
    return loading;
  }

  async function attempt(name, action) {
    if (busy.value) return;
    busy.value = name;
    problem.value = '';
    try { await action(); } catch (error) {
      problem.value = problemName(error);
      if (problem.value === 'server') console.warn(error);
    } finally { busy.value = ''; }
  }
  function turnTo(name) {
    page.value = name;
    problem.value = '';
    note.value = '';
  }
  function close() { turnTo(''); }

  const checkMail = async () => { const found = await auth.check(); if (found.verified) changed(found); return found.verified; };
  const actions = {
    // Loaded before the button for Google is pressed: a window opened too long after the press is blocked. The dialog can be
    // used meanwhile; what needs Firebase waits for it.
    signIn: async () => {
      turnTo('signIn');
      try { await ready(); } catch (error) { if (page.value && !busy.value) problem.value = problemName(error); }
    },
    verify: () => { turnTo('verify'); },
    retry: () => attempt('retry', async () => { if (user.value) await readAccount(); else await start(true); }),
    signOut: () => attempt('signOut', () => auth.signOut()),
    google: () => attempt('google', async () => { await ready(); await auth.google(); }),
    submit: ({ email, password }) => attempt('submit', async () => {
      const address = email.trim();
      note.value = '';
      if (page.value === 'reset') {
        await call('mail/reset', { email: address, lang: lang() });
        if (!page.value) return; // closed meanwhile
        turnTo('signIn');
        note.value = 'resetSent'; // the same whether the address is registered or not
        return;
      }
      const register = page.value === 'register';
      await ready();
      if (!register) { await auth.signIn(address, password); return; }
      await auth.register(address, password);
      if (page.value) turnTo('verify');
      await call('mail/verify', { lang: lang() });
    }),
    confirmed: () => attempt('confirmed', async () => { note.value = ''; if (!await checkMail()) throw new Error('unverified'); }),
    resend: () => attempt('resend', async () => { note.value = ''; await call('mail/verify', { lang: lang() }); note.value = 'verifySent'; }),
  };

  /** At the start of the app: only for someone who has signed in here before. */
  async function start(again = false) {
    if (!again && !hint.get()) return;
    starting.value = true;
    failed.value = false;
    try {
      await ready();
      // The address may have been confirmed since, in another window.
      if (user.value && !user.value.verified) await checkMail().catch(() => {});
    } catch { failed.value = true; } finally { starting.value = false; }
  }

  return { user, account, failed, starting, busy, problem, note, page, start, turnTo, close, ...actions };
}
