const norTabs = [...document.querySelectorAll('[data-nor-filter]')];
const norSlides = [...document.querySelectorAll('.nor-slide')];
const norNumbers = document.querySelector('.nor-numbers');
const norCaption = document.querySelector('.nor-caption');
const norGallery = document.querySelector('.nor-gallery');
const norReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let norCategory = 'all';
let norVisibleSlides = [];
let norIndex = 0;

function showNorSlide(index) {
  if (!norVisibleSlides.length) return;
  norIndex = (index + norVisibleSlides.length) % norVisibleSlides.length;
  const activeSlide = norVisibleSlides[norIndex];
  norSlides.forEach(slide => {
    slide.classList.toggle('is-active', slide === activeSlide);
    slide.querySelector('video')?.pause();
  });
  [...norNumbers.children].forEach((button, buttonIndex) => {
    button.setAttribute('aria-current', String(buttonIndex === norIndex));
  });
  norCaption.textContent = activeSlide.dataset.caption;
  const video = activeSlide.querySelector('video[loop]');
  if (video && !norReducedMotion.matches) video.play().catch(() => {});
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
    button.addEventListener('click', () => showNorSlide(index));
    return button;
  }));
  showNorSlide(0);
}

norTabs.forEach(tab => tab.addEventListener('click', () => selectNorCategory(tab.dataset.norFilter)));
norGallery.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  showNorSlide(norIndex + (event.key === 'ArrowRight' ? 1 : -1));
});
norReducedMotion.addEventListener('change', () => showNorSlide(norIndex));
selectNorCategory(norCategory);
