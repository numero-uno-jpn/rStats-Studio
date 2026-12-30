import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { ACCOUNT_ABOUT, ACCOUNT_LICENSE } from '../src/i18n/account-about.js';
import { ACCOUNT_TEXTS, accountText } from '../src/i18n/account.js';
import { ACCOUNT_SAMPLES } from '../src/services/account/samples.js';
import { useAccount } from '../src/composables/useAccount.js';
import { createCalls } from '../src/services/account/calls.js';
import { problemName } from '../src/services/account/problems.js';
import { APP_ADDRESS, offersSharing, shareLinks } from '../src/services/account/share.js';
import { accountView } from '../src/services/account/status.js';

const user = { email: 'a@example.com', verified: true };
const view = (account) => accountView({ user, account: { state: 'none', until: 1, renews: false, problem: false, hasBilling: true, ...account } });

test('each state has its message and its buttons', () => {
  const expected = {
    signedOut: ['signIn'], unverified: ['verify', 'signOut'], loading: [], none: ['buy', 'signOut'], renews: ['manage', 'signOut'],
    ends: ['buy', 'manage', 'signOut'], problem: ['manage', 'signOut'], expired: ['buy', 'manage', 'signOut'], failed: ['retry', 'signOut'],
  };
  assert.deepEqual(Object.keys(ACCOUNT_SAMPLES).sort(), Object.keys(expected).sort());
  for (const [name, sample] of Object.entries(ACCOUNT_SAMPLES)) {
    const { kind, actions } = accountView(sample);
    assert.equal(kind, name);
    assert.deepEqual(actions, expected[name], name);
    for (const locale of Object.keys(ACCOUNT_TEXTS)) {
      const { kinds, actions: labels } = accountText(locale);
      assert.ok(kinds[kind], `${locale} ${kind}`);
      for (const action of [...actions, 'leave']) assert.ok(labels[action], `${locale} ${action}`);
    }
  }
});

test('a failed payment offers no second purchase, whatever the state', () => {
  for (const state of ['paid', 'expired']) assert.deepEqual(view({ state, problem: true }), { kind: 'problem', until: 1, actions: ['manage', 'signOut'] });
});

test('"manage" is only offered to someone who has bought before', () => {
  for (const state of ['none', 'paid', 'expired']) assert.ok(!view({ state, hasBilling: false }).actions.includes('manage'), state);
});

test('the account area is not in the published app yet', () => {
  assert.match(readFileSync(new URL('../.env', import.meta.url), 'utf8'), /^VITE_ACCOUNT=0$/m);
});

test('while it is not known who is signed in, nobody is asked to sign in', () => {
  assert.deepEqual(accountView({ starting: true }), { kind: 'loading', until: null, actions: [] });
  assert.deepEqual(accountView({ failed: true }).actions, ['retry']);
});

const same = (a, b, path) => {
  assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort(), path);
  for (const key of Object.keys(a)) if (typeof a[key] === 'object') same(a[key], b[key], `${path}.${key}`); else assert.ok(a[key] && b[key], `${path}.${key}`);
};
const flat = (value) => (typeof value === 'object' ? Object.values(value).flatMap(flat) : [value]);
test('the texts are complete in the eight languages, with the same places to fill in', () => {
  assert.deepEqual(Object.keys(ACCOUNT_TEXTS).sort(), ['de', 'en', 'es', 'fr', 'ja', 'ko', 'pt-BR', 'zh']);
  const places = (texts) => flat(texts).map((text) => (text.match(/[{][a-z]+[}]/g) ?? []).join());
  for (const [locale, texts] of Object.entries(ACCOUNT_TEXTS)) {
    same(ACCOUNT_TEXTS.en, texts, locale);
    assert.deepEqual(places(texts), places(ACCOUNT_TEXTS.en), locale);
    // The buttons are called by their names.
    assert.ok(texts.problems['already-paid'].includes(texts.actions.manage), locale);
    assert.ok(texts.problems.wrong.includes(texts.dialog.google), locale);
    assert.ok(texts.dialog.verify.includes(texts.dialog.confirmed), locale);
    // The conditions of the purchase: the same numbers everywhere.
    assert.match(texts.dialog.price, /10/, locale);
    assert.match(texts.dialog.terms[2], /14/, locale);
    assert.match(texts.dialog.early, /2/, locale);
    // Closing the account: the refund has the same days, the add-in is named, and the other way is called by its name.
    assert.match(texts.dialog.leave.points[1], /14/, locale);
    assert.ok(texts.dialog.leave.points[2].includes('rStats Add-in for Excel'), locale);
    assert.ok(texts.dialog.leave.instead.includes(texts.actions.manage), locale);
  }
});

test('every error has a text', () => {
  for (const [error, name] of [
    [{ code: 'auth/wrong-password' }, 'wrong'], [{ code: 'auth/popup-blocked' }, 'popup'], [{ code: 'auth/popup-closed-by-user' }, ''],
    [new Error('too-many'), 'many'], [new Error('network'), 'network'], [new Error('origin'), 'server'], [{ code: 'auth/unheard-of' }, 'server'],
  ]) { assert.equal(problemName(error), name); assert.ok(!name || accountText('en').problems[name], name); }
});

test('the server always learns the product, and only what is meant for it', async () => {
  let sent;
  const call = createCalls('https://server/?action=', async () => 'proof', { fetch: async (url, options) => { sent = { url, ...options }; return { ok: true, json: async () => ({ fine: 1 }) }; } });
  assert.deepEqual(await call('mail/verify', { lang: 'ja', product: 'sheets' }), { fine: 1 });
  assert.equal(sent.url, 'https://server/?action=mail%2Fverify');
  assert.deepEqual(sent.headers, { 'content-type': 'application/json' });
  assert.deepEqual(JSON.parse(sent.body), { lang: 'ja', product: 'studio', idToken: 'proof' });
  await assert.rejects(createCalls('', () => '', { fetch: async () => ({ ok: false, json: async () => ({ error: 'too-many' }) }) })('account'), /^Error: too-many$/);
  await assert.rejects(createCalls('', () => '', { fetch: async () => { throw new TypeError('x'); } })('account'), /^Error: network$/);
});

/** Firebase and the server, made up. */
function setUp({ people = {}, answers = {}, language = 'ja', now = null, blocked = false, clock = Date.now, gone = () => false, left = () => {} } = {}) {
  const tabs = [];
  const openTab = () => { if (blocked) return null; const tab = { closed: false, at: '', location: { replace: (url) => { tab.at = url; } }, close: () => { tab.closed = true; } }; tabs.push(tab); return tab; };
  const asked = [];
  let loads = 0;
  let current = now;
  const later = () => new Promise((resolve) => { setTimeout(resolve, 0); });
  const loadAuth = async () => {
    loads += 1;
    return {
      createAuth(onUser) {
        const become = (found) => { current = found; onUser(found && { ...found }); };
        setTimeout(() => become(current), 0);
        return {
          google: async () => become({ email: 'g@example.com', verified: true }),
          signIn: async (email, password) => { if (people[email]?.password !== password) throw Object.assign(new Error('no'), { code: 'auth/invalid-credential' }); become({ email, verified: people[email].verified }); },
          register: async (email) => become({ email, verified: false }),
          check: async () => { current = { ...current, verified: Boolean(people[current.email]?.verified) }; return { ...current }; },
          token: async (fresh) => { if (fresh && gone()) { become(null); throw Object.assign(new Error('gone'), { code: 'auth/user-token-expired' }); } return `${current?.email ?? ''}${fresh ? '!' : ''}`; },
          signOut: async () => become(null),
        };
      },
    };
  };
  const fetch = async (url, { body }) => {
    const action = decodeURIComponent(url);
    asked.push([action, JSON.parse(body)]);
    const answer = answers[action] ?? {};
    const found = typeof answer === 'function' ? await answer(asked.length) : answer;
    return { ok: !found.error, json: async () => found };
  };
  return { it: useAccount({ language: () => language, left, loadAuth, server: '', fetch, openTab, wait: async () => {}, now: clock }), tabs, asked, later, loads: () => loads, people };
}
const settle = async (later) => { for (let i = 0; i < 5; i += 1) await later(); };

test('nothing is loaded or asked before someone signs in', async () => {
  const { it, asked, loads } = setUp();
  await it.start();
  assert.deepEqual([loads(), asked.length, it.user.value], [0, 0, null]);
});

test('signing in closes the dialog and reads the licence', async () => {
  const { it, asked, later } = setUp({ people: { 'a@example.com': { password: 'right', verified: true } }, answers: { account: { state: 'none' } } });
  await it.signIn();
  assert.equal(it.page.value, 'signIn');
  await it.submit({ email: ' a@example.com ', password: 'wrong' });
  assert.deepEqual([it.problem.value, it.page.value, it.busy.value], ['wrong', 'signIn', '']);
  await it.submit({ email: ' a@example.com ', password: 'right' });
  await settle(later);
  assert.deepEqual([it.page.value, it.problem.value, it.account.value], ['', '', { state: 'none' }]);
  assert.deepEqual(asked.map(([action]) => action), ['account']);
  await it.signOut();
  assert.deepEqual([it.user.value, it.account.value], [null, null]);
});

test('a new account waits until the address is confirmed', async () => {
  const { it, asked, later, people } = setUp({ people: {}, answers: { account: { state: 'none' } } });
  await it.signIn();
  it.turnTo('register');
  await it.submit({ email: 'new@example.com', password: 'long enough' });
  assert.deepEqual([it.page.value, asked.map(([action, body]) => [action, body.lang])], ['verify', [['mail/verify', 'ja']]]);
  await it.confirmed();
  assert.deepEqual([it.problem.value, it.page.value], ['unverified', 'verify']);
  await it.resend();
  assert.deepEqual([it.problem.value, it.note.value], ['', 'verifySent']);
  people['new@example.com'] = { verified: true };
  await it.confirmed();
  await settle(later);
  assert.deepEqual([it.page.value, it.user.value.verified, it.account.value], ['', true, { state: 'none' }]);
});

test('a new password: the same answer for every address, and English mail for the other languages', async () => {
  const { it, asked } = setUp({ language: 'de' });
  await it.signIn();
  it.turnTo('reset');
  await it.submit({ email: 'x@example.com', password: '' });
  assert.deepEqual([it.page.value, it.note.value], ['signIn', 'resetSent']);
  assert.deepEqual(asked, [['mail/reset', { email: 'x@example.com', lang: 'en', product: 'studio', idToken: '' }]]);
});

test('an old proof is renewed once; a server that cannot be reached can be asked again', async () => {
  let works = false;
  const { it, asked, later } = setUp({ answers: { account: (count) => (count === 1 ? { error: 'sign-in' } : works ? { state: 'paid' } : { error: 'server' }) } });
  await it.signIn();
  await it.google();
  await settle(later);
  assert.deepEqual([asked.length, it.failed.value, it.account.value], [2, true, null]);
  works = true;
  await it.retry();
  assert.deepEqual([it.failed.value, it.account.value], [false, { state: 'paid' }]);
});

test('an answer that comes after signing out is not shown', async () => {
  let give;
  const { it, later } = setUp({ answers: { account: () => new Promise((resolve) => { give = resolve; }) } });
  await it.signIn();
  await it.google();
  await settle(later);
  await it.signOut();
  give({ state: 'paid' });
  await settle(later);
  assert.deepEqual([it.user.value, it.account.value, it.failed.value], [null, null, false]);
});

const bought = { state: 'paid', renews: true, hasBilling: true };
async function signedIn(options) {
  const all = setUp(options);
  await all.it.signIn();
  await all.it.google();
  await settle(all.later);
  return all;
}

test('buying: a tab opened in the press goes to Stripe, and the licence is read again on coming back', async () => {
  let account = { state: 'none' };
  const { it, tabs, asked, later } = await signedIn({ answers: { account: () => account, checkout: { url: 'https://checkout.stripe.com/x' } } });
  it.returned();
  await settle(later);
  assert.equal(asked.length, 1); // nothing was bought: not asked again
  it.buy();
  assert.equal(it.page.value, 'buy');
  const paying = it.pay();
  assert.equal(tabs.length, 1); // before any answer
  await paying;
  assert.deepEqual([tabs[0].at, tabs[0].closed, it.page.value], ['https://checkout.stripe.com/x', false, '']);
  account = bought;
  it.returned();
  assert.deepEqual(it.account.value, { state: 'none' }); // nothing flickers meanwhile
  await settle(later);
  assert.deepEqual(it.account.value, bought);
});

test('a blocked tab: a link instead', async () => {
  const { it } = await signedIn({ blocked: true, answers: { account: bought, portal: { url: 'https://billing.stripe.com/x' } } });
  await it.manage();
  assert.deepEqual([it.page.value, it.link.value, it.problem.value], ['link', 'https://billing.stripe.com/x', '']);
  it.close();
  assert.deepEqual([it.page.value, it.link.value], ['', '']);
});

test('no page of Stripe: the empty tab closes, and the reason shows', async () => {
  for (const [answer, name] of [[{ error: 'already-paid' }, 'already-paid'], [{ error: 'server' }, 'server'], [{ url: 'javascript:alert(1)' }, 'server']]) {
    const { it, tabs } = await signedIn({ answers: { account: { state: 'none' }, checkout: answer } });
    it.buy();
    await it.pay();
    assert.deepEqual([tabs[0].closed, tabs[0].at, it.problem.value, it.page.value], [true, '', name, 'buy']);
    assert.ok(accountText('en').problems[name]);
  }
});

test('after paying, the licence is asked for until it is there, not for ever', async () => {
  let count = 0;
  const { it } = await signedIn({ answers: { account: () => { count += 1; return count < 4 ? { state: 'none' } : bought; } } });
  await it.awaitLicence();
  assert.deepEqual([count, it.account.value], [4, bought]);
  count = -100;
  const never = await signedIn({ answers: { account: { state: 'none' } } });
  await never.it.awaitLicence();
  assert.equal(never.asked.length, 6);
});

test('Settings > About tells the price of commercial use and the place, in the eight languages', () => {
  assert.deepEqual(Object.keys(ACCOUNT_ABOUT).sort(), Object.keys(ACCOUNT_TEXTS).sort());
  assert.deepEqual(Object.keys(ACCOUNT_LICENSE).sort(), Object.keys(ACCOUNT_TEXTS).sort());
  for (const [locale, text] of Object.entries(ACCOUNT_ABOUT)) assert.match(text, /10.*[{]notebook[}].*EMUYN LLC$/, locale);
});

test('a link that is too old is not followed: a new one is got', async () => {
  let time = 0;
  let count = 0;
  const { it, later } = await signedIn({ blocked: true, clock: () => time, answers: { account: { state: 'none' }, checkout: () => { count += 1; return { url: `https://checkout.stripe.com/${count}` }; } } });
  it.buy();
  await it.pay();
  time = 5 * 60 * 1000;
  assert.equal(it.linkPressed(), true);
  await settle(later);
  assert.deepEqual([it.page.value, it.link.value, it.note.value], ['link', 'https://checkout.stripe.com/2', 'newLink']);
  time += 1000;
  assert.equal(it.linkPressed(), false);
  assert.equal(it.page.value, '');
});

test('an account closed elsewhere: signed out here, too', async () => {
  // Firebase notices it with the new proof, or only our server knows.
  for (const firebaseKnows of [true, false]) {
    let gone = false;
    const answer = (found) => () => (gone ? { error: 'sign-in' } : found);
    const { it, tabs, later } = await signedIn({ gone: () => gone && firebaseKnows, answers: { account: answer(bought), checkout: answer({}), portal: answer({}) } });
    gone = true;
    it.buy();
    await it.pay();
    await settle(later);
    assert.deepEqual([it.user.value, it.account.value, it.page.value, it.problem.value, tabs[0].closed], [null, null, 'signIn', 'sign-in', true]);
  }
});

test('closing the account: explained first, then signed out, and said once', async () => {
  let times = 0;
  const { it, asked, later } = await signedIn({ left: () => { times += 1; }, answers: { account: bought, leave: {} } });
  it.leave();
  assert.equal(it.page.value, 'leave');
  assert.deepEqual(asked.map(([action]) => action), ['account']); // nothing yet
  await it.leaveNow();
  await settle(later);
  const [action, { product, idToken }] = asked.at(-1);
  assert.deepEqual([action, product, Boolean(idToken)], ['leave', 'studio', true]);
  assert.deepEqual([it.user.value, it.account.value, it.page.value, it.problem.value, times], [null, null, '', '', 1]);
});

test('closing the account fails: nothing changes, and the reason shows; an answer that was lost is not a failure the next time', async () => {
  let times = 0;
  let gone = false;
  const answer = (found) => () => (gone ? { error: 'sign-in' } : found);
  const { it, later } = await signedIn({ left: () => { times += 1; }, answers: { account: answer(bought), leave: answer({ error: 'server' }) } });
  it.leave();
  await it.leaveNow();
  assert.deepEqual([Boolean(it.user.value), it.page.value, it.problem.value, times], [true, 'leave', 'server', 0]);
  gone = true;
  await it.leaveNow();
  await settle(later);
  assert.deepEqual([it.user.value, it.page.value, it.problem.value, times], [null, '', '', 1]);
});

test('telling others about the app: the services of each language, with the address and nothing of the work', () => {
  const ids = (locale) => shareLinks(locale, 'text').map(({ id }) => id);
  assert.deepEqual(ids('ja'), ['line', 'x', 'facebook']);
  assert.deepEqual(ids('zh'), ['weibo', 'x', 'facebook', 'linkedin']);
  assert.deepEqual(ids('ko'), ['x', 'facebook']);
  for (const locale of Object.keys(ACCOUNT_TEXTS)) {
    const { text } = accountText(locale).share;
    for (const { id, href } of shareLinks(locale, text)) {
      assert.ok(['png', 'svg'].some((type) => existsSync(new URL(`../src/assets/share/${id}.${type}`, import.meta.url))), `the logo of ${id}`);
      const values = [...new URL(href).searchParams.values()].join(' ');
      assert.ok(href.startsWith('https://') && values.includes(APP_ADDRESS), `${locale} ${id}`);
      if (['x', 'weibo', 'whatsapp'].includes(id)) assert.ok(values.includes(text), `${locale} ${id}`);
    }
  }
});

test('telling others is not offered beside a licence, or while it is not known', () => {
  assert.deepEqual(Object.keys(ACCOUNT_SAMPLES).filter(offersSharing), ['signedOut', 'unverified', 'none', 'expired']);
});
