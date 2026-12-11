const toggle = document.querySelector('#index-toggle');
const card = document.querySelector('#index-card');
const bouquetViewer = document.querySelector('model-viewer');
const modelLoading = document.querySelector('.model-loading');
const latticeLoader = modelLoading.querySelector('.lattice-loader');
const latticeTimer = latticeLoader.querySelector('.lattice-loader__timer');
const latticeStartedAt = performance.now();
const latticeClock = window.setInterval(() => {
  latticeTimer.textContent = `${((performance.now() - latticeStartedAt) / 1000).toFixed(1)}s`;
}, 100);
const mobileHome = matchMedia('(max-width: 640px)');
const contactTrigger = document.querySelector('.model-hotspot--contact');
const identity = document.querySelector('#home-identity');

function markModelReady() {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    bouquetViewer.classList.add('is-model-ready');
    clearInterval(latticeClock);
    latticeTimer.textContent = `${((performance.now() - latticeStartedAt) / 1000).toFixed(1)}s`;
    latticeLoader.dataset.status = 'done';
    latticeLoader.querySelector('.lattice-loader__sr').textContent = `Modello 3D pronto in ${latticeTimer.textContent}`;
    window.setTimeout(() => modelLoading.classList.add('is-hidden'), 500);
  }));
}

bouquetViewer.addEventListener('load', markModelReady, { once: true });
if (bouquetViewer.loaded) markModelReady();

function setContactOpen(open) {
  identity.classList.toggle('is-visible', open);
  contactTrigger.setAttribute('aria-expanded', String(open));
}

function updateModelFraming() {
  bouquetViewer.setAttribute('camera-orbit', mobileHome.matches ? '235deg 78deg 103%' : '235deg 78deg 95%');
  if (!mobileHome.matches) setContactOpen(false);
}

setContactOpen(false);
updateModelFraming();
mobileHome.addEventListener('change', updateModelFraming);
contactTrigger.addEventListener('click', event => {
  event.stopPropagation();
  setContactOpen(!identity.classList.contains('is-visible'));
});

function setCardOpen(open) {
  card.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
}

toggle.addEventListener('click', () => setCardOpen(card.hidden));

document.addEventListener('click', (event) => {
  if (!card.hidden && !card.contains(event.target) && !toggle.contains(event.target)) {
    setCardOpen(false);
  }
  if (identity.classList.contains('is-visible') && !identity.contains(event.target) && !contactTrigger.contains(event.target)) {
    setContactOpen(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !card.hidden) {
    setCardOpen(false);
    toggle.focus();
  }
  if (event.key === 'Escape' && identity.classList.contains('is-visible')) {
    setContactOpen(false);
    contactTrigger.focus();
  }
});

let modelAnimationsStarted = false;
async function startModelAnimations() {
  if (modelAnimationsStarted || !bouquetViewer.loaded) return modelAnimationsStarted;
  const animations = bouquetViewer.availableAnimations;
  if (!animations?.length) return false;
  modelAnimationsStarted = true;
  bouquetViewer.animationName = animations[0];
  // Wait for model-viewer's property update: it restarts the primary clip and
  // would otherwise stop the additional clips appended in the same tick.
  await bouquetViewer.updateComplete;
  bouquetViewer.play({ repetitions: Infinity });
  for (const name of animations.slice(1)) {
    bouquetViewer.appendAnimation(name, { repetitions: Infinity });
  }
  return true;
}
const animationCheck = setInterval(() => {
  if (bouquetViewer.loaded) {
    clearInterval(animationCheck);
    void startModelAnimations();
    void startFlowerTextureCycle();
  }
}, 250);
bouquetViewer.addEventListener('load', () => {
  clearInterval(animationCheck);
  void startModelAnimations();
  void startFlowerTextureCycle();
}, { once: true });

let flowerCycleStarted = false;
async function startFlowerTextureCycle() {
  if (flowerCycleStarted || !bouquetViewer.loaded) return;
  const materials = bouquetViewer.model?.materials ?? [];
  const firstFlower = materials.filter(material => material.name === 'Material.002');
  const secondFlower = materials.filter(material => material.name.startsWith('Flower_Bake_02_DIFF'));
  if (!firstFlower.length || !secondFlower.length) return;
  flowerCycleStarted = true;

  const paths = [
    ['Flower_Bake_01_Disegno2.png', 'Flower_Bake_02_Disegno2.png'],
    ['Flower_Bake_01_Disegno3.png', 'Flower_Bake_02_Disegno3.png']
  ];
  const frames = await Promise.all(paths.map(pair => Promise.all(
    pair.map(filename => bouquetViewer.createTexture(`./assets/flower-textures/${filename}`))
  )));

  // The GLB maps these flower materials with TEXCOORD_1. Newly created
  // model-viewer textures default to UV0, which misaligns the artwork.
  const useFlowerUv = texture => {
    const source = texture.source;
    const nativeTexture = Object.getOwnPropertySymbols(Object.getPrototypeOf(source))
      .map(symbol => source[symbol])
      .find(value => value?.isTexture);
    if (!nativeTexture) return false;
    nativeTexture.channel = 1;
    return true;
  };
  if (!frames.flat().every(useFlowerUv)) return;

  let current = 0;
  const showFrame = index => {
    const [firstTexture, secondTexture] = frames[index];
    for (const material of firstFlower) {
      material.pbrMetallicRoughness.baseColorTexture.setTexture(firstTexture);
    }
    for (const material of secondFlower) {
      material.pbrMetallicRoughness.baseColorTexture.setTexture(secondTexture);
    }
  };

  showFrame(current);
  setInterval(() => {
    current = 1 - current;
    showFrame(current);
  }, 1800);
}

