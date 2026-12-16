const norTabs = [...document.querySelectorAll('[data-nor-filter]')];
const norSlides = [...document.querySelectorAll('.nor-slide')];
const norNumbers = document.querySelector('.nor-numbers');
const norCaption = document.querySelector('.nor-caption');
const norGallery = document.querySelector('.nor-gallery');
const norReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const norZones = [...norGallery.querySelectorAll('.nor-zone')];
const norCursor = document.querySelector('#norCursor');
const norCursorLabel = document.querySelector('#norCursorLabel');
let norCategory = 'all';
let norVisibleSlides = [];
let norIndex = 0;
let norAutoplayTimer = 0;
let norGalleryHovered = false;
let norNumbersHovered = false;

function scheduleNorAutoplay() {
  clearTimeout(norAutoplayTimer);
  if (norReducedMotion.matches) return;
  const playthrough = norVisibleSlides[norIndex]?.querySelector('video[data-playthrough]');
  const delay = playthrough ? Math.max(4600, (Number.isFinite(playthrough.duration) ? playthrough.duration : 66) * 1000) : 4600;
  norAutoplayTimer = setTimeout(() => {
    const film = norVisibleSlides[norIndex]?.querySelector('video[controls]');
    if (document.hidden || norGalleryHovered || norNumbersHovered || (film && !film.paused && !film.ended)) {
      scheduleNorAutoplay();
      return;
    }
    showNorSlide(norIndex + 1);
  }, delay);
}

function showNorSlide(index) {
  if (!norVisibleSlides.length) return;
  norIndex = (index + norVisibleSlides.length) % norVisibleSlides.length;
  const activeSlide = norVisibleSlides[norIndex];
  norSlides.forEach(slide => {
    slide.classList.toggle('is-active', slide === activeSlide);
    slide.querySelector('video')?.pause();
  });
  norGallery.classList.toggle('has-controls', Boolean(activeSlide.querySelector('video[controls]')));
  norCursor.classList.remove('is-active');
  [...norNumbers.children].forEach((button, buttonIndex) => {
    button.setAttribute('aria-current', String(buttonIndex === norIndex));
  });
  norCaption.textContent = activeSlide.dataset.caption;
  const video = activeSlide.querySelector('video[loop]');
  if (video && !norReducedMotion.matches) video.play().catch(() => {});
  scheduleNorAutoplay();
}

function selectNorCategory(category) {
  norCategory = category;
  norTabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.norFilter === category)));
  norVisibleSlides = norSlides.filter(slide => category === 'all' || slide.dataset.categories.split(' ').includes(category));
  norNumbers.replaceChildren(...norVisibleSlides.map((slide, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = String(index + 1);
    button.setAttribute('aria-label', `Mostra ${slide.dataset.caption}, ${index + 1} di ${norVisibleSlides.length}`);
    button.addEventListener('mouseenter', () => { norNumbersHovered = true; showNorSlide(index); });
    button.addEventListener('mouseleave', () => { norNumbersHovered = false; scheduleNorAutoplay(); });
    button.addEventListener('focus', () => { norNumbersHovered = true; showNorSlide(index); });
    button.addEventListener('blur', () => { norNumbersHovered = false; scheduleNorAutoplay(); });
    button.addEventListener('click', () => showNorSlide(index));
    return button;
  }));
  showNorSlide(0);
}

norTabs.forEach(tab => tab.addEventListener('click', () => selectNorCategory(tab.dataset.norFilter)));
norGallery.addEventListener('pointerenter', () => { norGalleryHovered = true; clearTimeout(norAutoplayTimer); });
norGallery.addEventListener('pointerleave', () => { norGalleryHovered = false; norCursor.classList.remove('is-active'); scheduleNorAutoplay(); });
for (const zone of norZones) {
  const direction = zone.classList.contains('nor-zone--previous') ? -1 : 1;
  const label = direction < 0 ? 'Previous' : 'Next';
  zone.addEventListener('click', () => showNorSlide(norIndex + direction));
  zone.addEventListener('pointerenter', () => norCursor.classList.add('is-active'));
  zone.addEventListener('pointerleave', () => norCursor.classList.remove('is-active'));
  zone.addEventListener('pointermove', event => {
    norCursor.style.left = `${event.clientX}px`;
    norCursor.style.top = `${event.clientY}px`;
    norCursorLabel.replaceChildren(...[...label].map((letter, index) => {
      const span = document.createElement('span');
      span.style.setProperty('--letter-index', index);
      span.textContent = letter;
      return span;
    }));
  });
}
norGallery.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  showNorSlide(norIndex + (event.key === 'ArrowRight' ? 1 : -1));
});
norReducedMotion.addEventListener('change', () => showNorSlide(norIndex));
window.addEventListener('pagehide', () => clearTimeout(norAutoplayTimer));
selectNorCategory(norCategory);
