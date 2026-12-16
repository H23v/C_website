const displayFade = document.querySelector('.page-fade');
const reduceFadeMotion = matchMedia('(prefers-reduced-motion: reduce)');
let exitFade;

document.addEventListener('click', async (event) => {
  if (
    event.defaultPrevented || event.button !== 0 || event.metaKey ||
    event.ctrlKey || event.shiftKey || event.altKey || reduceFadeMotion.matches ||
    typeof displayFade.animate !== 'function'
  ) return;

  const link = event.target.closest('a[href]');
  if (!link || link.hasAttribute('download') ||
      (link.target && link.target.toLowerCase() !== '_self')) return;

  const current = new URL(location.href);
  const destination = new URL(link.href);
  if (
    !destination.pathname.toLowerCase().endsWith('.html') ||
    destination.protocol !== current.protocol ||
    new URL('.', destination).href !== new URL('.', current).href ||
    destination.pathname === current.pathname
  ) return;

  event.preventDefault();
  if (exitFade) return;

  const opacity = getComputedStyle(displayFade).opacity;
  for (const animation of displayFade.getAnimations()) animation.cancel();
  // Hold a faint copy of the outgoing page before the display clears.
  exitFade = displayFade.animate([
    { opacity: Number(opacity), offset: 0, easing: 'steps(9, end)' },
    { opacity: Math.max(Number(opacity), 0.88), offset: 0.52 },
    { opacity: Math.max(Number(opacity), 0.88), offset: 0.84, easing: 'steps(3, end)' },
    { opacity: 1, offset: 1 },
  ], { duration: 420, fill: 'forwards' });
  await exitFade.finished;
  location.assign(destination.href);
});

window.addEventListener('pageshow', (event) => {
  if (!event.persisted || typeof displayFade.animate !== 'function') return;

  displayFade.style.removeProperty('opacity');
  for (const animation of displayFade.getAnimations()) animation.cancel();
  exitFade = undefined;
  if (!reduceFadeMotion.matches) {
    const style = getComputedStyle(displayFade);
    displayFade.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: parseFloat(style.getPropertyValue('--fade-in-duration')),
      easing: style.getPropertyValue('--refresh-easing').trim(),
    });
  }
});
