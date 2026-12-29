const artFeed = document.querySelector('.art-feed');
const gradualBlur = artFeed.querySelector('.gradual-blur');

// Keep the soft transition at the bottom of the artwork grid.
const layerCount = 5;
const maxBlur = 3 * 12;
const blurLevel = progress => maxBlur * (Math.pow(2, 4 * progress * progress) - 1) / 15;
const layerSaturation = Math.pow(1.8, 1 / layerCount);
for (let index = 0; index < layerCount; index++) {
  const from = blurLevel(index / layerCount);
  const to = blurLevel((index + 1) / layerCount);
  const radius = Math.sqrt(Math.max(to * to - from * from, 0));
  const layer = document.createElement('span');
  layer.style.backdropFilter = `blur(${radius.toFixed(3)}px) saturate(${layerSaturation.toFixed(4)})`;
  layer.style.webkitBackdropFilter = layer.style.backdropFilter;
  layer.style.maskImage = `linear-gradient(to bottom, transparent ${(index / layerCount * 100).toFixed(2)}%, #000 ${((index + 1) / layerCount * 100).toFixed(2)}%)`;
  layer.style.webkitMaskImage = layer.style.maskImage;
  gradualBlur.append(layer);
}
function updateGradualBlur() {
  const remaining = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
  gradualBlur.style.setProperty('--gradual-blur-reveal', Math.max(0, Math.min(1, remaining / gradualBlur.clientHeight)).toFixed(3));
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
  gigante: ['vrdrawing-2.jpg', 'gigante-2.jpg', 'gigante-4.jpg', 'gigante-5.jpg', 'gigante-6.jpg'],
  'vr-butterfly': ['vr-butterfly.gif']
};

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const inlineExpansion = document.body.classList.contains('art-page--3d');
const isVideo = file => /\.mp4$/i.test(file);
const mediaUrl = file => new URL(`./opere/${file}`, document.baseURI).href;

function layoutArtGrid() {
  if (!inlineExpansion) return;
  const tiles = artFeed.querySelectorAll('.art-tile');
  if (!matchMedia('(min-width: 641px)').matches) {
    tiles.forEach(item => { item.style.gridRowEnd = ''; });
    return;
  }
  const grid = artFeed.querySelector('.art-feed__grid');
  const styles = getComputedStyle(grid);
  const row = parseFloat(styles.gridAutoRows) || 8;
  const gap = parseFloat(styles.rowGap) || 0;
  tiles.forEach(item => {
    const button = item.querySelector('.art-tile__button');
    const numbers = item.querySelector('.art-tile__numbers');
    const numbersHeight = numbers ? numbers.offsetHeight + (parseFloat(getComputedStyle(numbers).marginTop) || 0) : 0;
    const contentHeight = button.offsetHeight + numbersHeight;
    item.style.gridRowEnd = `span ${Math.max(1, Math.ceil((contentHeight + gap) / (row + gap)))}`;
  });
}

function updateExpandedAspect(figure, media) {
  if (!inlineExpansion || !figure.classList.contains('is-expanded')) return;
  const width = media instanceof HTMLVideoElement ? media.videoWidth : media.naturalWidth;
  const height = media instanceof HTMLVideoElement ? media.videoHeight : media.naturalHeight;
  if (!width || !height) {
    media.addEventListener(media instanceof HTMLVideoElement ? 'loadedmetadata' : 'load', () => updateExpandedAspect(figure, media), { once: true });
    return;
  }
  const ratio = width / height;
  figure.style.setProperty('--expanded-ratio', String(ratio));
  figure.style.setProperty('--expanded-columns', String(ratio < .95 ? 1 : ratio > 2.4 ? 3 : 2));
  figure.style.setProperty('--expanded-width', `${Math.min(width, 1200, Math.max(300, window.innerHeight * .78 * ratio))}px`);
  layoutArtGrid();
}

for (const tile of artFeed.querySelectorAll('.art-tile__button')) {
  const files = galleryGroups[tile.dataset.gallery];
  if (!files?.length) continue;
  const figure = tile.closest('.art-tile');
  figure.querySelector('figcaption')?.remove();
  const firstMedia = tile.querySelector('img, video');
  const zoom = tile.querySelector('.art-tile__zoom');
  firstMedia.classList.add('art-tile__media', 'is-visible');
  const cache = [firstMedia];
  let displayedMedia = firstMedia;
  let requestId = 0;
  let active = 0;
  let selected = 0;
  let locked = false;
  let hovering = false;
  let autoplayTimer = 0;
  let scheduleAutoplay = () => {};

  const numbers = document.createElement('nav');
  numbers.className = 'art-tile__numbers';
  numbers.setAttribute('aria-label', `Contenuti di ${tile.dataset.title}`);
  const buttons = files.map((file, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = String(index + 1);
    button.setAttribute('aria-label', `${isVideo(file) ? 'Video' : 'Immagine'} ${index + 1} di ${files.length}`);
    button.addEventListener('mouseenter', () => { hovering = true; selected = index; clearTimeout(autoplayTimer); show(index); });
    button.addEventListener('mouseleave', () => { hovering = false; scheduleAutoplay(); });
    button.addEventListener('focus', () => { hovering = true; selected = index; clearTimeout(autoplayTimer); show(index); });
    button.addEventListener('blur', () => { hovering = false; scheduleAutoplay(); });
    button.addEventListener('click', () => { selected = index; locked = true; clearTimeout(autoplayTimer); show(index); });
    numbers.append(button);
    return button;
  });
  if (files.length > 1) figure.append(numbers);

  function getMedia(index) {
    if (cache[index]) return cache[index];
    const file = files[index];
    const media = document.createElement(isVideo(file) ? 'video' : 'img');
    media.src = mediaUrl(file);
    if (isVideo(file)) {
      media.autoplay = true;
      media.muted = true;
      media.loop = true;
      media.playsInline = true;
      media.preload = 'metadata';
    } else {
      media.alt = `${tile.dataset.title}, immagine ${index + 1}`;
      media.decoding = 'async';
    }
    cache[index] = media;
    return media;
  }

  function show(index) {
    active = (index + files.length) % files.length;
    const newMedia = getMedia(active);
    tile.setAttribute('aria-label', inlineExpansion
      ? `${figure.classList.contains('is-expanded') ? 'Riduci' : 'Espandi'} ${isVideo(files[active]) ? 'video' : 'immagine'} ${active + 1} di ${files.length}`
      : `Apri ${isVideo(files[active]) ? 'video' : 'immagine'} ${active + 1} di ${files.length} in una nuova scheda`);
    buttons.forEach((button, i) => button.setAttribute('aria-current', String(i === active)));
    const request = ++requestId;
    if (displayedMedia === newMedia) { updateExpandedAspect(figure, newMedia); return; }
    const transition = () => {
      if (request !== requestId) return;
      const oldMedia = displayedMedia;
      tile.querySelectorAll('.art-tile__media').forEach(media => {
        if (media !== oldMedia && media !== newMedia) media.remove();
      });
      newMedia.classList.add('art-tile__media');
      newMedia.classList.remove('is-visible');
      tile.insertBefore(newMedia, zoom);
      displayedMedia = newMedia;
      updateExpandedAspect(figure, newMedia);
      if (oldMedia instanceof HTMLVideoElement) oldMedia.pause();
      if (newMedia instanceof HTMLVideoElement) newMedia.play().catch(() => {});
      requestAnimationFrame(() => {
        if (displayedMedia !== newMedia) return;
        newMedia.classList.add('is-visible');
        oldMedia.classList.remove('is-visible');
      });
      setTimeout(() => { if (oldMedia !== displayedMedia) oldMedia.remove(); }, 850);
    };
    if (newMedia instanceof HTMLImageElement && !newMedia.complete) newMedia.decode().then(transition).catch(transition);
    else transition();
  }

  tile.addEventListener('click', () => {
    if (inlineExpansion) {
      const desktopExpansion = matchMedia('(min-width: 641px)').matches;
      const positions = reducedMotion.matches ? null : new Map(
        [...artFeed.querySelectorAll('.art-tile')].map(item => [item, item.getBoundingClientRect()])
      );
      if (desktopExpansion && positions) {
        for (const item of positions.keys()) item.getAnimations().forEach(animation => animation.cancel());
      }
      const wasExpanded = figure.classList.contains('is-expanded');
      const applyExpansion = () => {
        artFeed.querySelectorAll('.art-tile.is-expanded').forEach(item => {
          item.classList.remove('is-expanded');
          item.querySelector('.art-tile__button')?.setAttribute('aria-expanded', 'false');
        });
        if (!wasExpanded) {
          figure.classList.add('is-expanded');
          tile.setAttribute('aria-expanded', 'true');
          locked = true;
          clearTimeout(autoplayTimer);
          if (displayedMedia instanceof HTMLVideoElement && displayedMedia.src !== mediaUrl(files[active])) {
            displayedMedia.src = mediaUrl(files[active]);
            displayedMedia.loop = false;
            displayedMedia.load();
            displayedMedia.addEventListener('loadedmetadata', () => updateExpandedAspect(figure, displayedMedia), { once: true });
            displayedMedia.play().catch(() => {});
          }
          updateExpandedAspect(figure, displayedMedia);
        }
        tile.setAttribute('aria-label', `${wasExpanded ? 'Espandi' : 'Riduci'} ${isVideo(files[active]) ? 'video' : 'immagine'} ${active + 1} di ${files.length}`);
        layoutArtGrid();
        if (positions) {
          for (const [item, before] of positions) {
            if (item === figure && !desktopExpansion) continue;
            const after = item.getBoundingClientRect();
            const dx = before.left - after.left;
            const dy = before.top - after.top;
            const sx = desktopExpansion ? before.width / after.width : 1;
            const sy = desktopExpansion ? before.height / after.height : 1;
            if (dx || dy || sx !== 1 || sy !== 1) item.animate([
              { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, transformOrigin: 'top left' },
              { transform: 'translate(0, 0)' }
            ], { duration: desktopExpansion ? 720 : 480, easing: 'cubic-bezier(.22, 1, .36, 1)' });
          }
        }
        updateGradualBlur();
      };
      applyExpansion();
      return;
    }
    const viewer = new URL('./media-viewer.html', document.baseURI);
    viewer.searchParams.set('file', files[active]);
    viewer.searchParams.set('title', tile.dataset.title || 'Opera');
    window.open(viewer.href, '_blank', 'noopener');
  });

  if (inlineExpansion) tile.setAttribute('aria-expanded', 'false');

  show(0);
  const imageIndexes = files.map((file, index) => !isVideo(file) ? index : -1).filter(index => index >= 0);
  if (imageIndexes.length > 1) {
    scheduleAutoplay = () => {
      clearTimeout(autoplayTimer);
      if (locked || hovering || reducedMotion.matches) return;
      autoplayTimer = window.setTimeout(() => {
        if (!document.hidden && figure.getClientRects().length && !isVideo(files[active])) {
          const position = imageIndexes.indexOf(active);
          selected = imageIndexes[(position + 1) % imageIndexes.length];
          show(selected);
        }
        scheduleAutoplay();
      }, 4200);
    };
    scheduleAutoplay();
    window.addEventListener('pagehide', () => clearTimeout(autoplayTimer), { once: true });
  }
}
layoutArtGrid();
window.addEventListener('resize', layoutArtGrid);
