import { createElement as h, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import BounceCards from './BounceCards.js';
import FlipCard from './FlipCard.js';
import Particles from './Particles.js';

const images = [
  ['caricatura9.jpg', 'Esempio di caricatura 9'],
  ['caricatura8.png', 'Esempio di caricatura 8'],
  ['mignatura3.png', 'Miniatura di caricatura 3'],
  ['mignatura2.png', 'Miniatura di caricatura 2'],
  ['mignatura1.png', 'Miniatura di caricatura 1'],
].map(([file, alt]) => ({ src: `../work/content/${file}`, alt }));

const serviceImage = (file, alt) => ({ src: `../work/content/${file}`, alt });

const services = [
  {
    title: 'Caricatura vettoriale singola',
    initialImage: serviceImage('caricatura1-decomposta.png', 'Caricatura vettoriale scomposta'),
    image: serviceImage('caricatura1.png', 'Caricatura vettoriale di una persona'),
    details: ['Persona in versione cartoon', 'Vestiario preferenziale', 'Tre oggetti specifici da inserire', 'Alta definizione per la stampa', 'Dimensioni preferenziali e personalizzate', 'A colori o in bianco e nero'],
    time: '3 giorni lavorativi', priority: '2 giorni lavorativi',
  },
  {
    title: 'Caricatura vettoriale di coppia o più soggetti',
    initialImage: serviceImage('caricatura2-decomposta.png', 'Caricatura vettoriale di coppia scomposta'),
    image: serviceImage('caricatura2.png', 'Caricatura vettoriale di coppia'),
    details: ['Una o più persone in versione cartoon', 'Vestiario preferenziale', 'Più di tre oggetti specifici da inserire', 'Alta definizione per la stampa', 'Dimensioni preferenziali e personalizzate', 'A colori o in bianco e nero'],
    time: '5 giorni lavorativi', priority: '3 giorni lavorativi',
  },
  {
    title: 'Caricatura disegnata a mano',
    initialImage: serviceImage('caricatura3.png', 'Caricatura disegnata a mano'),
    image: serviceImage('caricatura8.png', 'Caricatura disegnata a mano completa'),
    details: ['Una o più persone in versione cartoon', 'Vestiario preferenziale', 'Tre o quattro oggetti specifici da inserire', 'Foglio in formato A3', 'A linea o con sfumature', 'In bianco e nero'],
    time: '2 giorni lavorativi', priority: '1 giorno lavorativo',
  },
];

function ServiceFront({ initialImage, image, revealed }) {
  return h('div', { className: `service__front${revealed ? ' is-revealed' : ''}` },
    h('img', { className: 'service__front-start', src: initialImage.src, alt: initialImage.alt, loading: 'lazy' }),
    h('img', { className: 'service__front-final', src: image.src, alt: '', 'aria-hidden': true, loading: 'eager' })
  );
}

function ServiceCard({ service, index }) {
  const [revealed, setRevealed] = useState(false);
  const firstTouch = useRef(null);
  const suppressClick = useRef(false);

  const onPointerDownCapture = event => {
    if (event.pointerType === 'mouse' || revealed || !event.target.closest('.flip-card')) return;
    firstTouch.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.stopPropagation();
  };
  const onPointerUpCapture = event => {
    const touch = firstTouch.current;
    if (!touch || touch.id !== event.pointerId) return;
    firstTouch.current = null;
    event.stopPropagation();
    if (Math.hypot(event.clientX - touch.x, event.clientY - touch.y) > 10) return;
    suppressClick.current = true;
    setRevealed(true);
  };
  const onClickCapture = event => {
    if (!event.target.closest('.flip-card')) return;
    if (suppressClick.current) {
      suppressClick.current = false;
      event.preventDefault();
      event.stopPropagation();
    } else if (!revealed && window.matchMedia('(hover: none)').matches) {
      setRevealed(true);
      event.preventDefault();
      event.stopPropagation();
    }
  };

  return h('article', {
    className: `service${index === 1 ? ' service--middle' : ''}`,
    onPointerEnter: event => {
      if (event.pointerType === 'mouse') setRevealed(true);
    },
    onPointerDownCapture,
    onPointerUpCapture,
    onPointerCancelCapture: () => { firstTouch.current = null; },
    onClickCapture,
    onKeyDownCapture: event => {
      if (revealed || !window.matchMedia('(hover: none)').matches || !['Enter', ' '].includes(event.key)) return;
      setRevealed(true);
      event.preventDefault();
      event.stopPropagation();
    },
  },
    h(FlipCard, {
      front: h(ServiceFront, { initialImage: service.initialImage, image: service.image, revealed }),
      back: h('div', { className: 'service__back' },
        h('h3', null, service.title),
        h('ul', null, service.details.map(detail => h('li', { key: detail }, detail))),
        h('p', { className: 'service__timing' }, h('strong', null, 'Tempo: '), service.time),
        h('p', { className: 'service__timing' }, h('strong', null, 'Prioritario: '), service.priority)
      ),
      axis: 'y', flipOnClick: true, draggable: true, dragDistance: 0,
      tilt: true, tiltMax: 12, glare: true, glareOpacity: 0.22,
      hoverScale: 1.03, perspective: 1100, stiffness: 170, damping: 20,
      width: 300, height: 400, radius: 22,
      background: '#27272a', color: '#f5f5f5', shadow: true,
      shadowColor: '#000000', shadowOpacity: 0.45,
      ariaLabel: `Gira la scheda ${index + 1}: ${service.title}`,
    }),
    h('p', { className: 'service__hint' }, 'Tocca la card per scoprire i dettagli')
  );
}

createRoot(document.querySelector('#caricature-particles')).render(h(Particles, {
  particleColors: ['#ffffff', '#ffffff', '#ffffff'],
  particleCount: 160, particleSpread: 10, speed: 0.11,
  particleBaseSize: 135, glow: 0.6, twinkle: 0.3,
  moveParticlesOnHover: true, hoverEffect: 'parallax',
  sizeRandomness: 0.75, shape: 'circle', depthOfField: 0.9,
  connections: false, connectionDistance: 110,
  particleHoverFactor: 1, hoverRadius: 140,
  drift: 'up', driftSpeed: 1, alphaParticles: false,
  disableRotation: false, cameraDistance: 57,
  variation: 3, opacity: 0.65, clickBurst: true, intro: true,
  lightMode: false,
}));

createRoot(document.querySelector('#caricature-gallery')).render(h(BounceCards, {
  images, containerWidth: 500, containerHeight: 320, cardSize: 225,
  spread: 111, rotation: 25, arc: 5, pushDistance: 125,
  hoverScale: 1.25, bounciness: 0.5, animationDelay: 0.9,
  animationStagger: 0.16, borderWidth: 3, borderColor: '#c5c5c5',
  radius: 12, shadow: true, enableHover: true,
}));

createRoot(document.querySelector('#caricature-services')).render(
  services.map((service, index) => h(ServiceCard, { service, index, key: service.title }))
);
