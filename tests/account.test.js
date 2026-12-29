import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { accountText } from '../src/i18n/account.js';
import { ACCOUNT_SAMPLES } from '../src/services/account/samples.js';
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
    for (const locale of ['en', 'ja']) {
      const { kinds, actions: labels } = accountText(locale);
      assert.ok(kinds[kind], `${locale} ${kind}`);
      for (const action of actions) assert.ok(labels[action], `${locale} ${action}`);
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
