const projectInkSelector = '.work-pointless__carousel-numbers button, .nor-numbers button, .art-tile__numbers button, .nor-tags button, .ubiquity-tags button';
const projectInkTimers = new WeakMap();

function projectInkTarget(event) {
  return event.target instanceof Element ? event.target.closest(projectInkSelector) : null;
}

function startProjectInk(button) {
  clearTimeout(projectInkTimers.get(button));
  button.classList.add('project-hover-ink');
  button.classList.remove('is-leaving', 'is-hovering');
  // Restart the keyframes when the pointer returns during the fade-out.
  void button.offsetWidth;
  button.classList.add('is-hovering');
}

function endProjectInk(button) {
  if (button.matches(':hover, :focus-visible')) return;
  clearTimeout(projectInkTimers.get(button));
  button.style.setProperty('--project-leave-color', getComputedStyle(button).color);
  button.classList.remove('is-hovering');
  button.classList.add('is-leaving');
  projectInkTimers.set(button, setTimeout(() => button.classList.remove('is-leaving'), 1100));
}

document.addEventListener('pointerover', event => {
  if (event.pointerType === 'touch') return;
  const button = projectInkTarget(event);
  if (button && !button.contains(event.relatedTarget)) startProjectInk(button);
});
document.addEventListener('pointerout', event => {
  if (event.pointerType === 'touch') return;
  const button = projectInkTarget(event);
  if (button && !button.contains(event.relatedTarget)) endProjectInk(button);
});
document.addEventListener('focusin', event => {
  const button = projectInkTarget(event);
  if (button) startProjectInk(button);
});
document.addEventListener('focusout', event => {
  const button = projectInkTarget(event);
  if (button) endProjectInk(button);
});
