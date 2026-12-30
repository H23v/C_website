const projectShell = document.querySelector('.project-shell');
const projectFrame = projectShell.querySelector('.project-shell__frame');
const projectIndex = projectShell.querySelector('.project-shell__index');
const projectToggle = projectShell.querySelector('.project-shell__toggle');
const desktopProjects = matchMedia('(min-width: 641px)');
const overviewTitle = document.title;

// Text for the grey information panel, following the structure of the earlier artwork page.
const projectDescriptions = {
  'vrdrawing.html': 'Disegni e bozzetti 3D realizzati in realtà virtuale e rielaborati come scene e immagini digitali.',
  'love_internet_story.html': 'Una raccolta di immagini e brevi animazioni 3D che esplorano superfici digitali, distorsioni e mondi artificiali.',
  'cloudy-land/index.html': 'Un sito in evoluzione costruito come ambiente digitale nuvoliforme.',
  'norumbra.html': 'Progetto audiovisivo sviluppato con HACK, tra animazione 3D, motion graphics e illustrazione tradizionale. Un viaggio immaginario nei regni ombrosi della macchina.',
  'ubiquity.html': 'Un progetto di realtà virtuale realizzato con HACK, dedicato allo spazio digitale e agli ambienti condivisi.',
  'demotelimbo.html': 'Un mondo in realtà virtuale sviluppato con HACK e presentato nell’ambito di Demote_Limbo.',
  'exon.html': 'Narrative design e materiali visivi promozionali per EXON | Delusion of Equilibrium.',
  'backspace.html': 'Un progetto di realtà virtuale legato a BackSpace e alla narrazione dello spazio digitale.'
};

const projects = [...document.querySelectorAll('.work-card > a[href]')].map(link => {
  const card = link.closest('.work-card');
  const url = new URL(link.getAttribute('href'), document.baseURI);
  const localHtml = url.origin === location.origin && /\.html$/i.test(url.pathname);
  const title = card.querySelector('.work-caption')?.textContent.trim() || 'Opera';
  const year = card.querySelector('.work-date')?.textContent.trim() || '';
  const descriptionKey = url.pathname.includes('/cloudy-land/') ? 'cloudy-land/index.html' : url.pathname.split('/').pop();
  return {
    link, url, localHtml, title, year,
    meta: card.dataset.media.split(' ').map(value => value === 'vr' ? 'VR' : value[0].toUpperCase() + value.slice(1)).join(' · '),
    description: projectDescriptions[descriptionKey] || '',
    preview: card.querySelector('.work-preview img')?.src || ''
  };
});

let currentProject = null;
let embedTimer = 0;

function embedCurrentProject() {
  if (!currentProject) return false;
  try {
    const frameDocument = projectFrame.contentDocument;
    if (!frameDocument?.body || frameDocument.URL !== currentProject.url.href) return false;
    if (!frameDocument.querySelector('[data-project-embed-style]')) {
      const style = frameDocument.createElement('style');
      style.dataset.projectEmbedStyle = '';
      style.textContent = `
        .detail-back, .exon-back { display: none !important; }
        .art-page .art-heading, body.featured-project .work-pointless__hero { display: none !important; }
        .art-page .art-layout { padding-top: clamp(20px, 3vw, 40px); }
        body.featured-project .work-pointless__section { margin-top: 0 !important; }
      `;
      frameDocument.head.append(style);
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
  projectToggle.textContent = open ? 'close' : 'open';
  projectToggle.setAttribute('aria-expanded', String(open));
  projectIndex.inert = !open;
  projectIndex.setAttribute('aria-hidden', String(!open));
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
  for (const control of projectIndex.querySelectorAll('.project-shell__item')) {
    const active = control.dataset.projectUrl === currentProject?.url.href;
    if (active) control.setAttribute('aria-current', 'page');
    else control.removeAttribute('aria-current');
  }
}

function openProject(project, updateHistory = true) {
  if (!project?.localHtml || !desktopProjects.matches) return;
  currentProject = project;
  projectShell.querySelector('.project-shell__year').textContent = project.year;
  projectShell.querySelector('.project-shell__title').textContent = project.title;
  projectShell.querySelector('.project-shell__meta').textContent = project.meta;
  projectShell.querySelector('.project-shell__description').textContent = project.description;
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
  setProjectListOpen(false);
  updateProjectIndex();
  if (updateHistory) {
    const url = new URL(location.href);
    url.searchParams.delete('project');
    history.pushState({ project: null }, '', url);
  }
}

for (const project of projects) {
  const control = document.createElement(project.localHtml ? 'button' : 'a');
  control.className = 'project-shell__item';
  control.dataset.projectUrl = project.url.href;
  if (project.localHtml) {
    control.type = 'button';
    control.addEventListener('click', () => openProject(project));
    project.link.addEventListener('click', event => {
      if (!desktopProjects.matches || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openProject(project);
    });
  } else {
    control.href = project.url.href;
    control.target = '_blank';
    control.rel = 'noopener noreferrer';
  }
  if (project.preview) {
    const image = document.createElement('img');
    image.src = project.preview;
    image.alt = '';
    image.loading = 'lazy';
    control.append(image);
  }
  const name = document.createElement('span');
  name.className = 'project-shell__item-title';
  name.textContent = project.title;
  const year = document.createElement('span');
  year.className = 'project-shell__item-year';
  year.textContent = project.year;
  control.append(name, year);
  projectIndex.append(control);
}

projectToggle.addEventListener('click', () => setProjectListOpen(!projectShell.classList.contains('is-list-open')));
document.querySelector('.persistent-nav a[aria-current="page"]').addEventListener('click', event => {
  if (!currentProject) return;
  event.preventDefault();
  closeProject();
});
document.querySelector('.persistent-freelance-toggle').addEventListener('click', () => closeProject());

projectFrame.addEventListener('load', embedCurrentProject);

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !currentProject) return;
  if (projectShell.classList.contains('is-list-open')) setProjectListOpen(false);
  else closeProject();
});
window.addEventListener('popstate', () => {
  const project = findProjectInUrl();
  if (project) openProject(project, false);
  else closeProject(false);
});
desktopProjects.addEventListener('change', () => {
  if (!desktopProjects.matches && currentProject) location.href = currentProject.url.href;
});

setProjectListOpen(false);
const initialProject = findProjectInUrl();
if (initialProject) {
  if (desktopProjects.matches) openProject(initialProject, false);
  else location.replace(initialProject.url.href);
}
