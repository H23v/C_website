(() => {
  const background = document.querySelector('.eink-background');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const symbols = [
    '⋆⭒˚.⋆', '٠࣪⭑', '.✦ ݁˖', '⋆˙⟡', '. ݁₊ ⊹ . ݁ ⟡ ݁ . ⊹ ₊ ݁.', '⊹ ࣪ ˖', '⊹',
  ];
  const positions = [
    { side: 'left', bottom: 10 },
    { side: 'right', bottom: 10 },
    { side: 'left', bottom: 32 },
    { side: 'right', bottom: 32 },
  ];
  const active = new Map();
  const between = (min, max) => min + Math.random() * (max - min);
  const pick = items => items[Math.floor(Math.random() * items.length)];
  let previous;
  let timer;

  function schedule(min, max) {
    if (!motion.matches && !document.hidden) {
      timer = setTimeout(appear, between(min, max));
    }
  }

  function appear() {
    if (motion.matches || document.hidden) return;
    if (active.size < 3) {
      const position = pick(positions.filter(spot => !active.has(spot)));
      const symbol = document.createElement('span');
      symbol.className = 'eink-symbol';
      symbol.textContent = pick(symbols.filter(text => text !== previous));
      previous = symbol.textContent;
      symbol.style[position.side] = `${between(3, 10)}%`;
      symbol.style.bottom = `${position.bottom + between(-2, 2)}%`;
      symbol.style.setProperty('--symbol-drift', `${between(-10, 10)}px`);
      symbol.style.setProperty('--symbol-rise', `${between(9, 15)}vh`);
      symbol.style.animationDuration = `${between(7, 10)}s`;
      symbol.addEventListener('animationend', () => {
        symbol.remove();
        if (active.get(position) === symbol) active.delete(position);
      }, { once: true });
      active.set(position, symbol);
      background.append(symbol);
    }
    schedule(1500, 3200);
  }

  function reset() {
    clearTimeout(timer);
    for (const symbol of active.values()) symbol.remove();
    active.clear();
    schedule(800, 1700);
  }

  motion.addEventListener('change', reset);
  document.addEventListener('visibilitychange', reset);
  reset();
})();
