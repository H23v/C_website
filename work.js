const workFilters = document.querySelector('.work-filters');
const filterButtons = [...workFilters.querySelectorAll('button[data-filter]')];
const workColumns = [...document.querySelectorAll('.work-column')];
const workStatus = document.querySelector('.work-status');
const updateColumnFades = [];

for (const column of workColumns) {
  function updateFade() {
    column.classList.toggle('has-content-above', column.scrollTop > 1);
    const remaining = column.scrollHeight - column.clientHeight - column.scrollTop;
    column.classList.toggle('has-content-below', remaining > 1);
  }

  column.addEventListener('scroll', updateFade, { passive: true });
  const observer = new ResizeObserver(updateFade);
  observer.observe(column);
  updateColumnFades.push(updateFade);
}

workFilters.addEventListener('click', event => {
  const button = event.target.closest('button[data-filter]');
  if (!button) return;
  const filter = button.getAttribute('aria-pressed') === 'true' ? 'all' : button.dataset.filter;
  for (const control of filterButtons) {
    control.setAttribute('aria-pressed', String(control.dataset.filter === filter));
  }

  let total = 0;
  for (const column of workColumns) {
    let count = 0;
    for (const card of column.querySelectorAll('.work-card')) {
      card.hidden = filter === 'all'
        ? card.hasAttribute('data-filter-only')
        : !card.dataset.media.split(' ').includes(filter);
      if (!card.hidden) count++;
    }
    column.closest('.work-section').classList.toggle('is-empty', count === 0);
    column.scrollTop = 0;
    total += count;
  }

  workStatus.textContent = total ? '' : 'Nessuna opera per questo filtro.';
  updateColumnFades.forEach(update => update());
});

workFilters.hidden = false;
updateColumnFades.forEach(update => update());

for (const image of document.querySelectorAll('.work-preview img')) {
  const preview = image.closest('.work-preview');

  function updatePreview() {
    preview.classList.toggle('is-ready', image.complete && image.naturalWidth > 0);
  }

  image.addEventListener('load', updatePreview);
  image.addEventListener('error', updatePreview);
  updatePreview();
}

const mobileWork = matchMedia('(max-width: 640px)');
const workReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window) {
  const unseenCards = new Set(document.querySelectorAll('.work-card'));
  const workRevealObserver = new IntersectionObserver(entries => {
    if (!mobileWork.matches || workReducedMotion.matches) return;
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.target.hidden) continue;
      entry.target.classList.add('work-reveal');
      unseenCards.delete(entry.target);
      workRevealObserver.unobserve(entry.target);
    }
  });

  function updateWorkReveal() {
    workRevealObserver.disconnect();
    if (mobileWork.matches && !workReducedMotion.matches) {
      unseenCards.forEach(card => workRevealObserver.observe(card));
    }
  }

  updateWorkReveal();
  mobileWork.addEventListener('change', updateWorkReveal);
  workReducedMotion.addEventListener('change', updateWorkReveal);
}
