const card = document.querySelector('#index-card');
const paper = card.querySelector('.paper-crumple');
const fallback = paper.querySelector('.paper-crumple-fallback');
const editor = paper.querySelector('.paper-letter-text');
const languageButton = paper.querySelector('.paper-letter-language');
const notepad = new Image();
notepad.src = './assets/notepad-inner.webp';

const drafts = {
  it: 'Io e il mio sito non raccogliamo alcun dato personale. Non distribuiamo cookie, nessun tracker o pubblicità mirata 🙂‍↕️.\n\n© 2026 | Chiara Bertasini - Prendi pure ciò che ti serve, ma per favore, lasciami almeno il merito.',
  en: 'My site and I do not collect any personal data. We do not use cookies, trackers, or targeted advertising 🙂‍↕️.\n\n© 2026 | Chiara Bertasini - Feel free to take what you need, but please give me credit.'
};

let language = 'it';
let opening = 0;
let dispose;
let textureCanvas;
editor.textContent = drafts.it;

function drawWrappedText(context, text, x, y, maxWidth, lineHeight) {
  let line = '';
  for (const word of text.split(' ')) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > maxWidth) {
      context.fillText(line, x, y);
      y += lineHeight;
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) {
    context.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

function paintLetter() {
  if (!textureCanvas) return;
  const context = textureCanvas.getContext('2d');
  const width = textureCanvas.width;
  const height = textureCanvas.height;
  context.clearRect(0, 0, width, height);
  context.drawImage(notepad, 0, 0, width, height);

  const label = language === 'it' ? 'GB' : 'IT';
  const buttonX = width * .75;
  const buttonY = height * .113;
  const buttonWidth = width * .05;
  const buttonHeight = height * .037;
  context.fillStyle = '#f1d8e9';
  context.fillRect(buttonX, buttonY, buttonWidth, buttonHeight);
  context.fillStyle = '#413642';
  context.font = '600 40px Arial, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(label, buttonX + buttonWidth / 2, buttonY + buttonHeight / 2);

  context.fillStyle = '#303030';
  context.font = '44px Arial, sans-serif';
  context.textAlign = 'left';
  context.textBaseline = 'top';
  const x = width * .075;
  const maxWidth = width * .85;
  const lineHeight = 64;
  let y = height * .232;
  for (const line of drafts[language].split(/\r?\n/)) {
    y = line ? drawWrappedText(context, line, x, y, maxWidth, lineHeight) : y + lineHeight;
  }

  fallback.src = textureCanvas.toDataURL('image/png');
  dispose?.refreshTexture?.();
}

async function getTextureCanvas() {
  if (textureCanvas) return textureCanvas;
  await notepad.decode();
  textureCanvas = document.createElement('canvas');
  textureCanvas.width = 1600;
  textureCanvas.height = Math.round(textureCanvas.width * notepad.naturalHeight / notepad.naturalWidth);
  paintLetter();
  return textureCanvas;
}

const paperModule = import('./paper-crumple.js').catch(() => null);

async function updateLetter() {
  const current = ++opening;
  dispose?.();
  dispose = undefined;
  paper.dataset.status = 'idle';
  paper.querySelector('.paper-crumple-hit').hidden = true;
  if (card.hidden) return;
  fallback.hidden = false;

  let canvas;
  try {
    canvas = await getTextureCanvas();
  } catch {
    paper.dataset.status = 'error';
    return;
  }
  if (opening !== current) return;
  const module = await paperModule;
  if (opening !== current || !module) return;
  try {
    dispose = module.mountPaper(paper, canvas);
  } catch {
    paper.dataset.status = 'error';
    fallback.hidden = false;
  }
}

let paintFrame = 0;
function schedulePaint() {
  cancelAnimationFrame(paintFrame);
  paintFrame = requestAnimationFrame(paintLetter);
}

editor.addEventListener('input', () => {
  drafts[language] = editor.innerText;
  schedulePaint();
});

languageButton.addEventListener('click', () => {
  drafts[language] = editor.innerText;
  language = language === 'it' ? 'en' : 'it';
  card.lang = language;
  editor.textContent = drafts[language];
  languageButton.textContent = language === 'it' ? 'GB' : 'IT';
  languageButton.setAttribute('aria-label', language === 'it' ? 'Passa alla versione inglese' : 'Passa alla versione italiana');
  schedulePaint();
});

new MutationObserver(updateLetter).observe(card, { attributes: true, attributeFilter: ['hidden'] });
