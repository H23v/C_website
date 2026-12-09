import { ENTITY_LIBRARY, SKY_STATES, CLOUD_TEMPLATES, FLIGHT_DIRECTION_STATS } from './entities.js';

const skyLayer = document.getElementById('sky-layer');
const entityLayer = document.getElementById('entity-layer');
const debugOutput = document.getElementById('debug-output');
const debugToggle = document.getElementById('debug-toggle');
const debugBody = document.getElementById('debug-body');

debugToggle?.addEventListener('click', () => {
  const isOpen = !debugBody.hidden;
  debugBody.hidden = isOpen;
  debugToggle.setAttribute('aria-expanded', String(!isOpen));
  debugToggle.textContent = isOpen ? '⏳' : '𓉸';
});

const TICK_MS = 1000;
const DEBUG_MS = 1000;
const STARTER_CLOUDS = 10;

let currentSky = null;
let previousSkyId = null;
let cycleCount = 0;
let cycleStartedAt = Date.now();
let cycleDuration = 0;
let currentSkyTimeout = null;
let currentCloudTimeout = null;
let strobeLocked = false;

const occupiedPositions = new Map();
Object.keys(ENTITY_LIBRARY).forEach((key) => occupiedPositions.set(key, []));

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function randomInt(min, max) {
  return Math.floor(randomBetween(min, max + 1));
}

function percent(value, decimals = 3) {
  return `${(value * 100).toFixed(decimals)}%`;
}

function pickWeighted(items) {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * total;
  for (const item of items) {
    roll -= item.weight;
    if (roll <= 0) return item;
  }
  return items[items.length - 1];
}

function chooseSkyState() {
  // Randomico pesato: non segue mai l'ordine dell'array.
  // Evita solo di ripetere troppe volte lo stesso scenario consecutivo.
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const picked = pickWeighted(SKY_STATES);
    if (picked.id !== previousSkyId || Math.random() < 0.28) return picked;
  }
  return pickWeighted(SKY_STATES);
}

function getSkyChance(sky) {
  const total = SKY_STATES.reduce((sum, item) => sum + item.weight, 0);
  return sky.weight / total;
}

function getSafeTopPosition(entityId, minDistance, rangeMin, rangeMax) {
  const taken = occupiedPositions.get(entityId) || [];

  for (let attempt = 0; attempt < 16; attempt += 1) {
    const candidate = randomBetween(rangeMin, rangeMax);
    const tooClose = taken.some((value) => Math.abs(value - candidate) < minDistance);
    if (!tooClose) {
      taken.push(candidate);
      occupiedPositions.set(entityId, taken);
      return candidate;
    }
  }

  const fallback = randomBetween(rangeMin, rangeMax);
  taken.push(fallback);
  occupiedPositions.set(entityId, taken);
  return fallback;
}

function releaseTopPosition(entityId, top) {
  const taken = occupiedPositions.get(entityId) || [];
  const index = taken.indexOf(top);
  if (index !== -1) taken.splice(index, 1);
}

function strobeEffect(times = 4, interval = 120) {
  if (strobeLocked) return;
  strobeLocked = true;

  let count = 0;
  document.body.classList.add('strobe-active');
  const flicker = setInterval(() => {
    document.body.classList.toggle('invert-sky');
    count += 1;

    if (count >= times * 2) {
      clearInterval(flicker);
      document.body.classList.remove('invert-sky', 'strobe-active');
      setTimeout(() => { strobeLocked = false; }, 1500);
    }
  }, interval);
}

function createAtmosphereMark() {
  if (!currentSky?.atmosphereGlyph) return;
  const mark = document.createElement('div');
  mark.className = 'atmosphere-mark';
  const glyphs = currentSky.atmosphereGlyph;

  mark.textContent = Array.isArray(glyphs)
    ? glyphs[Math.floor(Math.random() * glyphs.length)]
    : glyphs;
  mark.style.top = `${randomBetween(10, 85)}%`;
  mark.style.left = `${randomBetween(8, 85)}%`;
  mark.style.opacity = String(randomBetween(0.22, 0.48));
  skyLayer.appendChild(mark);
  setTimeout(() => mark.remove(), randomInt(5000, 12000));
}

function createCloud({ initial = false } = {}) {
  if (!currentSky) return;

  const cloud = document.createElement('div');
  cloud.className = 'cloud-container';
  if (Math.random() < currentSky.heavyCloudChance) cloud.classList.add('heavy');

  const inner = document.createElement('div');
  inner.className = 'cloud-text';
  inner.textContent = CLOUD_TEMPLATES[randomInt(0, CLOUD_TEMPLATES.length - 1)];
  cloud.appendChild(inner);

  const duration = randomBetween(currentSky.cloudSpeed[0], currentSky.cloudSpeed[1]);
  cloud.style.top = `${randomBetween(3, 84)}%`;
  cloud.style.animationName = 'moveRightToLeft';
  cloud.style.animationDuration = `${duration}s`;
  cloud.style.opacity = String(randomBetween(currentSky.cloudOpacity[0], currentSky.cloudOpacity[1]));

  // All'avvio sparge alcune nuvole già dentro lo schermo.
  // Nei cambi ciclo invece NON cancella quelle vecchie: le lascia uscire naturalmente.
  if (initial) {
    cloud.style.animationDelay = `${-randomBetween(0, duration * 0.72)}s`;
  }

  if (Math.random() < currentSky.lightningChance) {
    const bolt = document.createElement('div');
    bolt.className = 'lightning';
    bolt.textContent = '⚡';
    bolt.style.left = `${randomBetween(10, 90)}px`;
    bolt.style.top = `${randomBetween(8, 55)}px`;

    if (Math.random() < currentSky.lightningClickableChance) {
      bolt.classList.add('clickable');
      bolt.addEventListener('click', () => strobeEffect(5, 95));
    }

    cloud.appendChild(bolt);
  }

  cloud.addEventListener('animationend', () => cloud.remove(), { once: true });
  skyLayer.appendChild(cloud);
}

function spawnCloudBurst({ initial = false } = {}) {
  const amount = randomInt(currentSky.cloudBurstCount[0], currentSky.cloudBurstCount[1]);
  for (let i = 0; i < amount; i += 1) {
    setTimeout(() => createCloud({ initial }), initial ? 0 : randomInt(0, 900) * i);
  }

  if (Math.random() < 0.7) createAtmosphereMark();
}

function scheduleNextCloudBurst() {
  if (currentCloudTimeout) clearTimeout(currentCloudTimeout);
  const next = randomInt(currentSky.cloudSpawnEveryMs[0], currentSky.cloudSpawnEveryMs[1]);
  currentCloudTimeout = setTimeout(() => {
    spawnCloudBurst();
    scheduleNextCloudBurst();
  }, next);
}

function getEntityEffectivePerHour(entityDef) {
  const skyMultiplier = entityDef.rarityMultiplierBySky?.[currentSky.id] ?? 1;
  const globalMultiplier = currentSky.globalEntityMultiplier ?? 1;
  return entityDef.appearancesPerHour * skyMultiplier * globalMultiplier;
}

function getEntityProbabilityPerTick(entityDef) {
  return getEntityEffectivePerHour(entityDef) / (3600000 / TICK_MS);
}

function createBurstAt(x, y, glyph = '✶') {
  const burst = document.createElement('div');
  burst.className = 'entity is-bursting';
  burst.textContent = glyph;
  burst.style.left = `${x}px`;
  burst.style.top = `${y}px`;
  burst.style.pointerEvents = 'none';
  entityLayer.appendChild(burst);
  setTimeout(() => burst.remove(), 520);
}

function createPlaneBubble(element) {
  const stat = pickWeighted(FLIGHT_DIRECTION_STATS);
  element.dataset.flightFlag = stat.flag;
  element.dataset.flightLabel = stat.label;
  element.dataset.flightDirection = stat.direction;

  const bubble = document.createElement('span');
  bubble.className = 'flight-bubble';
  bubble.textContent = `${stat.flag} ${stat.direction}`;
  element.appendChild(bubble);
}

function attachHoverBehavior(element, entityDef) {
  if (entityDef.onHover !== 'flight-flag') return;
  element.classList.add('hoverable-plane');
  createPlaneBubble(element);
}

function attachInteractiveBehavior(element, entityDef) {
  if (!entityDef.onClick && !entityDef.onHover) return;

  if (entityDef.onClick) {
    element.classList.add('interactive');

    element.addEventListener('click', () => {
      const rect = element.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;

      if (entityDef.onClick === 'avoid-up') {
        element.classList.remove('is-avoiding-up');
        void element.offsetWidth;
        element.classList.add('is-avoiding-up');
        setTimeout(() => element.classList.remove('is-avoiding-up'), 1250);
      }

      if (entityDef.onClick === 'explode') {
        createBurstAt(x, y, '✶');
        element.classList.add('is-bursting');
        setTimeout(() => element.remove(), 420);
      }

      if (entityDef.onClick === 'vanish') {
        createBurstAt(x, y, '·');
        element.classList.add('is-vanishing');
        setTimeout(() => element.remove(), 520);
      }

      if (entityDef.onClick === 'pulse') {
        element.classList.add('is-pulsing');
        createBurstAt(x, y, '◎');
        setTimeout(() => element.classList.remove('is-pulsing'), 900);
      }
    });
  }

  attachHoverBehavior(element, entityDef);
}

function spawnOneEntity(entityDef) {
  const el = document.createElement('div');
  el.className = `entity entity-${entityDef.id}`;
  el.textContent = entityDef.glyphs[0];

  let reservedPosition;
  if (entityDef.bottomRangePx) {
    const bottom = randomInt(entityDef.bottomRangePx[0], entityDef.bottomRangePx[1]);
    el.style.bottom = `${bottom}px`;
    reservedPosition = bottom;
  } else {
    const [rangeMin, rangeMax] = entityDef.topRange;
    const topPos = getSafeTopPosition(entityDef.id, entityDef.minDistance || 5, rangeMin, rangeMax);
    el.style.top = `${topPos}%`;
    reservedPosition = topPos;
  }

  const sizeByLayer = {
    high: '1.05rem',
    air: '1.35rem',
    mid: '1.25rem',
    low: '1.15rem',
    ground: '1rem',
    omen: '1.8rem',
    myth: '1.55rem'
  };
  el.style.fontSize = sizeByLayer[entityDef.layer] || '1.2rem';

  const movement = entityDef.direction === 'rightToLeft' ? 'moveRightToLeft' : 'moveLeftToRight';
  el.style.animation = `${movement} ${randomBetween(entityDef.duration[0], entityDef.duration[1])}s linear forwards`;

  if (entityDef.glyphs.length > 1) {
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % entityDef.glyphs.length;
      el.textContent = entityDef.glyphs[index];
    }, entityDef.animationIntervalMs || 1000);

    el.addEventListener('animationend', () => clearInterval(interval), { once: true });
  }

  attachInteractiveBehavior(el, entityDef);

  el.addEventListener('animationend', () => {
    if (!entityDef.bottomRangePx) releaseTopPosition(entityDef.id, reservedPosition);
    el.remove();
  }, { once: true });

  entityLayer.appendChild(el);
}

function spawnEntityByMode(entityDef) {
  const mode = pickWeighted(entityDef.spawnModes);

  if (mode.type === 'single') {
    spawnOneEntity(entityDef);
    return;
  }

  const count = randomInt(mode.count[0], mode.count[1]);
  for (let i = 0; i < count; i += 1) {
    const delay = randomInt(mode.spacingMs[0], mode.spacingMs[1]) * i;
    setTimeout(() => spawnOneEntity(entityDef), delay);
  }
}

function entityTick() {
  Object.values(ENTITY_LIBRARY).forEach((entityDef) => {
    const probability = getEntityProbabilityPerTick(entityDef);
    if (Math.random() < probability) spawnEntityByMode(entityDef);
  });

  if (currentSky.id === 'tempesta' && Math.random() < 0.05) {
    strobeEffect(1, 80);
  }
}

function formatSpawnModes(entityDef) {
  return entityDef.spawnModes.map((mode) => {
    const total = entityDef.spawnModes.reduce((sum, item) => sum + item.weight, 0);
    const chance = mode.weight / total;
    const count = mode.count ? ` ${mode.count[0]}-${mode.count[1]}` : '';
    return `${mode.label || mode.type}${count}: ${percent(chance, 1)}`;
  }).join(' | ');
}

function updateDebugPanel() {
  if (!currentSky) return;

  const elapsed = Date.now() - cycleStartedAt;
  const remaining = Math.max(0, cycleDuration - elapsed);

  const skyLines = SKY_STATES.map((sky) => {
    const marker = sky.id === currentSky.id ? '>' : ' ';
    return `${marker} ${sky.label}: ${percent(getSkyChance(sky), 1)} peso=${sky.weight}`;
  });

  const entityLines = Object.values(ENTITY_LIBRARY).map((entityDef) => {
    const effectivePerHour = getEntityEffectivePerHour(entityDef);
    const probabilityPerSecond = getEntityProbabilityPerTick(entityDef);
    const status = effectivePerHour > 0 ? 'può apparire' : 'bloccato';
    const click = entityDef.onClick ? `click=${entityDef.onClick}` : 'click=no';
    const hover = entityDef.onHover ? `hover=${entityDef.onHover}` : 'hover=no';
    return [
      `${entityDef.label}: ${status}`,
      `  attese/ora in questo ciclo: ${effectivePerHour.toFixed(3)}`,
      `  probabilità ogni secondo: ${percent(probabilityPerSecond, 4)}`,
      `  modalità: ${formatSpawnModes(entityDef)}`,
      entityDef.bottomRangePx ? `  altezza: ${entityDef.bottomRangePx[0]}-${entityDef.bottomRangePx[1]}px dal bordo basso` : `  fascia verticale: ${entityDef.topRange?.[0]}-${entityDef.topRange?.[1]}%`,
      `  ${click} | ${hover}`
    ].join('\n');
  });

  debugOutput.textContent = [
    'FIELD LOG',
    '----------------------',
    `cycle: ${cycleCount}`,
    `state: ${currentSky.label}`,
    `signature: ${currentSky.id}`,
    `span: ${(cycleDuration / 1000).toFixed(1)}s`,
    `decay: ${(remaining / 1000).toFixed(1)}s`,
    `cloud flux: ${currentSky.cloudBurstCount[0]}–${currentSky.cloudBurstCount[1]} / ${(currentSky.cloudSpawnEveryMs[0] / 1000)}–${(currentSky.cloudSpawnEveryMs[1] / 1000)}s`,
    `charge: ${percent(currentSky.lightningChance, 1)} | trigger: ${percent(currentSky.lightningClickableChance, 1)}`,
    '',
    'PROBABILITY FIELD',
    ...skyLines,
    '',
    'POTENTIAL EMERGENCES',
    ...entityLines
  ].join('\n');
}

function runSkyCycle() {
  previousSkyId = currentSky?.id || null;
  currentSky = chooseSkyState();
  cycleCount += 1;
  cycleStartedAt = Date.now();
  cycleDuration = randomInt(currentSky.cycleDurationMs[0], currentSky.cycleDurationMs[1]);

  document.body.dataset.sky = currentSky.id;

  // Non svuotiamo skyLayer: così le nuvole del ciclo precedente continuano a uscire
  // e non resta il blocco fermo sul margine sinistro.
  spawnCloudBurst();
  scheduleNextCloudBurst();
  updateDebugPanel();

  if (currentSkyTimeout) clearTimeout(currentSkyTimeout);
  currentSkyTimeout = setTimeout(runSkyCycle, cycleDuration);
}

function seedInitialSky() {
  for (let i = 0; i < STARTER_CLOUDS; i += 1) {
    setTimeout(() => createCloud({ initial: true }), i * 80);
  }
}

runSkyCycle();
seedInitialSky();
setInterval(entityTick, TICK_MS);
setInterval(updateDebugPanel, DEBUG_MS);
