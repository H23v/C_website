const ubiquityCarousel = document.querySelector('#websiteTrigger');
const ubiquityImages = [...ubiquityCarousel.querySelectorAll('.work-pointless__carousel-image')];
const ubiquityTabs = [...document.querySelectorAll('[data-ubiquity-filter]')];
const ubiquityNumbers = document.createElement('nav');
const ubiquityTrailer = document.querySelector('#cursorTrailer');
const ubiquityTrailerLabel = document.querySelector('#cursorTrailerLabel');
const ubiquityReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let ubiquityVisible = [];
let ubiquityButtons = [];
let ubiquityIndex = 0;
let ubiquityCategory = null;
let ubiquityHovering = false;
let ubiquityLocked = false;
let ubiquityTimer = 0;

ubiquityNumbers.className = 'work-pointless__carousel-numbers';
ubiquityNumbers.setAttribute('aria-label', 'Immagini di Ubiquity');
ubiquityCarousel.after(ubiquityNumbers);

// The page's inline code attaches older handlers to these zones. Replace them
// so category changes, numbers and arrows share the same carousel state.
const ubiquityZones = ['left', 'right'].map(side => {
  const old = ubiquityCarousel.querySelector(`.work-pointless__carousel-zone--${side}`);
  const fresh = old.cloneNode(true);
  old.replaceWith(fresh);
  return fresh;
});

function showUbiquity(index) {
  ubiquityIndex = (index + ubiquityVisible.length) % ubiquityVisible.length;
  const active = ubiquityVisible[ubiquityIndex];
  ubiquityImages.forEach(image => image.classList.toggle('is-active', image === active));
  ubiquityButtons.forEach((button, i) => button.setAttribute('aria-current', String(i === ubiquityIndex)));
}

function scheduleUbiquityAutoplay() {
  clearTimeout(ubiquityTimer);
  if (ubiquityLocked || ubiquityHovering || ubiquityReducedMotion.matches) return;
  ubiquityTimer = setTimeout(() => {
    if (!document.hidden && ubiquityCarousel.getClientRects().length) showUbiquity(ubiquityIndex + 1);
    scheduleUbiquityAutoplay();
  }, 4200);
}

function selectUbiquityCategory(category) {
  ubiquityCategory = category === ubiquityCategory ? null : category;
  ubiquityTabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.ubiquityFilter === ubiquityCategory)));
  ubiquityVisible = ubiquityImages.filter(image => !ubiquityCategory || image.dataset.category === ubiquityCategory);
  ubiquityLocked = false;
  ubiquityButtons = ubiquityVisible.map((image, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = String(index + 1);
    button.setAttribute('aria-label', `Mostra immagine ${index + 1} di ${ubiquityVisible.length}`);
    button.addEventListener('mouseenter', () => { ubiquityHovering = true; clearTimeout(ubiquityTimer); showUbiquity(index); });
    button.addEventListener('mouseleave', () => { ubiquityHovering = false; scheduleUbiquityAutoplay(); });
    button.addEventListener('focus', () => { ubiquityHovering = true; clearTimeout(ubiquityTimer); showUbiquity(index); });
    button.addEventListener('blur', () => { ubiquityHovering = false; scheduleUbiquityAutoplay(); });
    button.addEventListener('click', () => { ubiquityLocked = true; showUbiquity(index); });
    return button;
  });
  ubiquityNumbers.replaceChildren(...ubiquityButtons);
  showUbiquity(0);
  scheduleUbiquityAutoplay();
}

ubiquityTabs.forEach(tab => tab.addEventListener('click', () => selectUbiquityCategory(tab.dataset.ubiquityFilter)));
ubiquityZones.forEach((zone, i) => {
  const direction = i === 0 ? -1 : 1;
  const label = direction < 0 ? 'Previous' : 'Next';
  zone.addEventListener('click', () => { ubiquityLocked = true; clearTimeout(ubiquityTimer); showUbiquity(ubiquityIndex + direction); });
  zone.addEventListener('mouseenter', () => ubiquityTrailer.classList.add('is-active'));
  zone.addEventListener('mouseleave', () => ubiquityTrailer.classList.remove('is-active'));
  zone.addEventListener('mousemove', event => {
    ubiquityTrailer.style.left = `${event.clientX}px`;
    ubiquityTrailer.style.top = `${event.clientY}px`;
    ubiquityTrailerLabel.replaceChildren(...[...label].map(letter => {
      const span = document.createElement('span');
      span.textContent = letter;
      return span;
    }));
  });
});

ubiquityCarousel.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  ubiquityLocked = true;
  clearTimeout(ubiquityTimer);
  showUbiquity(ubiquityIndex + (event.key === 'ArrowRight' ? 1 : -1));
});
window.addEventListener('pagehide', () => clearTimeout(ubiquityTimer));
selectUbiquityCategory(null);
