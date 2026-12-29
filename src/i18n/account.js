// The account area at the bottom of the Research Notebook (components/AccountPanel.vue). Not in the published app yet:
// the other six languages follow before it is (docs/account/PLAN.ja.md §6); until then they show English.
const TEXTS = {
  en: {
    label: 'Licence for companies',
    kinds: {
      signedOut: 'Use for a company needs a licence. Personal and non-profit use is free.',
      unverified: 'Open the link in the confirmation email.',
      loading: 'Checking your licence…',
      none: 'No licence for company use.',
      renews: 'Licensed. Renews automatically on {date}.',
      ends: 'Licensed until {date}. It does not renew.',
      problem: 'The renewal payment failed. Please check your card.',
      expired: 'Your licence ended on {date}.',
      failed: 'Your licence could not be checked. You can go on using the app.',
    },
    actions: { signIn: 'Sign in', verify: 'Continue', retry: 'Try again', buy: 'Buy (US$10 a year + tax)', manage: 'Manage licence', signOut: 'Sign out' },
  },
  ja: {
    label: '企業利用の契約',
    kinds: {
      signedOut: '会社での利用には契約が要ります。個人と非営利は無料です。',
      unverified: '確認のメールを開いて、リンクを押してください。',
      loading: '契約を確かめています…',
      none: '企業利用の契約はありません。',
      renews: '契約中: {date}に自動更新',
      ends: '契約中: {date}まで (自動更新なし)',
      problem: '自動更新の支払いができませんでした。カードを確かめてください。',
      expired: '契約は{date}に終わりました。',
      failed: '契約を確かめられませんでした。アプリはそのまま使えます。',
    },
    actions: { signIn: 'ログイン', verify: '続ける', retry: 'もう一度', buy: '購入 (年 10 米ドル + 税)', manage: '契約の管理', signOut: 'ログアウト' },
  },
};

export const accountText = (locale) => TEXTS[locale] ?? TEXTS.en;
