import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';
import { commerce, destinations, locales as contentLocales } from '../src/content.mjs';
import { renderPage } from '../src/render.mjs';

const require = createRequire(import.meta.url);
const storeHost = 'store.skunkworksqatar.com';
const sections = ['about', 'solutions', 'services', 'approach', 'store', 'contact'];
const locales = [
  { key: 'ar', language: 'ar-QA', path: '/', direction: 'rtl' },
  { key: 'en', language: 'en-QA', path: '/en/', direction: 'ltr' }
];

// Fulfil locally. No request or message is sent to the Doha contact channel.
async function interceptWhatsApp(context) {
  await context.route('https://wa.me/**', (route) => route.fulfill({
    contentType: 'text/plain', body: 'Local WhatsApp enquiry test'
  }));
}

async function reviewDraft(context, open) {
  const next = context.waitForEvent('page');
  await open();
  const draft = await next;
  await draft.waitForURL('https://wa.me/**');
  const url = new URL(draft.url());
  expect(url.pathname).toBe('/97466770716');
  expect([...url.searchParams.keys()]).toEqual(['text']);
  const text = url.searchParams.get('text');
  expect(text?.trim().length).toBeGreaterThan(20);
  await draft.close();
  return text;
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

async function expectCompanyHomepage(page) {
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  for (const id of sections) {
    const section = page.locator('section#' + id);
    await expect(section).toHaveCount(1);
    await expect(section.getByRole('heading', { level: 2 })).toHaveCount(1);
    const label = await section.getAttribute('aria-labelledby');
    expect(label).toBeTruthy();
    await expect(page.locator('#' + label)).toBeVisible();
  }
  await expect(page.locator('#solutions article.solution-card')).toHaveCount(3);
  await expect(page.locator('#services article.service-item')).toHaveCount(3);
  await expect(page.locator('#approach ol.approach-grid > li')).toHaveCount(3);
  await expect(page.locator('.hero-media img')).toHaveAttribute('src', /assets\/cloud-readiness\.webp$/);
  await expect(page.locator('.product, data[value], form, [id^="qty-"], .unit-price, .catalogue-tools')).toHaveCount(0);
  expect(await page.locator('main').innerText()).not.toMatch(/QAR\s*[\d٠-٩]|[\d٠-٩][\d٠-٩٬,.\s]*ر\.ق\.?/);
  // Existing bookmarks still arrive at the new store introduction.
  await expect(page.locator('#store #products')).toHaveCount(1);
}

for (const locale of locales) {
  test(locale.language + ' presents a company homepage without a priced product catalogue', async ({ page, context }) => {
    await interceptWhatsApp(context);
    await page.goto(locale.path);
    await expect(page.locator('html')).toHaveAttribute('lang', locale.language);
    await expect(page.locator('html')).toHaveAttribute('dir', locale.direction);
    await expectCompanyHomepage(page);
    if (locale.key === 'en') {
      await expect(page).toHaveTitle('Technology solutions in Qatar | Skunkworks Qatar');
      await expect(page.locator('.language-switch')).toHaveText('العربية');
    } else {
      await expect(page.locator('h1')).toContainText('قطر');
      await expect(page.locator('.language-switch')).toHaveText('English');
      for (const id of sections) await expect(page.locator('#' + id + ' h2')).toContainText(/[\u0600-\u06ff]/);
    }
    await expect(page.locator('#contact a[href^="tel:"]')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('#contact a[href^="mailto:"]')).toHaveAttribute('dir', 'ltr');
    const draft = await reviewDraft(context, () => page.locator('.hero-quote').click());
    expect(draft).toContain('Skunkworks');
    if (locale.key === 'ar') expect(draft).toMatch(/[\u0600-\u06ff]/);
    else expect(draft).toContain('Qatar');
  });
}

test('language changes preserve the selected section and remember the explicit choice', async ({ page }) => {
  await page.goto('/');
  await page.locator('#site-nav a[href="#solutions"]').click();
  await expect(page.locator('#site-nav a[href="#solutions"]')).toHaveAttribute('aria-current', 'location');
  await page.locator('.language-switch').click();
  await expect(page).toHaveURL(/\/en\/(?:\?[^#]*)?#solutions$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-QA');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('#site-nav a[href="#solutions"]')).toHaveAttribute('aria-current', 'location');
  await page.goto('/');
  await expect(page).toHaveURL(/\/en\/$/);
  await page.locator('.language-switch').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar-QA');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar-QA');
  // A directly selected English URL wins over a saved Arabic default.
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

test('blocked storage leaves language, theme and mobile navigation usable', async ({ page }) => {
  await page.addInitScript(() => {
    for (const method of ['getItem', 'setItem', 'removeItem']) {
      Storage.prototype[method] = () => { throw new DOMException('Storage unavailable', 'SecurityError'); };
    }
  });
  const faults = [];
  page.on('pageerror', (error) => faults.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/#services');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar-QA');
  await page.locator('.language-switch').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-QA');
  await expect(page).toHaveURL(/\/en\/#services$/);
  await page.locator('.theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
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
  // A native modal keeps background content inert.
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

test('legacy media-query listeners keep navigation and theme controls available', async ({ page }) => {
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
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/en/');
  const menu = page.locator('.menu-toggle');
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await page.locator('.theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(menu).toBeHidden();
  await expect(page.locator('#site-nav')).toBeVisible();
});

test('system theme is followed until a choice is made, then persists across languages', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/en/');
  await expect(page.locator('html')).not.toHaveAttribute('data-theme');
  const lightBackground = await page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).not.toHaveAttribute('data-theme');
  await expect.poll(() => page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(lightBackground);
  await page.locator('.theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.locator('.language-switch').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar-QA');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.locator('.theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

for (const locale of locales) {
  test(locale.language + ' links stay within Qatar and avoid an unconnected store', async ({ page }) => {
    await page.goto(locale.path);
    const links = await page.locator('a').evaluateAll((anchors) =>
      anchors.map((anchor) => ({ href: anchor.href, raw: anchor.getAttribute('href') }))
    );
    expect(links.length).toBeGreaterThan(10);
    for (const { href, raw } of links) {
      expect(href).not.toContain('shop.skunkworksqatar.com');
      const url = new URL(href);
      if (url.protocol === 'tel:') {
        expect(href).toBe('tel:+97466770716');
      } else if (url.protocol === 'mailto:') {
        expect(href).toBe('mailto:info@skunkworksqatar.com');
      } else if (url.hostname === 'wa.me') {
        expect(url.protocol).toBe('https:');
        expect(url.pathname).toBe('/97466770716');
      } else if (url.hostname === storeHost) {
        expect(commerce.ready).toBe(true);
        expect(url.protocol).toBe('https:');
        expect(['/', '/collections/all', '/policies/privacy-policy']).toContain(url.pathname);
      } else {
        expect(url.origin).toBe(new URL(page.url()).origin);
        expect(['/', '/en/']).toContain(url.pathname);
        if (raw.startsWith('#')) expect(await page.locator(raw).count()).toBe(1);
      }
    }
    const storeLink = page.locator('#site-nav a').last();
    await expect(storeLink).toHaveAttribute('href', commerce.ready ? destinations.store : '#store');
    if (commerce.ready) {
      await expect(page.locator('.store-status')).toHaveCount(0);
      await expect(page.locator('.store-action')).toHaveAttribute('href', destinations.store);
    } else {
      await expect(page.locator('.store-status')).toBeVisible();
      await expect(page.locator('.store-domain')).toContainText(storeHost);
      await expect(page.locator('.store-domain')).not.toHaveAttribute('href');
      await expect(page.locator('a[href^="https://' + storeHost + '"]')).toHaveCount(0);
      await expect(page.locator('.store-action')).toHaveAttribute('href', /^https:\/\/wa\.me\/97466770716/);
      await storeLink.click();
      await expect(page).toHaveURL(/#store$/);
    }
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://skunkworksqatar.com' + locale.path);
    await expect(page.locator('link[hreflang="ar-QA"]')).toHaveAttribute('href', 'https://skunkworksqatar.com/');
    await expect(page.locator('link[hreflang="en-QA"]')).toHaveAttribute('href', 'https://skunkworksqatar.com/en/');
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute('href', 'https://skunkworksqatar.com/');
  });

  test(locale.language + ' renderer activates only the verified new store destinations', async ({ page }) => {
    for (const storeReady of [false, true]) {
      const html = renderPage(contentLocales[locale.key], { storeReady });
      // Parse without executing scripts, fetching assets or contacting Shopify.
      const result = await page.evaluate((source) => {
        const doc = new DOMParser().parseFromString(source, 'text/html');
        return {
          language: doc.documentElement.lang,
          direction: doc.documentElement.dir,
          links: [...doc.querySelectorAll('a')].map((anchor) => anchor.getAttribute('href')),
          pending: !!doc.querySelector('.store-status'),
          action: doc.querySelector('.store-action')?.getAttribute('href'),
          headerStore: doc.querySelector('#site-nav a:last-child')?.getAttribute('href'),
          catalogueControls: doc.querySelectorAll('.product, data[value], form, [id^="qty-"]').length
        };
      }, html);
      expect(result.language).toBe(locale.language);
      expect(result.direction).toBe(locale.direction);
      expect(result.catalogueControls).toBe(0);
      expect(result.pending).toBe(!storeReady);
      expect(result.links.some((href) => href.includes('shop.skunkworksqatar.com'))).toBe(false);
      const commerceLinks = result.links.filter((href) => /^https:\/\/store\.skunkworksqatar\.com\//.test(href));
      if (storeReady) {
        expect(commerceLinks).toEqual(expect.arrayContaining([
          destinations.store, destinations.storeProducts, destinations.storePrivacy
        ]));
        expect(result.action).toBe(destinations.store);
        expect(result.headerStore).toBe(destinations.store);
      } else {
        expect(commerceLinks).toEqual([]);
        expect(result.action).toMatch(/^https:\/\/wa\.me\/97466770716/);
        expect(result.headerStore).toBe('#store');
        expect(result.links.some((href) => href.includes('/policies/'))).toBe(false);
      }
    }
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 700 } });
  for (const locale of locales) {
    test(locale.language + ' content, enquiry, navigation and language link work', async ({ page, context }) => {
      await interceptWhatsApp(context);
      await page.goto(locale.path);
      await expect(page.locator('html')).toHaveAttribute('lang', locale.language);
      await expect(page.locator('html')).toHaveAttribute('dir', locale.direction);
      await expectCompanyHomepage(page);
      await expect(page.locator('#site-nav a[href="#services"]')).toBeVisible();
      await expect(page.locator('.menu-toggle')).toBeHidden();
      await expect(page.locator('.theme-toggle')).toBeHidden();
      await page.locator('#site-nav a[href="#services"]').click();
      await expect(page).toHaveURL(/#services$/);
      const draft = await reviewDraft(context, () => page.locator('.hero-quote').click());
      if (locale.key === 'ar') expect(draft).toMatch(/[\u0600-\u06ff]/);
      await expect(page.locator('#contact a[href^="tel:"]')).toHaveAttribute('href', 'tel:+97466770716');
      await expect(page.locator('#contact a[href^="mailto:"]')).toHaveAttribute('href', 'mailto:info@skunkworksqatar.com');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await page.locator('.language-switch').click();
      await expect(page.locator('html')).toHaveAttribute('lang', locale.key === 'ar' ? 'en-QA' : 'ar-QA');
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
  test(locale.language + ' homepage and menu reflow with text enlarged to 200%', async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 800 });
    await page.goto(locale.path);
    await page.addStyleTag({ content: ':root { font-size: 200%; }' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(640);
    for (const id of sections) await expect(page.locator('#' + id + ' h2')).toBeVisible();
    await page.locator('.menu-toggle').click();
    await expect(page.locator('#mobile-menu')).toBeVisible();
    expect(await page.locator('#mobile-menu').evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(640);
    await page.locator('#mobile-menu nav a[href="#services"]').click();
    await expect(page.locator('#services')).toBeFocused();
    await expect(page.locator('#mobile-menu')).toBeHidden();
  });
}
