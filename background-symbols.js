(() => {
  const background = document.querySelector('.eink-background');
  if (!background) return;
  const grain = document.createElement('span');
  grain.className = 'eink-grain';
  grain.setAttribute('aria-hidden', 'true');
  background.append(grain);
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

// Small, non-intercepting particle field for the portfolio background.
(() => {
  const background = document.querySelector('.eink-background');
  if (!background) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'ambient-particles';
  canvas.setAttribute('aria-hidden', 'true');
  background.append(canvas);
  const context = canvas.getContext('2d');
  if (!context) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const count = matchMedia('(max-width: 640px)').matches ? 65 : 110;
  const particles = Array.from({ length: count }, () => ({
    x: Math.random() < .5 ? Math.random() * .23 : .77 + Math.random() * .23,
    y: Math.random(),
    size: .45 + Math.random() * 1.15,
    speed: .4 + Math.random() * .8,
    phase: Math.random() * Math.PI * 2,
  }));
  const pointer = { x: .5, y: .5, active: false };
  const bursts = [];
  let width = 1;
  let height = 1;
  let frame = 0;
  let lastFrame = 0;
  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    width = background.clientWidth;
    height = background.clientHeight;
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(performance.now());
  };
  const locate = event => {
    pointer.x = event.clientX / Math.max(width, 1);
    pointer.y = event.clientY / Math.max(height, 1);
    pointer.active = true;
  };
  window.addEventListener('pointermove', locate, { passive: true });
  document.addEventListener('pointerleave', () => { pointer.active = false; });
  window.addEventListener('pointerdown', event => {
    locate(event);
    bursts.push({ x: event.clientX, y: event.clientY, born: performance.now() });
    if (bursts.length > 4) bursts.shift();
  }, { passive: true });
  function draw(now) {
    context.clearRect(0, 0, width, height);
    const time = reducedMotion.matches ? 0 : now * .00011;
    for (const particle of particles) {
      const drift = reducedMotion.matches ? 0 : time * particle.speed;
      let x = particle.x * width + Math.sin(time * 2 + particle.phase) * 12;
      const progress = (particle.y + drift) % 1;
      let y = (1 - progress) * height;
      if (pointer.active && !reducedMotion.matches) {
        x += (pointer.x - .5) * 8 * particle.size;
        y += (pointer.y - .5) * 6 * particle.size;
      }
      const twinkle = reducedMotion.matches ? .8 : .72 + .23 * Math.sin(now * .001 + particle.phase);
      context.globalAlpha = twinkle * Math.sin(Math.PI * progress) ** 2;
      context.fillStyle = '#ffffff';
      context.shadowColor = 'rgba(118, 100, 139, .5)';
      context.shadowBlur = particle.size * 3;
      context.beginPath();
      context.arc(x, y, particle.size, 0, Math.PI * 2);
      context.fill();
    }
    context.shadowBlur = 0;
    for (let i = bursts.length - 1; i >= 0; i--) {
      const burst = bursts[i];
      const age = (now - burst.born) / 950;
      if (age >= 1) { bursts.splice(i, 1); continue; }
      const radius = 24 + age * 100;
      const glow = context.createRadialGradient(burst.x, burst.y, 0, burst.x, burst.y, radius);
      glow.addColorStop(0, `rgba(248,0,255,${.22 * (1 - age)})`);
      glow.addColorStop(.55, `rgba(254,170,237,${.12 * (1 - age)})`);
      glow.addColorStop(1, 'rgba(248,0,255,0)');
      context.globalAlpha = 1;
      context.fillStyle = glow;
      context.fillRect(burst.x - radius, burst.y - radius, radius * 2, radius * 2);
    }
    context.globalAlpha = 1;
  }
  const animate = now => {
    if (document.hidden || reducedMotion.matches) { frame = 0; return; }
    if (now - lastFrame >= 33) { draw(now); lastFrame = now; }
    frame = requestAnimationFrame(animate);
  };
  const wake = () => { if (!frame && !document.hidden && !reducedMotion.matches) frame = requestAnimationFrame(animate); };
  document.addEventListener('visibilitychange', wake);
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) draw(performance.now()); else wake(); });
  new ResizeObserver(resize).observe(background);
  resize();
  wake();
})();
