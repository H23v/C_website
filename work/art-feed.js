const artFeed = document.querySelector('.art-feed');
const gradualBlur = artFeed.querySelector('.gradual-blur');

// Five layers match the gradual blur used in the supplied React example.
const layerCount = 5;
const maxBlur = 3 * 12;
const blurLevel = progress => maxBlur * (Math.pow(2, 4 * progress * progress) - 1) / 15;
const layerSaturation = Math.pow(1.8, 1 / layerCount);

for (let index = 0; index < layerCount; index++) {
  const from = blurLevel(index / layerCount);
  const to = blurLevel((index + 1) / layerCount);
  const radius = Math.sqrt(Math.max(to * to - from * from, 0));
  const layer = document.createElement('span');
  const filter = `blur(${radius.toFixed(3)}px) saturate(${layerSaturation.toFixed(4)})`;
  const mask = `linear-gradient(to bottom, transparent ${(index / layerCount * 100).toFixed(2)}%, #000 ${((index + 1) / layerCount * 100).toFixed(2)}%)`;
  layer.style.backdropFilter = filter;
  layer.style.webkitBackdropFilter = filter;
  layer.style.maskImage = mask;
  layer.style.webkitMaskImage = mask;
  gradualBlur.append(layer);
}

function updateGradualBlur() {
  const remaining = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
  const reveal = Math.max(0, Math.min(1, remaining / gradualBlur.clientHeight));
  gradualBlur.style.setProperty('--gradual-blur-reveal', reveal.toFixed(3));
}

window.addEventListener('scroll', updateGradualBlur, { passive: true });
window.addEventListener('resize', updateGradualBlur);
new ResizeObserver(updateGradualBlur).observe(artFeed);
document.fonts.ready.then(updateGradualBlur);
updateGradualBlur();

const galleryGroups = {
  'tiger-fish': ['dirty-image-2.jpg', 'fish-b.jpg', 'tiger3.png', 'tiger4.mp4'],
  girlyfish: ['girlyfish.mp4'],
  catmoney: ['catmoney.mp4'],
  'rainy-day': ['dirty-image-1.jpg', 'pigeon-b.jpg'],
  platonic: ['dirty-image-4.jpg', 'platonic-b.jpg', 'platonic-c.jpg'],
  dr0n3: ['dr0n3.mp4', 'dirty-image-3.jpg', 'drone-b.jpg', 'drone1.png', 'drone2.png', 'drone3.png'],
  composizioni: ['composizione-1-luce.webp', 'composizione-2.webp', 'composizione-3.webp', 'composizione-4.webp'],
  'computer-bug': ['computer-bug.jpg', 'computer-bug2.jpg'],
  gigante: ['vrdrawing-2.jpg', 'gigante-2.jpg', 'gigante-4.jpg', 'gigante-5.jpg', 'gigante-6.jpg', 'gigante-7.jpg'],
  'vr-butterfly': ['vr-butterfly.gif']
};

const lightbox = document.querySelector('.art-lightbox');
const lightboxImage = lightbox.querySelector('.art-lightbox__image');
const lightboxVideo = document.createElement('video');
lightboxVideo.className = 'art-lightbox__video';
lightboxVideo.controls = true;
lightboxVideo.playsInline = true;
lightboxVideo.preload = 'metadata';
lightboxImage.after(lightboxVideo);
const lightboxTitle = lightbox.querySelector('.art-lightbox__title');
const lightboxYear = lightbox.querySelector('.art-lightbox__year');
const lightboxCounter = lightbox.querySelector('.art-lightbox__counter');
const lightboxThumbs = lightbox.querySelector('.art-lightbox__thumbs');
let currentGallery = [];
let currentIndex = 0;

function imageUrl(file) {
  return new URL(`./opere/${file}`, document.baseURI).href;
}

function isVideo(file) {
  return /\.mp4$/i.test(file);
}

function showImage(index) {
  currentIndex = (index + currentGallery.length) % currentGallery.length;
  const file = currentGallery[currentIndex];
  lightboxVideo.pause();
  lightboxVideo.removeAttribute('src');
  lightboxVideo.load();
  lightboxImage.removeAttribute('src');
  lightboxVideo.hidden = !isVideo(file);
  lightboxImage.hidden = isVideo(file);
  if (isVideo(file)) {
    const isLoopingAnimation = file === 'girlyfish.mp4';
    lightboxVideo.controls = !isLoopingAnimation;
    lightboxVideo.muted = isLoopingAnimation;
    lightboxVideo.loop = isLoopingAnimation;
    lightboxVideo.autoplay = isLoopingAnimation;
    lightboxVideo.src = imageUrl(file);
    lightboxVideo.load();
    if (isLoopingAnimation) lightboxVideo.play().catch(() => {});
  } else {
    lightboxImage.src = imageUrl(file);
    lightboxImage.alt = `${lightboxTitle.textContent}, immagine ${currentIndex + 1} di ${currentGallery.length}`;
  }
  lightboxCounter.textContent = `${currentIndex + 1} / ${currentGallery.length}`;
  lightboxThumbs.querySelectorAll('button').forEach((button, buttonIndex) => {
    button.setAttribute('aria-current', String(buttonIndex === currentIndex));
  });
}

artFeed.addEventListener('click', event => {
  const tile = event.target.closest('.art-tile__button');
  if (!tile) return;
  currentGallery = galleryGroups[tile.dataset.gallery] || [];
  if (!currentGallery.length) return;
  lightbox.classList.toggle('art-lightbox--single', currentGallery.length === 1);
  lightboxTitle.textContent = tile.dataset.title;
  lightboxYear.textContent = tile.dataset.year || '';
  lightboxThumbs.replaceChildren(...currentGallery.map((file, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.index = String(index);
    button.setAttribute('aria-label', `Mostra ${isVideo(file) ? 'video' : 'immagine'} ${index + 1} di ${currentGallery.length}`);
    const image = document.createElement('img');
    image.src = imageUrl(isVideo(file) ? file.replace(/\.mp4$/i, '-poster.jpg') : file);
    image.alt = '';
    image.loading = 'lazy';
    button.append(image);
    return button;
  }));
  showImage(0);
  document.body.classList.add('viewer-open');
  lightbox.showModal();
  if (currentGallery[0] === 'girlyfish.mp4') lightboxVideo.play().catch(() => {});
});

lightbox.querySelector('.art-lightbox__previous').addEventListener('click', () => showImage(currentIndex - 1));
lightbox.querySelector('.art-lightbox__next').addEventListener('click', () => showImage(currentIndex + 1));
lightboxThumbs.addEventListener('click', event => {
  const button = event.target.closest('button[data-index]');
  if (button) showImage(Number(button.dataset.index));
});
lightbox.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') { event.preventDefault(); showImage(currentIndex - 1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); showImage(currentIndex + 1); }
});
lightbox.querySelector('.art-lightbox__close').addEventListener('click', () => lightbox.close());
lightbox.querySelector('.art-lightbox__stage').addEventListener('click', event => {
  if (event.target === event.currentTarget) lightbox.close();
});
lightbox.addEventListener('close', () => {
  document.body.classList.remove('viewer-open');
  lightboxImage.removeAttribute('src');
  lightboxVideo.pause();
  lightboxVideo.removeAttribute('src');
  lightboxVideo.load();
  lightboxThumbs.replaceChildren();
  lightbox.classList.remove('art-lightbox--single');
  currentGallery = [];
});
