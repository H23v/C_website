const caption = document.querySelector('.intro__caption');
const deliveryNote = document.querySelector('#delivery-note');
let hideNoteTimer;

caption.addEventListener('click', () => {
  const open = caption.getAttribute('aria-expanded') !== 'true';
  caption.setAttribute('aria-expanded', String(open));
  clearTimeout(hideNoteTimer);
  if (open) {
    deliveryNote.hidden = false;
    requestAnimationFrame(() => {
      if (caption.getAttribute('aria-expanded') === 'true') deliveryNote.classList.add('is-open');
    });
  } else {
    deliveryNote.classList.remove('is-open');
    hideNoteTimer = setTimeout(() => { deliveryNote.hidden = true; }, 350);
  }
});
