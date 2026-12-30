const buttonCanvas = document.querySelector('#buttonCanvas');
const textInput = document.querySelector('#inputTesto');
const mainButton = document.querySelector('#mainBtn');
const playButton = document.querySelector('#playBtn');
const stopButton = document.querySelector('#stopBtn');
const editButton = document.querySelector('#editBtn');
const screenshotButton = document.querySelector('#screenshotBtn');
const refreshButton = document.querySelector('#refreshBtn');
const themeButton = document.querySelector('#toggleBtn');
const infoButton = document.querySelector('#infoBtn');
const helpOverlay = document.querySelector('#helpOverlay');
const cursorPrompt = document.querySelector('#cursorPrompt');
const customCursor = document.querySelector('#customCursor');
const palmDecor = document.querySelector('#palmDecor');
const palmToggle = document.querySelector('#palmToggle');
fetch('./assets/ascii-palm.txt')
  .then(response => { if (!response.ok) throw new Error('Palm artwork unavailable'); return response.text(); })
  .then(art => palmDecor.querySelectorAll('.ascii-palm').forEach(palm => { palm.textContent = art.trimEnd(); }))
  .catch(error => console.warn(error));
const modeStatus = document.querySelector('#modeStatus');
const generatedButtons = () => [...buttonCanvas.querySelectorAll('.generated-button:not(#duckBtn)')];

const randomMessages = [
  'ദ്ദ☕（• ˕ •マ', 'ก็็็็็็็็็็็็็็็็็็', '🕯', 'relax ☕︎',
  'You have entered a cyber oasis, inhabited only by wandering buttons. No guardians needed, no spies anywhere: here nothing can threaten your freedom or take your digital existence.',
  'Oh look! a duck', '⊹ ࣪ ﹏𓊝﹏𓂁﹏⊹ ࣪ ˖', '𖠋', 'bla bla bla', '⊹₊⋆',
];
const mapping = {
  'ദ്ദ☕（• ˕ •マ': '©',
  'ก็็็็็็็็็็็็็็็็็็': 'ก็็็็็็็็็็็็็็็็็็',
  '🕯': ['🕯', '⋆.˚'],
  'relax ☕︎': ['☕︎', '₊˚♬˚.', '༄'],
  'You have entered a cyber oasis, inhabited only by wandering buttons. No guardians needed, no spies anywhere: here nothing can threaten your freedom or take your digital existence.': '✦',
  'Oh look! a duck': '♡',
  '⊹ ࣪ ﹏𓊝﹏𓂁﹏⊹ ࣪ ˖': ['💣', '𓊝', '🦈'],
  '𖠋': '𖠋',
  'bla bla bla': '💬',
  '⊹₊⋆': ['⋆', '⋆˚☆˖°⋆｡° ✮˖ ࣪ ⊹⋆.˚'],
};
const mainMessages = ['Opss', 'Sorry.. °◠°', 'okay, stop now ⚠︎', 'DO NOT TOUCH!', "ᶠᶸᶜᵏᵏᵧₒᵤ! I'm leaving"];
let mode = 'playing';
let generationTimer = 0;
let lastSpawnAt = -Infinity;
let lastRandom = null;
let mainClickCount = 0;
let randomClickEnabled = false;
let duckState = 0;
let activeEditor = null;
const draggedButtons = new WeakSet();
let promptTimer = 0;
const promptLetters = cursorPrompt.textContent;
cursorPrompt.replaceChildren(...[...promptLetters].map((letter, index) => {
  const span = document.createElement('span');
  span.textContent = letter === ' ' ? '\u00a0' : letter;
  span.style.setProperty('--index', index);
  return span;
}));
function hidePrompt() {
  clearTimeout(promptTimer);
  cursorPrompt.hidden = true;
}
function showPrompt(x, y) {
  hidePrompt();
  cursorPrompt.style.left = `${x}px`;
  cursorPrompt.style.top = `${y}px`;
  cursorPrompt.hidden = false;
  promptTimer = setTimeout(hidePrompt, 3400);
}

function updateMode(nextMode) {
  mode = nextMode;
  clearInterval(generationTimer);
  document.body.classList.toggle('mode-paused', mode === 'paused');
  document.body.classList.toggle('mode-edit', mode === 'edit');
  playButton.setAttribute('aria-pressed', String(mode === 'playing'));
  stopButton.setAttribute('aria-pressed', String(mode === 'paused'));
  editButton.setAttribute('aria-pressed', String(mode === 'edit'));
  modeStatus.textContent = mode === 'playing' ? '[ auto : on ]' : mode === 'edit' ? '[ edit : on ]' : '[ auto : off ]';
  if (mode === 'playing') generationTimer = setInterval(spawnButton, 420);
  if (mode !== 'edit') finishEditing(true);
}

function buttonText() {
  const typed = textInput.value.trim();
  if (typed) return typed;
  const mapped = mapping[lastRandom];
  if (Array.isArray(mapped)) return mapped[Math.floor(Math.random() * mapped.length)];
  return mapped || '𝓯𝓻𝓮𝓮 button';
}

function spawnButton() {
  if (mode !== 'playing') return;
  lastSpawnAt = performance.now();
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'generated-button';
  button.textContent = buttonText();
  buttonCanvas.append(button);
  const rect = button.getBoundingClientRect();
  button.style.left = `${Math.round(Math.random() * Math.max(0, innerWidth - rect.width - 16) + 8)}px`;
  button.style.top = `${Math.round(Math.random() * Math.max(0, innerHeight - rect.height - 16) + 8)}px`;
  // Keep the pattern growing beyond the first full screen. Recycle only at a
  // generous safety limit so a page left open for hours remains responsive.
  if (buttonCanvas.childElementCount > 2400) buttonCanvas.firstElementChild?.remove();
}

function finishEditing(save) {
  if (!activeEditor) return;
  const { field, button } = activeEditor;
  if (save && field.value.trim()) button.textContent = field.value.trim();
  field.remove();
  activeEditor = null;
}

function editGeneratedButton(button) {
  finishEditing(true);
  const rect = button.getBoundingClientRect();
  const field = document.createElement('textarea');
  field.className = 'inline-button-editor';
  field.value = button.textContent;
  field.style.left = `${Math.min(rect.left, innerWidth - Math.max(150, rect.width) - 8)}px`;
  field.style.top = `${Math.min(rect.top, innerHeight - Math.max(45, rect.height) - 8)}px`;
  field.style.width = `${Math.max(150, rect.width)}px`;
  field.style.height = `${Math.max(45, rect.height)}px`;
  document.body.append(field);
  activeEditor = { field, button };
  field.focus();
  field.select();
  field.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); finishEditing(false); }
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); finishEditing(true); }
  });
  field.addEventListener('blur', () => finishEditing(true), { once: true });
}

function handleDuckClick(duckButton) {
  if (duckState === 0) {
    duckState = 1;
    duckButton.textContent = '𓅷';
    generatedButtons().forEach(button => { if (button.textContent === 'Oh look! a duck') button.textContent = '( ˶°ㅁ°) !!'; });
  } else if (duckState === 1) {
    duckState = 2;
    duckButton.textContent = '˗ˏˋ𓅭ˎˊ˗';
    generatedButtons().forEach(button => { if (button.textContent === '( ˶°ㅁ°) !!') button.textContent = 'Oh look! a duck'; });
  } else {
    duckButton.textContent = duckButton.textContent === '˗ˏˋ𓅭ˎˊ˗' ? '˗ˏˋ 𓅰ˎˊ˗' : '˗ˏˋ𓅭ˎˊ˗';
  }
}

function randomizeButtons() {
  const message = randomMessages[Math.floor(Math.random() * randomMessages.length)];
  lastRandom = message;
  generatedButtons().forEach(button => { button.textContent = message; });
  let duckButton = document.querySelector('#duckBtn');
  if (message !== 'Oh look! a duck' && duckButton) {
    duckButton.remove();
    duckState = 0;
  } else if (message === 'Oh look! a duck' && !duckButton) {
    duckButton = document.createElement('button');
    duckButton.type = 'button';
    duckButton.id = 'duckBtn';
    duckButton.className = 'generated-button';
    duckButton.textContent = '🥚';
    duckButton.style.left = '50%';
    duckButton.style.top = '50%';
    duckButton.style.transform = 'translate(-50%, -50%)';
    buttonCanvas.append(duckButton);
  }
}

buttonCanvas.addEventListener('pointerover', event => {
  if (mode === 'playing' && event.target.closest('.generated-button') && performance.now() - lastSpawnAt > 320) spawnButton();
});

let drag = null;
buttonCanvas.addEventListener('pointerdown', event => {
  const button = event.target.closest('.generated-button');
  if (!button || mode !== 'paused') return;
  drag = { button, pointerId: event.pointerId, x: event.clientX, y: event.clientY, left: button.offsetLeft, top: button.offsetTop, moved: false };
  button.setPointerCapture(event.pointerId);
  button.classList.add('is-dragging');
});
buttonCanvas.addEventListener('pointermove', event => {
  if (!drag || drag.pointerId !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (Math.hypot(dx, dy) > 4) drag.moved = true;
  if (!drag.moved) return;
  drag.button.style.left = `${Math.max(0, Math.min(innerWidth - drag.button.offsetWidth, drag.left + dx))}px`;
  drag.button.style.top = `${Math.max(0, Math.min(innerHeight - drag.button.offsetHeight, drag.top + dy))}px`;
});
function endDrag(event) {
  if (!drag || drag.pointerId !== event.pointerId) return;
  const { button, moved } = drag;
  button.classList.remove('is-dragging');
  if (moved) { draggedButtons.add(button); setTimeout(() => draggedButtons.delete(button), 0); }
  drag = null;
}
buttonCanvas.addEventListener('pointerup', endDrag);
buttonCanvas.addEventListener('pointercancel', endDrag);

buttonCanvas.addEventListener('click', event => {
  const button = event.target.closest('.generated-button');
  if (!button) return;
  if (draggedButtons.has(button)) return;
  if (!cursorPrompt.hidden) hidePrompt();
  if (mode === 'edit') { editGeneratedButton(button); return; }
  if (button.id === 'duckBtn') { handleDuckClick(button); return; }
  if (randomClickEnabled && Math.random() < .2) randomizeButtons();
});

mainButton.addEventListener('click', event => {
  const typed = textInput.value.trim();
  const message = typed || mainMessages[mainClickCount++ % mainMessages.length];
  lastRandom = null;
  generatedButtons().forEach(button => { button.textContent = message; });
  randomClickEnabled = true;
  showPrompt(event.clientX, event.clientY);
});
document.addEventListener('pointermove', event => {
  if (matchMedia('(pointer: fine)').matches && event.pointerType !== 'touch') {
    document.body.classList.add('has-custom-cursor');
    customCursor.style.left = `${event.clientX}px`;
    customCursor.style.top = `${event.clientY}px`;
  }
  if (!cursorPrompt.hidden) {
    cursorPrompt.style.left = `${event.clientX}px`;
    cursorPrompt.style.top = `${event.clientY}px`;
  }
});
document.documentElement.addEventListener('pointerleave', () => document.body.classList.remove('has-custom-cursor'));
palmToggle.addEventListener('click', () => {
  const visible = palmDecor.hidden;
  palmDecor.hidden = !visible;
  palmToggle.setAttribute('aria-pressed', String(visible));
  palmToggle.setAttribute('aria-label', visible ? 'Nascondi le palme ASCII' : 'Mostra le palme ASCII');
});
playButton.addEventListener('click', () => updateMode('playing'));
stopButton.addEventListener('click', () => updateMode('paused'));
editButton.addEventListener('click', () => updateMode(mode === 'edit' ? 'paused' : 'edit'));
refreshButton.addEventListener('click', () => location.reload());

function normalizedHex(value) {
  const raw = value.trim().replace(/^#/, '');
  if (/^[\da-f]{3}$/i.test(raw)) return `#${[...raw].map(char => char + char).join('').toUpperCase()}`;
  return /^[\da-f]{6}$/i.test(raw) ? `#${raw.toUpperCase()}` : null;
}
function setPalette(kind, property, value) {
  const hex = normalizedHex(value);
  if (!hex) return false;
  const panel = document.querySelector(kind === 'background' ? '#backgroundPalette' : '#buttonPalette');
  const row = panel.querySelectorAll('label')[property === 'fill' ? 0 : 1];
  row.querySelector('input[type="color"]').value = hex;
  row.querySelector('.hex-input').value = hex.slice(1);
  const variable = kind === 'background'
    ? '--canvas-bg'
    : property === 'fill' ? '--button-bg' : '--button-stroke';
  document.body.style.setProperty(variable, hex);
  if (kind === 'background' && property === 'fill') document.body.classList.add('has-custom-background');
  if (kind === 'button') {
    const fill = getComputedStyle(document.body).getPropertyValue('--button-bg').trim();
    const rgb = [1, 3, 5].map(index => parseInt(fill.slice(index, index + 2), 16));
    document.body.style.setProperty('--button-fg', rgb[0] * .299 + rgb[1] * .587 + rgb[2] * .114 < 135 ? '#fff' : '#111');
  }
  return true;
}
for (const kind of ['background', 'button']) {
  const panel = document.querySelector(kind === 'background' ? '#backgroundPalette' : '#buttonPalette');
  const trigger = document.querySelector(kind === 'background' ? '#backgroundPaletteTrigger' : '#buttonPaletteTrigger');
  trigger.addEventListener('click', () => {
    const opening = panel.hidden;
    document.querySelectorAll('.palette-panel').forEach(other => { other.hidden = true; });
    document.querySelectorAll('.palette-trigger').forEach(other => other.setAttribute('aria-expanded', 'false'));
    panel.hidden = !opening;
    trigger.setAttribute('aria-expanded', String(opening));
  });
  panel.querySelectorAll('label').forEach((row, index) => {
    const property = index === 0 ? 'fill' : 'stroke';
    const picker = row.querySelector('input[type="color"]');
    const field = row.querySelector('.hex-input');
    picker.addEventListener('input', () => setPalette(kind, property, picker.value));
    field.addEventListener('input', () => {
      field.setCustomValidity(normalizedHex(field.value) ? '' : 'Inserisci 3 o 6 cifre HEX');
      if (field.validity.valid) setPalette(kind, property, field.value);
    });
    field.addEventListener('change', () => {
      if (!normalizedHex(field.value)) field.value = picker.value.slice(1).toUpperCase();
      field.setCustomValidity('');
    });
  });
}

themeButton.addEventListener('click', () => {
  const dark = !document.body.classList.contains('theme-dark');
  document.body.classList.toggle('theme-dark', dark);
  themeButton.textContent = dark ? '☀︎.ೃ࿔*:･' : '☾⋆⁺₊✧';
  themeButton.setAttribute('aria-label', dark ? 'Passa al tema chiaro' : 'Passa al tema scuro');
  setPalette('background', 'fill', dark ? '#111111' : '#FFFFFF');
});

function positionHelp() {
  if (helpOverlay.hidden) return;
  const dialog = helpOverlay.querySelector('.freebuttons-parchment');
  dialog.style.transform = '';
  const lastLine = dialog.querySelector('.help-copy:not([hidden]) .help-end');
  const gap = Math.max(18, Math.min(28, innerHeight * .025));
  const shift = Math.max(0, innerHeight - gap - lastLine.getBoundingClientRect().bottom);
  dialog.style.transform = `translateY(${Math.round(shift)}px)`;
}
function closeHelp() { helpOverlay.hidden = true; infoButton.focus(); }
infoButton.addEventListener('click', () => { helpOverlay.hidden = false; positionHelp(); document.querySelector('#closeHelp').focus(); });
document.querySelector('#closeHelp').addEventListener('click', closeHelp);
helpOverlay.addEventListener('click', event => { if (event.target === helpOverlay) closeHelp(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !helpOverlay.hidden) closeHelp(); });
document.querySelector('#languageBtn').addEventListener('click', event => {
  const english = event.currentTarget.textContent === 'ITA';
  event.currentTarget.textContent = english ? 'ENG' : 'ITA';
  event.currentTarget.setAttribute('aria-label', english ? 'Mostra le istruzioni in italiano' : 'Switch instructions to English');
  document.querySelector('.help-copy[data-language="it"]').hidden = english;
  document.querySelector('.help-copy[data-language="en"]').hidden = !english;
  document.querySelector('.freebuttons-parchment').setAttribute('lang', english ? 'en' : 'it');
  document.querySelector('.freebuttons-parchment').setAttribute('aria-label', english ? 'Buttons Oasis instructions' : 'Istruzioni Buttons Oasis');
  positionHelp();
});
window.addEventListener('resize', positionHelp);

function wrappedLines(context, text, maxWidth) {
  const lines = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of paragraph.split(/\s+/)) {
      const trial = line ? `${line} ${word}` : word;
      if (line && context.measureText(trial).width > maxWidth) { lines.push(line); line = word; }
      else line = trial;
    }
    lines.push(line);
  }
  return lines;
}

function downloadPattern() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(innerWidth * ratio);
  canvas.height = Math.round(innerHeight * ratio);
  const context = canvas.getContext('2d');
  context.scale(ratio, ratio);
  const background = getComputedStyle(document.body).getPropertyValue('--canvas-bg').trim() || '#fff';
  context.fillStyle = background;
  context.fillRect(0, 0, innerWidth, innerHeight);
  for (const button of buttonCanvas.querySelectorAll('.generated-button')) {
    const rect = button.getBoundingClientRect();
    const style = getComputedStyle(button);
    context.fillStyle = style.backgroundColor;
    context.fillRect(rect.x, rect.y, rect.width, rect.height);
    context.strokeStyle = style.borderTopColor;
    context.lineWidth = 1;
    context.strokeRect(rect.x + .5, rect.y + .5, rect.width - 1, rect.height - 1);
    context.font = style.font;
    context.fillStyle = style.color;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    const lineHeight = parseFloat(style.lineHeight) || 16;
    const lines = wrappedLines(context, button.textContent, Math.max(20, rect.width - 12));
    const startY = rect.y + rect.height / 2 - (lines.length - 1) * lineHeight / 2;
    lines.forEach((line, index) => context.fillText(line, rect.x + rect.width / 2, startY + index * lineHeight, rect.width - 12));
  }
  canvas.toBlob(blob => {
    if (!blob) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `buttons-oasis-pattern-${new Date().toISOString().slice(0, 19).replaceAll(':', '-')}.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  }, 'image/png');
}
screenshotButton.addEventListener('click', downloadPattern);

setPalette('background', 'fill', '#FFFFFF');
setPalette('button', 'fill', '#F5F5F5');
setPalette('button', 'stroke', '#000000');
spawnButton();
updateMode('playing');
document.querySelector('#closeHelp').focus();
positionHelp();
