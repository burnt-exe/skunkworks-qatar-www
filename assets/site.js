'use strict';

const copy = JSON.parse(document.getElementById('site-copy').textContent);
const header = document.querySelector('.site-header');
const menu = header.querySelector('.menu-toggle');
const nav = document.getElementById('site-nav');
const drawer = document.getElementById('mobile-menu');
const closeMenu = drawer.querySelector('.menu-close');
const narrow = window.matchMedia('(max-width: 64rem)');
const colourScheme = window.matchMedia('(prefers-color-scheme: dark)');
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

// Keep explicit language choices and the current section. Both routes contain
// the full page, so navigation still works with JavaScript or storage disabled.
for (const link of document.querySelectorAll('.language-switch')) {
  link.addEventListener('click', () => {
    writeStorage('localStorage', 'skunkworks-qatar-language', link.dataset.language);
    const destination = new URL(link.href);
    destination.hash = location.hash;
    link.href = destination.href;
  });
}

function updateCurrentNavigation() {
  for (const link of document.querySelectorAll('#site-nav a, .drawer-nav a')) {
    if (location.hash && link.hash === location.hash && link.origin === location.origin) {
      link.setAttribute('aria-current', 'location');
    } else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', updateCurrentNavigation);
updateCurrentNavigation();
