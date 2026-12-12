'use strict';

const galleries = {
  spinpop: { title: 'SPINPOP', prefix: 'spinpop', labels: ['Gameplay', 'Combo', 'Fever mode', 'Daily challenge', 'Ball skins', 'Arena themes', 'Achievements'] },
  math: { title: 'Math Earth Defense', prefix: 'math', labels: ['Gameplay', 'Items', 'Fever mode', 'Boss battle', 'Practice settings', 'Alien companions', 'Practice report', 'Skins'] }
};
const featured = {
  spinpop: {
    title: 'SPINPOP', kicker: 'NEON ARCADE · ANDROID',
    hook: 'Rotate the walls.<br><em>Build your combo.</em>', description: 'A 60-second arcade game where a drag changes the ball’s path. Rotate the walls, hit targets, and keep your combo going.',
    main: '/assets/spinpop-01.webp', next: '/assets/spinpop-03.webp',
    mainAlt: 'SpinPop Gameplay screenshot', nextAlt: 'SpinPop Fever mode screenshot',
    store: 'https://play.google.com/store/apps/details?id=com.mhaha.spinpop&hl=ko', storeText: 'SPINPOP download',
    note: 'Google Play · Free download · Contains ads',
    video: 'https://www.youtube.com/watch?v=b8_XCU7r028', videoLabel: 'SpinPop gameplay video',
    thumb: '/assets/spinpop-video.jpg', duration: '0:25', word: 'SPIN.', action: 'DRAG.\nBOUNCE.\nAGAIN.',
    status: 'Selected game: SpinPop'
  },
  math: {
    title: 'Math Earth\nDefense', kicker: 'MATH ACTION · ANDROID',
    hook: 'Solve the equation.<br><em>Fire a rocket.</em>', description: 'Enter answers to falling equations to fire rockets. Practise familiar operations and take on bosses.',
    main: '/assets/math-01.webp', next: '/assets/math-03.webp',
    mainAlt: 'Math Earth Defense Gameplay screenshot', nextAlt: 'Math Earth Defense Fever mode screenshot',
    store: 'https://play.google.com/store/apps/details?id=com.mhaha.sansudefense&hl=ko', storeText: 'Math Earth Defense download',
    note: 'Google Play · Free download · Contains ads and in-app purchases',
    video: 'https://www.youtube.com/watch?v=lQX4FWV2WUM', videoLabel: 'Math Earth Defense introduction video',
    thumb: '/assets/math-intro-lQX4FWV2WUM.jpg', duration: '3:50', word: 'MATH.', action: 'SOLVE.\nSHOOT.\nSAVE.',
    status: 'Selected game: Math Earth Defense'
  }
};

const dialog = document.querySelector('.lightbox');
const galleryImage = document.querySelector('#gallery-image');
let currentGallery = 'spinpop';
let currentIndex = 0;
let opener;
function renderGallery() {
  const gallery = galleries[currentGallery];
  galleryImage.src = `/assets/${gallery.prefix}-${String(currentIndex + 1).padStart(2, '0')}.webp`;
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
  video.setAttribute('aria-label', `${data.videoLabel} (${data.duration}, opens YouTube in a new tab)`);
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
    const source = `/assets/${galleries[key].prefix}-${String(index + 1).padStart(2, '0')}.webp`;
    const candidate = new Image();
    candidate.src = source;
    try { await candidate.decode(); } catch { return; }
    // Ignore stale decodes if a later click already committed a newer screen.
    if (Number(screen.dataset.index) !== oldIndex) return;
    image.src = source;
    image.alt = `${galleries[key].title} · ${galleries[key].labels[index]}`;
    screen.dataset.index = String(index);
    screen.setAttribute('aria-label', `${galleries[key].title} ${galleries[key].labels[index]} enlarge screenshot`);
  });
});

const pressTargets = '.button, .screen-button, .icon-button, .hero-store, .hero-video, .video-card, .scene-button, .next-loading';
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
