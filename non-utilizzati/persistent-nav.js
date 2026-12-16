const persistentContactToggle = document.querySelector('.persistent-contact-toggle');
const persistentContact = document.querySelector('.persistent-contact');

if (persistentContactToggle && persistentContact) {
  let closeTimer;
  function setContactOpen(open) {
    clearTimeout(closeTimer);
    if (open) {
      persistentContact.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => persistentContact.classList.add('is-visible')));
    } else {
      persistentContact.classList.remove('is-visible');
      closeTimer = setTimeout(() => { persistentContact.hidden = true; }, 1150);
    }
    persistentContactToggle.setAttribute('aria-expanded', String(open));
  }

  persistentContactToggle.addEventListener('click', event => {
    event.stopPropagation();
    setContactOpen(persistentContactToggle.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('click', event => {
    if (persistentContactToggle.getAttribute('aria-expanded') === 'true' && !persistentContact.contains(event.target)) setContactOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && persistentContactToggle.getAttribute('aria-expanded') === 'true') {
      setContactOpen(false);
      persistentContactToggle.focus();
    }
  });
}
