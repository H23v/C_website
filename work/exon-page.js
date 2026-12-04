import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import DepthCarousel from './DepthCarousel.js';

const items = [
  ['exon-p2.jpg', 'Communication visuals #1'],
  ['exon-p3.jpg', 'Communication visuals #2'],
  ['exon-p4.jpg', 'Communication visuals #3'],
  ['exon-p1.jpg', 'Game poster design'],
  ['exon-inst.jpeg', 'Print illustration'],
  ['exon-photo.gif', 'Exhibition documentation'],
].map(([name, alt]) => ({ image: `./content/${name}`, alt }));

const caption = document.querySelector('#exon-caption');
createRoot(document.querySelector('#exon-depth')).render(h(DepthCarousel, {
  items,
  depth: 370, spread: 85, tilt: 22, tiltDirection: 'right', perspective: 1650,
  visibleCards: 2, falloff: .32, blur: 6, loop: true,
  cardWidth: 395, cardHeight: 550, radius: 0, tint: '#05060a',
  duration: 1050, ease: 'sine.inOut', autoplay: false,
  showControls: false, showIndicators: true,
  onChange: (_, item) => { caption.textContent = item.alt; },
}));
