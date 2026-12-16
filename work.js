const workFilters = document.querySelector('.work-filters');
const filterButtons = [...document.querySelectorAll('button[data-filter]')];
const workColumns = [...document.querySelectorAll('.work-column')];
const workStatus = document.querySelector('.work-status');
const updateColumnFades = [];
const resetColumnScroll = [];
const workReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const freelanceFolder = document.querySelector('.work-freelance-folder');
const designGallery = document.querySelector('.design-gallery');
const designReturn = document.querySelector('.design-return');
const workHeading = document.querySelector('.work-index .bio-heading h1');
const mediaFilterButtons = [...workFilters.querySelectorAll('button[data-filter]:not([data-filter="all"])')];
const filterReleaseTimers = new WeakMap();

function cancelFilterRelease(button) {
  clearTimeout(filterReleaseTimers.get(button));
  button.classList.remove('is-releasing');
}
function releaseFilterColor(button) {
  cancelFilterRelease(button);
  void button.offsetWidth;
  button.classList.add('is-releasing');
  filterReleaseTimers.set(button, setTimeout(() => button.classList.remove('is-releasing'), 1550));
}
for (const button of workFilters.querySelectorAll('button[data-filter]')) {
  button.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') cancelFilterRelease(button); });
  button.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse' && !button.classList.contains('is-card-match')) releaseFilterColor(button); });
}

function highlightCardFilters(card) {
  const media = new Set(card?.dataset.media.split(' ').filter(Boolean) || []);
  mediaFilterButtons.forEach(button => {
    const matches = media.has(button.dataset.filter);
    const matchedBefore = button.classList.contains('is-card-match');
    if (matches) {
      cancelFilterRelease(button);
      button.classList.add('is-card-match');
    } else if (matchedBefore) {
      button.classList.remove('is-card-match');
      releaseFilterColor(button);
    }
  });
}

for (const card of document.querySelectorAll('.work-card')) {
  card.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') highlightCardFilters(card);
  });
  card.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') highlightCardFilters(null);
  });
  card.addEventListener('focusin', () => highlightCardFilters(card));
  card.addEventListener('focusout', event => {
    if (!card.contains(event.relatedTarget)) highlightCardFilters(null);
  });
}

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

  let scrollTarget = column.scrollTop;
  let scrollFrame = 0;

  function animateWheelScroll() {
    const distance = scrollTarget - column.scrollTop;
    if (Math.abs(distance) < .5) {
      column.scrollTop = scrollTarget;
      scrollFrame = 0;
      return;
    }
    column.scrollTop += distance * .18;
    scrollFrame = requestAnimationFrame(animateWheelScroll);
  }

  column.addEventListener('wheel', event => {
    if (workReducedMotion.matches || event.ctrlKey || event.shiftKey || window.innerWidth <= 640) return;
    const delta = event.deltaMode === WheelEvent.DOM_DELTA_LINE
      ? event.deltaY * 16
      : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
        ? event.deltaY * column.clientHeight
        : event.deltaY;
    // Fine-grained touchpad input already scrolls smoothly in the browser.
    if (Math.abs(delta) < 50) {
      if (scrollFrame) {
        cancelAnimationFrame(scrollFrame);
        scrollFrame = 0;
        scrollTarget = column.scrollTop;
      }
      return;
    }

    const maxScroll = column.scrollHeight - column.clientHeight;
    const nextTarget = Math.max(0, Math.min(maxScroll, (scrollFrame ? scrollTarget : column.scrollTop) + Math.max(-180, Math.min(180, delta))));
    if (nextTarget === (scrollFrame ? scrollTarget : column.scrollTop)) return;
    event.preventDefault();
    scrollTarget = nextTarget;
    if (!scrollFrame) scrollFrame = requestAnimationFrame(animateWheelScroll);
  }, { passive: false });

  resetColumnScroll.push(() => {
    cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    scrollTarget = column.scrollTop;
  });
}

let archiveSwitchTimer = 0;
const writingTimers = [];
function rewriteText(element, value, delay = 0) {
  element.textContent = '';
  let index = 0;
  const timer = setInterval(() => {
    element.textContent = value.slice(0, ++index);
    if (index >= value.length) clearInterval(timer);
  }, 35 + delay);
  writingTimers.push(timer);
}
function applyWorkFilter(filter, rewrite = false) {
  writingTimers.splice(0).forEach(clearInterval);
  highlightCardFilters(null);
  const isFreelance = filter === 'freelance';
  document.body.classList.toggle('is-freelance', isFreelance);
  if (isFreelance) {
    topicButtons.forEach(control => control.setAttribute('aria-pressed', 'false'));
    topicSections.forEach(section => section.classList.remove('is-topic-hidden'));
  }
  const nextHeading = isFreelance ? 'Design Archive' : 'Selected Work';
  if (rewrite) {
    rewriteText(workHeading, nextHeading);
    const titles = isFreelance
      ? document.querySelectorAll('.design-item > h2')
      : document.querySelectorAll('.work-section > h2');
    titles.forEach((heading, index) => {
      const target = heading.querySelector('em') || heading;
      rewriteText(target, target.textContent, index * 6);
    });
  } else workHeading.textContent = nextHeading;
  freelanceFolder.hidden = !isFreelance;
  designGallery.hidden = !isFreelance;
  workFilters.hidden = isFreelance;
  designReturn.hidden = !isFreelance;
  freelanceFolder.classList.remove('work-filter-reveal');
  for (const control of filterButtons) {
    control.setAttribute('aria-pressed', String(control.dataset.filter === filter));
  }

  let total = 0;
  const visibleCards = [];
  for (const column of workColumns) {
    let count = 0;
    for (const card of column.querySelectorAll('.work-card')) {
      card.hidden = filter === 'all'
        ? card.hasAttribute('data-filter-only')
        : !card.dataset.media.split(' ').includes(filter);
      card.classList.remove('work-filter-reveal');
      if (!card.hidden) {
        count++;
        visibleCards.push(card);
      }
    }
    column.closest('.work-section').classList.toggle('is-empty', count === 0 && !(isFreelance && column.closest('.work-section').querySelector('#work-selected')));
    column.scrollTop = 0;
    resetColumnScroll[workColumns.indexOf(column)]();
    total += count;
  }

  if (!workReducedMotion.matches && visibleCards.length) {
    // Commit the class removal so the blur restarts even on cards shared by both filters.
    void visibleCards[0].offsetWidth;
    visibleCards.forEach(card => card.classList.add('work-filter-reveal'));
  }

  if (isFreelance && !workReducedMotion.matches) {
    void freelanceFolder.offsetWidth;
    freelanceFolder.classList.add('work-filter-reveal');
  }

  workStatus.textContent = total || isFreelance ? '' : 'Nessuna opera per questo filtro.';
  updateColumnFades.forEach(update => update());
  requestMobileFocus();
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-filter]');
  if (!button || !filterButtons.includes(button)) return;
  const filter = button.getAttribute('aria-pressed') === 'true' ? 'all' : button.dataset.filter;
  const archiveChanges = (filter === 'freelance') !== document.body.classList.contains('is-freelance');
  clearTimeout(archiveSwitchTimer);
  if (archiveChanges && !workReducedMotion.matches) {
    document.body.classList.add('is-archive-exiting');
    archiveSwitchTimer = setTimeout(() => {
      document.body.classList.add('is-archive-entering');
      applyWorkFilter(filter, true);
      document.body.classList.remove('is-archive-exiting');
      requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('is-archive-entering')));
    }, 500);
  } else {
    document.body.classList.remove('is-archive-exiting', 'is-archive-entering');
    applyWorkFilter(filter);
  }
});

workFilters.hidden = false;
updateColumnFades.forEach(update => update());

const topicButtons = [...document.querySelectorAll('.work-topics button[data-topic]')];
const topicSections = [...document.querySelectorAll('.work-section[data-topic-section]')];
for (const button of topicButtons) {
  button.addEventListener('click', () => {
    const topic = button.getAttribute('aria-pressed') === 'true' ? null : button.dataset.topic;
    topicButtons.forEach(control => control.setAttribute('aria-pressed', String(control.dataset.topic === topic)));
    topicSections.forEach(section => section.classList.toggle('is-topic-hidden', Boolean(topic && section.dataset.topicSection !== topic)));
    requestMobileFocus();
  });
}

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
const allWorkCards = [...document.querySelectorAll('.work-card')];
let mobileFocusFrame = 0;

function updateMobileFocus() {
  mobileFocusFrame = 0;
  if (!mobileWork.matches || document.body.classList.contains('is-freelance')) {
    allWorkCards.forEach(card => card.classList.remove('is-in-focus'));
    return;
  }
  const center = window.innerHeight * .48;
  const visible = allWorkCards.filter(card => {
    if (card.hidden || !card.getClientRects().length) return false;
    const rect = card.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < window.innerHeight;
  });
  const closest = visible.reduce((best, card) => {
    const rect = card.getBoundingClientRect();
    const distance = Math.abs((rect.top + rect.bottom) / 2 - center);
    return !best || distance < best.distance ? { card, distance } : best;
  }, null)?.card;
  allWorkCards.forEach(card => card.classList.toggle('is-in-focus', card === closest));
}

function requestMobileFocus() {
  if (!mobileFocusFrame) mobileFocusFrame = requestAnimationFrame(updateMobileFocus);
}

requestAnimationFrame(() => {
  allWorkCards.filter(card => !card.hidden).forEach(card => card.classList.add('work-reveal'));
  requestMobileFocus();
});
window.addEventListener('scroll', requestMobileFocus, { passive: true });
window.addEventListener('resize', requestMobileFocus);
mobileWork.addEventListener('change', requestMobileFocus);
