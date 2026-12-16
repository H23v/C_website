const defaults = {
  caption: 'Ragazze-pesce club, 2026 | [[©hiara]]',
  background: '#f7f8fa',
  text: '#202124',
};
const artboard = document.querySelector('#artboard');
const previewImage = document.querySelector('#previewImage');
const previewCaption = document.querySelector('#previewCaption');
const captionInput = document.querySelector('#captionInput');
const imageUpload = document.querySelector('#imageUpload');
const imageName = document.querySelector('#imageName');
const invertInput = document.querySelector('#invertColors');
const colorControls = {
  background: { picker: document.querySelector('#backgroundColor'), hex: document.querySelector('#backgroundHex'), hue: document.querySelector('#backgroundHue'), value: document.querySelector('#backgroundHueValue') },
  text: { picker: document.querySelector('#textColor'), hex: document.querySelector('#textHex'), hue: document.querySelector('#textHue'), value: document.querySelector('#textHueValue') },
};
let uploadedImageUrl = null;

function isHex(value) { return /^#[0-9a-f]{6}$/i.test(value); }
function hueFromHex(hex) {
  const [r, g, b] = [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  if (!delta) return 0;
  const hue = max === r ? (g - b) / delta % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return Math.round((hue * 60 + 360) % 360);
}
function hueToHex(hue, saturation, lightness) {
  const s = saturation / 100;
  const l = lightness / 100;
  const amplitude = s * Math.min(l, 1 - l);
  const channel = offset => {
    const position = (offset + hue / 30) % 12;
    return Math.round(255 * (l - amplitude * Math.max(-1, Math.min(position - 3, 9 - position, 1))));
  };
  const rgb = [channel(0), channel(8), channel(4)];
  return `#${rgb.map(value => value.toString(16).padStart(2, '0')).join('')}`;
}
function setColor(kind, hex, updateHue = true) {
  if (!isHex(hex)) return;
  const normalized = hex.toUpperCase();
  const control = colorControls[kind];
  control.picker.value = normalized;
  control.hex.value = normalized;
  if (updateHue) control.hue.value = hueFromHex(normalized);
  control.value.textContent = `${control.hue.value}°`;
  artboard.style.setProperty(kind === 'background' ? '--board-bg' : '--board-ink', normalized);
}
for (const [kind, control] of Object.entries(colorControls)) {
  control.picker.addEventListener('input', () => setColor(kind, control.picker.value));
  control.hex.addEventListener('input', () => { if (isHex(control.hex.value)) setColor(kind, control.hex.value); });
  control.hex.addEventListener('blur', () => { if (!isHex(control.hex.value)) control.hex.value = control.picker.value.toUpperCase(); });
  control.hue.addEventListener('input', () => setColor(kind, hueToHex(Number(control.hue.value), kind === 'background' ? 63 : 67, kind === 'background' ? 89 : 39), false));
  setColor(kind, defaults[kind]);
}

function renderCaption() {
  previewCaption.replaceChildren();
  const pieces = captionInput.value.split(/(\[\[[\s\S]*?\]\])/g);
  for (const piece of pieces) {
    if (!piece) continue;
    if (piece.startsWith('[[') && piece.endsWith(']]')) {
      const link = document.createElement('span');
      link.className = 'wiki-link';
      link.textContent = piece.slice(2, -2);
      previewCaption.append(link);
    } else {
      previewCaption.append(document.createTextNode(piece));
    }
  }
}
captionInput.addEventListener('input', renderCaption);
renderCaption();

imageUpload.addEventListener('change', () => {
  const file = imageUpload.files?.[0];
  if (!file || !file.type.startsWith('image/')) return;
  if (uploadedImageUrl) URL.revokeObjectURL(uploadedImageUrl);
  uploadedImageUrl = URL.createObjectURL(file);
  previewImage.src = uploadedImageUrl;
  previewImage.alt = file.name;
  previewImage.parentElement.classList.add('has-user-image');
  imageName.textContent = file.name;
});

invertInput.addEventListener('change', () => {
  artboard.style.setProperty('--preview-filter', invertInput.checked ? 'invert(1)' : 'none');
});
document.querySelector('#themeToggle').addEventListener('click', event => {
  const dark = document.body.classList.toggle('theme-dark');
  event.currentTarget.textContent = dark ? '☀ / light' : '☾ / dark';
  event.currentTarget.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  document.querySelector('meta[name="theme-color"]').content = dark ? '#14151b' : '#f5f5f7';
});
document.querySelector('#resetButton').addEventListener('click', () => {
  if (uploadedImageUrl) URL.revokeObjectURL(uploadedImageUrl);
  uploadedImageUrl = null;
  imageUpload.value = '';
  previewImage.src = './tools/wikimedia-maker.png';
  previewImage.alt = 'Sample artwork';
  previewImage.parentElement.classList.remove('has-user-image');
  imageName.textContent = 'sample image';
  captionInput.value = defaults.caption;
  renderCaption();
  setColor('background', defaults.background);
  setColor('text', defaults.text);
  invertInput.checked = false;
  artboard.style.setProperty('--preview-filter', 'none');
});

function captionRuns(text) {
  const runs = [];
  for (const piece of text.split(/(\[\[[\s\S]*?\]\])/g)) {
    if (!piece) continue;
    const linked = piece.startsWith('[[') && piece.endsWith(']]');
    const content = linked ? piece.slice(2, -2) : piece;
    for (const token of content.split(/(\s+)/)) if (token) runs.push({ text: token, linked });
  }
  return runs;
}
function drawCaption(context, text, x, y, maxWidth, lineHeight, draw = true) {
  let cursorX = x;
  let cursorY = y;
  for (const run of captionRuns(text)) {
    const chunks = run.text.split('\n');
    chunks.forEach((chunk, index) => {
      if (index) { cursorX = x; cursorY += lineHeight; }
      if (!chunk) return;
      const width = context.measureText(chunk).width;
      if (cursorX > x && !/^\s+$/.test(chunk) && cursorX + width > x + maxWidth) {
        cursorX = x;
        cursorY += lineHeight;
      }
      if (cursorX === x && /^\s+$/.test(chunk)) return;
      if (draw) {
        context.fillStyle = run.linked ? '#326bc4' : colorControls.text.picker.value;
        context.fillText(chunk, cursorX, cursorY);
      }
      cursorX += width;
    });
  }
  return cursorY + lineHeight;
}
function imageReady(image) {
  if (image.complete && image.naturalWidth) return Promise.resolve();
  return new Promise((resolve, reject) => {
    image.addEventListener('load', resolve, { once: true });
    image.addEventListener('error', reject, { once: true });
  });
}
async function downloadImage() {
  const downloadButton = document.querySelector('#downloadButton');
  try {
    downloadButton.disabled = true;
    await imageReady(previewImage);
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { willReadFrequently: invertInput.checked });
    const width = 1000;
    const padding = 28;
    const imageWidth = width - padding * 2;
    const imageHeight = Math.round(imageWidth / .82);
    const caption = captionInput.value;
    context.font = '44px Arial, Helvetica, sans-serif';
    const lineHeight = 58;
    canvas.width = width;
    context.font = '44px Arial, Helvetica, sans-serif';
    canvas.height = drawCaption(context, caption, padding + 5, padding + imageHeight + 17, imageWidth - 10, lineHeight, false) + 26;
    context.fillStyle = colorControls.background.picker.value;
    context.fillRect(0, 0, canvas.width, canvas.height);
    if (uploadedImageUrl) {
      const scale = Math.min(imageWidth / previewImage.naturalWidth, imageHeight / previewImage.naturalHeight);
      const drawnWidth = previewImage.naturalWidth * scale;
      const drawnHeight = previewImage.naturalHeight * scale;
      context.drawImage(previewImage, padding + (imageWidth - drawnWidth) / 2, padding + (imageHeight - drawnHeight) / 2, drawnWidth, drawnHeight);
    } else {
      context.drawImage(previewImage, previewImage.naturalWidth * .09, previewImage.naturalHeight * .047, previewImage.naturalWidth * .82, previewImage.naturalHeight * .82, padding, padding, imageWidth, imageHeight);
    }
    context.font = '44px Arial, Helvetica, sans-serif';
    context.textBaseline = 'top';
    drawCaption(context, caption, padding + 5, padding + imageHeight + 17, imageWidth - 10, lineHeight);
    if (invertInput.checked) {
      const data = context.getImageData(0, 0, canvas.width, canvas.height);
      for (let index = 0; index < data.data.length; index += 4) {
        data.data[index] = 255 - data.data[index];
        data.data[index + 1] = 255 - data.data[index + 1];
        data.data[index + 2] = 255 - data.data[index + 2];
      }
      context.putImageData(data, 0, 0);
    }
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'wikimedia-maker.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }, 'image/png');
  } catch (error) {
    console.error('Unable to export image', error);
    downloadButton.textContent = 'Image unavailable';
    setTimeout(() => { downloadButton.textContent = '↓ Download PNG'; }, 2500);
  } finally {
    downloadButton.disabled = false;
  }
}
document.querySelector('#downloadButton').addEventListener('click', downloadImage);
