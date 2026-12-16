for (const folder of document.querySelectorAll('[data-digital-tools]')) {
  const toggle = folder.querySelector('.digital-tools-folder__front');
  const cards = [...folder.querySelectorAll('.digital-tools-folder__card')];

  function setOpen(open) {
    folder.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close Digital Tools folder' : 'Open Digital Tools folder');
    cards.forEach(card => {
      card.tabIndex = open ? 0 : -1;
      if (!open) card.classList.remove('is-selected');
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
    let touchSelection = false;
    card.addEventListener('pointerdown', event => { touchSelection = event.pointerType !== 'mouse'; });
    card.addEventListener('click', event => {
      if (touchSelection && !card.classList.contains('is-selected')) {
        event.preventDefault();
        cards.forEach(other => other.classList.toggle('is-selected', other === card));
      }
      touchSelection = false;
    });
  });
}
