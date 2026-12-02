const toggle = document.querySelector('#index-toggle');
const card = document.querySelector('#index-card');

function setCardOpen(open) {
  card.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
}

toggle.addEventListener('click', () => setCardOpen(card.hidden));

document.addEventListener('click', (event) => {
  if (!card.hidden && !card.contains(event.target) && !toggle.contains(event.target)) {
    setCardOpen(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !card.hidden) {
    setCardOpen(false);
    toggle.focus();
  }
});

const tvViewer = document.querySelector('model-viewer');

tvViewer.addEventListener('load', async () => {
  const materials = tvViewer.model.materials;

  const texturePaths = {
    'TV-scocca': './assets/tv-pastello.png',
    'TV-schermo': './assets/tv-pastello.png',
    'PESCE-Def': './assets/pesce-pastello.png',
  };

  const slots = Object.entries(texturePaths).map(([name, path]) => {
    const material = materials.find(material => material.name === name);
    const baseColor = material?.pbrMetallicRoughness.baseColorTexture;
    return { name, path, baseColor, originalTexture: baseColor?.texture };
  });

  const missing = slots.filter(slot => !slot.originalTexture);
  if (missing.length) {
    console.warn('Materiale o texture originale mancante:', missing.map(slot => slot.name));
    return;
  }

  try {
    const [tvPastel, fishPastel] = await Promise.all([
      tvViewer.createTexture(texturePaths['TV-scocca']),
      tvViewer.createTexture(texturePaths['PESCE-Def']),
    ]);

    let showPastel = false;

    setInterval(() => {
      showPastel = !showPastel;

      for (const { path, baseColor, originalTexture } of slots) {
        const pastel = path === texturePaths['PESCE-Def'] ? fishPastel : tvPastel;
        baseColor.setTexture(showPastel ? pastel : originalTexture);
      }
    }, 400);
  } catch (error) {
    console.error('Impossibile caricare le texture a pastello.', error);
  }
}, { once: true });

