const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (window.matchMedia('(max-width: 680px)').matches && window.scrollY < 2) {
  document.documentElement.classList.add('wait-first-scroll');
  const onFirstScroll = () => {
    if (window.scrollY < 2) return;
    document.documentElement.classList.remove('wait-first-scroll');
    window.removeEventListener('scroll', onFirstScroll);
  };
  window.addEventListener('scroll', onFirstScroll, { passive: true });
}

if (!reduceMotion && 'IntersectionObserver' in window) {
  const targets = document.querySelectorAll('[data-reveal]');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });

  document.documentElement.classList.add('reveal-ready');
  targets.forEach(target => observer.observe(target));
}
