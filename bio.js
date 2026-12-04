const credit = document.querySelector('.hack-credit');
const label = credit.textContent;

credit.setAttribute('aria-label', label);
credit.replaceChildren(...Array.from(label, (character, index) => {
  if (character === ' ') return document.createTextNode(' ');

  const letter = document.createElement('span');
  letter.textContent = character;
  letter.style.setProperty('--letter-delay', `${index * 65}ms`);
  letter.setAttribute('aria-hidden', 'true');
  return letter;
}));

const statementToggle = document.querySelector('.hack-statement-toggle');
const statement = document.querySelector('#hack-statement');
if (statementToggle && statement) {
  statementToggle.addEventListener('click', () => {
    const expanded = statement.hidden;
    statement.hidden = !expanded;
    statementToggle.setAttribute('aria-expanded', String(expanded));
  });
}

for (const column of document.querySelectorAll('.bio-column')) {
  function updateFade() {
    column.classList.toggle('has-content-above', column.scrollTop > 1);
    const remaining = column.scrollHeight - column.clientHeight - column.scrollTop;
    column.classList.toggle('has-content-below', remaining > 1);
  }

  column.addEventListener('scroll', updateFade, { passive: true });
  const observer = new ResizeObserver(updateFade);
  observer.observe(column);
  document.fonts.ready.then(updateFade);
}

const mobileInfo = matchMedia('(max-width: 640px)');
const motionAllowed = matchMedia('(prefers-reduced-motion: no-preference)');
const infoBoard = document.querySelector('.bio-layout');
const infoLine = document.querySelector('.bio-mobile-line');
let activeInfoPanel = 1;

function updateInfoLine() {
  if (!infoBoard.clientWidth) return;
  const position = Math.max(0, Math.min(2, infoBoard.scrollLeft / infoBoard.clientWidth));
  infoLine.style.setProperty('--info-line-start', `${Math.max(0, 1 - position) * 50}%`);
  infoLine.style.setProperty('--info-line-end', `${Math.max(0, position - 1) * 50}%`);
  activeInfoPanel = Math.round(position);
}

function showInfoPanel(index, animate = true) {
  if (!mobileInfo.matches) return;
  activeInfoPanel = Math.max(0, Math.min(2, index));
  if (!animate) infoBoard.style.scrollBehavior = 'auto';
  infoBoard.scrollTo({
    left: activeInfoPanel * infoBoard.clientWidth,
    behavior: animate && motionAllowed.matches ? 'smooth' : 'auto',
  });
  if (!animate) updateInfoLine();
  if (!animate) requestAnimationFrame(() => infoBoard.style.removeProperty('scroll-behavior'));
}

infoBoard.addEventListener('scroll', () => {
  if (mobileInfo.matches) updateInfoLine();
}, { passive: true });

infoBoard.addEventListener('keydown', event => {
  if (!mobileInfo.matches || event.target !== infoBoard) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showInfoPanel(activeInfoPanel + (event.key === 'ArrowRight' ? 1 : -1));
  }
});

if (mobileInfo.matches) showInfoPanel(1, false);
mobileInfo.addEventListener('change', event => {
  if (event.matches) showInfoPanel(activeInfoPanel, false);
});

let infoResizeFrame = 0;
window.addEventListener('resize', () => {
  if (!mobileInfo.matches) return;
  cancelAnimationFrame(infoResizeFrame);
  infoResizeFrame = requestAnimationFrame(() => showInfoPanel(activeInfoPanel, false));
});

if ('IntersectionObserver' in window) {
  const blocks = document.querySelectorAll('.bio-layout section > h2, .bio-column > *');
  const unseen = new Set(blocks);
  const revealObserver = new IntersectionObserver(entries => {
    if (!mobileInfo.matches || !motionAllowed.matches) return;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('info-reveal');
      unseen.delete(entry.target);
      revealObserver.unobserve(entry.target);
    }
  });

  function updateReveal() {
    revealObserver.disconnect();
    if (mobileInfo.matches && motionAllowed.matches) {
      for (const block of unseen) revealObserver.observe(block);
    }
  }

  updateReveal();
  mobileInfo.addEventListener('change', updateReveal);
  motionAllowed.addEventListener('change', updateReveal);
}
