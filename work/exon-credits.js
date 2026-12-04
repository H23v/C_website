const scene = document.querySelector('#exon-scene');
const dialog = document.querySelector('#exon-credits');
const openCredits = document.querySelector('#exon-credits-open');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let closing = false;

openCredits.addEventListener('click', () => {
  if (dialog.open) return;
  scene.classList.add('credits-visible');
  dialog.showModal();
});

async function dismissCredits() {
  if (!dialog.open || closing) return;
  closing = true;
  scene.classList.remove('credits-visible');
  if (!reduceMotion.matches && typeof dialog.animate === 'function') {
    await dialog.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 440, easing: 'ease-out', fill: 'forwards'
    }).finished.then(animation => animation.cancel(), () => {});
  }
  dialog.close();
  closing = false;
  openCredits.focus();
}

dialog.addEventListener('cancel', event => {
  event.preventDefault();
  dismissCredits();
});
dialog.addEventListener('click', dismissCredits);
