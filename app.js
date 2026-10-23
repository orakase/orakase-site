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
