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
const pressTargets = '.button, .screen-button, .icon-button, .idea-button, .hero-downloads a, .video-card, .scene-button';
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

// An opening sequence and a single, real-image dissolve. No carousel loop.
const heroStage = document.querySelector('.hero-stage');
const heroSceneButton = document.querySelector('#hero-scene-next');
let heroTimer;
let heroAutoPlayed = false;
function showHeroScene(scene) {
  heroStage.dataset.scene = String(scene);
  document.querySelector('.stage-scene-number').textContent = `SCENE 0${scene + 1} / 02`;
  document.querySelector('#hero-scene-status').textContent = scene === 1
    ? '현재 장면: 두 게임의 피버 모드.'
    : '현재 장면: SpinPop 콤보와 산수 지구 방위대 기본 플레이.';
  heroStage.querySelector('.phone-spin .hero-screen>img').alt = `SpinPop ${scene === 1 ? '피버 모드' : '콤보'} 실제 플레이 화면`;
  heroStage.querySelector('.phone-math .hero-screen>img').alt = `산수 지구 방위대 ${scene === 1 ? '피버 모드' : '기본'} 실제 플레이 화면`;
}
function scheduleHeroScene() {
  if (heroAutoPlayed || motionPreference.matches || document.hidden) return;
  clearTimeout(heroTimer);
  heroTimer = setTimeout(() => {
    if (motionPreference.matches || document.hidden) return;
    heroAutoPlayed = true;
    showHeroScene(1);
  }, 1900);
}
heroSceneButton.addEventListener('click', () => {
  clearTimeout(heroTimer);
  heroAutoPlayed = true;
  showHeroScene(Number(heroStage.dataset.scene) === 0 ? 1 : 0);
});
document.querySelectorAll('[data-select-game]').forEach(control => {
  control.addEventListener('click', () => {
    const game = control.dataset.selectGame;
    if (heroStage.dataset.game === game) return;
    clearTimeout(heroTimer);
    heroAutoPlayed = true;
    const figures = [...heroStage.querySelectorAll('.hero-phone')];
    figures.forEach(figure => figure.getAnimations().forEach(animation => animation.cancel()));
    const previous = figures.map(figure => figure.getBoundingClientRect());
    heroStage.dataset.game = game;
    document.querySelectorAll('[data-select-game]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.selectGame === game)));
    if (!motionPreference.matches) {
      figures.forEach((figure, index) => {
        const next = figure.getBoundingClientRect();
        const before = previous[index];
        figure.animate([
          { transformOrigin: '0 0', transform: `translate(${before.left - next.left}px,${before.top - next.top}px) scale(${before.width / next.width},${before.height / next.height})` },
          { transformOrigin: '0 0', transform: 'none' }
        ], { duration: 850, easing: 'cubic-bezier(.16,1,.3,1)' });
      });
    }
    document.querySelector('#hero-scene-status').textContent = `주 화면: ${game === 'math' ? '산수 지구 방위대' : 'SpinPop'}. 실제 플레이 장면을 크게 보고 있습니다.`;
  });
});
scheduleHeroScene();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearTimeout(heroTimer);
    previewStates.forEach(state => {
      clearTimeout(state.timer);
      state.request++;
      state.image.getAnimations().forEach(animation => animation.cancel());
    });
  } else {
    if (heroStage.getBoundingClientRect().bottom > 0) scheduleHeroScene();
    previewStates.forEach(schedulePreview);
  }
});

const previewStates = [];
document.querySelectorAll('[data-preview-switch]').forEach(control => {
  const visual = control.closest('.game-visual');
  const screen = visual.querySelector('.featured-screen');
  const image = screen.querySelector('img');
  const key = control.dataset.previewSwitch;
  const choices = key === 'spinpop' ? [0, 2] : [2, 3];
  const state = { visual, screen, image, key, choices, timer: null, request: 0, manual: false, autoPlayed: false };
  previewStates.push(state);
  async function switchScene(automatic = false) {
    const request = ++state.request;
    const index = Number(screen.dataset.index) === choices[0] ? choices[1] : choices[0];
    const next = new Image();
    next.src = `assets/${galleries[key].prefix}-${String(index + 1).padStart(2, '0')}.webp`;
    try { await next.decode(); } catch { return; }
    if (request !== state.request || document.hidden || (automatic && (motionPreference.matches || state.manual))) return false;
    image.src = next.src;
    image.alt = `${galleries[key].title} — ${galleries[key].labels[index]}`;
    screen.dataset.index = String(index);
    screen.setAttribute('aria-label', `${galleries[key].title} ${galleries[key].labels[index]} 화면 크게 보기`);
    if (!motionPreference.matches) {
      image.getAnimations().forEach(animation => animation.cancel());
      image.animate([{ opacity: .3, scale: 1.025 }, { opacity: 1, scale: 1 }], { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    return true;
  }
  state.switchScene = switchScene;
  control.addEventListener('click', () => {
    state.manual = true;
    clearTimeout(state.timer);
    switchScene();
  });
  visual.addEventListener('focusin', () => {
    visual.classList.remove('visual-pending');
    state.manual = true;
    clearTimeout(state.timer);
  });
});

function schedulePreview(state) {
  clearTimeout(state.timer);
  if (state.manual || state.autoPlayed || motionPreference.matches || document.hidden) return;
  const rect = state.visual.getBoundingClientRect();
  if (rect.bottom <= 0 || rect.top >= innerHeight) return;
  state.timer = setTimeout(async () => {
    const currentRect = state.visual.getBoundingClientRect();
    if (currentRect.bottom <= 0 || currentRect.top >= innerHeight) return;
    if (await state.switchScene(true)) {
      state.autoPlayed = true;
      visualObserver?.unobserve(state.visual);
    }
  }, 1400);
}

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

// Chapters connect through one-time entrances, without controlling scrolling.
let revealObserver;
let visualObserver;
function stopMotion() {
  clearTimeout(heroTimer);
  heroStage.querySelectorAll('.hero-phone').forEach(figure => figure.getAnimations().forEach(animation => animation.cancel()));
  revealObserver?.disconnect();
  visualObserver?.disconnect();
  previewStates.forEach(state => {
    clearTimeout(state.timer);
    state.request++;
    state.image.getAnimations().forEach(animation => animation.cancel());
  });
  document.querySelectorAll('.enter-pending').forEach(target => target.classList.remove('enter-pending'));
  document.querySelectorAll('.visual-pending').forEach(target => target.classList.remove('visual-pending'));
  ideaLab.classList.remove('is-popping');
  ideaBusy = false;
}
if (!motionPreference.matches && 'IntersectionObserver' in window) {
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove('enter-pending');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px -24px 0px' });
  document.querySelectorAll('.section-heading, .next-copy, .story, .contact').forEach(target => {
    if (target.getBoundingClientRect().top <= window.innerHeight + 24) return;
    target.classList.add('enter-pending');
    revealObserver.observe(target);
    target.addEventListener('focusin', () => {
      target.classList.remove('enter-pending');
      revealObserver.unobserve(target);
    }, { once: true });
  });
  visualObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const state = previewStates.find(candidate => candidate.visual === entry.target);
      if (!entry.isIntersecting) {
        clearTimeout(state.timer);
        if (!state.manual) state.request++;
        return;
      }
      entry.target.classList.remove('visual-pending');
      if (state.manual || state.autoPlayed) visualObserver.unobserve(entry.target);
      else schedulePreview(state);
    });
  }, { threshold: .22 });
  previewStates.forEach(state => {
    if (state.visual.getBoundingClientRect().top > innerHeight) state.visual.classList.add('visual-pending');
    visualObserver.observe(state.visual);
  });
}
motionPreference.addEventListener('change', event => { if (event.matches) stopMotion(); });
