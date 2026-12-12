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

// 첫 화면 무대: 두 휴대폰이 커서를 따라 천천히 기울고, 올린 쪽 게임 색으로 빛이 옮겨 가고,
// 스크롤하면 기울기가 풀리며 서로 다른 빠르기로 떠오른다.
(() => {
  const hero = document.querySelector('.hero');
  const stage = document.querySelector('.hero-shots');
  if (!hero || !stage) return;
  const phones = [...stage.querySelectorAll('.phone')];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (matchMedia('(hover:hover)').matches) phones.forEach(p => {
    p.addEventListener('pointerenter', () => { stage.dataset.focus = p.classList.contains('phone-spin') ? 'spin' : 'math'; });
    p.addEventListener('pointerleave', () => { delete stage.dataset.focus; });
  });
  if (calm) return;
  let tx = 0, ty = 0, x = 0, y = 0, sc = 0, scNow = 0, running = false;
  const frame = () => {
    x += (tx - x) * .07; y += (ty - y) * .07; scNow += (sc - scNow) * .12;
    phones.forEach((p, i) => {
      p.style.setProperty('--ry', (x * 16).toFixed(2) + 'deg');
      p.style.setProperty('--rx', (-y * 11).toFixed(2) + 'deg');
      p.style.setProperty('--gx', (50 + x * 90).toFixed(1) + '%');
      p.style.setProperty('--gy', (20 + y * 70).toFixed(1) + '%');
      p.style.setProperty('--k', (1 - scNow).toFixed(3));
      p.style.setProperty('--py', (-scNow * (i ? 26 : 64)).toFixed(1) + 'px');
    });
    running = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(sc - scNow) > .002;
    if (running) requestAnimationFrame(frame);
  };
  const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; kick();
    });
    hero.addEventListener('pointerleave', () => { tx = ty = 0; kick(); });
  }
  const onScroll = () => {
    const r = stage.getBoundingClientRect();
    sc = Math.min(1, Math.max(0, (innerHeight * .78 - r.top) / (innerHeight * .7))); kick();
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
