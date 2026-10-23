'use strict';
const galleries = {
  spinpop: { title: 'SPINPOP', prefix: 'spinpop', labels: ['기본 플레이', '콤보', '피버 모드', '일일 도전', '공 스킨', '사각 벽 스킨', '업적'] },
  math: { title: '산수 지구 방위대', prefix: 'math', labels: ['기본 플레이', '아이템', '피버 모드', '보스전', '연습 설정', '외계인 동료', '학습 기록', '스킨'] }
};
const dialog = document.querySelector('.lightbox');
const galleryImage = document.querySelector('#gallery-image');
let currentGallery = 'spinpop';
let currentIndex = 0;
let opener;
function renderGallery() {
  const gallery = galleries[currentGallery];
  galleryImage.src = `assets/${gallery.prefix}-${String(currentIndex + 1).padStart(2, '0')}.webp`;
  galleryImage.alt = `${gallery.title} — ${gallery.labels[currentIndex]}`;
  document.querySelector('#gallery-title').textContent = `${gallery.title} · ${gallery.labels[currentIndex]}`;
  document.querySelector('#gallery-position').textContent = `${currentIndex + 1} / ${gallery.labels.length}`;
}
function moveGallery(step) {
  currentIndex = (currentIndex + step + galleries[currentGallery].labels.length) % galleries[currentGallery].labels.length;
  renderGallery();
}
document.querySelectorAll('[data-gallery]').forEach(button => {
  button.addEventListener('click', () => {
    opener = button;
    currentGallery = button.dataset.gallery;
    currentIndex = Number(button.dataset.index);
    renderGallery();
    dialog.showModal();
  });
});
document.querySelector('#gallery-close').addEventListener('click', () => dialog.close());
document.querySelector('#gallery-prev').addEventListener('click', () => moveGallery(-1));
document.querySelector('#gallery-next').addEventListener('click', () => moveGallery(1));
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') { event.preventDefault(); moveGallery(1); }
  if (event.key === 'ArrowLeft') { event.preventDefault(); moveGallery(-1); }
});
dialog.addEventListener('close', () => { if (opener) opener.focus({ preventScroll: true }); });
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
document.querySelector('#year').textContent = new Date().getFullYear();

// Deliberate presses get a local response. No tracking, sound, or animation loop.
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const pressTargets = '.button, .screen-button, .icon-button, .idea-button, .hero-downloads a, .video-card';
document.querySelectorAll(pressTargets).forEach(target => {
  target.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.button === 0) target.classList.add('is-pressed');
  });
  target.addEventListener('pointercancel', () => target.classList.remove('is-pressed'));
  target.addEventListener('pointerleave', () => target.classList.remove('is-pressed'));
  target.addEventListener('blur', () => target.classList.remove('is-pressed'));
  target.addEventListener('keydown', event => {
    if (!event.repeat && (event.key === 'Enter' || (event.key === ' ' && target.tagName === 'BUTTON'))) target.classList.add('is-pressed');
  });
  target.addEventListener('keyup', () => target.classList.remove('is-pressed'));
});
document.addEventListener('pointerup', () => {
  document.querySelectorAll('.is-pressed').forEach(target => target.classList.remove('is-pressed'));
});

const ideaLab = document.querySelector('.idea-lab');
const ideaButton = document.querySelector('.idea-button');
const ideaReaction = document.querySelector('#idea-reaction');
const ideaReactions = ['오, 뭔가 떠올랐어요!', '이런 재미는 어떨까요?', '다음 플레이를 상상하는 중.'];
let ideaBeat = 0;
let ideaBusy = false;
ideaButton.addEventListener('click', () => {
  if (ideaBusy) return;
  ideaReaction.textContent = ideaReactions[ideaBeat % ideaReactions.length];
  ideaBeat += 1;
  ideaLab.dataset.beat = String(ideaBeat % 3);
  if (motionPreference.matches) return;
  ideaBusy = true;
  ideaLab.classList.add('is-popping');
});
ideaLab.querySelector('.tile-front').addEventListener('animationend', () => {
  ideaLab.classList.remove('is-popping');
  ideaBusy = false;
});

// Only below-the-fold elements enter, once. Content stays visible without JS.
let revealObserver;
function stopMotion() {
  revealObserver?.disconnect();
  document.querySelectorAll('.reveal-pending').forEach(target => target.classList.remove('reveal-pending'));
  ideaLab.classList.remove('is-popping');
  ideaBusy = false;
}
if (!motionPreference.matches && 'IntersectionObserver' in window) {
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove('reveal-pending');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px -32px 0px' });
  document.querySelectorAll('.section-heading, .game, .next-game, .story, .contact').forEach(target => {
    if (target.getBoundingClientRect().top <= window.innerHeight + 40) return;
    target.classList.add('reveal-pending');
    revealObserver.observe(target);
    target.addEventListener('focusin', () => {
      target.classList.remove('reveal-pending');
      revealObserver.unobserve(target);
    }, { once: true });
  });
}
motionPreference.addEventListener('change', event => { if (event.matches) stopMotion(); });
