import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const prices = {
  'Microsoft 365 Copilot': 1355,
  'Microsoft 365 Business Premium': 943,
  'Office Professional Plus 2024': 682,
  'Microsoft Windows 11 Pro': 233,
  'Microsoft 365 Apps for Business': 356,
  'Office Professional Plus 2021': 347,
  'Microsoft 365 Business Standard': 536,
  'Microsoft 365 Business Basic': 257
};
const qar = (number) => 'QAR ' + number.toLocaleString('en-QA');

// Fulfil on the browser side. No request is sent to a customer contact channel.
async function interceptWhatsApp(context) {
  await context.route('https://wa.me/**', (route) => route.fulfill({
    contentType: 'text/plain',
    body: 'Local WhatsApp hand-off test'
  }));
}

async function reviewDraft(context, submit) {
  const next = context.waitForEvent('page');
  await submit();
  const draft = await next;
  await draft.waitForURL('https://wa.me/**');
  const url = new URL(draft.url());
  expect(url.pathname).toBe('/97466770716');
  expect([...url.searchParams.keys()]).toEqual(['text']);
  await draft.close();
  return url.searchParams.get('text');
}

test('all eight displayed prices and WhatsApp order lines agree', async ({ page, context }) => {
  await interceptWhatsApp(context);
  await page.goto('/');
  await expect(page.getByRole('article')).toHaveCount(8);
  for (const [name, price] of Object.entries(prices)) {
    const product = page.getByRole('article', { name, exact: true });
    await expect(product.locator('data')).toHaveText(qar(price));
    const quantity = product.getByRole('textbox', { name: 'Quantity for ' + name });
    await quantity.fill('3');
    await expect(product.locator('output')).toHaveText(qar(price * 3));
    const draft = await reviewDraft(context, () => quantity.press('Enter'));
    expect(draft.split(/\r?\n/)).toEqual([
      'Hello Skunkworks Qatar, I would like to order:',
      'Product: ' + name, 'Quantity: 3', 'Unit price: ' + qar(price), 'Total: ' + qar(price * 3)
    ]);
  }
});

test('invalid quantities retain the input, explain the error and block hand-off', async ({ page, context }) => {
  await interceptWhatsApp(context);
  await page.goto('/');
  const card = page.getByRole('article', { name: 'Microsoft 365 Copilot', exact: true });
  const input = card.getByRole('textbox');
  for (const value of ['', '0', '-1', '1.5', '2e3', '12abc', '9007199254740993', '9999999999999']) {
    await input.fill(value);
    await card.getByRole('button').click();
    await expect(input).toBeFocused();
    await expect(input).toHaveValue(value);
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(card.getByRole('alert')).toContainText(/whole quantity|Doha team/);
    await expect(card.locator('output')).toHaveText('—');
    expect(context.pages()).toHaveLength(1);
  }
  await input.fill('02');
  await expect(input).not.toHaveAttribute('aria-invalid', 'true');
  await expect(card.getByRole('alert')).toBeEmpty();
  await expect(card.locator('output')).toHaveText('QAR 2,710');
});

test('filtering the catalogue preserves quantities', async ({ page }) => {
  await page.goto('/');
  const initialCardWidth = (await page.getByRole('article').first().boundingBox()).width;
  const basic = page.getByRole('textbox', { name: 'Quantity for Microsoft 365 Business Basic' });
  await basic.fill('6');
  for (const [category, count] of [['Office', 2], ['Windows', 1], ['Microsoft 365', 5], ['All products', 8]]) {
    const button = page.getByRole('button', { name: category, exact: true });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-filter][aria-pressed=true]')).toHaveCount(1);
    await expect(page.getByRole('article')).toHaveCount(count);
    const width = (await page.getByRole('article').first().boundingBox()).width;
    expect(Math.abs(width - initialCardWidth)).toBeLessThan(1);
    await expect(page.locator('#product-count')).toHaveText(count + (count === 1 ? ' product' : ' products'));
  }
  await expect(basic).toHaveValue('6');
});

test('mobile menu supports keyboard, short-screen scrolling, dismissal and resizing', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 210 });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  const menu = page.getByRole('button', { name: 'Menu' });
  const nav = page.getByRole('navigation', { includeHidden: true });
  await expect(nav).toBeHidden();
  await menu.focus();
  await page.keyboard.press('Space');
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  expect(await nav.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
  await page.keyboard.press('Tab');
  await expect(nav.getByRole('link', { name: 'Products' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(nav).toBeHidden();
  await menu.press('Enter');
  await nav.getByRole('link', { name: 'Contact' }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator('#contact')).toBeFocused();
  await expect(nav).toBeHidden();
  await menu.click();
  await page.getByRole('heading', { name: 'Software catalogue' }).click();
  await expect(nav).toBeHidden();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(nav).toBeVisible();
  await expect(menu).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(nav).toBeHidden();
});

test('legacy media-query listeners keep the mobile menu and ordering available', async ({ page }) => {
  await page.addInitScript(() => {
    const match = window.matchMedia.bind(window);
    window.matchMedia = (query) => {
      const list = match(query);
      return {
        get matches() { return list.matches; },
        addListener: (listener) => list.addEventListener('change', listener)
      };
    };
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await menu.press('Escape');
  await page.getByRole('textbox', { name: 'Quantity for Microsoft 365 Copilot' }).fill('2');
  await expect(page.getByRole('article', { name: 'Microsoft 365 Copilot' }).locator('output')).toHaveText('QAR 2,710');
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(menu).toBeHidden();
  await expect(page.getByRole('navigation')).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 700 } });
  test('catalogue, navigation, product enquiries and contact links work', async ({ page, context }) => {
    await interceptWhatsApp(context);
    await page.goto('/');
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Products' })).toBeVisible();
    await expect(page.getByRole('article')).toHaveCount(8);
    await expect(page.getByRole('textbox')).toHaveCount(0);
    await expect(page.getByText('You can specify the quantity in your WhatsApp message.')).toBeVisible();
    const product = page.getByRole('article', { name: 'Microsoft Windows 11 Pro' });
    const draft = await reviewDraft(context, () => product.getByRole('button').click());
    expect(draft).toContain('Microsoft Windows 11 Pro');
    await expect(page.getByRole('link', { name: '+974 6677 0716' })).toHaveAttribute('href', 'tel:+97466770716');
    await expect(page.getByRole('link', { name: 'info@skunkworksqatar.com' })).toHaveAttribute('href', 'mailto:info@skunkworksqatar.com');
  });
});

for (const scheme of ['light', 'dark']) {
  for (const width of [320, 390, 768, 1440]) {
    test(scheme + ' at ' + width + 'px', async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      const faults = [];
      page.on('pageerror', (error) => faults.push(error.message));
      page.on('response', (response) => {
        if (response.status() >= 400) faults.push(response.url() + ' ' + response.status());
      });
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      const scrollWidth = () => page.evaluate(() => document.documentElement.scrollWidth);
      expect(await scrollWidth()).toBeLessThanOrEqual(width);
      for (const img of await page.locator('img').all()) {
        await img.scrollIntoViewIfNeeded();
        await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      if (width === 390 || width === 1440) {
        await page.screenshot({ path: testInfo.outputPath('qatar-' + scheme + '-' + width + '.png'), fullPage: true });
      }
      await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const findings = await page.evaluate(async () => {
        const { violations } = await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
        });
        return violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)]);
      });
      expect(findings).toEqual([]);
      expect(faults).toEqual([]);
    });
  }
}

test('the catalogue reflows with text enlarged to 200%', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 800 });
  await page.goto('/');
  await page.addStyleTag({ content: ':root { font-size: 200%; }' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(640);
  await page.getByRole('button', { name: 'Windows', exact: true }).click();
  const card = page.getByRole('article');
  await card.getByRole('textbox').fill('20');
  await expect(card.locator('output')).toHaveText('QAR 4,660');
});
