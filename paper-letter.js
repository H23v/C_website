const card = document.querySelector('#index-card');
const paper = card.querySelector('.paper-crumple');
const fallback = paper.querySelector('img');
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

const letterSource = findLetter();
const paperModule = import('./paper-crumple.js').catch(() => null);

async function updateLetter() {
  const current = ++opening;
  dispose?.();
  dispose = undefined;
  paper.dataset.status = 'idle';
  paper.querySelector('button').hidden = true;
  if (card.hidden) return;
  fallback.hidden = false;
  const source = await letterSource;
  if (opening !== current || !source) return;

  fallback.src = source;

  const module = await paperModule;
  if (opening !== current || !module) return;
  try {
    dispose = module.mountPaper(paper, source);
  } catch {
    paper.dataset.status = 'error';
    fallback.hidden = false;
  }
}

new MutationObserver(updateLetter).observe(card, { attributes: true, attributeFilter: ['hidden'] });
