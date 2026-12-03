'use strict';

// Run before the styles load. A direct English URL and an explicit language
// query always win over a remembered preference; a fresh root visit is Arabic.
(() => {
  const language = document.documentElement.lang.startsWith('en') ? 'en' : 'ar';
  const url = new URL(location.href);
  const root = new URL(language === 'en' ? '../' : './', url);
  const requested = url.searchParams.get('lang');
  let storedLanguage = null;
  try {
    const theme = localStorage.getItem('skunkworks-qatar-theme');
    if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
    storedLanguage = localStorage.getItem('skunkworks-qatar-language');
    if (requested === 'ar' || requested === 'en') localStorage.setItem('skunkworks-qatar-language', requested);
  } catch { /* Both static languages remain available without storage. */ }

  const targetLanguage = requested === 'ar' || requested === 'en'
    ? requested
    : language === 'ar' && storedLanguage === 'en' ? 'en' : language;
  if (targetLanguage !== language) {
    const target = targetLanguage === 'en' ? new URL('en/', root) : root;
    target.search = url.search;
    target.hash = url.hash;
    location.replace(target.href);
  } else if (requested === 'ar' || requested === 'en') {
    url.searchParams.delete('lang');
    history.replaceState(history.state, '', url.href);
  }
})();
