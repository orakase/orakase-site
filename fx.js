// 온 사이트가 함께 쓰는 연출: 커서를 따라 밝아지는 격자, 칸 조명, 스크롤 등장, 끌려오는 버튼.
(() => {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;

  // 스크롤에 맞춰 떠오르기. 같은 줄에 놓인 칸은 차례로 올라온다.
  if (!calm && 'IntersectionObserver' in window) {
    const items = document.querySelectorAll('.sec-head>*,.game,.story-grid article,.next>*,.contact>*,.guide-section,.guide-close,.catalogue-group-heading');
    const io = new IntersectionObserver(list => {
      let n = 0;
      for (const e of list) {
        if (!e.isIntersecting) continue;
        e.target.style.transitionDelay = (n++ * 90) + 'ms';
        e.target.classList.add('in');
        io.unobserve(e.target);
        e.target.addEventListener('transitionend', () => { e.target.classList.remove('rv', 'in'); e.target.style.transitionDelay = ''; }, { once: true });
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    items.forEach(el => { el.classList.add('rv'); io.observe(el); });
  }
  if (!mouse) return;

  // 커서 둘레의 격자만 밝아진다.
  const flash = document.createElement('div');
  flash.className = 'flash';
  flash.setAttribute('aria-hidden', 'true');
  document.body.prepend(flash);

  // 칸 위의 조명은 커서 자리를 따른다.
  const LIT = '.game,.story-grid article,.mail,.game-links a,.guide-card,.catalogue-entry,.guide-close,.guide-video,.catalogue-common-rules';
  let px = 0, py = 0, target = null, queued = false;
  const paint = () => {
    queued = false;
    flash.style.setProperty('--fx', px + 'px');
    flash.style.setProperty('--fy', py + 'px');
    flash.classList.add('on');
    for (let el = target && target.closest ? target.closest(LIT) : null; el; el = el.parentElement && el.parentElement.closest(LIT)) {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (px - r.left) + 'px');
      el.style.setProperty('--my', (py - r.top) + 'px');
    }
  };
  document.addEventListener('pointermove', e => {
    px = e.clientX; py = e.clientY; target = e.target;
    if (!queued) { queued = true; requestAnimationFrame(paint); }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => flash.classList.remove('on'));

  // 큰 버튼은 커서 쪽으로 살짝 끌려온다.
  if (calm) return;
  document.querySelectorAll('.btn,.guide-actions a').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${((e.clientX - r.left) / r.width - .5) * 12}px,${((e.clientY - r.top) / r.height - .5) * 10}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
})();
