import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import CircularCarousel from './CircularCarousel.js';

const works = [
  ['Caricatura Vettoriale', '2026'],
  ['Caricatura Vettoriale', '2026'],
  ['Caricatura a mano', '2026'],
  ['Caricatura Ingeniere', '2025'],
  ['Caricatura Artificial Inteligence', '2025'],
  ['Caricatura Infermiera', '2025'],
  ['Caricatura Scienze motorie', '2024'],
  ['Caricatura a mano', '2025'],
];

const items = works.map(([title, subtitle], index) => ({
  src: `../work/content/caricatura${index + 1}.png`,
  alt: `${title} — ${subtitle}`,
  title,
  subtitle,
}));

createRoot(document.querySelector('#caricature-carousel')).render(createElement(CircularCarousel, {
  items,
  preset: 'cylinder',
  intro: 'rise',
  cardWidth: 220,
  aspectRatio: .75,
  speed: 14,
  captions: true,
  gap: 25,
  tilt: -5,
  curve: 1,
  perspective: 2500,
  autoplay: 'drift',
  interval: 3,
  direction: 'left',
  momentum: .6,
  snap: true,
  pauseOnHover: true,
  focusOnClick: true,
  draggable: true,
  parallax: .3,
  stretch: .5,
  fadeColor: '#000000',
  depthFade: .55,
  innerShade: .6,
  cornerRadius: 12,
}));
