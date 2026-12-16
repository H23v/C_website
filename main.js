import { drawSketchRing } from './sketch-ring.js';

const toggle = document.querySelector('#index-toggle');
const card = document.querySelector('#index-card');
const contactToggle = document.querySelector('#contact-toggle');
const contactPanel = document.querySelector('#contact-panel');
const portfolioToggle = document.querySelector('.portfolio-toggle');
const cursorSigil = document.querySelector('.cursor-sigil');
const cursorStrokes = [...cursorSigil.querySelectorAll('.sketch-ring__line')];

const contactLines = [...contactPanel.querySelectorAll('.contact-line')];
let closeContactTimer = null;
let cursorVisible = false;
let targetX = window.innerWidth / 2;
let targetY = window.innerHeight / 2;
let currentX = targetX;
let currentY = targetY;
let lastMove = 0;
let previousFrame = 0;
let lastRingDraw = 0;

function splitLineToChars(element) {
  const text = element.dataset.text || '';
  element.innerHTML = '';
  [...text].forEach((char, index) => {
    const span = document.createElement('span');
    span.className = 'contact-char';
    span.style.setProperty('--char-index', index);
    span.textContent = char === ' ' ? '\u00A0' : char;
    element.appendChild(span);
  });
}
contactLines.forEach(splitLineToChars);

function positionContactLines() {
  const line = name => contactPanel.querySelector(`.contact-line--${name}`);
  const artist = line('artist');
  const designer = line('designer');
  const year = line('year');
  const vr = line('vr');
  const hack = line('hack');
  const hackPartner = line('hack-partner');
  const email = line('email');
  const instagram = line('instagram');
  const linkedin = line('linkedin');
  const github = line('github');
  const gap = 4;
  designer.style.left = `${artist.offsetLeft + artist.offsetWidth + gap}px`;
  year.style.left = `${designer.offsetLeft + designer.offsetWidth + gap}px`;
  vr.style.left = year.style.left;
  hack.style.left = `${Math.max(year.offsetLeft + year.offsetWidth, vr.offsetLeft + vr.offsetWidth) + gap}px`;
  hackPartner.style.left = hack.style.left;
  email.style.left = `${Math.round(contactPanel.clientWidth * .44)}px`;
  instagram.style.left = `${email.offsetLeft - instagram.offsetWidth - gap}px`;
  linkedin.style.left = `${instagram.offsetLeft - linkedin.offsetWidth - gap}px`;
  github.style.left = `${linkedin.offsetLeft - github.offsetWidth - gap}px`;
  const leftEdge = Math.min(...contactLines.map(item => item.offsetLeft));
  const rightEdge = Math.max(...contactLines.map(item => item.offsetLeft + item.offsetWidth));
  const shift = (contactPanel.clientWidth - (rightEdge - leftEdge)) / 2 - leftEdge;
  contactLines.forEach(item => { item.style.translate = `${Math.round(shift)}px 0`; });
}
document.fonts.ready.then(positionContactLines);
window.addEventListener('resize', positionContactLines);

function setCardOpen(open) {
  card.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
}

function finishContactClose() {
  contactPanel.classList.remove('is-visible', 'is-exiting');
  contactPanel.setAttribute('aria-hidden', 'true');
  contactPanel.inert = true;
  contactToggle.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('is-contact-open');
}

function setContactOpen(open) {
  clearTimeout(closeContactTimer);
  if (open) {
    document.body.classList.add('is-contact-open');
    contactPanel.classList.remove('is-exiting');
    contactLines.forEach(line => {
      const old = [...line.querySelectorAll('.contact-char')].map(span => span.textContent).join('').replace(/\u00A0/g, ' ');
      line.dataset.text = old;
      splitLineToChars(line);
    });
    positionContactLines();
    void contactPanel.offsetWidth;
    contactPanel.classList.add('is-visible');
    contactPanel.setAttribute('aria-hidden', 'false');
    contactPanel.inert = false;
    contactToggle.setAttribute('aria-expanded', 'true');
  } else {
    if (!contactPanel.classList.contains('is-visible')) return;
    contactPanel.classList.add('is-exiting');
    contactToggle.setAttribute('aria-expanded', 'false');
    contactPanel.inert = true;
    closeContactTimer = setTimeout(finishContactClose, 1450);
  }
}

setCardOpen(false);
finishContactClose();

portfolioToggle.addEventListener('click', () => {
  const expanded = portfolioToggle.getAttribute('aria-pressed') === 'true';
  portfolioToggle.setAttribute('aria-pressed', String(!expanded));
  portfolioToggle.setAttribute('aria-label', expanded ? 'Mostra ©_Website' : 'Mostra il personaggio ASCII');
  portfolioToggle.classList.toggle('is-expanded', !expanded);
});

toggle.addEventListener('click', (event) => {
  event.stopPropagation();
  const open = card.hidden;
  setContactOpen(false);
  setCardOpen(open);
});

contactToggle.addEventListener('click', (event) => {
  event.stopPropagation();
  const open = !contactPanel.classList.contains('is-visible') || contactPanel.classList.contains('is-exiting');
  setCardOpen(false);
  setContactOpen(open);
});

document.addEventListener('click', (event) => {
  if (!card.hidden && !card.contains(event.target) && !toggle.contains(event.target)) setCardOpen(false);
  if (contactPanel.classList.contains('is-visible') && !contactPanel.contains(event.target) && !contactToggle.contains(event.target)) setContactOpen(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (!card.hidden) { setCardOpen(false); toggle.focus(); return; }
  if (contactPanel.classList.contains('is-visible')) { setContactOpen(false); contactToggle.focus(); }
});

function moveSigil(e) {
  if (e.pointerType !== 'mouse') return;
  targetX = e.clientX;
  targetY = e.clientY;
  if (!cursorVisible) { currentX = targetX; currentY = targetY; }
  cursorVisible = true;
  lastMove = performance.now();
  cursorSigil.classList.add('is-visible');
  cursorSigil.classList.remove('is-resting');
}
function hideSigil() { cursorVisible = false; cursorSigil?.classList.remove('is-visible', 'is-resting'); }
window.addEventListener('pointermove', moveSigil, { passive: true });
window.addEventListener('pointerdown', moveSigil, { passive: true });
document.documentElement.addEventListener('pointerleave', hideSigil);
window.addEventListener('blur', hideSigil);

function animateCursor(now) {
  const dt = Math.min(50, now - (previousFrame || now));
  previousFrame = now;
  if (cursorVisible) {
    const stopped = now - lastMove > 220;
    const ease = 1 - Math.exp(-dt / (stopped ? 80 : 115));
    currentX += (targetX - currentX) * ease;
    currentY += (targetY - currentY) * ease;
    if (Math.hypot(targetX - currentX, targetY - currentY) < .35) { currentX = targetX; currentY = targetY; }
    cursorSigil.style.transform = `translate3d(${currentX - 27}px,${currentY - 27}px,0)`;
    cursorSigil.classList.toggle('is-resting', stopped && Math.hypot(targetX - currentX, targetY - currentY) < 1.2);
    if (cursorSigil.classList.contains('is-resting') && now - lastRingDraw > 30) {
      drawSketchRing(cursorStrokes, now);
      lastRingDraw = now;
    }
  }
  requestAnimationFrame(animateCursor);
}
if (matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(animateCursor);
