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

/**
 * An empty tab for a page of Stripe, or null when the browser blocks it. It starts with a copy of this tab's sessionStorage,
 * from which Studio would open a second copy of the work when Stripe leads back to it (useTabState.js): emptied.
 */
function newTab(text) {
  const tab = window.open('', '_blank');
  if (!tab) return null;
  try {
    tab.sessionStorage.clear();
    tab.opener = null;
    tab.document.title = 'rStats Studio';
    tab.document.body.textContent = text;
  } catch (error) { console.warn(error); }
  return tab;
}
const LINK_LIFE = 4 * 60 * 1000; // the pages of Stripe do not wait long for being opened
const pause = (time) => new Promise((resolve) => { setTimeout(resolve, time); });

/**
 * @param language () => the language of the app @param opening () => what the new tab says until the page of Stripe is there
 * @param left () => what follows when the account was closed
 * @param loadAuth, server, fetch, openTab, wait, now replaced by the tests
 */
export function useAccount({ language, opening = () => '', left = () => {}, loadAuth = () => import('../services/account/auth.js'), server = SERVER, fetch, openTab = newTab, wait = pause, now = () => Date.now() }) {
  const user = shallowRef(null); // { email, verified }
  const account = shallowRef(null); // the server's answer
  const failed = ref(false);
  const starting = ref(false);
  const busy = ref(''); // the action under way
  const problem = ref('');
  const note = ref('');
  const page = ref(''); // of the dialog: '' (closed), 'signIn', 'register', 'reset', 'verify', 'buy', 'link', 'leave'
  const link = ref(''); // the page of Stripe, when the browser did not let us open a tab for it
  let linkFrom = null; // how to get the link again, and when it was given
  let away = false; // a page of Stripe was opened: the licence may be another one on coming back
  let auth = null;
  let loading = null;
  let turn = 0;
  let reading = null;

  const call = createCalls(server, () => auth?.token() ?? '', fetch ? { fetch } : undefined);
  // The server writes its mails in these two languages.
  const lang = () => (language() === 'ja' ? 'ja' : 'en');

  /** `quiet`: what is shown stays until the answer is there, and if there is none. */
  async function readAccount(quiet = false) {
    const mine = ++turn;
    if (!quiet) account.value = null;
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
      // Not even a new proof is good: the account was closed elsewhere.
      if (error.message === 'sign-in') { await auth.signOut(); return; }
      failed.value = !account.value;
      console.warn('The licence could not be checked.', error);
    }
  }
  function changed(found) {
    turn += 1; // an answer still on its way is about someone else
    user.value = found;
    account.value = null;
    failed.value = false;
    hint.set(Boolean(found));
    if (!found) {
      const buying = ['buy', 'link'].includes(page.value);
      if (buying || page.value === 'verify') turnTo('signIn');
      if (buying) problem.value = 'sign-in';
      if (page.value === 'leave') close();
      return;
    }
    away = false;
    if (!found.verified) { if (page.value) turnTo('verify'); return; }
    close();
    reading = readAccount();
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
  function close() { turnTo(''); link.value = ''; }

  /** A page of Stripe, in a tab of its own: the work stays open here. Called right in the press, or the tab is blocked. */
  function visit(name, action) {
    if (busy.value) return undefined;
    const tab = openTab(opening());
    return attempt(name, async () => {
      try {
        const { url } = await call(action);
        if (!/^https:/.test(url ?? '')) throw new Error('server');
        away = true;
        if (tab && !tab.closed) { close(); tab.location.replace(url); } else { turnTo('link'); link.value = url; linkFrom = { name, action, at: now() }; }
      } catch (error) {
        tab?.close();
        // The licence is not what this window shows: bought or ended elsewhere.
        if (['already-paid', 'no-billing'].includes(error.message)) void readAccount(true);
        if (error.message === 'sign-in') await readAccount(true); // signs out when the account is gone
        throw error;
      }
    });
  }
  /** The link was pressed. True: it may be too old, and another one is being got instead of following it. */
  function linkPressed() {
    if (now() - linkFrom.at < LINK_LIFE) { close(); return false; }
    const { name, action } = linkFrom;
    void visit(name, action)?.then(() => { if (page.value === 'link' && !problem.value) note.value = 'newLink'; });
    return true;
  }
  /** Back in this window. */
  function returned() { if (away && user.value?.verified && !busy.value) void readAccount(true); }

  const checkMail = async () => { const found = await auth.check(); if (found.verified) changed(found); return found.verified; };
  const actions = {
    // Loaded before the button for Google is pressed: a window opened too long after the press is blocked. The dialog can be
    // used meanwhile; what needs Firebase waits for it.
    signIn: async () => {
      turnTo('signIn');
      try { await ready(); } catch (error) { if (page.value && !busy.value) problem.value = problemName(error); }
    },
    verify: () => { turnTo('verify'); },
    buy: () => { turnTo('buy'); },
    pay: () => visit('pay', 'checkout'),
    manage: () => visit('manage', 'portal'),
    retry: () => attempt('retry', async () => { if (user.value) await readAccount(); else await start(true); }),
    signOut: () => attempt('signOut', () => auth.signOut()),
    leave: () => { turnTo('leave'); },
    /** Closes the account, for the Excel add-in, too. It cannot be undone. */
    leaveNow: () => attempt('leaveNow', async () => {
      try { await call('leave'); } catch (error) {
        if (error.message !== 'sign-in') throw error;
        await readAccount(true); // signs out when the account is gone: an answer was lost, or it was closed elsewhere
        if (user.value) throw error;
      }
      if (user.value) await auth.signOut();
      left();
    }),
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

  /** After paying: Stripe may tell the server a little later. */
  async function awaitLicence() {
    await reading;
    // `renews`, too: someone may have bought again while an ended licence still runs.
    const known = () => account.value?.state === 'paid' && account.value.renews;
    for (let i = 0; i < 5 && user.value && !failed.value && !known(); i += 1) {
      await wait(3000);
      await readAccount(true);
    }
  }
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

  return { user, account, failed, starting, busy, problem, note, page, link, start, awaitLicence, linkPressed, returned, turnTo, close, ...actions };
}
