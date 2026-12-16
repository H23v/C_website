const decorLayer = document.querySelector('.caricature-decor');

for (let number = 3; number <= 49; number++) {
  const index = number - 3;
  const image = document.createElement('img');
  image.src = `./decor/Risorsa%20${number}.png`;
  image.alt = '';
  image.decoding = 'async';
  const lane = index % 7;
  const y = (index * 37 + 9) % 92;
  const x = lane < 2 ? -2 + (index * 3) % 10
    : lane < 4 ? 88 + (index * 5) % 11
      : lane === 4 ? 26 + (index * 11) % 22
        : lane === 5 ? 53 + (index * 7) % 22
          : 13 + (index * 13) % 72;
  image.style.left = `${x}%`;
  image.style.top = `${y}%`;
  image.style.setProperty('--decor-opacity', number >= 48 ? '.24' : number <= 11 ? '.48' : '.38');
  image.style.setProperty('--decor-rotation', `${(index * 17) % 35 - 17}deg`);
  image.style.setProperty('--decor-delay', `${-(index % 9) * .75}s`);
  image.addEventListener('load', () => {
    // Many supplied fragments are only a few pixels wide; keep them at native size.
    const scale = image.naturalWidth > 100 ? .62 : 1;
    image.style.width = `${Math.round(image.naturalWidth * scale)}px`;
    if (image.naturalWidth < 12) image.style.opacity = '.25';
  }, { once: true });
  decorLayer.append(image);
}
