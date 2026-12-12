(() => {
  'use strict';
  // 붙어 다니는 목차·분류 줄이 머리 바로 아래에 오도록 머리 높이를 잰다.
  const head = document.querySelector('.site-head');
  const setHead = () => { if (head) document.body.style.setProperty('--head-h', (head.offsetHeight + 22) + 'px'); };
  setHead();
  window.addEventListener('resize', setHead);

  const keepInView = link => {
    const row = link.closest('ol,ul');
    if (!row || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2, behavior: 'auto' });
  };

  // 공략: 지금 읽는 절을 목차에 표시한다.
  const links = [...document.querySelectorAll('.guide-toc ol a[href^="#"]')];
  const sections = links.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
  if (sections.length) {
    let current = null;
    const mark = () => {
      const line = (head ? head.offsetHeight : 0) + 140;
      let now = sections[0];
      for (const s of sections) if (s.getBoundingClientRect().top <= line) now = s;
      if (now === current) return;
      current = now;
      for (const a of links) {
        const on = a.hash.slice(1) === now.id;
        a.classList.toggle('is-current', on);
        if (on) keepInView(a);
      }
    };
    let waiting = false;
    window.addEventListener('scroll', () => {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(() => { waiting = false; mark(); });
    }, { passive: true });
    mark();
  }

  // 도감: 고른 분류가 줄 밖으로 나가 있으면 끌어온다.
  window.addEventListener('orakase:cataloguechange', () => {
    const on = document.querySelector('.catalogue-nav a[aria-current]');
    if (on) keepInView(on);
  });
})();
