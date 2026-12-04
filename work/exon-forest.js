const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function resetForest() {
  root.style.removeProperty('--forest-x');
  root.style.removeProperty('--forest-y');
}

window.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || reduced.matches) return;
  const x = (event.clientX / window.innerWidth - .5) * 24;
  const y = (event.clientY / window.innerHeight - .5) * 18;
  root.style.setProperty('--forest-x', `${x}px`);
  root.style.setProperty('--forest-y', `${y}px`);
}, { passive: true });

root.addEventListener('pointerleave', resetForest);
window.addEventListener('blur', resetForest);
reduced.addEventListener('change', resetForest);
