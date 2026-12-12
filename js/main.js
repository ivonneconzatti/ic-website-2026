// Impostazioni configurabili — scelte mie, non da Figma (le durate CSS sono in tokens.css)
const CONFIG = {
  heroWords: ['direzione artistica', 'identità visiva', 'exhibition design', 'editoria', 'illustrazione'], // segnaposto
  typeSpeed: 70,        // ms per carattere (hero e footer)
  deleteSpeed: 40,      // ms per carattere cancellato (hero)
  heroHold: 2600,       // ms di pausa con la parola completa
  revealMargin: '0px 0px -12% 0px', // quando un elemento "entra": un po' prima del fondo dello schermo
};

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const animate = document.documentElement.classList.contains('js-anim');
window.icReady = true;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const onEnter = (els, fn, margin = CONFIG.revealMargin) => {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } });
  }, { rootMargin: margin });
  els.forEach((el) => io.observe(el));
};

// Liste espandibili ("carica più progetti")
document.querySelectorAll('[data-collapsible]').forEach((list) => {
  const visible = parseInt(list.dataset.visible, 10) || 4;
  const items = [...list.children];
  const btn = list.parentElement.querySelector('[data-toggle-more]');
  if (items.length <= visible) { btn?.remove(); return; }
  const hidden = items.slice(visible);
  hidden.forEach((el) => el.classList.add('is-hidden'));
  btn?.addEventListener('click', () => {
    // Le nuove voci entrano una dopo l'altra, come le prime
    hidden.forEach((el, i) => { el.classList.remove('is-hidden'); el.classList.add('is-pre'); el.style.setProperty('--i', i); });
    requestAnimationFrame(() => requestAnimationFrame(() => hidden.forEach((el) => el.classList.remove('is-pre'))));
    list.closest('section')?.classList.add('is-expanded');
    document.dispatchEvent(new CustomEvent('ic:expanded'));
    btn.remove();
  });
});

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

// Freccia fissa: stato in base alla sezione a metà schermo (entrambe le direzioni di scroll)
(() => {
  const arrow = document.querySelector('.sticky-arrow');
  const sections = [...document.querySelectorAll('section[data-arrow], footer[data-arrow]')];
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

// Rullo: divide il titolo in righe, le fa ruotare in posizione, poi ripristina l'HTML originale
function rollIn(el) {
  return new Promise((resolve) => {
    const original = el.innerHTML;
    // Parole (e la parola variabile della hero) come unità misurabili
    const units = [];
    [...el.childNodes].forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part.trim()) { units.push(document.createTextNode(part)); return; }
          const w = document.createElement('span'); w.textContent = part; units.push(w);
        });
      } else units.push(node.cloneNode(true));
    });
    el.replaceChildren(...units);
    const lines = [];
    let top = null;
    units.forEach((u) => {
      if (!(u instanceof HTMLElement) || u.tagName === 'BR') return;
      if (u.offsetTop !== top) { lines.push([]); top = u.offsetTop; }
      lines[lines.length - 1].push(u);
    });
    el.replaceChildren(...lines.map((words, i) => {
      const line = document.createElement('span'); line.className = 'roll-line';
      const inner = document.createElement('span'); inner.className = 'roll-line__inner';
      inner.style.setProperty('--i', i);
      words.forEach((w, j) => { if (j) inner.append(' '); inner.append(w); });
      line.append(inner); return line;
    }));
    el.classList.add('roll-ready');
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-in')));
    const last = el.querySelector('.roll-line:last-child .roll-line__inner');
    last.addEventListener('transitionend', function done(e) {
      if (e.propertyName !== 'transform') return;
      last.removeEventListener('transitionend', done);
      el.innerHTML = original;
      el.classList.remove('is-in');
      resolve();
    });
  });
}

// Typewriter della hero: cambia solo l'ultimo elemento (una o due parole)
async function heroTypewriter(h1) {
  const word = h1.querySelector('.hero__word');
  if (!word) return;
  const caret = document.createElement('span'); caret.className = 'caret'; caret.setAttribute('aria-hidden', 'true');
  word.after(caret);
  let idx = 0;
  for (;;) {
    await wait(CONFIG.heroHold);
    caret.classList.add('is-typing');
    while (word.textContent.length) { word.textContent = word.textContent.slice(0, -1); await wait(CONFIG.deleteSpeed); }
    idx = (idx + 1) % CONFIG.heroWords.length;
    for (const ch of CONFIG.heroWords[idx]) { word.textContent += ch; await wait(CONFIG.typeSpeed); }
    caret.classList.remove('is-typing');
  }
}

// Typewriter del footer: i caratteri compaiono uno alla volta (spazio già riservato, niente salti),
// poi entra il resto del contenuto
async function footerTypewriter(h2) {
  const chars = [...h2.textContent].map((ch) => { const s = document.createElement('span'); s.className = 'tw-char'; s.textContent = ch; return s; });
  const label = h2.textContent;
  h2.setAttribute('aria-label', label);
  h2.replaceChildren(...chars);
  chars.forEach((c) => c.setAttribute('aria-hidden', 'true'));
  const caret = document.createElement('span'); caret.className = 'caret is-typing'; caret.setAttribute('aria-hidden', 'true');
  h2.prepend(caret);
  h2.classList.add('tw-ready');
  for (const c of chars) { c.classList.add('is-on'); c.after(caret); await wait(CONFIG.typeSpeed); }
  caret.classList.replace('is-typing', 'is-done');
}

// Entrate: rullo dei titoli, elementi singoli, stagger
(() => {
  const stagger = [...document.querySelectorAll('[data-stagger]')];
  stagger.forEach((group) => [...group.children].forEach((el, i) => el.style.setProperty('--i', i)));
  // Footer: indice continuo tra le due righe di contatti
  [...document.querySelectorAll('[data-stagger-manual] > *')].forEach((el, i) => el.style.setProperty('--i', i));

  if (!animate) return; // reduced motion o JS di sicurezza: tutto è già visibile
  onEnter([...document.querySelectorAll('[data-roll]')], async (el) => {
    await rollIn(el);
    if (el.matches('.h1') && !reducedMotion) heroTypewriter(el);
  });
  onEnter([...document.querySelectorAll('.reveal')], (el) => el.classList.add('is-in'));
  onEnter(stagger.filter((g) => !g.hasAttribute('data-stagger-manual')), (g) => g.classList.add('is-in'));
  onEnter([...document.querySelectorAll('[data-typewriter]')], async (h2) => {
    await footerTypewriter(h2);
    document.querySelectorAll('[data-stagger-manual]').forEach((g) => g.classList.add('is-in'));
  });
})();
