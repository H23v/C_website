const caricatureImages = [1, 2, 3].map(number => ({
  src: `./work/content/caricatura${number}.png`,
  alt: `Caricatura ${number}`,
}));

for (const mount of document.querySelectorAll('[data-caricature-folder]')) {
  const folder = document.createElement('div');
  folder.className = 'caricature-folder';

  const back = document.createElement('div');
  back.className = 'caricature-folder__back';
  back.setAttribute('aria-hidden', 'true');
  folder.append(back);

  const cards = caricatureImages.map(({ src, alt }, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `caricature-folder__card caricature-folder__card--${index + 1}`;
    card.setAttribute('aria-label', `Apri ${alt.toLowerCase()}`);
    card.disabled = true;

    const image = document.createElement('img');
    image.src = src;
    image.alt = alt;
    image.loading = 'lazy';
    image.draggable = false;
    card.append(image);
    folder.append(card);
    return card;
  });

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'caricature-folder__front';
  toggle.setAttribute('aria-label', 'Apri la cartella delle caricature');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML = '<span class="caricature-folder__shine" aria-hidden="true"></span>';
  folder.append(toggle);

  const dialog = document.createElement('dialog');
  dialog.className = 'caricature-folder__lightbox';
  dialog.setAttribute('aria-label', 'Caricatura ingrandita');
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'caricature-folder__close';
  close.textContent = 'Chiudi ×';
  const fullImage = document.createElement('img');
  dialog.append(close, fullImage);
  document.body.append(dialog);
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  function setOpen(open) {
    folder.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Chiudi la cartella delle caricature' : 'Apri la cartella delle caricature');
    cards.forEach(card => {
      card.disabled = !open;
      if (!open) {
        card.style.removeProperty('--drag-x');
        card.style.removeProperty('--drag-y');
      }
    });
  }

  toggle.addEventListener('click', () => setOpen(!folder.classList.contains('is-open')));
  folder.addEventListener('keydown', event => {
    if (event.key === 'Escape' && folder.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  cards.forEach((card, index) => {
    let drag = null;
    let suppressClick = false;

    card.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      drag = {
        x: event.clientX,
        y: event.clientY,
        startX: Number.parseFloat(card.style.getPropertyValue('--drag-x')) || 0,
        startY: Number.parseFloat(card.style.getPropertyValue('--drag-y')) || 0,
        moved: false,
      };
      card.setPointerCapture(event.pointerId);
    });

    card.addEventListener('pointermove', event => {
      if (!drag) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (Math.hypot(dx, dy) > 5) drag.moved = true;
      if (!drag.moved) return;
      card.classList.add('is-dragging');
      card.style.setProperty('--drag-x', `${drag.startX + dx}px`);
      card.style.setProperty('--drag-y', `${drag.startY + dy}px`);
    });

    card.addEventListener('pointerup', () => {
      if (drag?.moved) suppressClick = true;
      drag = null;
      card.classList.remove('is-dragging');
    });
    card.addEventListener('pointercancel', () => {
      drag = null;
      card.classList.remove('is-dragging');
    });

    card.addEventListener('click', event => {
      if (suppressClick) {
        event.preventDefault();
        suppressClick = false;
        return;
      }
      fullImage.src = caricatureImages[index].src;
      fullImage.alt = caricatureImages[index].alt;
      dialog.showModal();
    });
  });

  mount.append(folder);
}
