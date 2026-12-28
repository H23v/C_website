import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { drawSketchRing } from './sketch-ring.js';

const isInfoModel = document.body.classList.contains('bio-page');
const desktopHome = !isInfoModel && matchMedia('(min-width: 641px)').matches;
// Open the homepage with ?modello to adjust its bouquet values and copy the result.
const MODEL_DEFAULTS = Object.freeze({
  scale: desktopHome ? 1.43 : 1,
  x: desktopHome ? -0.18 : 0,
  y: desktopHome ? -0.5 : 0,
  z: 0,
  rotationX: isInfoModel ? -20 : 12,
  rotationY: isInfoModel ? -52 : desktopHome ? 92 : 126,
  rotationZ: isInfoModel ? -25 : desktopHome ? -1 : 0,
  flattenX: desktopHome ? 0.6 : 1,
  flattenY: desktopHome ? 1.09 : 1,
  thickness: desktopHome ? 0.95 : 0.46,
});
const tuning = !isInfoModel && ['modello', 'tune'].some(key => new URLSearchParams(window.location.search).has(key));
const modelSettings = { ...MODEL_DEFAULTS };
if (tuning) {
  try {
    const saved = JSON.parse(localStorage.getItem('bouquet-model-settings-v2') || '{}');
    for (const key of Object.keys(MODEL_DEFAULTS)) {
      if (Number.isFinite(saved[key])) modelSettings[key] = saved[key];
    }
  } catch { /* Use the defaults if saved values are unavailable. */ }
}

const canvas = document.querySelector('#relief-canvas');
const loading = document.querySelector('.model-loading');
const loadingFigure = loading.querySelector('.model-loading__figure');
const loadingPercent = loading.querySelector('.model-loading__percent');
const loadingProgress = [...loading.querySelectorAll('.model-loading__progress')];
const loadingTracks = [...loading.querySelectorAll('.model-loading__track')];
const loadingStarted = performance.now();
const followLoadingCursor = !isInfoModel && matchMedia('(pointer: fine)').matches;
let loadingTargetX = window.innerWidth / 2;
let loadingTargetY = window.innerHeight / 2;
let loadingX = loadingTargetX;
let loadingY = loadingTargetY;
let transferPercent = 0;
let shownPercent = 0;
let modelReady = false;
let loadingActive = true;
let lastLoadingRingDraw = 0;

window.addEventListener('pointermove', event => {
  if (!followLoadingCursor || event.pointerType !== 'mouse') return;
  loadingTargetX = event.clientX;
  loadingTargetY = event.clientY;
}, { passive: true });

function animateLoading(now) {
  if (!loadingActive) return;
  const estimated = Math.min(88, 88 * (1 - Math.exp(-(now - loadingStarted) / 3200)));
  const target = modelReady ? 100 : Math.max(transferPercent, estimated);
  shownPercent += (target - shownPercent) * 0.12;
  const percent = modelReady && shownPercent > 99.3 ? 100 : Math.floor(shownPercent);
  loadingPercent.textContent = `${percent}%`;
  loadingFigure.setAttribute('aria-valuenow', String(percent));
  loadingProgress.forEach((stroke, index) => { stroke.style.strokeDashoffset = String(100 - Math.max(0, percent - index * 3)); });
  if (loadingProgress.length && now - lastLoadingRingDraw > 30) {
    drawSketchRing(loadingProgress, now);
    loadingTracks.forEach((track, index) => track.setAttribute('d', loadingProgress[index].getAttribute('d')));
    lastLoadingRingDraw = now;
  }
  if (followLoadingCursor) {
    loadingX += (loadingTargetX - loadingX) * 0.18;
    loadingY += (loadingTargetY - loadingY) * 0.18;
    loadingFigure.style.left = `${loadingX}px`;
    loadingFigure.style.top = `${loadingY}px`;
  }
  requestAnimationFrame(animateLoading);
}
requestAnimationFrame(animateLoading);

function fail(error) {
  console.error(error);
  loadingActive = false;
  loading.classList.add('is-hidden');
  document.querySelector('.relief-error').hidden = false;
}

try { await init(); } catch (error) { fail(error); }

async function init() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.4));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearAlpha(0);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
  camera.position.set(0, 0, 10);
  camera.lookAt(0, 0, 0);

  const hemi = new THREE.HemisphereLight(0xfffdfd, 0xd8bec9, 1.55); scene.add(hemi);
  const keyLight = new THREE.DirectionalLight(0xfffaf6, 1.68);
  keyLight.position.set(-0.9, 1.1, 7.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  Object.assign(keyLight.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.1, far: 18 });
  keyLight.shadow.normalBias = 0.02;
  keyLight.shadow.bias = -0.00013;
  scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0xffd7e8, 0.78);
  fillLight.position.set(2.2, -1.4, 3.6);
  scene.add(fillLight);
  const rimLight = new THREE.DirectionalLight(0xffffff, 0);
  rimLight.position.set(2.4, 1.8, -2.6);
  scene.add(rimLight);

  const shadowMaterial = new THREE.ShadowMaterial({ color: 0x756b74, opacity: 0 });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), shadowMaterial);
  plane.position.z = -0.028;
  plane.receiveShadow = true;
  scene.add(plane);

  const field = document.createElement('canvas');
  field.width = field.height = 256;
  const ctx = field.getContext('2d');
  ctx.fillStyle = 'black'; ctx.fillRect(0, 0, 256, 256);
  const fieldTexture = new THREE.CanvasTexture(field);
  fieldTexture.minFilter = fieldTexture.magFilter = THREE.LinearFilter;

  const uniforms = {
    uField: { value: fieldTexture },
    uBase: { value: isInfoModel ? 0.055 : 0.18 },
    uDepth: { value: 0.58 },
    uExtent: { value: new THREE.Vector2(6.6, 6.6) },
    uTintStrength: { value: 0 },
    uTintColor: { value: new THREE.Color('#f08bb9') },
    uStaticAlpha: { value: isInfoModel ? 0.22 : 0.16 },
    uHoverLift: { value: 0 },
  };

  const header = `
    uniform sampler2D uField;
    uniform float uBase;
    uniform float uDepth;
    uniform vec2 uExtent;
    uniform float uTintStrength;
    uniform vec3 uTintColor;
    uniform float uStaticAlpha;
    uniform float uHoverLift;
    varying float vLift;
  `;
  const projectReplacement = `
    vec4 reliefWorld = modelMatrix * vec4(transformed, 1.0);
    vec2 uvRelief = reliefWorld.xy / uExtent + 0.5;
    float lift = texture2D(uField, clamp(uvRelief, 0.0, 1.0)).r;
    float emergence = mix(uBase, 1.0, smoothstep(0.02, 0.90, lift));
    reliefWorld.z = 0.014 + max(reliefWorld.z, 0.0) * emergence * uDepth;
    reliefWorld.z += uHoverLift * smoothstep(0.16, 0.72, lift);
    vLift = lift;
    vec4 mvPosition = viewMatrix * reliefWorld;
    gl_Position = projectionMatrix * mvPosition;
  `;

  function patchMaterial(material) {
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = header + '\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', projectReplacement);
      shader.vertexShader = shader.vertexShader.replace('#include <worldpos_vertex>', `#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0\nvec4 worldPosition = reliefWorld;\n#endif`);
      shader.fragmentShader = 'varying float vLift;\nuniform float uTintStrength;\nuniform vec3 uTintColor;\nuniform float uStaticAlpha;\n' + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nfloat revealOpacity = max(uStaticAlpha, smoothstep(0.045, 0.46, vLift));\ndiffuseColor.a *= revealOpacity;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nfloat tintMask = smoothstep(0.10, 0.96, vLift) * uTintStrength;\ndiffuseColor.rgb = mix(diffuseColor.rgb, uTintColor, tintMask * 0.68);\nfloat edgeSheen = smoothstep(0.12, 0.32, vLift) * (1.0 - smoothstep(0.55, 0.90, vLift)) * uTintStrength;\ndiffuseColor.rgb = min(vec3(1.0), diffuseColor.rgb + vec3(0.018) * edgeSheen);`);
    };
    material.customProgramCacheKey = () => 'chiara-relief-v9';
    return material;
  }

  const surfaceMaterial = patchMaterial(new THREE.MeshStandardMaterial({
    color: 0xf7edf1,
    roughness: 0.93,
    metalness: 0,
    transparent: true,
    depthWrite: true,
    side: THREE.DoubleSide,
  }));
  const depthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  depthMaterial.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = header + '\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', projectReplacement);
    shader.vertexShader = shader.vertexShader.replace('#include <worldpos_vertex>', `#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0\nvec4 worldPosition = reliefWorld;\n#endif`);
    shader.fragmentShader = 'varying float vLift;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nif (vLift < 0.12) discard;');
  };
  depthMaterial.customProgramCacheKey = () => 'chiara-relief-depth-v9';

  const draco = new DRACOLoader(); draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/');
  const loader = new GLTFLoader(); loader.setDRACOLoader(draco); loader.setMeshoptDecoder(MeshoptDecoder);
  const modelUrl = isInfoModel
    ? '../assets/models/me.glb'
    : desktopHome
      ? './assets/models/mybigbouquetforyou.glb'
      : './assets/models/mybouquetforyou.glb?uv=3';
  const gltf = await loader.loadAsync(modelUrl, event => {
    if (event.lengthComputable && event.total > 0) {
      transferPercent = Math.max(transferPercent, Math.min(94, event.loaded / event.total * 94));
    }
  });
  const root = new THREE.Group(); root.add(gltf.scene); scene.add(root);
  root.rotation.set(THREE.MathUtils.degToRad(MODEL_DEFAULTS.rotationX), THREE.MathUtils.degToRad(MODEL_DEFAULTS.rotationY), THREE.MathUtils.degToRad(MODEL_DEFAULTS.rotationZ), 'XYZ');
  root.updateMatrixWorld(true);

  let bounds = new THREE.Box3().setFromObject(root);
  const size = bounds.getSize(new THREE.Vector3());
  const maxDimension = Math.max(size.x, size.y, 0.001);
  const scale = (isInfoModel ? 5 : 6.4) / maxDimension;
  root.scale.set(scale, scale, scale * MODEL_DEFAULTS.thickness);
  root.updateMatrixWorld(true);
  bounds = new THREE.Box3().setFromObject(root);
  const center = bounds.getCenter(new THREE.Vector3());
  const normalizedHeight = bounds.getSize(new THREE.Vector3()).y;
  const basePosition = new THREE.Vector3(-center.x, -center.y - normalizedHeight * 0.13, -bounds.min.z * 0.04);
  root.position.copy(basePosition);
  root.updateMatrixWorld(true);

  function applyModelSettings() {
    root.scale.set(
      scale * modelSettings.scale * modelSettings.flattenX,
      scale * modelSettings.scale * modelSettings.flattenY,
      scale * modelSettings.scale * modelSettings.thickness
    );
    root.position.set(basePosition.x + modelSettings.x, basePosition.y + modelSettings.y, basePosition.z + modelSettings.z);
    root.rotation.set(
      THREE.MathUtils.degToRad(modelSettings.rotationX),
      THREE.MathUtils.degToRad(modelSettings.rotationY),
      THREE.MathUtils.degToRad(modelSettings.rotationZ),
      'XYZ'
    );
    uniforms.uExtent.value.set(
      6.6 * Math.max(1, modelSettings.scale * modelSettings.flattenX) + Math.abs(modelSettings.x) * 2,
      6.6 * Math.max(1, modelSettings.scale * modelSettings.flattenY) + Math.abs(modelSettings.y) * 2
    );
    root.updateMatrixWorld(true);
  }
  applyModelSettings();

  if (tuning) {
    const controls = [
      ['scale', 'Scala', 0.3, 2.5, 0.01],
      ['x', 'Posizione X', -4, 4, 0.01],
      ['y', 'Posizione Y', -4, 4, 0.01],
      ['z', 'Posizione Z', -2, 2, 0.01],
      ['rotationX', 'Rotazione X', -180, 180, 1],
      ['rotationY', 'Rotazione Y', -180, 180, 1],
      ['rotationZ', 'Rotazione Z', -180, 180, 1],
      ['flattenX', 'Appiattimento X', 0.1, 1.5, 0.01],
      ['flattenY', 'Appiattimento Y', 0.1, 1.5, 0.01],
      ['thickness', 'Appiattimento Z', 0.1, 1.5, 0.01],
    ];
    const panel = document.createElement('aside');
    panel.className = 'model-controls';
    panel.setAttribute('aria-label', 'Regolazione modello 3D');
    const title = document.createElement('strong');
    title.textContent = 'Posizione modello · anteprima';
    panel.append(title);
    const inputs = new Map();
    for (const [key, label, min, max, step] of controls) {
      const row = document.createElement('label');
      row.className = 'model-controls__row';
      const name = document.createElement('span');
      name.textContent = label;
      const input = document.createElement('input');
      input.type = 'range'; input.min = min; input.max = max; input.step = step; input.value = modelSettings[key];
      const value = document.createElement('output');
      value.textContent = String(modelSettings[key]);
      inputs.set(key, { input, value });
      row.append(name, input, value);
      input.addEventListener('input', () => {
        modelSettings[key] = Number(input.value);
        value.textContent = input.value;
        applyModelSettings();
        try { localStorage.setItem('bouquet-model-settings-v2', JSON.stringify(modelSettings)); }
        catch { /* The controls still work if storage is disabled. */ }
        result.value = JSON.stringify(modelSettings, null, 2);
      });
      panel.append(row);
    }
    const result = document.createElement('textarea');
    result.className = 'model-controls__result';
    result.readOnly = true;
    result.setAttribute('aria-label', 'Parametri da copiare');
    result.value = JSON.stringify(modelSettings, null, 2);
    panel.append(result);
    const copy = document.createElement('button');
    copy.type = 'button'; copy.textContent = 'Copia parametri';
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(result.value); copy.textContent = 'Copiati'; }
      catch { result.select(); copy.textContent = 'Selezionati: copia con Ctrl+C'; }
    });
    panel.append(copy);
    const reset = document.createElement('button');
    reset.type = 'button'; reset.textContent = 'Ripristina';
    reset.addEventListener('click', () => {
      Object.assign(modelSettings, MODEL_DEFAULTS);
      for (const [key, { input, value }] of inputs) {
        input.value = modelSettings[key];
        value.textContent = String(modelSettings[key]);
      }
      applyModelSettings();
      result.value = JSON.stringify(modelSettings, null, 2);
      copy.textContent = 'Copia parametri';
      try { localStorage.removeItem('bouquet-model-settings-v2'); }
      catch { /* The controls still work if storage is disabled. */ }
    });
    panel.append(reset);
    document.body.append(panel);
  }

  const hitMeshes = [];
  root.traverse(object => {
    if (!object.isMesh) return;
    object.material = surfaceMaterial;
    object.castShadow = true;
    object.receiveShadow = false;
    object.customDepthMaterial = depthMaterial;
    object.frustumCulled = false;
    hitMeshes.push(object);
  });

  let mixer = null; let clips = [];
  if (gltf.animations?.length) {
    mixer = new THREE.AnimationMixer(root);
    clips = gltf.animations.map(clip => {
      const action = mixer.clipAction(clip);
      action.loop = THREE.LoopRepeat; action.enabled = true; action.play(); action.setEffectiveWeight(0); return action;
    });
  }

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hovering = false, cursor = null, pointer = null, smoothPointer = null, lastPointer = null, lastHitCheck = -Infinity, lastHitAt = -Infinity;
  let hoverStrength = 0, idleTime = 0, lastDabAt = -Infinity;

  function resize() {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    const aspect = width / height; const halfHeight = isInfoModel ? Math.max(2.4, 1.8 / aspect) : width < 700 ? 2.38 : 2.12;
    camera.left = -halfHeight * aspect; camera.right = halfHeight * aspect; camera.top = halfHeight; camera.bottom = -halfHeight; camera.updateProjectionMatrix();
  }
  resize(); window.addEventListener('resize', resize);

  function clientToField(event) {
    const rect = canvas.getBoundingClientRect();
    const worldX = camera.left + ((event.clientX - rect.left) / rect.width) * (camera.right - camera.left);
    const worldY = camera.top - ((event.clientY - rect.top) / rect.height) * (camera.top - camera.bottom);
    return { x: (worldX / uniforms.uExtent.value.x + 0.5) * 256, y: (0.5 - worldY / uniforms.uExtent.value.y) * 256 };
  }
  function checkProximity(now, force = false) {
    if (!cursor || (!force && now - lastHitCheck < 32)) return;
    lastHitCheck = now;
    const rect = canvas.getBoundingClientRect();
    ndc.set((cursor.clientX - rect.left) / rect.width * 2 - 1, 1 - (cursor.clientY - rect.top) / rect.height * 2);
    root.updateMatrixWorld(true); raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(hitMeshes, false).length > 0;
    if (hit) lastHitAt = now;
    hovering = hit || now - lastHitAt < 180;
    pointer = hovering ? clientToField(cursor) : null;
    if (!hovering) lastPointer = null;
  }
  function updatePointer(event) {
    if (event.pointerType === 'touch' && event.type === 'pointermove' && !canvas.hasPointerCapture(event.pointerId)) return;
    cursor = { clientX: event.clientX, clientY: event.clientY };
  }
  function clearPointer() { cursor = null; hovering = false; pointer = null; smoothPointer = null; lastPointer = null; lastHitAt = -Infinity; }
  canvas.addEventListener('pointerenter', updatePointer);
  canvas.addEventListener('pointermove', updatePointer);
  canvas.addEventListener('pointerdown', event => { if (event.pointerType !== 'mouse') canvas.setPointerCapture(event.pointerId); cursor = { clientX: event.clientX, clientY: event.clientY }; checkProximity(performance.now(), true); });
  canvas.addEventListener('pointerup', event => { if (event.pointerType !== 'mouse') clearPointer(); });
  canvas.addEventListener('pointerleave', clearPointer);
  canvas.addEventListener('pointercancel', clearPointer);
  canvas.addEventListener('lostpointercapture', clearPointer);
  window.addEventListener('blur', clearPointer);

  function blobDab(x, y, radius = 43, intensity = 0.3) {
    // Uneven lobes make the reveal read as an ink stain instead of a soft circle.
    const seed = x * 0.013 + y * 0.017;
    const points = 22;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(seed) * 0.4);
    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    for (let i = 0; i <= points; i++) {
      const angle = i / points * Math.PI * 2;
      const uneven = 1 + 0.18 * Math.sin(angle * 5 + seed) + 0.11 * Math.sin(angle * 9 - seed * 1.7) + 0.07 * Math.cos(angle * 13 + seed * 0.7);
      const px = Math.cos(angle) * radius * uneven;
      const py = Math.sin(angle) * radius * uneven * 0.86;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    const gradient = ctx.createRadialGradient(-radius * 0.13, radius * 0.08, radius * 0.08, 0, 0, radius * 1.2);
    gradient.addColorStop(0, `rgba(255,255,255,${intensity})`);
    gradient.addColorStop(0.58, `rgba(255,255,255,${intensity * 0.82})`);
    gradient.addColorStop(0.85, `rgba(255,255,255,${intensity * 0.35})`);
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.restore();
  }

  let previous = performance.now();
  function frame(now) {
    const delta = Math.min(0.05, (now - previous) / 1000); previous = now;
    if (isInfoModel && !canvas.clientWidth) { requestAnimationFrame(frame); return; }
    idleTime += delta;
    checkProximity(now);
    const fadeRate = hovering ? 0.85 : 0.62;
    ctx.fillStyle = `rgba(0,0,0,${1 - Math.exp(-delta * fadeRate)})`;
    ctx.fillRect(0, 0, 256, 256);

    const hoverTarget = hovering ? 1 : 0;
    hoverStrength += (hoverTarget - hoverStrength) * (1 - Math.exp(-delta * (hoverTarget ? (isInfoModel ? 2.5 : 3.1) : 0.8)));
    uniforms.uTintStrength.value += (hoverStrength * 0.92 - uniforms.uTintStrength.value) * (1 - Math.exp(-delta * (!isInfoModel && hoverTarget ? 1.75 : 1.3)));
    if (desktopHome) {
      uniforms.uHoverLift.value = hoverStrength * 0.075;
      shadowMaterial.opacity = hoverStrength * 0.08;
      rimLight.intensity = hoverStrength * 0.16;
      surfaceMaterial.roughness = 0.93 - hoverStrength * 0.035;
    }

    if (pointer) {
      if (!smoothPointer) smoothPointer = { ...pointer };
      const follow = 1 - Math.exp(-delta * 15);
      smoothPointer.x += (pointer.x - smoothPointer.x) * follow;
      smoothPointer.y += (pointer.y - smoothPointer.y) * follow;
      const distance = lastPointer ? Math.hypot(smoothPointer.x - lastPointer.x, smoothPointer.y - lastPointer.y) : 0;
      if (distance > 1 || now - lastDabAt > 55) {
        const origin = distance < 95 && lastPointer ? lastPointer : smoothPointer;
        const steps = Math.min(8, Math.max(1, Math.ceil(Math.hypot(smoothPointer.x - origin.x, smoothPointer.y - origin.y) / 9)));
        for (let i = 1; i <= steps; i++) {
          blobDab(origin.x + (smoothPointer.x - origin.x) * i / steps, origin.y + (smoothPointer.y - origin.y) * i / steps, 27 + hoverStrength * 5, 0.26);
        }
        lastDabAt = now;
        lastPointer = { ...smoothPointer };
      }
    } else {
      smoothPointer = null;
    }

    if (desktopHome) {
      root.scale.x = scale * modelSettings.scale * (modelSettings.flattenX + (1 - modelSettings.flattenX) * hoverStrength);
      root.updateMatrixWorld(true);
    }

    fieldTexture.needsUpdate = true;

    if (mixer && clips.length) {
      const animationActive = !isInfoModel || hovering;
      clips.forEach(action => {
        action.setEffectiveWeight(reduced ? 0 : isInfoModel ? (animationActive ? 1 : 0) : hoverStrength);
        action.setEffectiveTimeScale(isInfoModel ? 0.85 : 0.74 + hoverStrength * 0.36);
      });
      if (animationActive && !reduced) mixer.update(delta);
    }

    if (!reduced && !tuning) {
      const motion = hoverStrength;
      root.position.y = THREE.MathUtils.lerp(root.position.y, basePosition.y + modelSettings.y + Math.sin(idleTime * 1.42) * 0.05 * motion, Math.min(1, delta * 2.4));
      root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, THREE.MathUtils.degToRad(modelSettings.rotationX) + Math.sin(idleTime * 1.26) * 0.028 * motion, Math.min(1, delta * 2.2));
      root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, THREE.MathUtils.degToRad(modelSettings.rotationY) + Math.sin(idleTime * 0.9) * 0.038 * motion, Math.min(1, delta * 2.2));
      root.rotation.z = THREE.MathUtils.lerp(root.rotation.z, THREE.MathUtils.degToRad(modelSettings.rotationZ) + Math.sin(idleTime * 1.18) * 0.017 * motion, Math.min(1, delta * 2.0));
    }

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  renderer.render(scene, camera);
  modelReady = true;
  setTimeout(() => {
    loading.classList.add('is-hidden');
    canvas.classList.add('is-visible');
    document.body.classList.add('is-model-ready');
    setTimeout(() => { loadingActive = false; }, 950);
  }, 1000);
  requestAnimationFrame(frame);
}
