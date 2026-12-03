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
