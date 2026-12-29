// The names of the texts (i18n/account.js, `problems`) for the errors of Firebase and of the server.
const NAMES = {
  'too-many': 'many', email: 'email', network: 'network', 'sign-in': 'sign-in', unverified: 'unverified', 'already-paid': 'already-paid', 'no-billing': 'no-billing', 'not-on-sale': 'not-on-sale',
  'auth/popup-blocked': 'popup', 'auth/invalid-email': 'email', 'auth/missing-email': 'email',
  'auth/invalid-credential': 'wrong', 'auth/wrong-password': 'wrong', 'auth/user-not-found': 'wrong', 'auth/user-disabled': 'wrong',
  'auth/email-already-in-use': 'used', 'auth/weak-password': 'weak', 'auth/password-does-not-meet-requirements': 'weak',
  'auth/user-token-expired': 'sign-in', 'auth/too-many-requests': 'many', 'auth/network-request-failed': 'network',
};
const CHANGED_THEIR_MIND = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];

/** The name of the text, or '' when there is nothing to say. */
export function problemName(error) {
  if (CHANGED_THEIR_MIND.includes(error?.code)) return '';
  return NAMES[error?.code ?? error?.message] ?? 'server';
}
