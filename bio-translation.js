const languageToggle = document.querySelector('#language-toggle');
const translations = [];

function translateElement(element, english) {
  if (!element) return;
  translations.push({ element, italian: element.innerHTML, english });
}

const informationParagraphs = [...document.querySelectorAll('.bio-information-copy > p')];
translateElement(informationParagraphs[0], 'Web (concept art, infographics, HTML / CSS / React), Video (editing, post-production, video mapping), 3D &amp; 2.5D (environment design, textures, lighting, backgrounds), Graphics (visual design, layout and editing, retouching, visual identity, illustration), VR (metaverse environments, drawing and sculpture with MetaQuest), 3D printing (design and fabrication).');
translateElement(informationParagraphs[1], 'Born in 2000, I belong to that curious group of people usually called “digital natives.” I inhabit the Internet as a place for learning and self-representation, and as an endless archive of cultural contradictions, myths and collective anxieties. Like a fish with legs, I find myself immersed in an upside-down world: too hostile and too true to feel real.<br>My practice grows in an aphotic yet chaotic zone made of web experiments, virtual environments, Internet culture, memes and the languages of the network. It keeps a certain nostalgia for hand gestures and material things. My love of designing worlds and spaces from scratch becomes an ongoing conversation with the tangled, overcrowded dark forest of the Web.<br>“Whether you are human, an agentic entity or an arachnoid creature of the network, welcome. For now, this space belongs to you as much as it does to me.”');

translateElement(document.querySelector('#hack-statement'), '“HACK is the expression and binary formula of two distinct people working under one name. Founded in 2021 by Chiara Bertasini and Adriana Ribalcenco, the artistic duo began to question what it means to be digital natives, for whom ways of learning to use technology seem innate. HACK develops its artistic practice by taking phenomena and languages from media society and computational systems, constructing an ideological block that appears as a pixel in a newly imagined reality.”');

const englishExperiences = [
  '<em>Demote_Limbo</em>, Habitat Ottantatre (VR), in collaboration with the Academy of Fine Arts of Verona.',
  'Selected for Almanacco YAG, an editorial project by YAG/Garage (PE).',
  '<em>The Sign of the Sing</em>, Underground Theatre of the Athens School of Fine Arts (GR), <span class="cv-addition">Erasmus+BIP</span>.',
  '<em>Pointless Dynamics</em>, Brera Academy of Fine Arts (MI).',
  '<em>Future Vibes</em>, Academy of Fine Arts of Catania (CT).',
  '<em>Lost Art Project</em> by Puff Store with Con/Temporary Art Spaces – ArtàPorter (TO).',
  'Happening <em>(Im)possible Sculpture</em>, Habitat Ottantatre (VR), 22 December 2024.',
  '<em>Riconoscersi. Senza l’altro io non sono</em>, Casa degli Artisti, VIDAS Foundation and Brera Academy (MI).',
  '<em>Do Androids Dream of Electric Sheep? | TECNOCOPIA</em>, University of Bologna, Spatial Metaverse, Adiacenze (BO).',
  'Finalist for the national under-35 <em>GiovanArte</em> award (8th edition), curated by Chiara Canali (PC).',
  'Special mention, <em>Technological Humanism: Representing Possible Worlds</em>, Accademia SantaGiulia, Brescia (BS).',
  'Careof Milano training award; workshop <em>How to tell a story and why we should tell it in a certain way?</em>, BLAST / LEARNING.',
  '<em>Virtual Entanglements</em> booklet, Rubbettino.',
  '<em>G|A|M|E – The Italian Journal of Game Studies</em>, issue 13/2025, <em>Beyond Play. Aesthetics, Technology, and Design in Videogames as Socio-Cultural Practices</em>.',
  'Mentioned in <em>Micelio256. Living Networks Between Art, Technology and Nature</em>, curated by Sara Fray.',
  '<em>Voices from the New World</em>, an interview in <em>Tales from the Latent Space</em>, curated by Michele Rocchi.',
  'Cited in <em>FANZINE #2</em>, Osservatorio Futura, <em>Touching Grass: Collective Reappropriation of Virtual Spaces</em>, curated by Andrea Barbara Romita.',
  '<em>Dysmorphic alogy. Cultural phenomenology of the NPC streamer</em>, in <em>MEDIAL DISORDERS. Interpretive and non-statistical compendium of technological disorders</em> (vol. I), INACTUAL.',
  'Talk on <em>Virtual Entanglements</em>, Brera Academy of Fine Arts (MI), with Matteo Lupetti and Matilde De Feo.',
];
const experienceElements = [...document.querySelectorAll('.hack-experience')];
experienceElements.forEach((element, index) => {
  if (index >= englishExperiences.length) return;
  const year = element.querySelector('.hack-year')?.outerHTML || '';
  translateElement(element, `${year} ${englishExperiences[index]}`);
});
translateElement(document.querySelectorAll('.hack .cv-section-heading mark')[1], '#Publication');

const researchTitle = document.querySelector('.research .info-highlight mark');
translateElement(researchTitle, 'AntiAI &amp; antitechnological sentiment');
const researchParagraphs = [...document.querySelectorAll('.research .bio-column > p:not(.research-item)')];
translateElement(researchParagraphs[0], 'My theoretical research investigates the elusive debate around artificial intelligence and the signs of a widespread, collective antitechnological sentiment. Between Silicon Valley myths, Internet legends, anthropomorphic projections and catastrophic prophecies, it asks why people distrust machines. <em>AntiAI. Fears, myths and algorithms in a culture of distrust</em> examines the contradictions in today’s relationship between humans and machines, and the possibility of experimenting with new forms of coexistence.');
translateElement(researchParagraphs[1], 'With HACK I examined seven <em>digital diseases</em>. Alongside this work, I developed a broader taxonomy to support research and serve as a source for new projects. I then translated the findings into an infographic for a wider audience.');

translateElement(document.querySelector('.bio-model-stage .relief-error'), 'The model is unavailable.');

function setLanguage(english) {
  for (const item of translations) item.element.innerHTML = english ? item.english : item.italian;
  document.documentElement.lang = english ? 'en' : 'it';
  languageToggle.setAttribute('aria-pressed', String(english));
  languageToggle.lang = english ? 'it' : 'en';
  languageToggle.querySelector('.nav-label').textContent = english ? 'Italian' : 'English';
  document.querySelector('.bio-layout').setAttribute('aria-label', english
    ? 'Information, CV and artistic research: scroll horizontally to change column'
    : 'Information, CV e Artistic Research: scorri orizzontalmente per cambiare colonna');
  document.querySelector('#relief-canvas').setAttribute('aria-label', english ? 'Interactive 3D relief model' : 'Modello 3D interattivo in bassorilievo');
  document.querySelector('.bio-model-stage .model-loading__figure').setAttribute('aria-label', english ? 'Loading 3D model' : 'Caricamento modello 3D');
  requestAnimationFrame(() => document.querySelectorAll('.bio-column').forEach(column => column.dispatchEvent(new Event('scroll'))));
}

languageToggle.addEventListener('click', () => setLanguage(languageToggle.getAttribute('aria-pressed') !== 'true'));
