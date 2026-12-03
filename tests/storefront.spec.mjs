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
const arabicQar = (number) => number.toLocaleString('ar-QA') + ' ر.ق.';
const locales = [
  { language: 'ar-QA', path: '/', direction: 'rtl' },
  { language: 'en-QA', path: '/en/', direction: 'ltr' }
];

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

async function expectAccessible(page) {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const findings = await page.evaluate(async () => {
    const { violations } = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
    });
    return violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)]);
  });
  expect(findings).toEqual([]);
}

test('English prices, quantities and all eight WhatsApp order lines agree', async ({ page, context }) => {
  await interceptWhatsApp(context);
  await page.goto('/en/');
  await expect(page.getByRole('article')).toHaveCount(8);
  for (const [name, price] of Object.entries(prices)) {
    const product = page.getByRole('article', { name, exact: true });
    await expect(product.locator('data')).toHaveText(qar(price));
    await expect(product.locator('data')).toHaveAttribute('value', String(price));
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
  await page.goto('/en/');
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

test('filtering the catalogue preserves quantities and card widths', async ({ page }) => {
  await page.goto('/en/');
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

test('Arabic is the default with translated content and isolated English product names', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar-QA');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('قطر');
  await expect(page.locator('.language-switch')).toHaveText('English');
  await expect(page.locator('.language-switch')).toHaveAttribute('lang', 'en');
  for (const [name, price] of Object.entries(prices)) {
    const product = page.getByRole('article', { name, exact: true });
    await expect(product.locator('h3')).toHaveAttribute('dir', 'ltr');
    await expect(product.locator('h3')).toHaveAttribute('lang', 'en');
    await expect(product.locator('data')).toHaveText(arabicQar(price));
    await expect(product.locator('data')).toHaveAttribute('value', String(price));
    await expect(product.locator('.sk-card-copy')).toContainText(/[\u0600-\u06ff]/);
    await expect(product.getByRole('button')).toContainText(/[\u0600-\u06ff]/);
  }
  await expect(page.locator('#contact a[href^="tel:"]')).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('#contact a[href^="mailto:"]')).toHaveAttribute('dir', 'ltr');
});

test('language changes retain category, quantities and section and remember the explicit choice', async ({ page }) => {
  await page.goto('/');
  await page.locator('#qty-copilot').fill('3');
  await page.locator('#qty-basic').fill('6');
  await page.locator('[data-filter="Office"]').click();
  await page.locator('#site-nav a[href="#products"]').click();
  await page.locator('.language-switch').click();
  await expect(page).toHaveURL(/\/en\/(?:\?[^#]*)?#products$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-QA');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('.language-switch')).toHaveText('العربية');
  await expect(page.locator('[data-filter="Office"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('article')).toHaveCount(2);
  await expect(page.locator('#qty-copilot')).toHaveValue('3');
  await expect(page.locator('#qty-basic')).toHaveValue('6');
  await page.locator('[data-filter="all"]').click();
  await expect(page.getByRole('article', { name: 'Microsoft 365 Copilot', exact: true }).locator('output')).toHaveText('QAR 4,065');
  await page.goto('/');
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-QA');
  await page.locator('.language-switch').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar-QA');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar-QA');
  // An explicit English URL still wins over a previously chosen Arabic default.
  await page.goto('/en/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-QA');
});

test('an explicit Arabic URL overrides a saved English preference', async ({ page }) => {
  await page.goto('/');
  await page.locator('.language-switch').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-QA');
  await page.goto('/?lang=ar#contact');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar-QA');
  await expect(page).toHaveURL(/#contact$/);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar-QA');
});

test('Arabic orders accept both regional digit sets and explain invalid entries in Arabic', async ({ page, context }) => {
  await interceptWhatsApp(context);
  await page.goto('/');
  const card = page.getByRole('article', { name: 'Microsoft 365 Copilot', exact: true });
  const input = card.getByRole('textbox');
  for (const value of ['٣', '۳', '3']) {
    await input.fill(value);
    await expect(card.locator('output')).toHaveText('٤٬٠٦٥ ر.ق.');
    const draft = await reviewDraft(context, () => input.press('Enter'));
    expect(draft).toContain('Microsoft 365 Copilot');
    expect(draft).toContain('٤٬٠٦٥ ر.ق.');
    expect(draft).toMatch(/[\u0600-\u06ff]/);
    expect(draft).not.toContain('Hello Skunkworks');
  }
  for (const value of ['٠', '۳.٥', '١e٣']) {
    await input.fill(value);
    await card.getByRole('button').click();
    await expect(input).toHaveValue(value);
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(card.getByRole('alert')).toContainText(/[\u0600-\u06ff]/);
    await expect(card.locator('output')).toHaveText('—');
    expect(context.pages()).toHaveLength(1);
  }
});

test('blocked browser storage does not break language navigation, totals or the menu', async ({ page }) => {
  await page.addInitScript(() => {
    for (const method of ['getItem', 'setItem', 'removeItem']) {
      Storage.prototype[method] = () => { throw new DOMException('Storage unavailable', 'SecurityError'); };
    }
  });
  const faults = [];
  page.on('pageerror', (error) => faults.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar-QA');
  await page.locator('.language-switch').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-QA');
  await page.locator('#qty-copilot').fill('2');
  await expect(page.getByRole('article', { name: 'Microsoft 365 Copilot', exact: true }).locator('output')).toHaveText('QAR 2,710');
  await page.locator('.menu-toggle').click();
  await expect(page.locator('#mobile-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.menu-toggle')).toBeFocused();
  expect(faults).toEqual([]);
});

test('mobile drawer supports keyboard, modal focus, short-screen scrolling, dismissal and resizing', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 210 });
  await page.goto('/en/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  const menu = page.locator('.menu-toggle');
  const desktopNav = page.locator('#site-nav');
  const drawer = page.locator('#mobile-menu');
  await expect(desktopNav).toBeHidden();
  await expect(drawer).toBeHidden();
  await menu.focus();
  await page.keyboard.press('Space');
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(drawer).toBeVisible();
  expect(await drawer.evaluate((el) => el.matches(':modal'))).toBe(true);
  expect(await drawer.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
  await expect.poll(() => drawer.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  // Native modal focus remains inside the drawer, even when background focus is requested.
  await page.locator('#contact').evaluate((el) => el.focus());
  expect(await drawer.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(drawer).toBeHidden();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.press('Enter');
  await drawer.locator('nav a[href="#contact"]').click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator('#contact')).toBeFocused();
  await expect(drawer).toBeHidden();
  await menu.click();
  await drawer.locator('.menu-close').click();
  await expect(drawer).toBeHidden();
  await expect(menu).toBeFocused();
  await menu.click();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(drawer).toBeHidden();
  await expect(desktopNav).toBeVisible();
  await expect(menu).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(desktopNav).toBeHidden();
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
  await page.goto('/en/');
  const menu = page.locator('.menu-toggle');
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await page.getByRole('textbox', { name: 'Quantity for Microsoft 365 Copilot' }).fill('2');
  await expect(page.getByRole('article', { name: 'Microsoft 365 Copilot', exact: true }).locator('output')).toHaveText('QAR 2,710');
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(menu).toBeHidden();
  await expect(page.locator('#site-nav')).toBeVisible();
});

test('theme choice changes the colours and persists across reloads and languages', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/en/');
  const lightBackground = await page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.locator('.theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(lightBackground);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('.language-switch').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar-QA');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('.theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

for (const locale of locales) {
  test(locale.language + ' header and footer contain only valid Qatar destinations', async ({ page }) => {
    await page.goto(locale.path);
    const links = await page.locator('.site-header a, #mobile-menu a, .site-footer a').evaluateAll((anchors) =>
      anchors.map((anchor) => ({ href: anchor.href, raw: anchor.getAttribute('href') }))
    );
    expect(links.length).toBeGreaterThan(10);
    for (const { href, raw } of links) {
      const url = new URL(href);
      if (url.protocol === 'tel:') {
        expect(href).toBe('tel:+97466770716');
      } else if (url.protocol === 'mailto:') {
        expect(href).toBe('mailto:info@skunkworksqatar.com');
      } else if (url.hostname === 'wa.me') {
        expect(url.pathname).toBe('/97466770716');
      } else if (url.hostname === 'shop.skunkworksqatar.com') {
        expect(['/', '/collections/all', '/policies/privacy-policy']).toContain(url.pathname);
      } else {
        expect(url.origin).toBe(new URL(page.url()).origin);
        expect(['/', '/en/']).toContain(url.pathname);
        if (raw.startsWith('#')) expect(await page.locator(raw).count()).toBe(1);
      }
    }
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://skunkworksqatar.com' + locale.path);
    await expect(page.locator('link[hreflang="ar-QA"]')).toHaveAttribute('href', 'https://skunkworksqatar.com/');
    await expect(page.locator('link[hreflang="en-QA"]')).toHaveAttribute('href', 'https://skunkworksqatar.com/en/');
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute('href', 'https://skunkworksqatar.com/');
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 700 } });
  for (const locale of locales) {
    test(locale.language + ' catalogue, navigation, product enquiries and language link work', async ({ page, context }) => {
      await interceptWhatsApp(context);
      await page.goto(locale.path);
      await expect(page.locator('html')).toHaveAttribute('lang', locale.language);
      await expect(page.locator('html')).toHaveAttribute('dir', locale.direction);
      await expect(page.locator('#site-nav a[href="#products"]')).toBeVisible();
      await expect(page.getByRole('article')).toHaveCount(8);
      await expect(page.getByRole('textbox')).toHaveCount(0);
      await expect(page.locator('#order-guidance')).toBeVisible();
      const product = page.getByRole('article', { name: 'Microsoft Windows 11 Pro', exact: true });
      const draft = await reviewDraft(context, () => product.getByRole('button').click());
      expect(draft).toContain('Microsoft Windows 11 Pro');
      if (locale.language === 'ar-QA') expect(draft).toMatch(/[\u0600-\u06ff]/);
      await expect(page.locator('#contact a[href^="tel:"]')).toHaveAttribute('href', 'tel:+97466770716');
      await expect(page.locator('#contact a[href^="mailto:"]')).toHaveAttribute('href', 'mailto:info@skunkworksqatar.com');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await page.locator('.language-switch').click();
      await expect(page.locator('html')).toHaveAttribute('lang', locale.language === 'ar-QA' ? 'en-QA' : 'ar-QA');
    });
  }
});

for (const locale of locales) {
  for (const scheme of ['light', 'dark']) {
    for (const width of [320, 390, 768, 1440]) {
      test(locale.language + ' ' + scheme + ' at ' + width + 'px', async ({ page }, testInfo) => {
        await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
        const faults = [];
        page.on('pageerror', (error) => faults.push(error.message));
        page.on('response', (response) => {
          if (response.status() >= 400) faults.push(response.url() + ' ' + response.status());
        });
        await page.goto(locale.path);
        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        for (const img of await page.locator('img:visible').all()) {
          await img.scrollIntoViewIfNeeded();
          await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
        }
        await page.evaluate(() => window.scrollTo(0, 0));
        if (width === 390 || width === 1440) {
          await page.screenshot({ path: testInfo.outputPath('qatar-' + locale.language + '-' + scheme + '-' + width + '.png'), fullPage: true });
        }
        await expectAccessible(page);
        if (width === 390) {
          await page.locator('.menu-toggle').click();
          await expect(page.locator('#mobile-menu')).toBeVisible();
          await expectAccessible(page);
          await page.screenshot({ path: testInfo.outputPath('qatar-drawer-' + locale.language + '-' + scheme + '.png') });
        }
        expect(faults).toEqual([]);
      });
    }
  }
  test(locale.language + ' catalogue reflows with text enlarged to 200%', async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 800 });
    await page.goto(locale.path);
    await page.addStyleTag({ content: ':root { font-size: 200%; }' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(640);
    await page.getByRole('button', { name: 'Windows', exact: true }).click();
    const card = page.getByRole('article');
    await card.getByRole('textbox').fill('20');
    await expect(card.locator('output')).toHaveText(locale.language === 'ar-QA' ? '٤٬٦٦٠ ر.ق.' : 'QAR 4,660');
  });
}
