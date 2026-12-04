const visual = document.querySelector('#exon-visual-image');
const stage = visual.parentElement;
const caption = document.querySelector('#exon-visual-caption');
const selector = document.querySelector('.exon-visual-select');
const buttons = [...selector.querySelectorAll('button[data-image]')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let request = 0;
let outgoing;

selector.addEventListener('click', async event => {
  const button = event.target.closest('button[data-image]');
  if (!button) return;
  const target = ++request;
  if (button.getAttribute('aria-pressed') === 'true') return;
  const next = new Image();
  next.src = `./content/${button.dataset.image}`;
  try {
    await next.decode();
  } catch {
    return;
  }
  if (request !== target) return;

  outgoing?.remove();
  if (!motion.matches && typeof visual.animate === 'function') {
    outgoing = visual.cloneNode();
    outgoing.removeAttribute('id');
    outgoing.alt = '';
    outgoing.setAttribute('aria-hidden', 'true');
    outgoing.classList.add('exon-outgoing');
    stage.append(outgoing);
    const previous = outgoing;
    previous.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 460, easing: 'ease-in-out', fill: 'forwards'
    }).finished.then(() => previous.remove(), () => previous.remove());
  }

  visual.src = next.src;
  visual.alt = button.getAttribute('aria-label');
  caption.textContent = visual.alt;
  for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
});

if (matchMedia('(pointer: fine)').matches) {
  const root = document.documentElement;
  const reset = () => {
    root.style.removeProperty('--forest-x');
    root.style.removeProperty('--forest-y');
  };
  window.addEventListener('pointermove', ({ clientX, clientY }) => {
    if (motion.matches) return;
    root.style.setProperty('--forest-x', `${(clientX / window.innerWidth - .5) * 22}px`);
    root.style.setProperty('--forest-y', `${(clientY / window.innerHeight - .5) * 18}px`);
  }, { passive: true });
  root.addEventListener('pointerleave', reset);
  motion.addEventListener('change', reset);
}

selector.hidden = false;
