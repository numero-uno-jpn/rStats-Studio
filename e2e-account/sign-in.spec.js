import { expect, test } from '@playwright/test';

const part = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

/** Firebase and the server of the licences, made up. Every request to another site is answered here or fails the test. */
async function fake(page, { verified = true, account = { email: 'a@example.com', state: 'none', until: null, renews: false, problem: false, hasBilling: false }, down = false } = {}) {
  const world = { verified, account, down, asked: [], others: [] };
  const proof = () => `${part({ alg: 'none' })}.${part({ sub: 'u1', user_id: 'u1', email: 'a@example.com', email_verified: world.verified, exp: Math.floor(Date.now() / 1000) + 3600, iat: Math.floor(Date.now() / 1000) })}.x`;
  const json = (route, body, status = 200) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
  await page.route((url) => /^https?:$/.test(url.protocol) && url.hostname !== '127.0.0.1', (route) => {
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
      return json(route, action === 'account' ? world.account : {});
    }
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
