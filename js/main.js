// Dissolvenza sfondo Light ↔ Dark (riferimento "cambio sfondo"):
// cambia quando una sezione attraversa la metà dello schermo, in entrambe le direzioni.
(() => {
  const root = document.documentElement;
  const sections = [...document.querySelectorAll('.page-wrapper > .theme-light, .page-wrapper > .theme-dark')];
  if (!sections.length || !('IntersectionObserver' in window)) return;
  const modeOf = (el) => (el.classList.contains('theme-dark') ? 'theme-dark' : 'theme-light');
  const setMode = (mode) => {
    document.body.classList.remove('theme-light', 'theme-dark');
    document.body.classList.add(mode);
  };
  // Stato iniziale senza transizione: la sezione che contiene la metà dello schermo
  const mid = innerHeight / 2;
  const start = sections.find((s) => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; }) || sections[0];
  root.classList.add('js-bg', 'bg-instant');
  setMode(modeOf(start));
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('bg-instant')));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) setMode(modeOf(e.target)); });
  }, { rootMargin: '-50% 0px -50% 0px' });
  sections.forEach((s) => io.observe(s));
})();

// Liste espandibili ("carica più progetti")
document.querySelectorAll('[data-collapsible]').forEach((list) => {
  const visible = parseInt(list.dataset.visible, 10) || 4;
  const items = [...list.children];
  const btn = list.parentElement.querySelector('[data-toggle-more]');
  if (items.length <= visible) { btn?.remove(); return; }
  items.slice(visible).forEach((el) => el.classList.add('is-hidden'));
  btn?.addEventListener('click', () => {
    items.forEach((el) => el.classList.remove('is-hidden'));
    list.closest('section')?.classList.add('is-expanded');
    document.dispatchEvent(new CustomEvent('ic:expanded'));
    btn.remove();
  });
});

// Freccia fissa: stato in base alla sezione a metà schermo (entrambe le direzioni di scroll)
(() => {
  const arrow = document.querySelector('.sticky-arrow');
  const sections = [...document.querySelectorAll('[data-arrow]')];
  if (!arrow || !sections.length || !('IntersectionObserver' in window)) return;
  let active = null;
  const update = () => {
    if (!active) return;
    let state = active.dataset.arrow;
    if (state === 'diagonal' && active.classList.contains('is-expanded')) state = 'down';
    arrow.dataset.state = state;
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { active = e.target; update(); } });
  }, { rootMargin: '-50% 0px -50% 0px' });
  sections.forEach((s) => io.observe(s));
  document.addEventListener('ic:expanded', update);
})();
