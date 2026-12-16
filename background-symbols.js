(() => {
  const background = document.querySelector('.eink-background') || document.querySelector('#caricature-symbols');
  if (!background) return;
  const symbolLayer = document.body.classList.contains('home-page') ? document.body : background;
  if (background.classList.contains('eink-background')) {
    const grain = document.createElement('span');
    grain.className = 'eink-grain';
    grain.setAttribute('aria-hidden', 'true');
    background.append(grain);
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const symbols = [
    '⋆⭒˚.⋆', '٠࣪⭑', '.✦ ݁˖', '⋆˙⟡', '. ݁₊ ⊹ . ݁ ⟡ ݁ . ⊹ ₊ ݁.', '⊹ ࣪ ˖', '⊹',
  ];
  const positions = [
    { side: 'left', bottom: 10 },
    { side: 'right', bottom: 10 },
    { side: 'left', bottom: 32 },
    { side: 'right', bottom: 32 },
    { side: 'left', bottom: 54 },
    { side: 'right', bottom: 54 },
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
    if (active.size < 5) {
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
      symbolLayer.append(symbol);
    }
    schedule(850, 1700);
  }

  function reset() {
    clearTimeout(timer);
    for (const symbol of active.values()) symbol.remove();
    active.clear();
    schedule(300, 800);
  }

  motion.addEventListener('change', reset);
  document.addEventListener('visibilitychange', reset);
  reset();
})();
