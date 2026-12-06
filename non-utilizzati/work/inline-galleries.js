const galleryReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

for (const pack of document.querySelectorAll('.project-pack')) {
  const track = pack.querySelector('.project-pack-track');
  const controls = pack.querySelector('.project-pack-controls');
  const count = controls.querySelector('.project-pack-count');
  const total = track.children.length;

  const currentSlide = () => Math.min(total - 1, Math.max(0,
    Math.round(track.scrollLeft / (track.clientWidth || 1))
  ));

  controls.addEventListener('click', event => {
    const button = event.target.closest('button[data-step]');
    if (!button) return;
    const next = (currentSlide() + Number(button.dataset.step) + total) % total;
    track.scrollTo({
      left: next * track.clientWidth,
      behavior: galleryReducedMotion.matches ? 'instant' : 'smooth',
    });
  });

  track.addEventListener('scroll', () => {
    const index = currentSlide();
    const label = `${index + 1} / ${total}`;
    if (count.textContent === label) return;
    count.textContent = label;
    track.querySelectorAll('video').forEach(video => {
      if (video.parentElement !== track.children[index]) video.pause();
    });
  }, { passive: true });

  controls.hidden = false;
}
