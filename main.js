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

const bouquetViewer = document.querySelector('model-viewer');

bouquetViewer.addEventListener('load', async () => {
  const materials = bouquetViewer.model.materials;
  const textureChanges = [
    { names: ['PESCE-Def', 'PESCE-Def.001'], path: './assets/pesce-pastello.png' },
    { names: ['Material'], path: './assets/Flower_Bake_01_Disegno2.png' },
    { names: ['Flower_Bake_02_DIFF'], path: './assets/Flower_Bake_02_Disegno2.png' },
  ];

  const changes = (await Promise.all(textureChanges.map(async ({ names, path }) => {
    const slots = names.map(name => {
      const material = materials.find(item => item.name === name);
      const baseColor = material?.pbrMetallicRoughness.baseColorTexture;
      return { name, baseColor, originalTexture: baseColor?.texture };
    });

    if (slots.some(slot => !slot.originalTexture)) {
      console.warn('Materiale o texture originale mancante:', names);
      return null;
    }

    try {
      const nextTexture = await bouquetViewer.createTexture(path);
      return { slots, nextTexture };
    } catch (error) {
      console.error(`Impossibile caricare la texture ${path}.`, error);
      return null;
    }
  }))).filter(Boolean);

  if (!changes.length) return;

  let showSecondDrawing = false;
  setInterval(() => {
    showSecondDrawing = !showSecondDrawing;
    for (const { slots, nextTexture } of changes) {
      for (const { baseColor, originalTexture } of slots) {
        baseColor.setTexture(showSecondDrawing ? nextTexture : originalTexture);
      }
    }
  }, 400);
}, { once: true });

