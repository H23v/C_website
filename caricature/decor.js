const decorLayer = document.querySelector('.caricature-decor');
const decorImages = [];

for (let number = 3; number <= 49; number++) {
  const index = number - 3;
  const image = document.createElement('img');
  image.src = `./decor/Risorsa%20${number}.png`;
  image.alt = '';
  image.decoding = 'async';
  const lane = index % 7;
  const y = (index * 37 + 9) % 92;
  const x = lane < 2 ? -2 + (index * 3) % 10
    : lane < 4 ? 88 + (index * 5) % 11
      : lane === 4 ? 26 + (index * 11) % 22
        : lane === 5 ? 53 + (index * 7) % 22
          : 13 + (index * 13) % 72;
  image.style.left = `${x}%`;
  image.style.top = `${y}%`;
  image.style.setProperty('--decor-opacity', number >= 48 ? '.24' : number <= 11 ? '.48' : '.38');
  image.style.setProperty('--decor-rotation', `${(index * 17) % 35 - 17}deg`);
  image.style.setProperty('--decor-delay', `${-(index % 9) * .75}s`);
  image.dataset.depth = String(.4 + (index % 5) * .18);
  image.addEventListener('load', () => {
    // Many supplied fragments are only a few pixels wide; keep them at native size.
    const scale = image.naturalWidth > 100 ? .62 : 1;
    image.style.width = `${Math.round(image.naturalWidth * scale)}px`;
    if (image.naturalWidth < 12) image.style.opacity = '.25';
  }, { once: true });
  decorLayer.append(image);
  decorImages.push(image);
}

let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;
let motionFrame = 0;
function moveDecor() {
  currentX += (targetX - currentX) * .08;
  currentY += (targetY - currentY) * .08;
  for (const image of decorImages) {
    const depth = Number(image.dataset.depth);
    image.style.transform = `translate3d(${(currentX * depth).toFixed(2)}px, ${(currentY * depth).toFixed(2)}px, 0) rotate(${image.style.getPropertyValue('--decor-rotation')})`;
  }
  if (Math.abs(targetX - currentX) + Math.abs(targetY - currentY) > .05) motionFrame = requestAnimationFrame(moveDecor);
  else motionFrame = 0;
}
function scheduleDecorMotion() {
  if (!motionFrame && !matchMedia('(prefers-reduced-motion: reduce)').matches) motionFrame = requestAnimationFrame(moveDecor);
}
window.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;
  targetX = (event.clientX / innerWidth - .5) * 22;
  targetY = (event.clientY / innerHeight - .5) * 18;
  scheduleDecorMotion();
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => {
  targetX = 0;
  targetY = 0;
  scheduleDecorMotion();
});
