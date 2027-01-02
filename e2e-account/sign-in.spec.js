import { expect, test } from '@playwright/test';

const part = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

/** Firebase and the server of the licences, made up. Every request to another site is answered here or fails the test. */
async function fake(page, { verified = true, account = { email: 'a@example.com', state: 'none', until: null, renews: false, problem: false, hasBilling: false }, down = false } = {}) {
  const world = { verified, account, down, asked: [], others: [] };
  const proof = () => `${part({ alg: 'none' })}.${part({ sub: 'u1', user_id: 'u1', email: 'a@example.com', email_verified: world.verified, exp: Math.floor(Date.now() / 1000) + 3600, iat: Math.floor(Date.now() / 1000) })}.x`;
  const json = (route, body, status = 200) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
  await page.context().route((url) => /^https?:$/.test(url.protocol) && url.hostname !== '127.0.0.1', (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    const signedIn = () => json(route, { idToken: proof(), refreshToken: 'r', expiresIn: '3600', localId: 'u1', email: 'a@example.com' });
    if (url.pathname.endsWith('accounts:signInWithPassword')) {
      return request.postDataJSON().password === 'right password' ? signedIn() : json(route, { error: { code: 400, message: 'INVALID_LOGIN_CREDENTIALS' } }, 400);
    }
    if (url.pathname.endsWith('accounts:signUp')) return signedIn();
    if (url.pathname.endsWith('accounts:lookup')) return json(route, { users: [{ localId: 'u1', email: 'a@example.com', emailVerified: world.verified, providerUserInfo: [] }] });
    if (url.hostname === 'securetoken.googleapis.com') return json(route, { id_token: proof(), access_token: proof(), refresh_token: 'r', expires_in: '3600', token_type: 'Bearer', user_id: 'u1' });
    if (url.hostname === 'api.emuyn.net') {
      const action = url.searchParams.get('action');
      world.asked.push({ action, ...request.postDataJSON() });
      if (world.down) return route.abort();
      if (action === 'checkout' || action === 'portal') return json(route, { url: `https://${action}.stripe.com/x` });
      return json(route, action === 'account' ? world.account : {});
    }
    // The pages of Stripe lead back to Studio.
    if (url.hostname.endsWith('.stripe.com')) return route.fulfill({ contentType: 'text/html', body: `<a href="http://127.0.0.1:4175/${url.hostname.startsWith('checkout') ? '?paid=1' : ''}">back</a>` });
    world.others.push(request.url());
    return route.abort();
  });
  return world;
}
const panel = (page) => page.locator('.account-panel');
const dialog = (page) => page.locator('.account-dialog');
async function signIn(page, password = 'right password') {
  await panel(page).getByRole('button', { name: 'Sign in' }).click();
  await dialog(page).getByLabel('Email address').fill('a@example.com');
  await dialog(page).getByLabel('Password').fill(password);
  await dialog(page).getByRole('button', { name: 'Sign in', exact: true }).click();
}

test('nothing is contacted before signing in; then the licence shows, and stays after a reload', async ({ page }) => {
  const world = await fake(page);
  const requests = [];
  page.on('request', (request) => { if (/^https?:/.test(request.url()) && new URL(request.url()).hostname !== '127.0.0.1') requests.push(request.url()); });
  await page.goto('/');
  await expect(panel(page)).toHaveAttribute('data-account', 'signedOut');
  await page.waitForLoadState('networkidle');
  expect(requests).toEqual([]);

  await signIn(page, 'wrong password');
  await expect(dialog(page).getByRole('alert')).toContainText('incorrect');
  await dialog(page).getByLabel('Password').fill('right password');
  await dialog(page).getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(dialog(page)).toBeHidden();
  await expect(panel(page)).toHaveAttribute('data-account', 'none');
  await expect(panel(page)).toContainText('a@example.com');
  await expect(panel(page)).toBeFocused(); // the button that opened the dialog is gone
  expect(world.asked.map(({ action, product, idToken, ...rest }) => [action, product, Boolean(idToken), rest])).toEqual([['account', 'studio', true, {}]]);

  await page.reload();
  await expect(panel(page)).toHaveAttribute('data-account', 'none');
  await panel(page).getByRole('button', { name: 'Sign out' }).click();
  await expect(panel(page)).toHaveAttribute('data-account', 'signedOut');
  await page.reload();
  await expect(panel(page)).toHaveAttribute('data-account', 'signedOut');
  expect(world.others).toEqual([]);
});

test('a new account: the mail of our server, waiting, and going on once the address is confirmed', async ({ page }) => {
  const world = await fake(page, { verified: false });
  await page.goto('/?lang=en');
  await expect(panel(page)).toBeVisible();
  await expect(page).toHaveURL('/');
  await panel(page).getByRole('button', { name: 'Sign in' }).click();
  await dialog(page).getByRole('button', { name: 'New here? Create an account' }).click();
  await expect(dialog(page).getByLabel('Email address')).toBeFocused();
  await dialog(page).getByLabel('Email address').fill('a@example.com');
  await dialog(page).getByLabel('Password').fill('long enough');
  await dialog(page).getByRole('button', { name: 'Create account' }).click();
  await expect(dialog(page)).toContainText('We sent an email to a@example.com');
  await expect.poll(() => world.asked.map(({ action, lang }) => [action, lang])).toEqual([['mail/verify', 'en']]);
  await dialog(page).getByRole('button', { name: 'I have confirmed it' }).click();
  await expect(dialog(page).getByRole('alert')).toContainText('Not confirmed yet');
  await dialog(page).getByRole('button', { name: 'Close' }).click();
  await expect(panel(page)).toHaveAttribute('data-account', 'unverified');

  // Confirmed in another window: known after a reload.
  world.verified = true;
  await page.reload();
  await expect(panel(page)).toHaveAttribute('data-account', 'none');
});

test('the app goes on without the server', async ({ page }) => {
  await fake(page, { down: true });
  await page.goto('/');
  await signIn(page);
  await expect(panel(page)).toHaveAttribute('data-account', 'failed');
  await page.getByRole('tab', { name: 'Direct input' }).click();
  for (const [cell, value] of [['0:0', '12'], ['0:1', '5'], ['1:0', '3'], ['1:1', '14']]) await page.locator(`[data-cell="${cell}"]`).fill(value);
  await page.getByRole('button', { name: 'Keep in the analysis log' }).click();
  await expect(page.locator('.notebook-block')).toHaveCount(1);
});

test('the dialog keeps its height, and Escape closes it', async ({ page }) => {
  await fake(page);
  await page.goto('/');
  await panel(page).getByRole('button', { name: 'Sign in' }).click();
  await expect(dialog(page).getByRole('button', { name: 'Sign in with Google' })).toBeFocused();
  const height = (await dialog(page).boundingBox()).height;
  for (const name of ['Forgot your password?', 'New here? Create an account']) {
    await dialog(page).getByRole('button', { name }).click();
    expect((await dialog(page).boundingBox()).height).toBe(height);
  }
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await expect(panel(page).getByRole('button', { name: 'Sign in' })).toBeFocused();
});

test('buying: the work stays in this window, and the tab that comes back from Stripe has none of it', async ({ page, context }) => {
  const world = await fake(page);
  await page.goto('/');
  await signIn(page);
  await expect(panel(page)).toHaveAttribute('data-account', 'none');
  await page.getByRole('tab', { name: 'Direct input' }).click();
  for (const [cell, value] of [['0:0', '12'], ['0:1', '5'], ['1:0', '3'], ['1:1', '14']]) await page.locator(`[data-cell="${cell}"]`).fill(value);
  await page.getByRole('button', { name: 'Keep in the analysis log' }).click();
  await expect(page.locator('.notebook-block')).toHaveCount(1);
  await expect.poll(() => page.evaluate(() => sessionStorage.length)).toBeGreaterThan(0);

  await panel(page).getByRole('button', { name: 'Buy' }).click();
  for (const words of ['US$10 a year + tax', 'Renews automatically', 'Refunds', 'mainland China']) await expect(dialog(page)).toContainText(words);
  const [stripe] = await Promise.all([context.waitForEvent('page'), dialog(page).getByRole('button', { name: 'Go to payment' }).click()]);
  await stripe.waitForURL('https://checkout.stripe.com/x');
  await expect(dialog(page)).toBeHidden();

  world.account = { ...world.account, state: 'paid', until: Date.UTC(2027, 11, 30, 12), renews: true, hasBilling: true };
  await stripe.getByRole('link', { name: 'back' }).click();
  await expect(stripe.getByText('Thank you for your purchase.')).toBeVisible();
  await expect(stripe).toHaveURL('/');
  await expect(panel(stripe)).toHaveAttribute('data-account', 'renews');
  await expect(stripe.locator('.notebook-block')).toHaveCount(0);

  await expect(page.locator('.notebook-block')).toHaveCount(1);
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(panel(page)).toContainText('Renews automatically on December 30, 2027');
  const [portal] = await Promise.all([context.waitForEvent('page'), panel(page).getByRole('button', { name: 'Manage licence' }).click()]);
  await portal.waitForURL('https://portal.stripe.com/x');
  expect(world.asked.every(({ product }) => product === 'studio')).toBe(true);
  expect(world.others).toEqual([]);
});

test('a browser that blocks the tab: a link', async ({ page, context }) => {
  const world = await fake(page);
  await page.addInitScript(() => { window.open = () => null; });
  await page.goto('/');
  await signIn(page);
  await panel(page).getByRole('button', { name: 'Buy' }).click();
  await dialog(page).getByRole('button', { name: 'Go to payment' }).click();
  await expect(dialog(page).getByRole('link', { name: 'Open the page of Stripe' })).toHaveAttribute('href', 'https://checkout.stripe.com/x');
  const [stripe] = await Promise.all([context.waitForEvent('page'), dialog(page).getByRole('link', { name: 'Open the page of Stripe' }).click()]);
  await stripe.waitForURL('https://checkout.stripe.com/x');
  await expect(dialog(page)).toBeHidden();

  // Later the link is too old: another one is got first.
  await panel(page).getByRole('button', { name: 'Buy' }).click();
  await dialog(page).getByRole('button', { name: 'Go to payment' }).click();
  const link = dialog(page).getByRole('link', { name: 'Open the page of Stripe' });
  await expect(link).toBeVisible();
  await page.evaluate(() => { const past = Date.now; Date.now = () => past() + 300_000; });
  const before = world.asked.length;
  await link.click();
  await expect(dialog(page)).toContainText('The link was too old');
  expect(world.asked.length).toBe(before + 1);
  expect(context.pages().length).toBe(2);
});

test('a narrow screen, with the keyboard: Escape closes the dialog and not the drawer', async ({ page }) => {
  await fake(page);
  await page.setViewportSize({ width: 390, height: 560 });
  await page.goto('/');
  await page.locator('.notebook-mobile-toggle').click();
  await panel(page).getByRole('button', { name: 'Sign in' }).press('Enter');
  await expect(dialog(page).getByRole('button', { name: 'Sign in with Google' })).toBeFocused();
  expect(await dialog(page).evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
  // The focus stays in the dialog, and everything in it can be reached.
  const reached = new Set();
  for (let i = 0; i < 12; i += 1) {
    reached.add(await page.evaluate(() => { const now = document.activeElement; return now === document.body || now.closest('.account-dialog') ? now.dataset.action ?? now.dataset.turn ?? now.name ?? '' : 'outside'; }));
    await page.keyboard.press('Tab');
  }
  for (const name of ['google', 'email', 'password', 'submit', 'register', 'reset', 'close']) expect([...reached]).toContain(name);
  expect([...reached]).not.toContain('outside');
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await expect(panel(page).getByRole('button', { name: 'Sign in' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel(page)).toBeHidden();
});

test('Settings > About says where the licence for commercial use is bought', async ({ page }) => {
  await fake(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.locator('.settings-about')).toContainText('Commercial use needs a licence: US$10 a year + tax for each person. You can buy it at the bottom of “Analysis log” on the right.');
  await expect(page.locator('.settings-about').getByRole('link', { name: 'emuyn.llc@emuyn.net' })).toBeVisible();
});

test('the pages about the licence are linked where they are needed, and open in a tab of their own', async ({ page, context }) => {
  await fake(page);
  await page.goto('/');
  await panel(page).getByRole('button', { name: 'Sign in' }).click();
  await expect(dialog(page).locator('.account-dialog-pages a')).toHaveText([/Terms of use/, /Privacy policy/]);
  const [terms] = await Promise.all([context.waitForEvent('page'), dialog(page).getByRole('link', { name: 'Terms of use' }).click()]);
  await expect(terms.getByRole('heading', { level: 1 })).toHaveText('Terms of use (subscription for commercial use)');
  await terms.getByRole('link', { name: '日本語' }).click();
  await expect(terms.getByRole('heading', { level: 1 })).toHaveText('利用規約 (商用利用の契約)');
  await terms.getByRole('link', { name: '特定商取引法に基づく表示' }).first().click();
  await expect(terms.getByRole('cell', { name: '販売業者' })).toBeVisible();
  await terms.close();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.locator('.settings-about a[href^="/en/"]')).toHaveCount(4);
});

test('closing the account: what it means first, the focus on "Close", then signed out', async ({ page }) => {
  const world = await fake(page, { account: { email: 'a@example.com', state: 'paid', until: Date.UTC(2027, 11, 30, 12), renews: true, problem: false, hasBilling: true } });
  const ask = async () => {
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.locator('.settings-dialog').getByRole('button', { name: 'Close account' }).click();
    await expect(page.locator('.settings-dialog')).toBeHidden();
  };
  await page.goto('/');
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await expect(page.locator('.settings-about')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close account' })).toHaveCount(0); // nobody is signed in
  await page.keyboard.press('Escape');
  await signIn(page);
  await expect(panel(page)).toHaveAttribute('data-account', 'renews');
  await expect(panel(page).getByRole('button', { name: 'Close account' })).toHaveCount(0);
  await ask();
  for (const words of ['ends immediately', 'not refunded automatically', 'rStats Add-in for Excel', 'cannot be undone', 'cancel under “Manage licence”']) await expect(dialog(page)).toContainText(words);
  await expect(dialog(page).getByRole('button', { name: 'Close', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toBeHidden();
  await expect(page.getByRole('button', { name: 'Settings', exact: true })).toBeFocused();
  expect(world.asked.some(({ action }) => action === 'leave')).toBe(false);

  await ask();
  await dialog(page).getByRole('button', { name: 'Close account and delete records' }).click();
  await expect(page.getByText('Your account was closed.')).toBeVisible();
  await expect(dialog(page)).toBeHidden();
  await expect(panel(page)).toHaveAttribute('data-account', 'signedOut');
  expect(world.asked.filter(({ action }) => action === 'leave').map(({ product, idToken }) => [product, Boolean(idToken)])).toEqual([['studio', true]]);
  await page.reload();
  await expect(panel(page)).toHaveAttribute('data-account', 'signedOut');
  expect(world.others).toEqual([]);
});

test('what commercial use means: beside the message, with the page about it', async ({ page, context }) => {
  await fake(page);
  await page.goto('/');
  await panel(page).getByRole('button', { name: 'About: Commercial use: US$10 a year + tax' }).click();
  const tip = page.locator('.info-tip-panel.is-open');
  await expect(tip).toContainText('directly earns payment');
  await expect(tip).toContainText('noncommercial organizations');
  const [pricing] = await Promise.all([context.waitForEvent('page'), tip.getByRole('link', { name: 'Pricing and license' }).click()]);
  await expect(pricing.getByRole('heading', { name: 'What commercial use means' })).toBeVisible();
  await expect(pricing.getByRole('row', { name: /^Education/ })).toContainText('public or private');
});

test('a licence that ended: only commercial use needs one, beside the button to buy', async ({ page }) => {
  await fake(page, { account: { email: 'a@example.com', state: 'expired', until: Date.UTC(2026, 11, 30), renews: false, problem: false, hasBilling: true } });
  await page.goto('/');
  await signIn(page);
  await expect(panel(page)).toHaveAttribute('data-account', 'expired');
  await expect(panel(page)).toContainText('Only commercial use needs a licence; all other use is free.');
  await expect(panel(page).getByRole('button', { name: 'Buy (US$10 a year + tax)' })).toBeVisible();
  await panel(page).getByRole('button', { name: 'About: Commercial use requires payment' }).click();
  await expect(page.locator('.info-tip-panel.is-open').getByRole('link', { name: 'Pricing and license' })).toBeVisible();
});

test('telling others about the app: only without a licence, and nothing is contacted before a press', async ({ page, context }) => {
  const world = await fake(page, { account: { email: 'a@example.com', state: 'paid', until: Date.UTC(2027, 11, 30), renews: true, problem: false, hasBilling: true } });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const share = panel(page).locator('.account-share');
  await expect(share.getByRole('link')).toHaveCount(3);
  for (const name of ['X', 'Facebook', 'LinkedIn']) await expect(share.getByRole('link', { name, exact: true })).toBeVisible();
  await expect.poll(() => share.locator('img').evaluateAll((images) => images.every((image) => image.naturalWidth > 0))).toBe(true);
  await share.getByRole('button', { name: 'Copy link' }).click();
  await expect(page.getByText('Link copied.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('https://rstats-studio.emuyn.net/');
  expect(world.others).toEqual([]);
  const opened = context.waitForEvent('request', (request) => request.url().startsWith('https://x.com/intent/post'));
  await share.getByRole('link', { name: 'X', exact: true }).click();
  expect(new URL((await opened).url()).searchParams.get('url')).toBe('https://rstats-studio.emuyn.net/');
  await page.bringToFront();
  await signIn(page);
  await expect(panel(page)).toHaveAttribute('data-account', 'renews');
  await expect(share).toHaveCount(0);
});
