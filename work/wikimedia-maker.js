const defaults = {
  caption: 'Ragazze-pesce club, 2026 | [[©hiara]]',
  background: '#f8f9fa',
  text: '#202122',
  width: 360,
};
const artboard = document.querySelector('#artboard');
const previewImage = document.querySelector('#previewImage');
const previewCaption = document.querySelector('#previewCaption');
const captionInput = document.querySelector('#captionInput');
const imageUpload = document.querySelector('#imageUpload');
const imageName = document.querySelector('#imageName');
const invertInput = document.querySelector('#invertColors');
const widthSlider = document.querySelector('#widthSlider');
const widthValue = document.querySelector('#widthValue');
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
  return `#${[channel(0), channel(8), channel(4)].map(value => value.toString(16).padStart(2, '0')).join('')}`;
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

function captionParts(text) {
  return text.split(/(\[\[[^\]]+\]\])/g).filter(Boolean).map(piece => ({
    text: piece.startsWith('[[') && piece.endsWith(']]') ? piece.slice(2, -2) : piece,
    linked: piece.startsWith('[[') && piece.endsWith(']]'),
  }));
}
function renderCaption() {
  previewCaption.replaceChildren();
  for (const part of captionParts(captionInput.value)) {
    const element = document.createElement('span');
    if (part.linked) element.className = 'wiki-link';
    element.textContent = part.text;
    previewCaption.append(element);
  }
}
captionInput.addEventListener('input', renderCaption);
renderCaption();

function updateWidth() {
  artboard.style.setProperty('--box-width', `${widthSlider.value}px`);
  widthValue.value = widthSlider.value;
}
widthSlider.addEventListener('input', updateWidth);
updateWidth();

imageUpload.addEventListener('change', () => {
  const file = imageUpload.files?.[0];
  if (!file || !file.type.startsWith('image/')) return;
  if (uploadedImageUrl) URL.revokeObjectURL(uploadedImageUrl);
  uploadedImageUrl = URL.createObjectURL(file);
  previewImage.src = uploadedImageUrl;
  previewImage.alt = file.name;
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
  previewImage.src = './tools/wikimedia-example.png';
  previewImage.alt = 'Sample artwork';
  imageName.textContent = 'sample image';
  captionInput.value = defaults.caption;
  renderCaption();
  widthSlider.value = defaults.width;
  updateWidth();
  setColor('background', defaults.background);
  setColor('text', defaults.text);
  invertInput.checked = false;
  artboard.style.setProperty('--preview-filter', 'none');
});

function imageReady(image) {
  if (image.complete && image.naturalWidth) return Promise.resolve();
  return new Promise((resolve, reject) => {
    image.addEventListener('load', resolve, { once: true });
    image.addEventListener('error', reject, { once: true });
  });
}
function wrapCaption(context, text, maxWidth) {
  const tokens = captionParts(text).flatMap(part => part.text.split(/(\s+)/).filter(Boolean).map(token => ({ text: token, linked: part.linked })));
  const lines = [[]];
  let currentWidth = 0;
  for (const token of tokens) {
    const segments = token.text.split('\n');
    for (let segmentIndex = 0; segmentIndex < segments.length; segmentIndex++) {
      if (segmentIndex) { lines.push([]); currentWidth = 0; }
      let remaining = segments[segmentIndex];
      while (remaining) {
        let length = remaining.length;
        while (length > 1 && context.measureText(remaining.slice(0, length)).width > maxWidth - currentWidth) length--;
        if (length === 1 && currentWidth > 0) { lines.push([]); currentWidth = 0; continue; }
        const chunk = remaining.slice(0, length);
        const chunkWidth = context.measureText(chunk).width;
        if (chunk.trim() || currentWidth > 0) { lines.at(-1).push({ text: chunk, linked: token.linked }); currentWidth += chunkWidth; }
        remaining = remaining.slice(length);
        if (remaining) { lines.push([]); currentWidth = 0; }
      }
    }
  }
  return lines;
}
async function downloadImage() {
  const downloadButton = document.querySelector('#downloadButton');
  downloadButton.disabled = true;
  try {
    await imageReady(previewImage);
    const scale = 2;
    const width = Number(widthSlider.value);
    const padX = 6;
    const padTop = 5;
    const captionFont = 19;
    const lineHeight = 25;
    const innerWidth = width - 2 - 2 * padX;
    const imageHeight = innerWidth * previewImage.naturalHeight / previewImage.naturalWidth;
    const measure = document.createElement('canvas').getContext('2d');
    measure.font = `${captionFont}px Arial`;
    const lines = wrapCaption(measure, captionInput.value, width - 2 * padX - 36);
    const totalHeight = Math.ceil(padTop + imageHeight + 8 + Math.max(1, lines.length) * lineHeight + 12);
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = totalHeight * scale;
    const context = canvas.getContext('2d', { willReadFrequently: invertInput.checked });
    context.scale(scale, scale);
    context.fillStyle = colorControls.background.picker.value;
    context.fillRect(0, 0, width, totalHeight);
    context.strokeStyle = '#c8ccd1';
    context.lineWidth = 1;
    context.strokeRect(.5, .5, width - 1, totalHeight - 1);
    const x = padX + 1;
    const y = padTop + 1;
    context.fillStyle = '#fff';
    context.fillRect(x, y, innerWidth, imageHeight);
    context.drawImage(previewImage, x, y, innerWidth, imageHeight);
    context.strokeStyle = '#c8ccd1';
    context.strokeRect(x - .5, y - .5, innerWidth + 1, imageHeight + 1);
    context.font = `${captionFont}px Arial`;
    context.textBaseline = 'top';
    let cursorY = y + imageHeight + 7;
    for (const line of lines) {
      let cursorX = padX + 4;
      for (const token of line) {
        context.fillStyle = token.linked ? '#36c' : colorControls.text.picker.value;
        context.fillText(token.text, cursorX, cursorY);
        cursorX += context.measureText(token.text).width;
      }
      cursorY += lineHeight;
    }
    const iconX = width - 32;
    const iconY = y + imageHeight + 9;
    context.strokeStyle = colorControls.text.picker.value;
    context.fillStyle = colorControls.background.picker.value;
    context.strokeRect(iconX, iconY + 5, 11, 8);
    context.fillRect(iconX + 6, iconY, 10, 9);
    context.strokeRect(iconX + 6, iconY, 10, 9);
    if (invertInput.checked) {
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      for (let index = 0; index < pixels.data.length; index += 4) {
        pixels.data[index] = 255 - pixels.data[index];
        pixels.data[index + 1] = 255 - pixels.data[index + 1];
        pixels.data[index + 2] = 255 - pixels.data[index + 2];
      }
      context.putImageData(pixels, 0, 0);
    }
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'wikimedia-maker.png';
      anchor.click();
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
