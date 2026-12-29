const norTabs = [...document.querySelectorAll('[data-nor-filter]')];
const norSlides = [...document.querySelectorAll('.nor-slide')];
const norNumbers = document.querySelector('.nor-numbers');
const norCaption = document.querySelector('.nor-caption');
const norGallery = document.querySelector('.nor-gallery');
const norReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const norZones = [...norGallery.querySelectorAll('.nor-zone')];
const norCursor = document.querySelector('#norCursor');
const norCursorLabel = document.querySelector('#norCursorLabel');
let norCategory = null;
let norVisibleSlides = [];
let norIndex = 0;
let norAutoplayTimer = 0;
let norGalleryHovered = false;
let norNumbersHovered = false;
let norAutoplayVersion = 0;
let norVideoEndListener = null;

function stopNorAutoplay() {
  clearTimeout(norAutoplayTimer);
  norAutoplayVersion += 1;
  norVideoEndListener?.();
  norVideoEndListener = null;
}

async function gifCycleDuration(image) {
  const response = await fetch(image.currentSrc || image.src);
  if (!response.ok) throw new Error('GIF not available');
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (String.fromCharCode(...bytes.slice(0, 3)) !== 'GIF') throw new Error('Not a GIF');
  let position = 13;
  if (bytes[10] & 0x80) position += 3 * (2 ** ((bytes[10] & 7) + 1));
  let frameDelay = 10;
  let duration = 0;
  const skipBlocks = () => {
    while (position < bytes.length) {
      const size = bytes[position++];
      if (!size) break;
      position += size;
    }
  };
  while (position < bytes.length) {
    const marker = bytes[position++];
    if (marker === 0x3b) break;
    if (marker === 0x21) {
      const label = bytes[position++];
      if (label === 0xf9) {
        const size = bytes[position++];
        frameDelay = bytes[position + 1] + (bytes[position + 2] << 8);
        position += size + 1;
      } else skipBlocks();
    } else if (marker === 0x2c) {
      const flags = bytes[position + 8];
      position += 9;
      if (flags & 0x80) position += 3 * (2 ** ((flags & 7) + 1));
      position += 1;
      skipBlocks();
      duration += Math.max(2, frameDelay) * 10;
      frameDelay = 10;
    } else break;
  }
  return Math.max(1200, Math.min(120000, duration || 4600));
}

function scheduleNorAutoplay() {
  stopNorAutoplay();
  if (norReducedMotion.matches || document.hidden || norGalleryHovered || norNumbersHovered) return;
  const slide = norVisibleSlides[norIndex];
  if (!slide) return;
  const version = norAutoplayVersion;
  const advance = () => {
    if (version !== norAutoplayVersion) return;
    if (document.hidden || norGalleryHovered || norNumbersHovered) return;
    showNorSlide(norIndex + 1);
  };
  const video = slide.querySelector('video');
  if (video) {
    if (video.ended) { advance(); return; }
    if (video.dataset.userPaused === 'true') return;
    video.addEventListener('ended', advance, { once: true });
    norVideoEndListener = () => video.removeEventListener('ended', advance);
    return;
  }
  const image = slide.querySelector('img');
  if (image && /\.gif(?:$|[?#])/i.test(image.currentSrc || image.src)) {
    gifCycleDuration(image).then(delay => {
      if (version === norAutoplayVersion) norAutoplayTimer = setTimeout(advance, delay);
    }).catch(() => {
      if (version === norAutoplayVersion) norAutoplayTimer = setTimeout(advance, 4600);
    });
    return;
  }
  norAutoplayTimer = setTimeout(advance, 4600);
}

function showNorSlide(index) {
  if (!norVisibleSlides.length) return;
  stopNorAutoplay();
  norIndex = (index + norVisibleSlides.length) % norVisibleSlides.length;
  const activeSlide = norVisibleSlides[norIndex];
  norSlides.forEach(slide => {
    slide.classList.toggle('is-active', slide === activeSlide);
    slide.querySelector('video')?.pause();
  });
  norCursor.classList.remove('is-active');
  [...norNumbers.children].forEach((button, buttonIndex) => {
    button.setAttribute('aria-current', String(buttonIndex === norIndex));
  });
  norCaption.textContent = activeSlide.dataset.caption;
  const video = activeSlide.querySelector('video');
  if (video) {
    video.loop = false;
    delete video.dataset.userPaused;
    video.currentTime = 0;
    if (!norReducedMotion.matches) video.play().catch(() => {});
  }
  scheduleNorAutoplay();
}

function selectNorCategory(category) {
  norCategory = category === norCategory ? null : category;
  norTabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.norFilter === norCategory)));
  norVisibleSlides = norSlides.filter(slide => !norCategory || norCategory === 'all' || slide.dataset.categories.split(' ').includes(norCategory));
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
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopNorAutoplay();
  else scheduleNorAutoplay();
});
window.addEventListener('pagehide', stopNorAutoplay);
selectNorCategory(norCategory);
