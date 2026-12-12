(() => {
  'use strict';
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // 화면 크게 보기: 같은 data-gallery 끼리 data-index 순서로 넘긴다
  const box = document.querySelector('.lightbox');
  if (!box || typeof box.showModal !== 'function') return;
  const image = document.getElementById('lb-image');
  const caption = document.getElementById('lb-caption');
  const pos = document.getElementById('lb-pos');
  const sets = {};
  document.querySelectorAll('.shot[data-gallery]').forEach(button => {
    const img = button.querySelector('img');
    (sets[button.dataset.gallery] ||= []).push({ index: Number(button.dataset.index), src: img.getAttribute('src'), alt: img.alt, button });
  });
  Object.values(sets).forEach(list => list.sort((a, b) => a.index - b.index));
  let current = null, at = 0, opener = null;
  const show = () => {
    const item = current[at];
    image.src = item.src; image.alt = item.alt;
    caption.textContent = item.alt;
    pos.textContent = `${at + 1} / ${current.length}`;
  };
  const step = d => { at = (at + d + current.length) % current.length; show(); };
  Object.values(sets).forEach(list => list.forEach((item, i) => {
    item.button.addEventListener('click', () => { current = list; at = i; opener = item.button; show(); box.showModal(); });
  }));
  document.getElementById('lb-close').addEventListener('click', () => box.close());
  document.getElementById('lb-prev').addEventListener('click', () => step(-1));
  document.getElementById('lb-next').addEventListener('click', () => step(1));
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  box.addEventListener('close', () => { if (opener) opener.focus(); });
})();

// 첫 화면의 두 휴대폰이 마우스를 따라 살짝 기운다.
(() => {
  const hero = document.querySelector('.hero');
  const phones = document.querySelectorAll('.hero .phone');
  if (!hero || !phones.length || !matchMedia('(hover:hover)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    phones.forEach(p => { p.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg'); p.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg'); });
  });
  hero.addEventListener('pointerleave', () => phones.forEach(p => { p.style.removeProperty('--rx'); p.style.removeProperty('--ry'); }));
})();
