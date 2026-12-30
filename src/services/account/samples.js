// The states of the account area with made-up answers, to look at them on the development server. Not in the built app.
const until = Date.UTC(2027, 11, 30, 3);
const user = { email: 'name@example.com', verified: true };
const account = (values) => ({ user, account: { state: 'none', until: null, renews: false, problem: false, hasBilling: true, ...values } });

/** What the states are called in the choice of the development server. */
export const SAMPLE_NAMES = {
  signedOut: 'ログインしていない', unverified: 'メール未確認', loading: '確認中', none: '契約なし', renews: '有料契約中 (自動更新)',
  ends: '有料契約中 (自動更新なし)', problem: '支払いの失敗', expired: '契約の期限切れ', failed: '確認できない',
};
export const ACCOUNT_SAMPLES = {
  signedOut: {},
  unverified: { user: { ...user, verified: false } },
  loading: { user },
  none: account({ hasBilling: false }),
  renews: account({ state: 'paid', until, renews: true }),
  ends: account({ state: 'paid', until }),
  problem: account({ state: 'paid', until, renews: true, problem: true }),
  expired: account({ state: 'expired', until }),
  failed: { user, failed: true },
};
