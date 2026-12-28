// Keep native project links and add the moving light from FlipCard.
const reduceWorkCardMotion = matchMedia('(prefers-reduced-motion: reduce)');

for (const link of document.querySelectorAll('.work-card > a')) {
  const preview = link.querySelector('.work-preview');
  if (!preview) continue;
  link.classList.add('work-tilt-card');
  const glare = document.createElement('span');
  glare.className = 'work-card-glare';
  glare.setAttribute('aria-hidden', 'true');
  preview.append(glare);

  link.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || reduceWorkCardMotion.matches) return;
    const bounds = preview.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    link.style.setProperty('--card-glare-x', `${x * 100}%`);
    link.style.setProperty('--card-glare-y', `${y * 100}%`);
    link.style.setProperty('--card-glare-opacity', '1');
  });

  link.addEventListener('pointerleave', () => {
    link.style.removeProperty('--card-glare-opacity');
  });
}
