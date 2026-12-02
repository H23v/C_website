const card = document.querySelector('#index-card');
const paper = card.querySelector('.paper-crumple');
const fallback = paper.querySelector('img');
const note = paper.querySelector('.letter-note');
const sources = ['./assets/lettera.webp', './assets/lettera.png', './assets/lettera.jpg'];
let opening = 0;
let dispose;

async function findLetter() {
  for (const src of sources) {
    const candidate = new Image();
    candidate.src = src;
    try {
      await candidate.decode();
      return src;
    } catch {
      // Continue with the next supported image format.
    }
  }
}

async function updateLetter() {
  const current = ++opening;
  dispose?.();
  dispose = undefined;
  paper.dataset.status = 'idle';
  paper.querySelector('button').hidden = true;
  if (card.hidden) return;
  const source = await findLetter();
  if (opening !== current || !source) return;

  fallback.src = source;
  fallback.hidden = false;
  note.hidden = true;

  try {
    const { mountPaper } = await import('./paper-crumple.js');
    if (opening === current) dispose = mountPaper(paper, source);
  } catch {
    // The original letter stays visible if the interactive renderer cannot load.
  }
}

new MutationObserver(updateLetter).observe(card, { attributes: true, attributeFilter: ['hidden'] });
