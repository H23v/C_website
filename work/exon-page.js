import { createElement as h, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import DepthCarousel from './DepthCarousel.js';

const items = [
  ['exon-p2.jpg', 'Communication visuals #1'],
  ['exon-p3.jpg', 'Communication visuals #2'],
  ['exon-p4.jpg', 'Communication visuals #3'],
  ['exon-p1.jpg', 'Game poster design'],
  ['exon-inst.jpeg', 'Print illustration'],
  ['exon-photo.gif', 'Exhibition'],
].map(([file, alt]) => ({ image: `./content/${file}`, alt }));

const carouselProps = {
  items,
  depth: 370, spread: 85, tilt: 22, tiltDirection: 'right', perspective: 1650,
  visibleCards: 2, falloff: .32, blur: 6, autoplay: true, loop: true,
  cardWidth: 300, cardHeight: 420, radius: 0, tint: '#05060a',
  duration: 1050, ease: 'sine.inOut', autoplayDelay: 3600,
  showControls: false, showIndicators: true,
};
const views = [['visual', 'Visual'], ['narrative', 'Narrative Design'], ['credits', 'Credits']];
const carousel = createRoot(document.querySelector('#exon-carousel'));
let displayed;

function showView(key) {
  if (key === displayed) return;
  for (const [id] of views) document.getElementById(id).hidden = id !== key;
  carousel.render(key === 'visual' ? h(DepthCarousel, carouselProps) : null);
  displayed = key;
}

function BranchedMenu() {
  const [open, setOpen] = useState(true);
  const [active, setActive] = useState('visual');
  const header = useRef(null);
  const marker = useRef(null);

  useLayoutEffect(() => {
    marker.current.style.top = `${header.current.offsetTop + (header.current.offsetHeight - 16) / 2}px`;
  }, [open]);

  const trunk = 14, bend = 10, indent = 40, row = 36, pad = 6;
  const rowY = i => pad + (i + .5) * row;
  const branch = i => `A ${bend} ${bend} 0 0 0 ${trunk + bend} ${rowY(i)} H ${indent - 8}`;
  const paths = [h('path', {
    key: 'trunk', className: 'branched-menu__base', d: `M ${trunk} 0 V ${rowY(2) - bend}`
  }), ...views.flatMap(([id], index) => {
    const y = rowY(index) - bend;
    const length = y + Math.PI * bend / 2 + indent - 8 - trunk - bend;
    return [
      h('path', { key: `base-${id}`, className: 'branched-menu__base', d: `M ${trunk} ${y} ${branch(index)}` }),
      h('path', {
        key: `reach-${id}`, className: 'branched-menu__reach',
        d: `M ${trunk} 0 V ${y} ${branch(index)}`,
        style: { strokeDasharray: length, strokeDashoffset: active === id ? 0 : length }
      })
    ];
  })];

  return h('nav', { className: 'branched-menu', 'aria-label': 'EXON navigation' },
    h('span', { ref: marker, className: 'branched-menu__marker', 'data-on': open ? '' : undefined, 'aria-hidden': true }),
    h('div', { className: 'branched-menu__section', 'data-open': open ? '' : undefined },
      h('button', { ref: header, type: 'button', className: 'branched-menu__head', 'aria-expanded': open, 'aria-controls': 'exon-menu-branches', onClick: () => setOpen(!open) }, 'Navigation'),
      h('div', { className: 'branched-menu__body', id: 'exon-menu-branches', inert: !open },
        h('div', { className: 'branched-menu__fold' },
          h('div', { className: 'branched-menu__tree', style: { height: 2 * pad + views.length * row } },
            h('svg', { className: 'branched-menu__lines', width: indent, height: 2 * pad + views.length * row, 'aria-hidden': true }, paths),
            views.map(([id, label]) => h('button', {
              key: id, type: 'button', className: 'branched-menu__item',
              'aria-current': active === id ? 'true' : undefined,
              'data-active': active === id ? '' : undefined,
              onClick: () => { setActive(id); showView(id); }
            }, label))
          )
        )
      )
    )
  );
}

showView('visual');
createRoot(document.querySelector('#exon-navigation')).render(h(BranchedMenu));
