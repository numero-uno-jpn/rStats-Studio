// The links to the pages about the licence for commercial use (scripts/account-pages.js). They are in Japanese and English;
// the names of the links are in the language of the app.
const PAGES = ['pricing', 'terms', 'commerce', 'privacy'];
export const ACCOUNT_PAGE_NAMES = {
  en: ['Pricing and license', 'Terms of use', 'Disclosure under Japanese commercial law', 'Privacy policy'],
  ja: ['料金とライセンス', '利用規約', '特定商取引法に基づく表示', 'プライバシーポリシー'],
  zh: ['价格与许可（英文）', '使用条款（英文）', '基于日本特定商业交易法的公示（英文）', '隐私政策（英文）'],
  ko: ['요금 및 라이선스 (영어)', '이용 약관 (영어)', '일본 특정상거래법에 따른 표시 (영어)', '개인정보 처리방침 (영어)'],
  es: ['Precio y licencia (en inglés)', 'Condiciones de uso (en inglés)', 'Información según la ley comercial japonesa (en inglés)', 'Política de privacidad (en inglés)'],
  de: ['Preis und Lizenz (Englisch)', 'Nutzungsbedingungen (Englisch)', 'Angaben nach japanischem Handelsrecht (Englisch)', 'Datenschutzerklärung (Englisch)'],
  fr: ['Tarif et licence (en anglais)', 'Conditions d’utilisation (en anglais)', 'Mentions exigées par la loi commerciale japonaise (en anglais)', 'Politique de confidentialité (en anglais)'],
  'pt-BR': ['Preço e licença (em inglês)', 'Termos de uso (em inglês)', 'Informações conforme a lei comercial japonesa (em inglês)', 'Política de privacidade (em inglês)'],
};

/** [{ page, name, href }] of the pages asked for. */
export function accountPageLinks(locale, pages = PAGES) {
  const names = ACCOUNT_PAGE_NAMES[locale] ?? ACCOUNT_PAGE_NAMES.en;
  return pages.map((page) => ({ page, name: names[PAGES.indexOf(page)], href: `/${locale === 'ja' ? 'ja' : 'en'}/${page}.html` }));
}
