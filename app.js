'use strict';

const galleries = {
  spinpop: { title: 'SPINPOP', prefix: 'spinpop', labels: ['기본 플레이', '콤보', '피버 모드', '일일 도전', '공 스킨', '사각 벽 스킨', '업적'] },
  math: { title: '산수 지구 방위대', prefix: 'math', labels: ['기본 플레이', '아이템', '피버 모드', '보스전', '연습 설정', '외계인 동료', '학습 기록', '스킨'] }
};
const featured = {
  spinpop: {
    title: 'SPINPOP', kicker: 'NEON ARCADE · ANDROID',
    hook: '벽을 돌려.<br><em>콤보를 터뜨려.</em>', description: '드래그 하나로 공의 길을 바꾸는 60초 아케이드. 생각보다 바빠지는 손끝을 만나보세요.',
    main: 'assets/spinpop-01.webp', next: 'assets/spinpop-03.webp',
    mainAlt: 'SpinPop 기본 플레이의 실제 앱 화면', nextAlt: 'SpinPop 피버 모드의 실제 앱 화면',
    store: 'https://play.google.com/store/apps/details?id=com.mhaha.spinpop&hl=ko', storeText: 'SPINPOP 설치',
    note: 'Google Play · 무료 다운로드 · 광고 포함',
    video: 'https://www.youtube.com/watch?v=b8_XCU7r028', videoLabel: 'SpinPop 플레이 영상',
    thumb: 'assets/spinpop-video.jpg', duration: '0:25', word: 'SPIN.', action: 'DRAG.\nBOUNCE.\nAGAIN.',
    status: '선택한 게임: SpinPop'
  },
  math: {
    title: '산수 지구\n방위대', kicker: 'MATH ACTION · ANDROID',
    hook: '정답을 맞혀.<br><em>로켓을 쏴.</em>', description: '내려오는 산수식의 답을 입력하면 로켓 발사! 정답 하나로 지구를 지켜보세요.',
    main: 'assets/math-01.webp', next: 'assets/math-03.webp',
    mainAlt: '산수 지구 방위대 기본 플레이의 실제 앱 화면', nextAlt: '산수 지구 방위대 피버 모드의 실제 앱 화면',
    store: 'https://play.google.com/store/apps/details?id=com.mhaha.sansudefense&hl=ko', storeText: '산수 지구 방위대 설치',
    note: 'Google Play · 무료 다운로드 · 광고 및 인앱 구매 포함',
    video: 'https://www.youtube.com/watch?v=lQX4FWV2WUM', videoLabel: '산수 지구 방위대 소개 영상',
    thumb: 'assets/math-intro-lQX4FWV2WUM.jpg', duration: '3:50', word: 'MATH.', action: 'SOLVE.\nSHOOT.\nSAVE.',
    status: '선택한 게임: 산수 지구 방위대'
  }
};

const dialog = document.querySelector('.lightbox');
const galleryImage = document.querySelector('#gallery-image');
let currentGallery = 'spinpop';
let currentIndex = 0;
let opener;
function renderGallery() {
  const gallery = galleries[currentGallery];
  galleryImage.src = `assets/${gallery.prefix}-${String(currentIndex + 1).padStart(2, '0')}.webp`;
  galleryImage.alt = `${gallery.title} · ${gallery.labels[currentIndex]}`;
  document.querySelector('#gallery-title').textContent = `${gallery.title} · ${gallery.labels[currentIndex]}`;
  document.querySelector('#gallery-position').textContent = `${currentIndex + 1} / ${gallery.labels.length}`;
}
function moveGallery(step) {
  currentIndex = (currentIndex + step + galleries[currentGallery].labels.length) % galleries[currentGallery].labels.length;
  renderGallery();
}
document.querySelectorAll('[data-gallery]').forEach(button => button.addEventListener('click', () => {
  opener = button;
  currentGallery = button.dataset.gallery;
  currentIndex = Number(button.dataset.index);
  renderGallery();
  dialog.showModal();
}));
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
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const selector = document.querySelector('.game-selector[role="tablist"]');
const tabs = [...document.querySelectorAll('[data-featured-game]')];
const panel = document.querySelector('#featured-panel');
const selectionStatus = document.querySelector('#selection-status');
const featuredScreen = document.querySelector('.actual-screen');
let selectedGame = panel.dataset.game === 'math' ? 'math' : 'spinpop';
let sceneTimer = 0;
let sceneChangeCount = { spinpop: 0, math: 0 };

function setFeatured(game, { focus = false, announce = true } = {}) {
  if (!featured[game] || game === selectedGame) {
    if (focus) tabs.find(tab => tab.dataset.featuredGame === selectedGame)?.focus();
    return;
  }
  clearTimeout(sceneTimer);
  selectedGame = game;
  const data = featured[game];
  panel.dataset.game = game;
  panel.setAttribute('aria-labelledby', game === 'math' ? 'choose-math' : 'choose-spinpop');
  panel.classList.remove('scene-enter', 'scene-enter-spinpop', 'scene-enter-math');
  if (!motionPreference.matches) {
    panel.classList.add('scene-enter', `scene-enter-${game}`);
    setTimeout(() => panel.classList.remove('scene-enter', `scene-enter-${game}`), 900);
  }
  tabs.forEach(tab => {
    const isSelected = tab.dataset.featuredGame === game;
    tab.setAttribute('aria-selected', String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
  });
  if (focus) tabs.find(tab => tab.dataset.featuredGame === game)?.focus();
  document.querySelector('#featured-title').textContent = data.title;
  document.querySelector('#selected-kicker').textContent = data.kicker;
  document.querySelector('#selected-hook').innerHTML = data.hook;
  document.querySelector('#selected-desc').textContent = data.description;
  document.querySelector('#art-word').textContent = data.word;
  document.querySelector('#art-action').textContent = data.action;
  const main = document.querySelector('#featured-shot-main');
  const next = document.querySelector('#featured-shot-next');
  main.src = data.main;
  main.alt = data.mainAlt;
  main.setAttribute('aria-hidden', 'false');
  next.src = data.next;
  next.alt = data.nextAlt;
  next.setAttribute('aria-hidden', 'true');
  featuredScreen.classList.remove('is-alt');
  const store = document.querySelector('#hero-store');
  store.href = data.store;
  store.querySelector('#hero-store-text').textContent = data.storeText;
  document.querySelector('#hero-store-note').textContent = data.note;
  const video = document.querySelector('#hero-video');
  video.href = data.video;
  video.setAttribute('aria-label', `${data.videoLabel} (${data.duration}, YouTube 새 창)`);
  document.querySelector('#hero-video-thumb').src = data.thumb;
  document.querySelector('#hero-video-duration').textContent = data.duration;
  if (announce) selectionStatus.textContent = data.status;
  scheduleFeaturedScene(game);
}

function scheduleFeaturedScene(game) {
  clearTimeout(sceneTimer);
  if (motionPreference.matches || document.hidden || sceneChangeCount[game] > 0) return;
  sceneTimer = setTimeout(() => {
    if (document.hidden || motionPreference.matches || selectedGame !== game || sceneChangeCount[game] > 0) return;
    changeFeaturedScene(true);
  }, 1800);
}
function changeFeaturedScene(automatic = false) {
  if (automatic && (motionPreference.matches || document.hidden || sceneChangeCount[selectedGame] > 0)) return;
  clearTimeout(sceneTimer);
  const main = document.querySelector('#featured-shot-main');
  const next = document.querySelector('#featured-shot-next');
  const isAlt = !featuredScreen.classList.contains('is-alt');
  featuredScreen.classList.toggle('is-alt', isAlt);
  main.setAttribute('aria-hidden', String(isAlt));
  next.setAttribute('aria-hidden', String(!isAlt));
  sceneChangeCount[selectedGame] += 1;
}
document.querySelector('#featured-shot-toggle').addEventListener('click', () => changeFeaturedScene());
selector.addEventListener('click', event => {
  const tab = event.target.closest('[data-featured-game]');
  if (tab && selector.contains(tab)) setFeatured(tab.dataset.featuredGame);
});
selector.addEventListener('keydown', event => {
  const current = event.target.closest('[data-featured-game]');
  if (!current) return;
  let targetIndex = tabs.indexOf(current);
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') targetIndex = (targetIndex + 1) % tabs.length;
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') targetIndex = (targetIndex - 1 + tabs.length) % tabs.length;
  else if (event.key === 'Home') targetIndex = 0;
  else if (event.key === 'End') targetIndex = tabs.length - 1;
  else return;
  event.preventDefault();
  setFeatured(tabs[targetIndex].dataset.featuredGame, { focus: true });
});
document.addEventListener('visibilitychange', () => {
  clearTimeout(sceneTimer);
  if (!document.hidden) scheduleFeaturedScene(selectedGame);
});
motionPreference.addEventListener?.('change', event => {
  if (event.matches) clearTimeout(sceneTimer);
  else scheduleFeaturedScene(selectedGame);
});

// The gallery preview controls update their real image and index together.
document.querySelectorAll('[data-preview-switch]').forEach(control => {
  const screen = control.closest('.game-visual').querySelector('.featured-screen');
  const image = screen.querySelector('img');
  const key = control.dataset.previewSwitch;
  const choices = key === 'spinpop' ? [0, 2] : [2, 3];
  control.addEventListener('click', async () => {
    const oldIndex = Number(screen.dataset.index);
    const index = oldIndex === choices[0] ? choices[1] : choices[0];
    const source = `assets/${galleries[key].prefix}-${String(index + 1).padStart(2, '0')}.webp`;
    const candidate = new Image();
    candidate.src = source;
    try { await candidate.decode(); } catch { return; }
    // Ignore stale decodes if a later click already committed a newer screen.
    if (Number(screen.dataset.index) !== oldIndex) return;
    image.src = source;
    image.alt = `${galleries[key].title} · ${galleries[key].labels[index]}`;
    screen.dataset.index = String(index);
    screen.setAttribute('aria-label', `${galleries[key].title} ${galleries[key].labels[index]} 화면 크게 보기`);
  });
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
  setTimeout(() => { ideaLab.classList.remove('is-popping'); ideaBusy = false; }, 500);
});
ideaLab.querySelector('.tile-front').addEventListener('animationend', () => {
  ideaLab.classList.remove('is-popping');
  ideaBusy = false;
});

const pressTargets = '.button, .screen-button, .icon-button, .idea-button, .hero-store, .hero-video, .video-card, .scene-button';
document.querySelectorAll(pressTargets).forEach(target => {
  target.addEventListener('pointerdown', event => { if (event.isPrimary && event.button === 0) target.classList.add('is-pressed'); });
  target.addEventListener('pointercancel', () => target.classList.remove('is-pressed'));
  target.addEventListener('pointerleave', () => target.classList.remove('is-pressed'));
  target.addEventListener('blur', () => target.classList.remove('is-pressed'));
  target.addEventListener('keydown', event => {
    if (!event.repeat && (event.key === 'Enter' || (event.key === ' ' && target.tagName === 'BUTTON'))) target.classList.add('is-pressed');
  });
  target.addEventListener('keyup', () => target.classList.remove('is-pressed'));
});
document.addEventListener('pointerup', () => document.querySelectorAll('.is-pressed').forEach(target => target.classList.remove('is-pressed')));

document.querySelector('#featured-shot-next').alt = featured[selectedGame].nextAlt;
if (!motionPreference.matches) {
  panel.classList.add('scene-enter', `scene-enter-${selectedGame}`);
  setTimeout(() => panel.classList.remove('scene-enter', 'scene-enter-spinpop', 'scene-enter-math'), 900);
}
scheduleFeaturedScene(selectedGame);
