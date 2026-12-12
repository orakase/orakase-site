(() => {
  'use strict';
  const current = document.documentElement.lang === 'en' ? 'en' : 'ko';
  // Real links work without JavaScript; preserve the section when switching.
  document.querySelectorAll('[data-language]').forEach(link => {
    const destination = new URL(link.href);
    destination.hash = location.hash;
    destination.search = location.search;
    link.href = destination.href;
    link.addEventListener('click', () => {
      try { localStorage.setItem('orakase-language', link.dataset.language); } catch {}
    });
  });
  try { localStorage.setItem('orakase-language', current); } catch {}
  const syncLinks = () => {
    document.querySelectorAll('[data-language]').forEach(link => {
      const destination = new URL(link.href);
      destination.hash = location.hash;
    destination.search = location.search;
      link.href = destination.href;
    });
  };
  window.addEventListener('hashchange', syncLinks);
  window.addEventListener('orakase:cataloguechange', syncLinks);
})();
