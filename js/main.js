// Impostazioni configurabili — scelte mie, non da Figma (le durate CSS sono in tokens.css)
const CONFIG = {
  // Parole che cambiano nella hero (quelle già fisse nel titolo non vanno ripetute)
  heroWords: ['visione', 'idee', 'racconto', 'illustrazione', 'geometria', 'forma', 'percorso', 'concezione', 'struttura', 'spazio', 'visual', 'equilibrio', 'interazione', 'voce', 'espressione', 'ricerca', 'consulenza', 'esplorazione', 'strategia', 'materiale', 'estetica', 'identità', 'soluzione', 'personale', 'design strategico', 'costruzione', 'workshop', 'laboratori', 'scambio', 'condivisione', 'sperimentazione', 'direzione artistica', 'cooperazione', 'trama', 'creatività', 'sistema'],
  typeSpeed: 70,        // ms per carattere (hero e footer)
  deleteSpeed: 40,      // ms per carattere cancellato (hero)
  heroHold: 2600,       // ms di pausa con la parola completa
  revealMargin: '0px 0px -12% 0px', // quando un elemento "entra": un po' prima del fondo dello schermo
  sliderInterval: 5000, // ms tra un gruppo e il successivo
  cursorFollow: 0.2,    // cursore: quanto il cerchio esterno insegue il mouse a ogni frame (1 = subito)
  scrollLerp: 0.1,      // smooth scroll: più basso = più morbido (Lenis, default 0.1)
};

// Niente vedove: l'ultima parola di ogni paragrafo (e di ogni riga chiusa da un <br>) è legata alla
// precedente con uno spazio non divisibile, così a capo ne vanno sempre almeno due.
// Esclusi la hero (parola che cambia) e menu/pulsanti, che stanno fuori da <main> o non sono testo.
(() => {
  const ws = /^[ \t\n\r]*$/;
  const lastSpace = /([^ \t\n\r])[ \t\n\r]+([^ \t\n\r]+[ \t\n\r]*)$/;
  const done = new WeakSet();
  document.querySelectorAll('main :is(p, li, h2, h3, h4, dd, figcaption):not(.h1, .h1 *)').forEach((block) => {
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
      (n) => (n.nodeType === 3 || n.nodeName === 'BR' ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP));
    const items = [];
    while (walker.nextNode()) items.push(walker.currentNode);
    items.forEach((node, i) => {
      if (node.nodeType !== 3 || done.has(node) || ws.test(node.data)) return;
      for (let j = i + 1; j < items.length && items[j].nodeName !== 'BR'; j++) if (!ws.test(items[j].data)) return; // non è la fine della riga
      done.add(node);
      node.data = node.data.replace(lastSpace, '$1 $2');
    });
  });
})();

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const animate = document.documentElement.classList.contains('js-anim');
window.icReady = true;
// Altezza dello schermo stabile (100svh: con le barre del browser visibili). innerHeight su mobile
// cambia quando la barra di Chrome/Safari si nasconde e farebbe saltare l'impaginazione.
const svhProbe = document.createElement('div');
svhProbe.setAttribute('aria-hidden', 'true');
svhProbe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none';
document.body.append(svhProbe);
const viewH = () => svhProbe.offsetHeight || innerHeight;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const cssMs = (name) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) / 1000; // in secondi
const onEnter = (els, fn, margin = CONFIG.revealMargin) => {
  // Un elemento senza box (display: contents, es. colonne del CV su tablet) si osserva dal primo figlio
  const owner = new Map();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); fn(owner.get(e.target)); } });
  }, { rootMargin: margin });
  els.forEach((el) => {
    const target = (getComputedStyle(el).display === 'contents' && el.firstElementChild) || el;
    owner.set(target, el); io.observe(target);
  });
};

// Smooth scroll (Lenis), sincronizzato con GSAP; anche i link interni (#top) scorrono morbidi
const lenis = (!reducedMotion && window.Lenis)
  ? new Lenis({ lerp: CONFIG.scrollLerp, anchors: true, autoRaf: !window.gsap })
  : null;
if (lenis && window.gsap) { gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }

// Menu mobile: l'hamburger apre il pannello a tutto schermo; i link chiudono il pannello e poi scorrono alla sezione
(() => {
  const panel = document.getElementById('menu-mobile');
  const toggle = document.querySelector('.site-nav__toggle');
  if (!panel || !toggle) return;
  const root = document.documentElement;
  const open = () => {
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add('is-open'));
    toggle.setAttribute('aria-expanded', 'true');
    root.classList.add('mobile-menu-open');
    lenis?.stop();
    panel.querySelector('.mobile-menu__list a')?.focus();
  };
  const close = (focusToggle = true) => {
    panel.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    root.classList.remove('mobile-menu-open');
    lenis?.start();
    setTimeout(() => { if (!panel.classList.contains('is-open')) panel.hidden = true; }, 300);
    if (focusToggle) toggle.focus();
  };
  toggle.addEventListener('click', open);
  panel.querySelector('.mobile-menu__close').addEventListener('click', () => close());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) close(); });
  panel.querySelectorAll('[data-menu-link]').forEach((a) => a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault(); e.stopPropagation();
    close(false);
    if (lenis) lenis.scrollTo(target); else target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  }));
  // Se lo schermo si allarga oltre il mobile con il pannello aperto, lo chiude
  window.matchMedia('(min-width: 768px)').addEventListener('change', (e) => { if (e.matches && !panel.hidden) close(false); });
})();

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
// bgReady(el): si risolve quando lo sfondo della sezione di el è arrivato (dissolvenza finita),
// così il contenuto appare solo a sfondo cambiato.
const bgReady = (() => {
  const sectionSel = '.page-wrapper > :is(.theme-light, .theme-dark):not([data-bg="solid"])';
  const sections = [...document.querySelectorAll(sectionSel)];
  if (!sections.length || !('IntersectionObserver' in window)) return () => Promise.resolve();
  const root = document.documentElement;
  const fade = reducedMotion ? 0 : cssMs('--bg-fade-duration') * 1000;
  const modeOf = (el) => (el.classList.contains('theme-dark') ? 'theme-dark' : 'theme-light');
  let mode = null, fadeUntil = 0, waiters = [];
  const setMode = (m, instant = false) => {
    if (m === mode) return;
    mode = m;
    fadeUntil = instant ? 0 : performance.now() + fade;
    document.body.classList.remove('theme-light', 'theme-dark');
    document.body.classList.add(m);
    const w = waiters; waiters = []; w.forEach((check) => check());
  };
  const mid = innerHeight / 2;
  const start = sections.find((s) => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; }) || sections[0];
  root.classList.add('js-bg', 'bg-instant');
  setMode(modeOf(start), true);
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('bg-instant')));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) setMode(modeOf(e.target)); });
  }, { rootMargin: '-50% 0px -50% 0px' });
  sections.forEach((s) => io.observe(s));
  return (el) => new Promise((resolve) => {
    const section = el.closest(sectionSel);
    if (!section) { resolve(); return; }
    const check = () => {
      if (mode !== modeOf(section)) { waiters.push(check); return; }
      const left = fadeUntil - performance.now();
      if (left > 0) setTimeout(check, left); else resolve();
    };
    check();
  });
})();

// Header: prende il theme della sezione che gli passa sotto (colore testo, base.css). Sulle sezioni
// trasparenti (sfondo che sfuma, immagini) vale il Mode del body; footer Accent e sezioni piene il loro.
(() => {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const themes = ['theme-light', 'theme-dark', 'theme-accent'];
  const own = (el) => themes.find((t) => el.classList.contains(t));
  const parts = [...document.querySelectorAll('.page-wrapper > *')];
  let raf = 0;
  const update = () => {
    raf = 0;
    const y = header.offsetHeight / 2;
    const under = parts.find((el) => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    const solid = under && own(under) && (!document.documentElement.classList.contains('js-bg')
      || under.matches('.theme-accent, [data-bg="solid"]'));
    header.dataset.theme = (solid ? own(under) : own(document.body)) || (under && own(under)) || 'theme-light';
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  new MutationObserver(queue).observe(document.body, { attributes: true, attributeFilter: ['class'] }); // cambio di Mode
  update();
})();

// Aggancio al quadrettato visibile (moduli da --grid-step celle):
// 1) la prima riga di ogni blocco di testo viene spinta in basso finché la sua base cade su una linea
//    del modulo (le righe successive restano sul ritmo da una cella);
// 2) hero e bio: alte almeno lo schermo, contenuto centrato ma spostato di moduli interi.
const TEXT = '.h1, .h2, .h3, .h4, .body-lg, .body, .body-sm, .eyebrow, .cta';
// Approccio su desktop: ogni titolo centrato sul suo testo. Si misura la riga più lunga senza
// rientri e si mette metà dello spazio che avanza a sinistra (primo blocco) o a destra (secondo)
const centerApproach = () => {
  const sec = document.querySelector('.section--approach');
  if (!sec) return;
  sec.style.removeProperty('--ap-left'); sec.style.removeProperty('--ap-right');
  if (!matchMedia('(min-width: 1200px)').matches) return;
  const free = (head) => {
    const h2 = head?.querySelector('.h2');
    if (!h2) return null;
    head.style.padding = '0'; // misura a tutta larghezza
    // solo le lettere (nodi di testo): durante l'entrata le righe sono blocchi larghi quanto il titolo
    const rects = [];
    const walker = document.createTreeWalker(h2, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const r = document.createRange(); r.selectNodeContents(walker.currentNode);
      rects.push(...[...r.getClientRects()].filter((b) => b.width > 0));
    }
    if (!rects.length) { head.style.padding = ''; return null; }
    const w = Math.max(...rects.map((b) => b.right)) - Math.min(...rects.map((b) => b.left));
    const box = head.clientWidth;
    head.style.padding = '';
    return Math.max(0, Math.floor((box - w) / 2) - 1); // 1px di margine: le righe non vanno a capo
  };
  const left = free(sec.querySelector('.approach__head:not(.approach__head--right)'));
  const right = free(sec.querySelector('.approach__head--right'));
  if (left != null) sec.style.setProperty('--ap-left', `${left}px`);
  if (right != null) sec.style.setProperty('--ap-right', `${right}px`);
};

const snapLayout = () => {
  centerApproach();
  const cs = getComputedStyle(document.documentElement);
  const u = parseFloat(cs.getPropertyValue('--u')) || 24;
  const mod = u * (parseFloat(cs.getPropertyValue('--grid-step')) || 3);
  const big = (el) => el && parseFloat(getComputedStyle(el).lineHeight) >= mod - 0.5; // interlinea da modulo
  // interlinea libera (es. titoli di Approccio): righe fuori dal ritmo da una cella
  const lhOf = (el) => parseFloat(getComputedStyle(el).lineHeight);
  const free = (el) => { const lh = el && lhOf(el); return !!lh && Math.abs(lh / u - Math.round(lh / u)) > 0.01; };
  const step = new Map(); // a quale griglia si aggancia ogni testo: modulo o cella
  const narrow = matchMedia('(max-width: 767px)').matches;
  const blocks = [...document.querySelectorAll(`.page-wrapper > .section :is(${TEXT})`)].filter((el) => {
    if (el.classList.contains('button') || el.parentElement.closest(TEXT) || el.matches('[data-snap="off"]')) return false;
    // Footer su mobile: il quadrettato non si vede e l'aggancio ai moduli lascerebbe troppo vuoto tra i contatti
    if (narrow && el.closest('.contacts')) return false;
    // Primo progetto del portfolio: parte sulla stessa riga del testo about, senza spinta in basso
    if (el.matches('.portfolio__item:first-child > .h4')) return false;
    const prev = el.previousElementSibling;
    // si aggancia: l'inizio di un blocco, ogni testo grande (tutte le sue righe stanno sulle linee),
    // il testo subito dopo un testo grande, i testi affiancati in griglia (es. termine | descrizione).
    // Testi piccoli consecutivi restano sul ritmo da una cella.
    // Liste a ritmo di cella (data-rhythm="cell"): si aggancia solo il primo elemento
    const row = el.closest('[data-rhythm="cell"] > *');
    if (row && row.previousElementSibling) return false;
    // Testi a interlinea libera (body-lg, titoli di Approccio): un titolo si aggancia al modulo; un testo
    // che segue un testo libero di interlinea diversa torna sul ritmo da una cella; due testi uguali
    // consecutivi (es. righe del CV) restano alla loro interlinea, senza salti
    if (!prev?.matches(TEXT) || big(el) || big(prev) || (free(el) && el.matches('.h1, .h2, .h3'))
      || getComputedStyle(el.parentElement).display === 'grid') { step.set(el, mod); return true; }
    if (free(prev) && lhOf(prev) !== lhOf(el)) { step.set(el, u); return true; }
    return false;
  });
  blocks.forEach((el) => { el.style.paddingTop = ''; });
  document.querySelectorAll('.page-wrapper > .section').forEach((sec) => { sec.style.paddingBottom = ''; });
  document.querySelectorAll('[data-snap-center]').forEach((sec) => { sec.style.paddingTop = ''; });
  // Misure senza le animazioni d'entrata (transform), poi si ripristinano senza transizioni
  const noMove = document.createElement('style'); noMove.textContent = '*{transform:none!important;transition:none!important}';
  const noTrans = document.createElement('style'); noTrans.textContent = '*{transition:none!important}';
  document.head.append(noTrans, noMove);
  // Nell'ordine in cui si vedono (con order, es. footer su tablet/mobile, l'HTML non basta):
  // spingere un blocco sposta solo quelli che vengono dopo
  const pos = new Map(blocks.map((el) => { const r = el.getBoundingClientRect(); return [el, [r.top, r.left]]; }));
  // stessa riga se distano meno di mezza cella (es. termine e descrizione dei valori): da sinistra a destra
  blocks.sort((a, b) => { const d = pos.get(a)[0] - pos.get(b)[0]; return Math.abs(d) >= u / 2 ? d : pos.get(a)[1] - pos.get(b)[1]; });
  blocks.forEach((el) => {
    if (!el.getClientRects().length) return; // nascosto (liste chiuse)
    const sec = el.closest('.section');
    const probe = document.createElement('span');
    probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    el.prepend(probe);
    // Hero e bio vengono poi spostate di moduli interi: si misura dall'inizio del contenuto
    const origin = sec.getBoundingClientRect().top + (sec.matches('[data-snap-center]') ? parseFloat(getComputedStyle(sec).paddingTop) : 0);
    const base = probe.getBoundingClientRect().top - origin;
    probe.remove();
    // spinta esatta: dopo un titolo a interlinea libera la distanza non è più un numero intero di celle
    const g = step.get(el);
    let push = Math.round(Math.ceil(base / g - 0.01) * g - base);
    // Valori: la descrizione va sulla stessa linea di base del suo termine (già agganciato, viene prima):
    // da soli il termine, più grande, poteva finire una linea del modulo più in basso
    const dt = el.matches('.values__item > dd') && el.previousElementSibling;
    // solo affiancati (su mobile stanno uno sotto l'altro e la descrizione si aggancia da sola)
    if (dt && dt.getBoundingClientRect().right <= el.getBoundingClientRect().left + 1) {
      const p2 = document.createElement('span');
      p2.style.cssText = probe.style.cssText;
      dt.prepend(p2); push = Math.round(p2.getBoundingClientRect().top - origin - base); p2.remove();
    }
    if (push > 0) el.style.paddingTop = `${push}px`;
  });
  // Filetti dei valori: sulla linea del modulo subito sopra il termine (non sul bordo della riga)
  document.querySelectorAll('.values__item + .values__item').forEach((item) => {
    const dt = item.firstElementChild;
    if (!dt || !item.getClientRects().length) return;
    const probe = document.createElement('span');
    probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    dt.prepend(probe);
    const y = probe.getBoundingClientRect().top - mod - item.getBoundingClientRect().top;
    probe.remove();
    item.style.setProperty('--rule-y', `${Math.round(y)}px`);
  });
  // Sezioni col quadrettato alte un numero intero di moduli: la sezione dopo riparte sulla stessa
  // linea, senza salti nella griglia (es. privacy: intestazione → testo)
  document.querySelectorAll('.page-wrapper > .section:not([data-grid="off"]):not([data-snap-center])').forEach((sec) => {
    const h = sec.getBoundingClientRect().height;
    const extra = Math.ceil(h / mod - 0.01) * mod - h;
    if (extra > 0.5) sec.style.paddingBottom = `${parseFloat(getComputedStyle(sec).paddingBottom) + extra}px`;
  });
  document.querySelectorAll('[data-snap-center]').forEach((sec) => {
    const minPad = parseFloat(getComputedStyle(sec).paddingTop);
    const h = Math.ceil(sec.firstElementChild.getBoundingClientRect().height / u - 0.01) * u;
    const H = Math.max(Math.floor(viewH() / mod) * mod, Math.ceil((h + 2 * minPad) / mod - 0.01) * mod);
    const shift = (parseFloat(getComputedStyle(sec).getPropertyValue('--snap-shift')) || 0) * mod; // in moduli (sections.css)
    const top = Math.max(Math.floor(minPad / mod) * mod, Math.round((H - h) / 2 / mod) * mod + shift);
    // --snap-bottom (moduli, sections.css): spazio fisso sotto il contenuto invece di riempire lo schermo
    const tail = parseFloat(getComputedStyle(sec).getPropertyValue('--snap-bottom'));
    const total = tail ? Math.ceil((top + h + tail * mod) / mod - 0.01) * mod : H;
    sec.style.minHeight = `${total}px`; // alta un numero intero di moduli (la CSS arrotonda solo alla cella)
    sec.style.paddingTop = `${top}px`;
    sec.style.paddingBottom = `${tail ? total - h - top : Math.max(minPad, H - h - top)}px`;
  });
  noMove.remove();
  getComputedStyle(document.body).transform; // applica prima di riattivare le transizioni
  noTrans.remove();
};
snapLayout();
document.fonts.ready.then(snapLayout);
let snapRaf = 0, snapTimer = 0;
// Solo quando cambia la larghezza: su mobile lo scroll nasconde/mostra la barra del browser e cambia
// l'altezza, ma l'impaginazione non deve muoversi
let snapW = innerWidth;
addEventListener('resize', () => {
  if (innerWidth === snapW) return;
  snapW = innerWidth;
  cancelAnimationFrame(snapRaf); snapRaf = requestAnimationFrame(snapLayout);
  // e di nuovo a ridimensionamento finito: la cella (--u) si ricalcola dopo (ResizeObserver in <head>)
  clearTimeout(snapTimer); snapTimer = setTimeout(snapLayout, 200);
});
document.addEventListener('ic:expanded', () => requestAnimationFrame(snapLayout));

// Freccia fissa: stato della sezione su cui si trova la freccia. Cambia (o scompare) quando anche il suo
// ultimo pixel ha superato il bordo, cioè quando sta tutta nella sezione nuova; in entrambe le direzioni.
(() => {
  const arrow = document.querySelector('.sticky-arrow');
  const sections = [...document.querySelectorAll('section[data-arrow], footer[data-arrow]')];
  if (!arrow || !sections.length) return;
  let raf = 0, active = null;
  const at = (y) => sections.find((s) => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
  const update = () => {
    raf = 0;
    const bottom = innerHeight - parseFloat(getComputedStyle(arrow).bottom) - 1; // fondo della freccia
    const top = bottom + 1 - arrow.offsetHeight; // cima (offsetHeight non risente della traslazione)
    const a = at(top), b = at(bottom);
    if (a && a === b) active = a; // tutta dentro una sezione: è quella
    else if (!active) active = b || a; // al caricamento, a cavallo di un bordo
    if (!active) return;
    let state = active.dataset.arrow;
    if (state === 'diagonal' && active.classList.contains('is-expanded')) state = 'down';
    arrow.dataset.state = state;
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  document.addEventListener('ic:expanded', queue);
  update();
})();

// Titoli: GSAP SplitText divide in righe, ogni riga sale da dietro una maschera; poi si ripristina l'HTML
async function splitIn(el) {
  await document.fonts.ready; // righe misurate con il font definitivo
  // Gli a capo nascosti (br-lg su tablet/mobile) SplitText li conterebbe lo stesso: le righe
  // nascerebbero spezzate come su desktop e poi si riassesterebbero. Si tolgono durante l'entrata.
  const html = el.innerHTML;
  const hiddenBr = [...el.querySelectorAll('br')].filter((br) => getComputedStyle(br).display === 'none');
  hiddenBr.forEach((br) => br.remove());
  const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line', aria: 'none' });
  el.classList.add('split-ready');
  await gsap.from(split.lines, {
    yPercent: 100, duration: cssMs('--split-duration'), stagger: cssMs('--split-stagger'), ease: 'power2.out',
  });
  split.revert();
  if (hiddenBr.length) el.innerHTML = html; // a capo di nuovo disponibili (es. girando il tablet)
}

// Typewriter della hero: cambia solo l'ultimo elemento (una o due parole), sempre su una riga sua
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

// Entrate: titoli a maschera, elementi singoli, stagger
(() => {
  const stagger = [...document.querySelectorAll('[data-stagger]')];
  stagger.forEach((group) => [...group.children].forEach((el, i) => el.style.setProperty('--i', i)));
  // Footer: indice continuo tra le due righe di contatti
  [...document.querySelectorAll('[data-stagger-manual] > *')].forEach((el, i) => el.style.setProperty('--i', i));

  if (!animate) return; // reduced motion o JS di sicurezza: tutto è già visibile
  const titles = [...document.querySelectorAll('[data-split]')];
  if (!window.gsap || !window.SplitText) titles.forEach((el) => el.classList.add('split-ready')); // CDN non raggiungibile
  onEnter(titles, async (el) => {
    await bgReady(el);
    if (window.gsap && window.SplitText) await splitIn(el);
    if (el.matches('.h1') && !reducedMotion) heroTypewriter(el);
  });
  onEnter([...document.querySelectorAll('.reveal')], async (el) => { await bgReady(el); el.classList.add('is-in'); });
  onEnter(stagger.filter((g) => !g.hasAttribute('data-stagger-manual')), async (g) => { await bgReady(g); g.classList.add('is-in'); });
  onEnter([...document.querySelectorAll('[data-typewriter]')], async (h2) => {
    await footerTypewriter(h2);
    const els = [...document.querySelectorAll('[data-stagger-manual] > *')].map((el) => [el, el.getBoundingClientRect()]);
    els.sort((a, b) => a[1].top - b[1].top || a[1].left - b[1].left).forEach(([el], i) => el.style.setProperty('--i', i));
    document.querySelectorAll('[data-stagger-manual]').forEach((g) => g.classList.add('is-in'));
  });
})();

// Slider: gruppi da tre (uno su tablet e mobile) ad anello infinito, pallini, swipe, pausa al passaggio del mouse.
// Ordine: mescolato a ogni visita evitando vicine le foto simili (data-gruppo "progetto/soggetto"),
// oppure quello dell'HTML con data-ordine="fisso".
(() => {
  const slider = document.querySelector('.slider');
  if (!slider) return;
  const track = slider.querySelector('.slider__track');
  const dotsWrap = slider.querySelector('.slider__dots');
  let items = [...track.querySelectorAll('.slider__item')];
  const mqDesktop = window.matchMedia('(min-width: 1200px)');

  // Punteggio di un ordine (in anello): due foto dello stesso gruppo pesano tanto più quanto sono vicine
  // (distanza 1 = accanto, 2 = stessa schermata o a cavallo, 3 = schermata successiva); stesso progetto
  // accanto = lieve, così i progetti si distribuiscono. Si tiene il migliore fra molti mescolamenti casuali.
  const NEAR = [0, 1000, 300, 60];
  const score = (list) => {
    const g = list.map((el) => el.dataset.gruppo || ''), p = g.map((x) => x.split('/')[0]), n = g.length;
    let s = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const d = Math.min(j - i, n - (j - i));
      if (g[i] && g[i] === g[j] && d < NEAR.length) s += NEAR[d];
      if (p[i] && p[i] === p[j] && d <= 2) s += 1;
    }
    return s;
  };
  if (slider.dataset.ordine !== 'fisso') {
    let best = items, bestScore = Infinity;
    for (let t = 0; t < 3000 && bestScore > 0; t++) {
      const c = [...items];
      for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
      const sc = score(c);
      if (sc < bestScore) { best = c; bestScore = sc; }
    }
    items = best;
  }

  // Anello: [copia dell'ultimo gruppo] gruppi… [copia del primo]. index va da -1 a pages;
  // arrivati su una copia si salta senza animazione al gruppo vero.
  let pages = 0, index = 0, timer = null, paused = false;
  const mod = (i) => ((i % pages) + pages) % pages;
  const go = (i, instant = false) => {
    track.classList.toggle('is-instant', instant);
    index = i;
    track.style.transform = `translateX(${-100 * (index + 1)}%)`;
    dotsWrap.querySelectorAll('.slider__dot').forEach((d, k) => d.setAttribute('aria-current', String(k === mod(index))));
    if (instant) void track.offsetWidth; // applica subito, prima di un'eventuale animazione
  };
  track.addEventListener('transitionend', (e) => {
    if (e.target !== track) return;
    if (index >= pages || index < 0) go(mod(index), true);
  });
  // Verso un gruppo qualsiasi per la via più breve (anche attraverso la fine dell'anello)
  const goTo = (k) => {
    if (pages < 2) return;
    if (index >= pages || index < 0) go(mod(index), true);
    let d = k - index;
    if (d > pages / 2) d -= pages;
    if (d < -pages / 2) d += pages;
    let target = index + d;
    if (target < -1) { go(index + pages, true); target += pages; }
    if (target > pages) { go(index - pages, true); target -= pages; }
    go(target, reducedMotion);
  };
  const next = () => goTo(mod(index) + 1 === pages ? pages : mod(index) + 1);
  const prev = () => goTo(mod(index) === 0 ? -1 : mod(index) - 1);
  const schedule = () => {
    clearInterval(timer);
    if (pages > 1 && !paused && !reducedMotion) timer = setInterval(next, CONFIG.sliderInterval);
  };

  const build = () => {
    const per = mqDesktop.matches ? 3 : 1;
    const groups = [];
    for (let i = 0; i < items.length; i += per) groups.push(items.slice(i, i + per));
    // Ultimo gruppo incompleto: si completa con le prime foto, così ogni gruppo ne ha tre
    const lastGroup = groups[groups.length - 1];
    for (let k = 0; lastGroup.length < per && groups.length > 1; k++) lastGroup.push(items[k].cloneNode(true));
    pages = groups.length;
    const pageEls = groups.map((g) => { const p = document.createElement('div'); p.className = 'slider__page'; p.append(...g); return p; });
    if (pages > 1) {
      const head = pageEls[pages - 1].cloneNode(true), tail = pageEls[0].cloneNode(true);
      [head, tail].forEach((c) => { c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('img').forEach((im) => { im.loading = 'lazy'; }); });
      pageEls.unshift(head); pageEls.push(tail);
    }
    track.replaceChildren(...pageEls);
    dotsWrap.replaceChildren(...(pages > 1 ? groups.map((g, k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'slider__dot';
      b.setAttribute('aria-label', `Foto ${k + 1} di ${pages}`);
      b.addEventListener('click', () => { goTo(k); schedule(); });
      return b;
    }) : []));
    go(0, true);
    schedule();
  };
  // Tastiera: frecce sinistra/destra tra i pallini
  dotsWrap.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const dots = [...dotsWrap.children];
    const k = (dots.indexOf(document.activeElement) + (e.key === 'ArrowRight' ? 1 : -1) + dots.length) % dots.length;
    dots[k].focus(); dots[k].click();
  });
  const pause = (v) => { paused = v; schedule(); };
  // Swipe (tablet/mobile): orizzontale oltre 40px e più ampio dello spostamento verticale
  let sx = 0, sy = 0, swiping = false;
  slider.addEventListener('touchstart', (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; swiping = true; pause(true); }, { passive: true });
  slider.addEventListener('touchend', (e) => {
    if (!swiping) return; swiping = false;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? next : prev)();
    pause(false);
  }, { passive: true });
  slider.addEventListener('touchcancel', () => { swiping = false; pause(false); });
  // Pausa al passaggio del mouse e con il focus dentro lo slider
  slider.addEventListener('mouseenter', () => pause(true));
  slider.addEventListener('mouseleave', () => pause(false));
  slider.addEventListener('focusin', () => pause(true));
  slider.addEventListener('focusout', () => pause(false));
  document.addEventListener('visibilitychange', () => pause(document.hidden));
  mqDesktop.addEventListener('change', build);
  build();
})();

// Parallasse allo scroll (slider e foto grande, stessi valori): spostamento verticale delle immagini
(() => {
  if (reducedMotion) return;
  const targets = [...document.querySelectorAll('.slider, [data-parallax]')];
  const range = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--parallax-range')) || 0.12;
  let ticking = false;
  const update = () => {
    ticking = false;
    targets.forEach((el) => {
      const r = el.getBoundingClientRect();
      const vh = viewH(); // stabile: la barra del browser che si nasconde non sposta le foto
      if (r.bottom < 0 || r.top > innerHeight) return;
      const progress = (vh - r.top) / (vh + r.height); // 0 → 1 mentre attraversa lo schermo
      el.style.setProperty('--py', `${((progress - 0.5) * range * r.height).toFixed(1)}px`);
    });
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();
})();

// Cursore personalizzato (desktop con mouse): cerchio pieno + cerchio esterno che lo segue
// e si ingrandisce sopra gli elementi cliccabili
(() => {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const root = document.documentElement;
  const dot = document.createElement('div'); dot.className = 'cursor-dot';
  const ring = document.createElement('div'); ring.className = 'cursor-ring';
  [dot, ring].forEach((el) => { el.setAttribute('aria-hidden', 'true'); document.body.append(el); });
  root.classList.add('has-cursor');
  const clickable = 'a, button, [role="button"], label, summary, input, select, textarea';
  const follow = reducedMotion ? 1 : CONFIG.cursorFollow;
  let mx = 0, my = 0, rx = 0, ry = 0, first = true;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    if (first) { rx = mx; ry = my; first = false; }
    dot.style.transform = `translate(${mx}px, ${my}px)`;
    root.classList.add('cursor-visible');
  }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    root.classList.toggle('cursor-hover', !!e.target.closest?.(clickable));
    root.classList.toggle('cursor-on-accent', !!e.target.closest?.('.theme-accent')); // footer: cursore bianco
  });
  root.addEventListener('mouseleave', () => root.classList.remove('cursor-visible'));
  const loop = () => {
    rx += (mx - rx) * follow; ry += (my - ry) * follow;
    ring.style.transform = `translate(${rx.toFixed(1)}px, ${ry.toFixed(1)}px)`;
    requestAnimationFrame(loop);
  };
  loop();
})();
