const card = document.querySelector('#index-card');
const paper = card.querySelector('.paper-crumple');
const fallback = paper.querySelector('.paper-crumple-fallback');
const languageButtons = [...paper.querySelectorAll('[data-letter-lang]')];
const accessibleText = paper.querySelector('.paper-letter-accessible');
const notepad = new Image();
notepad.src = './assets/notepad.png';

const notices = {
  it: [
    'Io e il mio sito non raccogliamo alcun dato personale. Non distribuiamo cookie, nessun tracker o pubblicità mirata 🙂‍↕️.',
    '© 2026 | Chiara Bertasini - Prendi pure ciò che ti serve, ma per favore, lasciami almeno il merito.'
  ],
  en: [
    'My site and I do not collect any personal data. We do not use cookies, trackers, or targeted advertising 🙂‍↕️.',
    '© 2026 | Chiara Bertasini - Feel free to take what you need, but please give me credit.'
  ]
};

const textures = new Map();
let language = 'it';
let opening = 0;
let dispose;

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

async function letterTexture(lang) {
  if (textures.has(lang)) return textures.get(lang);
  await notepad.decode();
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = Math.round(canvas.width * notepad.naturalHeight / notepad.naturalWidth);
  const context = canvas.getContext('2d');
  context.drawImage(notepad, 0, 0, canvas.width, canvas.height);
  context.fillStyle = '#303030';
  context.font = '58px Arial, sans-serif';
  context.textBaseline = 'top';
  const x = canvas.width * .115;
  const maxWidth = canvas.width * .77;
  const lineHeight = 78;
  let y = canvas.height * .285;
  y = drawWrappedText(context, notices[lang][0], x, y, maxWidth, lineHeight);
  drawWrappedText(context, notices[lang][1], x, y + lineHeight * .8, maxWidth, lineHeight);
  const url = canvas.toDataURL('image/png');
  textures.set(lang, url);
  return url;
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

  let source;
  try {
    source = await letterTexture(language);
  } catch {
    paper.dataset.status = 'error';
    return;
  }
  if (opening !== current) return;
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

languageButtons.forEach(button => button.addEventListener('click', () => {
  const next = button.dataset.letterLang;
  if (next === language) return;
  language = next;
  card.lang = next;
  accessibleText.querySelectorAll('p').forEach((paragraph, index) => {
    paragraph.textContent = notices[next][index];
  });
  languageButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  updateLetter();
}));

new MutationObserver(updateLetter).observe(card, { attributes: true, attributeFilter: ['hidden'] });
