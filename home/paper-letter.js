const card = document.querySelector('#index-card');
const paper = card.querySelector('.paper-crumple');
const fallback = paper.querySelector('.paper-crumple-fallback');
const editor = paper.querySelector('.paper-letter-text');
const languageButton = paper.querySelector('.paper-letter-language');
const letterImage = './assets/illustrations/notepad-inner.webp';

const drafts = {
  it: 'Io e il mio sito non raccogliamo alcun dato personale. Non distribuiamo cookie, nessun tracker o pubblicità mirata 🙂‍↕️.\n\n© 2026 | Chiara Bertasini - Prendi pure ciò che ti serve, ma per favore, lasciami almeno il merito.',
  en: 'My site and I do not collect any personal data. We do not use cookies, trackers, or targeted advertising 🙂‍↕️.\n\n© 2026 | Chiara Bertasini - Feel free to take what you need, but please give me credit.'
};

let language = 'it';
let opening = 0;
let dispose;
let typingTimer = 0;
let settleTimer = 0;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
editor.textContent = drafts.it;

function finishTyping() {
  if (!typingTimer && !settleTimer) return;
  clearInterval(typingTimer);
  clearTimeout(settleTimer);
  typingTimer = settleTimer = 0;
  editor.textContent = drafts[language];
  editor.style.minHeight = '';
}

function typeText() {
  finishTyping();
  const fullText = drafts[language];
  editor.textContent = fullText;
  if (!fullText || reduceMotion.matches) return;

  editor.style.minHeight = `${editor.offsetHeight}px`;
  editor.replaceChildren();
  const characters = typeof Intl.Segmenter === 'function'
    ? [...new Intl.Segmenter(card.lang, { granularity: 'grapheme' }).segment(fullText)].map(part => part.segment)
    : Array.from(fullText);
  const startedAt = performance.now();
  let written = 0;

  const step = () => {
    if (card.hidden || paper.dataset.folding === 'true') {
      finishTyping();
      return;
    }
    const target = Math.min(characters.length, Math.max(1, Math.ceil(characters.length * (performance.now() - startedAt) / 1600)));
    const fragment = document.createDocumentFragment();
    while (written < target) {
      const glyph = document.createElement('span');
      glyph.className = 'paper-letter-glyph';
      glyph.textContent = characters[written++];
      fragment.append(glyph);
    }
    editor.append(fragment);
    if (written === characters.length) {
      clearInterval(typingTimer);
      typingTimer = 0;
      settleTimer = setTimeout(() => {
        settleTimer = 0;
        editor.textContent = drafts[language];
        editor.style.minHeight = '';
      }, 550);
    }
  };

  typingTimer = setInterval(step, 20);
  step();
}

const paperModule = import('./paper-crumple.js').catch(() => null);

async function updateLetter() {
  const current = ++opening;
  finishTyping();
  dispose?.();
  dispose = undefined;
  paper.dataset.status = 'idle';
  paper.querySelector('.paper-crumple-hit').hidden = true;
  if (card.hidden) return;

  fallback.hidden = false;
  typeText();
  const module = await paperModule;
  if (opening !== current || !module) return;
  try {
    dispose = module.mountPaper(paper, letterImage);
  } catch {
    paper.dataset.status = 'error';
    fallback.hidden = false;
  }
}

editor.addEventListener('focus', finishTyping);
editor.addEventListener('input', () => {
  clearInterval(typingTimer);
  clearTimeout(settleTimer);
  typingTimer = settleTimer = 0;
  editor.style.minHeight = '';
  drafts[language] = editor.innerText;
});

languageButton.addEventListener('click', () => {
  finishTyping();
  drafts[language] = editor.innerText;
  language = language === 'it' ? 'en' : 'it';
  card.lang = language;
  languageButton.textContent = language === 'it' ? 'GB' : 'IT';
  languageButton.setAttribute('aria-label', language === 'it' ? 'Passa alla versione inglese' : 'Passa alla versione italiana');
  typeText();
});

new MutationObserver(updateLetter).observe(card, { attributes: true, attributeFilter: ['hidden'] });
new MutationObserver(changes => {
  if (paper.dataset.folding === 'true') finishTyping();
  else if (!card.hidden && changes.some(change => change.oldValue === 'true')) typeText();
}).observe(paper, { attributes: true, attributeFilter: ['data-folding'], attributeOldValue: true });
