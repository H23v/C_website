const projectShell = document.querySelector('.project-shell');
const projectFrame = projectShell.querySelector('.project-shell__frame');
const projectIndex = projectShell.querySelector('.project-shell__index');
const projectToggle = projectShell.querySelector('.project-shell__toggle');
const desktopProjects = matchMedia('(min-width: 641px)');
const overviewTitle = document.title;

// Text for the grey information panel, following the structure of the earlier artwork page.
const projectDescriptions = {
  'vrdrawing.html': {
    it: 'Ambienti 3D disegnati in realtà virtuale, realizzati con Meta Quest & Medium by Adobe.',
    en: '3D environments drawn in virtual reality using Meta Quest and Medium by Adobe.'
  },
  'love_internet_story.html': {
    it: 'Immagini sporche, pensate e ricostruite sotto forma di brevi corti di animazione 3D — attualmente in sviluppo.',
    en: 'Distorted images, conceived and reconstructed as short 3D animated films — currently in development.'
  },
  'cloudy-land/index.html': {
    it: 'Un sito in evoluzione costruito come ambiente digitale nuvoliforme.',
    en: 'An evolving website conceived as a cloud-like digital environment.'
  },
  'norumbra.html': {
    it: 'Progetto audiovisivo che combina animazione 3D, motion graphics 2D e illustrazione tradizionale. Interamente sviluppato dal duo, il progetto comprende tutte le fasi della pipeline produttiva: concept development, storytelling, storyboard, art direction, modellazione 3D, texturing, illuminazione, animazione, compositing, montaggio e post-produzione.\n\nAddentrandosi nei meandri della paura antitecnologica, il progetto si articola in un viaggio immaginario attraverso i regni ultraterreni e i bassifondi ombrosi della macchina, popolati da anime dannate, creature enigmatiche e figure mitologiche.',
    en: 'An audiovisual project combining 3D animation, 2D motion graphics and traditional illustration. Developed entirely by the duo, it covers every stage of production: concept development, storytelling, storyboarding, art direction, 3D modelling, texturing, lighting, animation, compositing, editing and post-production.\n\nExploring the depths of anti-technology fear, the project takes an imaginary journey through otherworldly realms and the machine’s shadowy underworld, populated by damned souls, enigmatic creatures and mythological figures.'
  },
  'ubiquity.html': {
    it: 'Mostra collettiva presso Con/Temporary Art Spaces - ArtàPorter, Via Santa Teresa 10 (TO). Progetto virtuale inserito in un’installazione multimediale che combina proiezioni e oggetti fisici, fruibile tramite visore Meta Quest come esperienza immersiva ed esplorativa.',
    en: 'Group exhibition at Con/Temporary Art Spaces - ArtàPorter, Via Santa Teresa 10, Turin. A virtual project within a multimedia installation combining projections and physical objects, experienced through a Meta Quest headset as an immersive space to explore.'
  },
  'demotelimbo.html': {
    it: 'Mostra personale di HACK presso Habitat Ottantatre, Via Mantovana 83e (VR). Progetto virtuale presentato all’interno della mostra personale del duo artistico, fruibile tramite tablet e affiancato alle opere fotografiche.',
    en: 'HACK solo exhibition at Habitat Ottantatre, Via Mantovana 83e, Verona. A virtual project presented within the artistic duo’s exhibition, accessible on a tablet alongside the photographic works.'
  },
  'exon.html': {
    it: 'EXON è un gioco multigiocatore che immerge chi gioca in un culto tecno-sincretico, nel quale la tecnologia è venerata come una divinità. Il culto cerca di replicare il mondo naturale per salvarlo dall’instabilità dell’ecosistema. Scopri la verità sul culto su Roblox.',
    en: 'EXON is a multiplayer game that immerses players in a techno-syncretic cult where technology is worshipped as a deity. The cult seeks to replicate the natural world to save it from ecosystem instability. Discover the truth behind the cult on Roblox.'
  },
  'backspace.html': {
    it: 'Lo spazio limite dell’evento/mostra Backspace trova la sua sede nel Metaverso, una cornice entro cui il fruitore, divenuto utente, è chiamato a interfacciarsi con l’ambiente digitale ove la materia fisica dell’oggetto si traduce nella manifestazione dell’“iper-oggetto” (secondo la definizione di Timothy Morton). Si disegna dunque un tracciato immersivo e tridimensionale, progettato ad hoc tramite il software open source Unity e la piattaforma Spatial.io, che ne permette la fruizione in rete e l’accesso a un vasto pubblico.',
    en: 'The threshold space of the Backspace exhibition finds its place in the Metaverse. Visitors become users and interact with a digital environment where the physical matter of objects appears as a “hyperobject”, in Timothy Morton’s sense. This immersive three-dimensional route was designed with the open-source software Unity and the Spatial.io platform, making it accessible online to a wide audience.'
  }
};

const projectSoftware = {
  'love_internet_story.html': 'Blender, Mixamo, LumaGenie',
  'norumbra.html': 'Blender, Mixamo, After Effects, Illustrator, Polycam'
};

const mediaTranslations = {
  graphics: { en: 'Graphics', it: 'Grafica' },
  animation: { en: 'Animation', it: 'Animazione' },
  web: { en: 'Web', it: 'Web' },
  vr: { en: 'VR', it: 'VR' }
};

const projectMeta = {
  'vrdrawing.html': { en: 'VR drawing · Meta Quest', it: 'Disegno VR · Meta Quest' },
  'love_internet_story.html': { en: '3D image · animation · love internet story', it: 'Immagine 3D · animazione · love internet story' },
  'norumbra.html': { en: 'Video work · 3D animation · Motion Graphics · HACK', it: 'Opera video · Animazione 3D · Motion Graphics · HACK' },
  'ubiquity.html': { en: 'Virtual Reality · Spatial.io · with HACK', it: 'Realtà virtuale · Spatial.io · con HACK' },
  'demotelimbo.html': { en: 'Virtual Reality · Spatial.io · with HACK', it: 'Realtà virtuale · Spatial.io · con HACK' },
  'backspace.html': { en: 'Virtual Reality · Spatial.io · with HACK', it: 'Realtà virtuale · Spatial.io · con HACK' },
  'exon.html': { en: 'Engagement / Graphics', it: 'Coinvolgimento / Grafica' }
};

const projects = [...document.querySelectorAll('.work-card > a[href]')].map(link => {
  const card = link.closest('.work-card');
  const url = new URL(link.getAttribute('href'), document.baseURI);
  const localHtml = url.origin === location.origin && /\.html$/i.test(url.pathname);
  const title = card.querySelector('.work-caption')?.textContent.trim() || 'Opera';
  const year = card.querySelector('.work-date')?.textContent.trim() || '';
  const descriptionKey = url.pathname.includes('/cloudy-land/') ? 'cloudy-land/index.html' : url.pathname.split('/').pop();
  return {
    link, card, url, localHtml, title, year, descriptionKey,
    media: card.dataset.media.split(' '),
    description: projectDescriptions[descriptionKey] || { en: '', it: '' }
  };
});

let currentProject = null;
let embedTimer = 0;
let projectLanguage = 'en';
let listPinned = false;

function renderProjectInfo() {
  if (!currentProject) return;
  const project = currentProject;
  projectShell.querySelector('.project-shell__year').textContent = project.year === 'in progress'
    ? (projectLanguage === 'it' ? 'in corso' : 'in progress') : project.year;
  projectShell.querySelector('.project-shell__title').textContent = project.title;
  projectShell.querySelector('.project-shell__meta').textContent = projectMeta[project.descriptionKey]?.[projectLanguage]
    || project.media.map(value => mediaTranslations[value]?.[projectLanguage] || value).join(' · ');
  projectShell.querySelector('.project-shell__description').textContent = project.description[projectLanguage];
  const software = projectShell.querySelector('.project-shell__software');
  software.hidden = !projectSoftware[project.descriptionKey];
  software.textContent = software.hidden ? '' : `(Software: ${projectSoftware[project.descriptionKey]})`;
  for (const button of projectShell.querySelectorAll('[data-project-lang]')) {
    button.setAttribute('aria-pressed', String(button.dataset.projectLang === projectLanguage));
  }
  projectShell.querySelector('.project-shell__info').lang = projectLanguage;
}

function embedCurrentProject() {
  if (!currentProject) return false;
  try {
    const frameDocument = projectFrame.contentDocument;
    if (!frameDocument?.body || frameDocument.URL !== currentProject.url.href) return false;
    frameDocument.body.classList.add('embedded-project');
    if (!frameDocument.querySelector('[data-project-embed-style]')) {
      const style = frameDocument.createElement('style');
      style.dataset.projectEmbedStyle = '';
      style.textContent = `
        .detail-back, .exon-back,
        .art-page .art-heading, .art-page .art-description,
        .work-pointless__hero, .work-pointless__intro-text,
        .work-pointless__side-actions, .nor-description,
        .exon-subtitle, .exon-about { display: none !important; }
        .art-page:not(.art-page--3d) .art-layout {
          width: min(820px, 100%);
          min-height: 100svh;
          display: grid;
          align-content: center;
          padding-block: 70px 35px;
        }
        .work-pointless .work-pointless__section { margin-top: 0 !important; }
        .work-pointless .work-pointless__media-column,
        .work-pointless .work-pointless__hero-media { margin-inline: auto; }
        .work-pointless .work-pointless__section:not(:has(.work-pointless__pdf-wrap)) {
          min-height: 100svh;
          display: grid;
          align-content: center;
          padding-block: 70px 35px;
        }
        .work-pointless .work-pointless__section:has(.work-pointless__pdf-wrap) { padding-top: clamp(100px, 15vh, 150px); }
        .exon-layout {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: min(94%, 940px);
          min-height: 100svh;
          padding-block: 85px 30px;
        }
        .exon-gallery { width: 100%; }
        #exon-depth { margin-bottom: 36px; }
        .exon-footer { align-self: center; }
        @media (max-width: 640px) {
          html, body { background: #fff !important; }
          .eink-background { display: none !important; }
          .art-page .art-heading, .art-page .art-description { display: block !important; }
          .art-page .art-layout,
          .art-page:not(.art-page--3d) .art-layout {
            display: block;
            min-height: 0;
            padding: 18px 8px 36px;
          }
          .work-pointless .work-page { width: 100%; padding: 12px 8px 35px; }
          .work-pointless .work-pointless__section:not(:has(.work-pointless__pdf-wrap)) {
            display: block;
            min-height: 0;
            padding: 12px 0 25px;
          }
          .work-pointless .work-pointless__section:has(.work-pointless__pdf-wrap) { padding-top: 12px; }
          .exon-layout { min-height: 0; width: 94%; padding: 18px 0 30px; }
          #exon-depth { height: clamp(280px, 60svh, 460px); }
        }
      `;
      frameDocument.head.append(style);
    }
    const links = projectShell.querySelector('.project-shell__links');
    links.replaceChildren();
    if (projectShell.dataset.projectLayout === 'art') {
      const heading = frameDocument.querySelector('.art-heading');
      if (heading) {
        let year = heading.querySelector('.art-heading__year');
        if (!year) {
          year = frameDocument.createElement('p');
          year.className = 'art-heading__year';
          heading.prepend(year);
        }
        year.textContent = currentProject.year;
      }
    }
    for (const source of frameDocument.querySelectorAll('.work-pointless__side-actions a, .exon-play')) {
      const link = document.createElement('a');
      link.href = source.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = source.textContent.trim() || source.getAttribute('aria-label') || 'Open ↗';
      links.append(link);
    }
    const backLink = frameDocument.querySelector('.detail-back, .exon-back');
    if (backLink && !backLink.dataset.parentBackBound) {
      backLink.dataset.parentBackBound = 'true';
      backLink.addEventListener('click', event => {
        event.preventDefault();
        closeProject();
      }, { capture: true });
    }
    return true;
  } catch { return false; }
}

function watchProjectFrame() {
  clearInterval(embedTimer);
  let attempts = 0;
  embedTimer = setInterval(() => {
    if (embedCurrentProject() || ++attempts >= 200) clearInterval(embedTimer);
  }, 100);
}

function setProjectListOpen(open) {
  projectShell.classList.toggle('is-list-open', open);
  document.body.classList.toggle('is-project-list-open', open);
  projectToggle.textContent = open ? 'close' : 'open';
  projectToggle.setAttribute('aria-expanded', String(open));
  projectIndex.inert = !open;
  projectIndex.setAttribute('aria-hidden', String(!open));
  if (open) projectIndex.querySelectorAll('img[loading="lazy"]').forEach(image => { image.loading = 'eager'; });
}

function projectUrl(project) {
  const url = new URL(location.href);
  url.searchParams.set('project', project.link.getAttribute('href'));
  return url;
}

function findProjectInUrl() {
  const requested = new URL(location.href).searchParams.get('project');
  if (!requested) return null;
  try {
    const url = new URL(requested, document.baseURI);
    return projects.find(project => project.localHtml && project.url.href === url.href) || null;
  } catch { return null; }
}

function updateProjectIndex() {
  for (const control of projectIndex.querySelectorAll('a[data-project-url]')) {
    const active = control.dataset.projectUrl === currentProject?.url.href;
    if (active) control.setAttribute('aria-current', 'page');
    else control.removeAttribute('aria-current');
  }
}

function openProject(project, updateHistory = true) {
  if (!project?.localHtml) return;
  currentProject = project;
  if (!desktopProjects.matches) {
    listPinned = false;
    setProjectListOpen(false);
  }
  projectShell.dataset.projectFont = project.descriptionKey === 'exon.html' ? 'exon' : 'art';
  projectShell.dataset.projectLayout = ['vrdrawing.html', 'love_internet_story.html'].includes(project.descriptionKey) ? 'art' : 'standard';
  renderProjectInfo();
  projectShell.querySelector('.project-shell__links').replaceChildren();
  projectFrame.title = project.title;
  if (projectFrame.src !== project.url.href) projectFrame.src = project.url.href;
  watchProjectFrame();
  projectShell.hidden = false;
  document.body.classList.add('is-project-open');
  document.title = `${project.title} | Chiara Bertasini`;
  updateProjectIndex();
  if (updateHistory) history.pushState({ project: project.url.href }, '', projectUrl(project));
}

function closeProject(updateHistory = true) {
  if (!currentProject) return;
  currentProject = null;
  clearInterval(embedTimer);
  projectShell.hidden = true;
  projectFrame.src = 'about:blank';
  document.body.classList.remove('is-project-open');
  document.title = overviewTitle;
  listPinned = false;
  setProjectListOpen(false);
  updateProjectIndex();
  if (updateHistory) {
    const url = new URL(location.href);
    url.searchParams.delete('project');
    history.pushState({ project: null }, '', url);
  }
}

for (const project of projects) {
  const card = project.card.cloneNode(true);
  card.hidden = false;
  card.classList.remove('work-reveal', 'work-filter-reveal', 'is-in-focus');
  const control = card.querySelector('a');
  control.dataset.projectUrl = project.url.href;
  if (project.localHtml) {
    control.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openProject(project);
    });
    project.link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openProject(project);
    });
  } else {
    control.target = '_blank';
    control.rel = 'noopener noreferrer';
  }
  const preview = card.querySelector('.work-preview');
  const image = preview?.querySelector('img');
  if (image) {
    if (image.complete) preview.classList.add('is-ready');
    else {
      image.addEventListener('load', () => preview.classList.add('is-ready'), { once: true });
      image.addEventListener('error', () => preview.classList.add('is-ready'), { once: true });
    }
  }
  projectIndex.append(card);
}

projectToggle.addEventListener('click', () => {
  const open = !projectShell.classList.contains('is-list-open');
  listPinned = open;
  setProjectListOpen(open);
});
projectShell.querySelector('.project-shell__scrim').addEventListener('click', () => {
  listPinned = false;
  setProjectListOpen(false);
});
projectShell.querySelector('.project-shell__rail').addEventListener('pointerenter', event => {
  if (event.pointerType === 'mouse') setProjectListOpen(true);
});
projectShell.querySelector('.project-shell__rail').addEventListener('pointerleave', event => {
  if (event.pointerType === 'mouse' && !listPinned) setProjectListOpen(false);
});
for (const button of projectShell.querySelectorAll('[data-project-lang]')) {
  button.addEventListener('click', () => {
    projectLanguage = button.dataset.projectLang;
    renderProjectInfo();
  });
}
document.querySelector('.persistent-nav a[aria-current="page"]').addEventListener('click', event => {
  if (!currentProject) return;
  event.preventDefault();
  closeProject();
});
document.querySelector('.persistent-freelance-toggle').addEventListener('click', () => closeProject());

projectFrame.addEventListener('load', embedCurrentProject);

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !currentProject) return;
  if (projectShell.classList.contains('is-list-open')) {
    listPinned = false;
    setProjectListOpen(false);
  }
  else closeProject();
});
window.addEventListener('popstate', () => {
  const project = findProjectInUrl();
  if (project) openProject(project, false);
  else closeProject(false);
});
desktopProjects.addEventListener('change', () => {
  listPinned = false;
  setProjectListOpen(false);
});

setProjectListOpen(false);
const initialProject = findProjectInUrl();
if (initialProject) {
  openProject(initialProject, false);
}
