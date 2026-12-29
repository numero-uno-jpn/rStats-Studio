// What the account area at the bottom of the Research Notebook says and offers (docs/account/PLAN.ja.md §2).
// The texts are in i18n/account.js, by `kind`.

/**
 * @param user null, or `{ email, verified }` of the person signed in
 * @param account the server's answer: `{ state: 'none' | 'paid' | 'expired', until, renews, problem, hasBilling }`, or null
 * @param failed the server could not be asked
 * @param starting someone has signed in here before, and it is not known yet who
 * @returns `{ kind, until, actions }`: the actions in the order of the buttons
 */
export function accountView({ user = null, account = null, failed = false, starting = false } = {}) {
  if (!user && starting) return { kind: 'loading', until: null, actions: [] };
  if (!user && failed) return { kind: 'failed', until: null, actions: ['retry'] };
  if (!user) return { kind: 'signedOut', until: null, actions: ['signIn'] };
  if (!user.verified) return { kind: 'unverified', until: null, actions: ['verify', 'signOut'] };
  if (failed) return { kind: 'failed', until: null, actions: ['retry', 'signOut'] };
  if (!account) return { kind: 'loading', until: null, actions: [] };
  const manage = account.hasBilling ? ['manage'] : [];
  // Closing the account comes last, and only opens a page that explains it.
  const out = ['signOut', 'leave'];
  // A failed payment comes first: the server refuses a second purchase, and the card is mended under "manage".
  if (account.problem) return { kind: 'problem', until: account.until, actions: [...manage, ...out] };
  if (account.state === 'paid' && account.renews) return { kind: 'renews', until: account.until, actions: [...manage, ...out] };
  if (account.state === 'paid') return { kind: 'ends', until: account.until, actions: ['buy', ...manage, ...out] };
  if (account.state === 'expired') return { kind: 'expired', until: account.until, actions: ['buy', ...manage, ...out] };
  return { kind: 'none', until: null, actions: ['buy', ...manage, ...out] };
}
