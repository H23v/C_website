const boardMain = document.querySelector('main');
const rainbowBand = document.querySelector('.intro__color-band');

function placeBoardTransition() {
  const mainTop = boardMain.getBoundingClientRect().top;
  const band = rainbowBand.getBoundingClientRect();
  boardMain.style.setProperty('--board-cutover', `${band.top + band.height / 2 - mainTop}px`);
}

placeBoardTransition();
window.addEventListener('load', placeBoardTransition, { once: true });
window.addEventListener('resize', placeBoardTransition);

const handStage = document.querySelector('.scroll-hands');
const handTitle = document.querySelector('.scroll-hands__title');
const handWords = [...handTitle.querySelectorAll('.scroll-hands__word')];
const graphicHand = document.querySelector('.scroll-hands__graphic');
const meshHand = document.querySelector('.scroll-hands__mesh');
const gallery = document.querySelector('#caricature-gallery');
const galleryTitleImage = document.querySelector('.intro__logo img');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = (start, end, value) => {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};

let pendingFrame = false;
function renderScrollScene() {
  pendingFrame = false;
  if (reducedMotion.matches) return;
  const travel = Math.max(1, handStage.offsetHeight - innerHeight * 0.05);
  const progress = clamp((innerHeight * 0.95 - handStage.getBoundingClientRect().top) / travel);
  const graphicGrowth = smooth(0.02, 0.41, progress);
  const morph = smooth(0.46, 0.64, progress);
  const anticipation = smooth(0.7, 0.76, progress) * (1 - smooth(0.78, 0.83, progress));
  const exit = smooth(0.78, 0.92, progress);
  const graphicOpacity = smooth(0.02, 0.17, progress) * (1 - morph);
  const meshOpacity = morph * (1 - smooth(0.81, 0.9, progress));
  const titleOpacity = smooth(0.39, 0.5, progress) * (1 - smooth(0.82, 0.9, progress));
  handTitle.style.opacity = titleOpacity.toFixed(3);
  const arrivals = [smooth(0.4, 0.6, progress), smooth(0.49, 0.69, progress), smooth(0.58, 0.78, progress)];
  const starts = [[-68, -55], [94, -50], [-85, 72]];
  handWords.forEach((word, index) => {
    const arrival = arrivals[index];
    word.style.opacity = arrival.toFixed(3);
    word.style.transform = `translate(${((1 - arrival) * starts[index][0]).toFixed(1)}px, ${((1 - arrival) * starts[index][1]).toFixed(1)}px) rotate(${((1 - arrival) * (index === 1 ? 12 : -7)).toFixed(1)}deg)`;
  });
  graphicHand.style.opacity = graphicOpacity.toFixed(3);
  meshHand.style.opacity = meshOpacity.toFixed(3);
  const handScale = 0.55 + graphicGrowth * 0.65;
  const scaleX = handScale * (1 + anticipation * 0.12) * (1 - exit * 0.88);
  const scaleY = handScale * (1 - anticipation * 0.18) * (1 - exit * 0.88);
  const handTransform = `translateY(calc(-50% + ${((0.5 - graphicGrowth) * 90 - exit * 42).toFixed(1)}px)) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)}) rotate(${(-5 + graphicGrowth * 9 + exit * 18).toFixed(2)}deg)`;
  graphicHand.style.transform = handTransform;
  meshHand.style.transform = handTransform;
}
function scheduleScrollScene() {
  if (pendingFrame) return;
  pendingFrame = true;
  requestAnimationFrame(renderScrollScene);
}
window.addEventListener('scroll', scheduleScrollScene, { passive: true });
window.addEventListener('resize', scheduleScrollScene);
reducedMotion.addEventListener('change', scheduleScrollScene);
scheduleScrollScene();

const defaultTitle = './art/titolo-caricature.png';
const titlePalettes = [
  { main: [239, 181, 205], accent: [184, 219, 193] },
  { main: [244, 215, 151], accent: [214, 190, 224] },
  { main: [188, 219, 198], accent: [239, 181, 205] },
  { main: [183, 213, 241], accent: [237, 153, 101] },
  { main: [213, 191, 224], accent: [244, 215, 151] }
];
const titleImages = [];
const titleOriginal = new Image();
titleOriginal.addEventListener('load', () => {
  const canvas = document.createElement('canvas');
  canvas.width = titleOriginal.naturalWidth;
  canvas.height = titleOriginal.naturalHeight;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(titleOriginal, 0, 0);
  const original = context.getImageData(0, 0, canvas.width, canvas.height);
  titlePalettes.forEach(({ main, accent }) => {
    const variant = new ImageData(new Uint8ClampedArray(original.data), canvas.width, canvas.height);
    for (let pixel = 0; pixel < variant.data.length; pixel += 4) {
      if (!variant.data[pixel + 3]) continue;
      const isAccent = original.data[pixel + 2] > original.data[pixel] + 20;
      const color = isAccent ? accent : main;
      variant.data[pixel] = color[0];
      variant.data[pixel + 1] = color[1];
      variant.data[pixel + 2] = color[2];
    }
    context.putImageData(variant, 0, 0);
    const image = new Image();
    image.src = canvas.toDataURL('image/png');
    titleImages.push(image);
  });
});
titleOriginal.src = defaultTitle;
function showTitleForCard(card) {
  if (!card) return;
  const cards = [...gallery.querySelectorAll('.bounce-cards__card')];
  const index = cards.indexOf(card);
  if (index < 0) return;
  if (!titleImages[index]?.naturalWidth) return;
  const source = titleImages[index % titleImages.length].src;
  if (galleryTitleImage.getAttribute('src') !== source) galleryTitleImage.src = source;
}
gallery.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch') {
    event.stopPropagation();
    return;
  }
  showTitleForCard(event.target.closest('.bounce-cards__card'));
}, { capture: true, passive: true });
gallery.addEventListener('pointerdown', event => {
  showTitleForCard(event.target.closest('.bounce-cards__card'));
  if (event.pointerType === 'touch') event.stopPropagation();
}, { capture: true, passive: true });
gallery.addEventListener('focusin', event => showTitleForCard(event.target.closest('.bounce-cards__card')));
gallery.addEventListener('pointerleave', event => {
  if (event.pointerType === 'mouse') galleryTitleImage.src = defaultTitle;
});
