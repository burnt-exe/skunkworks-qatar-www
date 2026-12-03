'use strict';

const copy = JSON.parse(document.getElementById('site-copy').textContent);
const header = document.querySelector('.site-header');
const menu = header.querySelector('.menu-toggle');
const nav = document.getElementById('site-nav');
const drawer = document.getElementById('mobile-menu');
const closeMenu = drawer.querySelector('.menu-close');
const narrow = window.matchMedia('(max-width: 64rem)');
const colourScheme = window.matchMedia('(prefers-color-scheme: dark)');
const products = [...document.querySelectorAll('.product')];
const filters = document.querySelector('.filter-group');
const amount = new Intl.NumberFormat(copy.locale, { maximumFractionDigits: 0 });
const plural = new Intl.PluralRules(copy.locale);
const formatPrice = (value) => copy.language === 'ar'
  ? amount.format(value) + ' ر.ق.'
  : 'QAR ' + amount.format(value);

function readStorage(area, key) {
  try { return window[area].getItem(key); } catch { return null; }
}

function writeStorage(area, key, value) {
  try { window[area].setItem(key, value); } catch { /* Navigation works without storage. */ }
}

function onMediaChange(query, callback) {
  if (typeof query.addEventListener === 'function') query.addEventListener('change', callback);
  else query.addListener(callback);
}

function closeDrawer(restoreFocus = true) {
  if (!drawer.open) return;
  drawer.close();
  menu.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('drawer-open');
  if (restoreFocus && narrow.matches) menu.focus();
}

// Keep the regular navigation available when a browser cannot use a native dialog.
if (typeof drawer.showModal === 'function') {
  function syncMenu() {
    const active = document.activeElement;
    const wasOpen = drawer.open;
    if (!narrow.matches) closeDrawer(false);
    menu.hidden = !narrow.matches;
    if (narrow.matches && nav.contains(active)) menu.focus();
    if (!narrow.matches && (active === menu || wasOpen)) nav.querySelector('a').focus();
  }

  menu.addEventListener('click', () => {
    drawer.showModal();
    menu.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
    closeMenu.focus();
  });
  closeMenu.addEventListener('click', () => closeDrawer());
  drawer.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeDrawer();
  });
  drawer.addEventListener('close', () => {
    menu.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
  });
  drawer.addEventListener('click', (event) => {
    if (event.target === drawer) {
      const box = drawer.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) closeDrawer();
      return;
    }
    const link = event.target.closest('a');
    if (!link) return;
    const destination = link.hash && link.origin === location.origin &&
      link.pathname === location.pathname && document.getElementById(link.hash.slice(1));
    closeDrawer(!destination);
    if (destination) {
      event.preventDefault();
      location.hash = link.hash;
      destination.focus();
    }
  });
  header.classList.add('menu-ready');
  onMediaChange(narrow, syncMenu);
  syncMenu();
}

const themeToggle = document.querySelector('.theme-toggle');
function syncThemeLabel() {
  const theme = document.documentElement.dataset.theme;
  const dark = theme === 'dark' || (!theme && colourScheme.matches);
  const label = dark ? copy.lightThemeLabel : copy.darkThemeLabel;
  themeToggle.setAttribute('aria-label', label);
  themeToggle.setAttribute('title', label);
  themeToggle.querySelector('.theme-label').textContent = label;
  themeToggle.querySelector('.theme-icon').textContent = dark ? '☼' : '◐';
}
themeToggle.addEventListener('click', () => {
  const current = document.documentElement.dataset.theme;
  const dark = current === 'dark' || (!current && colourScheme.matches);
  const next = dark ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  writeStorage('localStorage', 'skunkworks-qatar-theme', next);
  syncThemeLabel();
});
themeToggle.hidden = false;
onMediaChange(colourScheme, syncThemeLabel);
syncThemeLabel();

function setFilter(category) {
  const options = [...filters.querySelectorAll('button[data-filter]')];
  const selected = options.find((button) => button.dataset.filter === category) || options[0];
  for (const button of options) button.setAttribute('aria-pressed', String(button === selected));
  let count = 0;
  for (const product of products) {
    product.hidden = selected.dataset.filter !== 'all' && product.dataset.category !== selected.dataset.filter;
    if (!product.hidden) count++;
  }
  const pattern = copy.productCount[plural.select(count)] || copy.productCount.other;
  document.getElementById('product-count').textContent = pattern.replace('{count}', amount.format(count));
}

filters.addEventListener('click', (event) => {
  const selected = event.target.closest('button[data-filter]');
  if (selected) setFilter(selected.dataset.filter);
});
document.querySelector('.catalogue-tools').hidden = false;

// A language switch navigates between complete static pages. Keep the customer's
// in-progress quantities (including invalid input) and selected category once.
let restored = null;
try {
  const state = JSON.parse(readStorage('sessionStorage', 'skunkworks-qatar-catalogue'));
  if (state && state.language === copy.language &&
      Number.isFinite(state.savedAt) && Date.now() - state.savedAt < 300000) {
    restored = state;
    window.sessionStorage.removeItem('skunkworks-qatar-catalogue');
  }
} catch { /* A blocked or malformed storage entry must not break the catalogue. */ }

for (const link of document.querySelectorAll('.language-switch')) {
  link.addEventListener('click', () => {
    const values = {};
    const invalid = [];
    for (const product of products) {
      const input = product.querySelector('.order-fields input');
      values[input.id] = input.value;
      if (input.hasAttribute('aria-invalid')) invalid.push(input.id);
    }
    writeStorage('localStorage', 'skunkworks-qatar-language', link.dataset.language);
    writeStorage('sessionStorage', 'skunkworks-qatar-catalogue', JSON.stringify({
      language: link.dataset.language,
      category: filters.querySelector('[aria-pressed="true"]').dataset.filter,
      values, invalid, savedAt: Date.now()
    }));
    const destination = new URL(link.href);
    destination.hash = location.hash;
    link.href = destination.href;
  });
}

function normaliseDigits(value) {
  return value.replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) -
    (digit.charCodeAt(0) >= 0x06f0 ? 0x06f0 : 0x0660)));
}

for (const product of products) {
  const form = product.querySelector('form');
  const name = product.querySelector('h3').textContent.trim();
  const price = Number(product.querySelector('data').value);
  const fields = form.querySelector('.order-fields');
  const input = fields.querySelector('input');
  const error = fields.querySelector('.sk-error');
  const total = fields.querySelector('output');

  if (restored?.values && typeof restored.values[input.id] === 'string') {
    input.value = restored.values[input.id];
  }

  function update(showError) {
    const normalised = normaliseDigits(input.value);
    const quantity = Number(normalised);
    const linePrice = price * quantity;
    let problem = '';
    if (!/^[0-9]+$/.test(normalised) || quantity < 1) problem = copy.invalidQuantity;
    else if (!Number.isSafeInteger(quantity) || !Number.isSafeInteger(linePrice)) problem = copy.largeQuantity;
    total.value = problem ? '—' : formatPrice(linePrice);
    const message = showError ? problem : '';
    if (error.textContent !== message) error.textContent = message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    return !problem;
  }

  input.addEventListener('input', () => update(input.hasAttribute('aria-invalid')));
  form.addEventListener('submit', (event) => {
    if (!update(true)) {
      event.preventDefault();
      input.focus();
      return;
    }
    const quantity = Number(normaliseDigits(input.value));
    form.elements.namedItem('text').value = [
      copy.draftIntro,
      copy.draftProduct + ': ' + name,
      copy.draftQuantity + ': ' + amount.format(quantity),
      copy.draftUnitPrice + ': ' + formatPrice(price),
      copy.draftTotal + ': ' + total.value
    ].join('\n');
  });
  form.noValidate = true;
  window.addEventListener('pageshow', () => update(input.hasAttribute('aria-invalid')));
  update(Array.isArray(restored?.invalid) && restored.invalid.includes(input.id));
  fields.hidden = false;
}

setFilter(restored?.category || 'all');
document.getElementById('order-guidance').textContent = copy.orderGuidance;

function updateCurrentNavigation() {
  for (const link of document.querySelectorAll('#site-nav a, .drawer-nav a')) {
    if (location.hash && link.hash === location.hash && link.origin === location.origin) {
      link.setAttribute('aria-current', 'location');
    } else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', updateCurrentNavigation);
updateCurrentNavigation();
