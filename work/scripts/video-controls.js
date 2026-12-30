const projectVideoStates = new WeakMap();
const projectVideoIcons = {
  play: '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M8 5 25 16 8 27Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>',
  pause: '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M9 6h4v20H9zM19 6h4v20h-4z" fill="currentColor"/></svg>',
  volume: '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M4 13h6l7-6v18l-7-6H4z" fill="currentColor"/><path d="M21 11c2 2 2 8 0 10m3-13c4 4 4 12 0 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M4 13h6l7-6v18l-7-6H4z" fill="currentColor"/><path d="m21 12 7 8m0-8-7 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  expand: '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M12 5H5v7m15-7h7v7M5 20v7h7m15-7v7h-7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  shrink: '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M5 13h8V5m14 8h-8V5M5 19h8v8m14-8h-8v8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};

function setProjectVideoIcon(button, icon) {
  if (button.dataset.icon === icon) return;
  button.dataset.icon = icon;
  button.innerHTML = projectVideoIcons[icon];
}

function activeProjectVideo(host) {
  if (host.classList.contains('art-tile__stage')) {
    return host.querySelector('video.art-tile__media.is-visible');
  }
  return host.querySelector('video');
}

function makeProjectVideoHost(video) {
  const tile = video.closest('.art-tile');
  if (tile) {
    let stage = tile.querySelector('.art-tile__stage');
    if (!stage) {
      stage = document.createElement('div');
      stage.className = 'art-tile__stage';
      const tileButton = tile.querySelector('.art-tile__button');
      tileButton.replaceWith(stage);
      stage.append(tileButton);
    }
    return stage;
  }
  return video.closest('.nor-slide, #media');
}

function syncProjectVideoControls(host) {
  const state = projectVideoStates.get(host);
  if (!state) return;
  const video = host.classList.contains('nor-slide') && !host.classList.contains('is-active')
    ? null
    : activeProjectVideo(host);
  if (state.video !== video) {
    if (state.video) {
      state.video.removeEventListener('play', state.sync);
      state.video.removeEventListener('pause', state.sync);
      state.video.removeEventListener('ended', state.sync);
      state.video.removeEventListener('volumechange', state.sync);
    }
    state.video = video;
    if (video) {
      video.controls = false;
      video.autoplay = true;
      video.playsInline = true;
      video.addEventListener('play', state.sync);
      video.addEventListener('pause', state.sync);
      video.addEventListener('ended', state.sync);
      video.addEventListener('volumechange', state.sync);
      if (video.paused && !video.ended && video.dataset.userPaused !== 'true' && !matchMedia('(prefers-reduced-motion: reduce)').matches) video.play().catch(() => {});
    }
  }
  state.controls.hidden = !video || video.loop || Boolean(video.closest('[data-gif-like]')) || Boolean(host.closest('.art-page--3d .art-tile:not(.is-expanded)'));
  if (!video) return;
  setProjectVideoIcon(state.play, video.paused || video.ended ? 'play' : 'pause');
  state.play.setAttribute('aria-label', video.paused || video.ended ? 'Riproduci video' : 'Metti in pausa');
  setProjectVideoIcon(state.volume, video.muted ? 'mute' : 'volume');
  state.volume.setAttribute('aria-label', video.muted ? 'Attiva audio' : 'Disattiva audio');
  const expanded = document.fullscreenElement === host;
  state.fullscreen.setAttribute('aria-label', expanded ? 'Esci da schermo intero' : 'Schermo intero');
  setProjectVideoIcon(state.fullscreen, expanded ? 'shrink' : 'expand');
}

function attachProjectVideoControls(host) {
  if (projectVideoStates.has(host)) return;
  host.classList.add('project-video-host');
  const controls = document.createElement('div');
  controls.className = 'project-video-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Controlli video');
  const play = document.createElement('button');
  const volume = document.createElement('button');
  const fullscreen = document.createElement('button');
  for (const button of [play, volume, fullscreen]) button.type = 'button';
  play.className = 'project-video-play';
  volume.className = 'project-video-volume';
  fullscreen.className = 'project-video-fullscreen';
  controls.append(play, volume, fullscreen);
  host.append(controls);
  const state = { controls, play, volume, fullscreen, video: null, sync: () => syncProjectVideoControls(host) };
  projectVideoStates.set(host, state);
  play.addEventListener('click', event => {
    event.stopPropagation();
    const video = state.video;
    if (!video) return;
    if (video.paused || video.ended) {
      delete video.dataset.userPaused;
      video.play().catch(() => {});
    } else {
      video.dataset.userPaused = 'true';
      video.pause();
    }
  });
  volume.addEventListener('click', event => {
    event.stopPropagation();
    if (state.video) state.video.muted = !state.video.muted;
  });
  fullscreen.addEventListener('click', event => {
    event.stopPropagation();
    if (document.fullscreenElement === host) document.exitFullscreen?.();
    else if (host.requestFullscreen) host.requestFullscreen().catch(() => state.video?.webkitEnterFullscreen?.());
    else state.video?.webkitEnterFullscreen?.();
  });
  syncProjectVideoControls(host);
}

let projectVideoScanPending = false;
function scanProjectVideos() {
  projectVideoScanPending = false;
  document.querySelectorAll('video').forEach(video => {
    const host = makeProjectVideoHost(video);
    if (host) attachProjectVideoControls(host);
  });
  document.querySelectorAll('.project-video-host').forEach(syncProjectVideoControls);
}

const projectVideoObserver = new MutationObserver(() => {
  if (projectVideoScanPending) return;
  projectVideoScanPending = true;
  queueMicrotask(scanProjectVideos);
});
projectVideoObserver.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
document.addEventListener('fullscreenchange', () => document.querySelectorAll('.project-video-host').forEach(syncProjectVideoControls));
scanProjectVideos();
