// Numbered previews for the project pages. The original media and side actions stay in place.
for (const carousel of document.querySelectorAll('.work-pointless__carousel')) {
  const images = [...carousel.querySelectorAll('.work-pointless__carousel-image')];
  if (images.length < 2) continue;
  images.forEach(image => { image.loading = 'eager'; image.decode?.().catch(() => {}); });

  // The earlier inline scripts own the old zone buttons. Replace those buttons so
  // the carousel has one state for numbers, arrows, hover and autoplay.
  const oldLeft = carousel.querySelector('.work-pointless__carousel-zone--left');
  const oldRight = carousel.querySelector('.work-pointless__carousel-zone--right');
  const left = oldLeft?.cloneNode(true);
  const right = oldRight?.cloneNode(true);
  if (oldLeft && left) oldLeft.replaceWith(left);
  if (oldRight && right) oldRight.replaceWith(right);

  const numbers = document.createElement('nav');
  numbers.className = 'work-pointless__carousel-numbers';
  numbers.setAttribute('aria-label', 'Immagini del progetto');
  const buttons = images.map((image, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = String(index + 1);
    button.setAttribute('aria-label', `Mostra immagine ${index + 1} di ${images.length}`);
    numbers.append(button);
    return button;
  });
  carousel.after(numbers);

  let active = 0;
  let selected = 0;
  let locked = false;
  let hovering = false;
  let autoplayTimer = 0;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function show(index) {
    active = (index + images.length) % images.length;
    images.forEach((image, i) => image.classList.toggle('is-active', i === active));
    buttons.forEach((button, i) => button.setAttribute('aria-current', String(i === active)));
  }

  buttons.forEach((button, index) => {
    button.addEventListener('mouseenter', () => { hovering = true; selected = index; clearTimeout(autoplayTimer); show(index); });
    button.addEventListener('mouseleave', () => { hovering = false; scheduleAutoplay(); });
    button.addEventListener('focus', () => { hovering = true; selected = index; clearTimeout(autoplayTimer); show(index); });
    button.addEventListener('blur', () => { hovering = false; scheduleAutoplay(); });
    button.addEventListener('click', () => { selected = index; locked = true; clearTimeout(autoplayTimer); show(index); });
  });

  function step(direction) {
    selected = (active + direction + images.length) % images.length;
    locked = true;
    clearTimeout(autoplayTimer);
    show(selected);
  }
  left?.addEventListener('click', () => step(-1));
  right?.addEventListener('click', () => step(1));
  const trailer = document.getElementById('cursorTrailer');
  const trailerLabel = document.getElementById('cursorTrailerLabel');
  for (const [zone, label] of [[left, 'Previous'], [right, 'Next']]) {
    if (!zone || !trailer) continue;
    zone.addEventListener('mouseenter', () => trailer.classList.add('is-active'));
    zone.addEventListener('mouseleave', () => trailer.classList.remove('is-active'));
    zone.addEventListener('mousemove', event => {
      trailer.style.left = `${event.clientX}px`;
      trailer.style.top = `${event.clientY}px`;
      if (trailerLabel) trailerLabel.textContent = label;
    });
  }
  carousel.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
  });

  show(0);
  function scheduleAutoplay() {
    clearTimeout(autoplayTimer);
    if (locked || hovering || reducedMotion.matches) return;
    autoplayTimer = window.setTimeout(() => {
      if (!document.hidden && carousel.getClientRects().length) {
        selected = (selected + 1) % images.length;
        show(selected);
      }
      scheduleAutoplay();
    }, 4200);
  }
  scheduleAutoplay();
  window.addEventListener('pagehide', () => clearTimeout(autoplayTimer), { once: true });
}
