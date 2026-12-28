const caricatureImages = [1, 2, 3].map(number => ({
  src: `../work/content/mignatura${number}.png`,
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
    const card = document.createElement('a');
    card.className = `caricature-folder__card caricature-folder__card--${index + 1}`;
    card.href = '../caricature/';
    card.setAttribute('aria-label', `Vai alla pagina Caricature dalla ${alt.toLowerCase()}`);
    card.tabIndex = -1;

    const name = document.createElement('span');
    name.className = 'caricature-folder__name';
    name.textContent = 'Caricature';
    card.append(name);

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

  function setOpen(open) {
    folder.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Chiudi la cartella delle caricature' : 'Apri la cartella delle caricature');
    cards.forEach(card => {
      card.tabIndex = open ? 0 : -1;
      if (!open) {
        card.classList.remove('is-selected');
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

  cards.forEach(card => {
    let drag = null;
    let suppressClick = false;
    let touchSelection = false;

    card.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      touchSelection = event.pointerType !== 'mouse';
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
      if (touchSelection && !card.classList.contains('is-selected')) {
        event.preventDefault();
        cards.forEach(other => other.classList.toggle('is-selected', other === card));
      }
      touchSelection = false;
    });
  });

  mount.append(folder);
}
