# Handoff — Sito Ivonne Conzatti (one-page)

## Contesto
One-page per Ivonne Conzatti, visual designer (Rovereto).
Cartella locale: `~/Documents/Lavoro/Ivonne Conzatti/Website/ic-website-2026`
Prototipo Figma: https://www.figma.com/design/NkVs5ZgBsorCccGorKIkyo/Ivonne-Conzatti?node-id=2-3
- Pagina "Delivery": `Styleguide` (2:4), `Homepage` (3:107), stato aperto del portfolio `section_about_portfolio_open` (3:343)

## Stack
- HTML/CSS/JS statico, **nessuna build**
- Versioning: GitHub (account di Ivonne; Ayla da invitare come collaboratrice) — **remote non ancora collegato**
- Pubblicazione: Netlify (account di Ivonne), `netlify.toml` già presente (publish = `.`)

## Regole di lavoro (OBBLIGATORIE)
1. Si lavora in locale, **un solo commit alla fine di ogni richiesta** (non uno per singola modifica)
2. **Push solo quando richiesto esplicitamente** (ogni push pubblica il sito su Netlify)
3. **Mai usare account collegati ad Aperto Studio.** Prima di ogni operazione git/GitHub/Netlify verificare:
   - `git config user.email` → deve essere `aylaparisidesign@gmail.com` (già impostato a livello di repo)
   - `git config --global user.email` e `gh auth status` → segnalare se compare un account Aperto
   - Figma: l'account `aylaparisi` è anche membro del team "Aperto": verificare che il file stia nel workspace personale

## Struttura
```
index.html            tutte le sezioni (hero, approccio, gallery x3, valori, about+portfolio, gallery singola, CV, contatti/footer)
css/fonts.css         @font-face Brockmann (400, 400i, 500, 600, 700)
css/tokens.css        token da styleguide Figma (colori, gap, tipografia con clamp, container)
css/base.css          reset, classi tipografiche (.h1-.h4, .body-lg/.body/.body-sm, .eyebrow, .cta), temi (.theme-light/-dark/-accent), layout
css/sections.css      stili per sezione
js/main.js            liste espandibili: [data-collapsible][data-visible="N"] + [data-toggle-more]
assets/fonts/         woff2 + woff Brockmann
assets/img/           WebP (versione piena + -sm a metà risoluzione) per srcset
assets/icons/         arrow-down.svg, arrow-down-left.svg, arrow-down-right.svg (forniti), plus.svg (provvisorio, mio)
font/ images/ svg/    sorgenti consegnati — in .gitignore (licenza font e PNG originali non vanno pubblicati)
```

## Token principali
- Colori: accent `#00d4c8`, text primary `#181918`, text secondary `#898987`, bg `#ffffff`
- Gap: 8 / 16 / 24 / 32 / 48 / 96 / 192
- Letter-spacing Figma è in **%** (−3 → −0.03em): h1-h3 −3%, h4 −2%, body-lg/body-sm/eyebrow −1%, cta +13%
- Solo i 9 stili della styleguide (h1-h4, body-lg, body, body-sm, eyebrow, cta): niente stili extra
- Spaziature: i gap Figma sono cap→baseline; riprodotti con `text-box: trim-both cap alphabetic` (base.css). Firefox non lo supporta: spazi un po' più ampi
- Font: Brockmann — h1 88/1.5 Medium, h2 60/1.1 Medium, h3 36/1.2 Medium, h4 22/1.4 SemiBold, body-lg 20, body-sm 13, eyebrow 17 Bold, cta 16 Bold uppercase tracking ampio
- Container: 1320 / 1100 / 800 (desktop di riferimento 1512)

## Stato (commit su `main`)
- `838c08c` Scaffolding iniziale one-page da prototipo Figma
- `0867f16` Font Brockmann, immagini WebP, icone SVG
- `0a2b5db` Integra immagini e contenuti completi da Figma nell'HTML
- `7499c9e` HANDOFF.md
- `23912f3` Letter-spacing corretto (prima era interpretato in px: testi troppo stretti, CTA a +80%)
- `e97c149` Frecce oblique ↘/↙ in about e CV (da Figma), rimosso plus provvisorio
- `a35b999` Footer allineato a Figma (padding 96, h2, valori Medium 36, Regular 22)
- `609e774` Portfolio: riga info gap 8, cliente in colore primario
- `d3dd37d` Footer mobile: email non esce più a 375px
- `ffe4225` Stili di testo solo da styleguide
- `3aa221e` Spaziature come da Figma (altezze sezioni verificate al pixel a 1512)

## Comportamenti (dai commenti sul prototipo)
- **Temi**: Primitive → Palette (green, red, blue, peacock, grey; casuale a ogni refresh, mai uguale alla precedente; grey = cursor casuale tra gli altri 4) → Modes per sezione (Light/Dark/Accent). Script inline in `<head>`
- **Cursor**: colore del cursore dei typewriter (confermato) e del cursore personalizzato desktop (cerchio pieno + cerchio esterno che si ingrandisce sui cliccabili; solo `hover:hover` + `pointer:fine`)
- **Griglia = base del layout** (Figma non ne ha): celle da 24px (`--u`, confermate il 14/12/2026) per il ritmo dei testi; **quadrettato visibile a moduli da 3 celle** (72px a 1512, `--grid-step`). Lo script in `<head>` calcola `--n` celle che riempiono la larghezza del sito, **al massimo 1440px** (`--site-max`), e `--u` intero; avanzo e spazio oltre i 1440 centrati (`--gx`). Slider e foto grande restano a tutta larghezza; il quadrettato continua ai lati allineato
  - Orizzontale: ogni blocco si dichiara in dodicesimi dell'area contenuti (`--from` / `--to`, compresi) e la formula in `base.css` arrotonda l'inizio ai moduli. Margine `--m` (1/2/4 celle) e gutter `--g` (1/1/2). Le linee verticali partono dal margine. `.subgrid` per passare le celle ai figli (footer)
  - Interlinee: una cella per i testi piccoli, multipli del modulo per i grandi (h1 144, h2/h3 72 a 1512), così nessuna linea taglia le lettere. Base di ogni riga spostata sulla linea più vicina (`translate`, metrica Brockmann in `--font-baseline-shift`). Testi inline dentro un testo con interlinea 0
  - Verticale: `snapLayout` in `main.js` spinge in basso finché la base cade su una linea del modulo: l'inizio di ogni blocco, ogni testo grande (interlinea da modulo, quindi tutte le sue righe), il testo subito dopo un testo grande, i testi affiancati in griglia. Testi piccoli consecutivi restano sul ritmo da 24. Hero e bio centrate di moduli interi. Ricalcolato a caricamento, font, resize e liste aperte
  - **Distanze = token Gap in celle e moduli** (`tokens.css`), stessi nomi di Figma: xxs ⅓ cella e xs ⅔ (solo orizzontali), sm/md 1 cella, lg 2 celle, xl 1 modulo, xxl 3 moduli. Nel CSS nessuna distanza scritta a mano: solo token (restano a mano solo dimensioni come freccia e bottone). Il token è la distanza minima, poi snapLayout porta il blocco sulla linea del modulo: per questo tra titolo e paragrafo non c'è margine (Approccio: paragrafo sulla linea subito sotto il titolo, 72 a 1512)
  - Filetti disegnati sul primo pixel della cella. Quadrettato visibile su ogni `.section` tranne `data-grid="off"` (bio, CV, footer); anche sopra slider e foto grande, in bianco (`--grid-line-opacity-photo`). Opacità ridotte al 60% (chiaro 0.06, scuro 0.036); scorre con la pagina, origine in cima a ogni sezione
  - Verifica fatta a 375 / 390 / 820 / 900 / 1180 / 1512 (anche con le liste aperte): ritmo, inizio dei blocchi e interlinee sul modulo; eccezioni volute: social e privacy allineati a destra/in fondo nel footer
- **Sfondo**: About e CV hanno lo sfondo scuro pieno (`data-bg="solid"`), senza dissolvenza da Valori. Per le altre sezioni il body prende il Mode della sezione a metà schermo, dissolvenza 1200ms power2.inOut (dal riferimento cambio-sfondo). I contenuti di una sezione entrano solo a dissolvenza finita (`bgReady` in `main.js`)
- **Bio**: almeno 100vh, contenuto centrato
- **Freccia fissa**: `data-arrow` su ogni sezione (down / diagonal / hidden); About/CV espansi → torna ↓. Lo stato è quello della sezione in cui la freccia sta tutta (non più la sezione a metà schermo): cambia o scompare quando anche il suo ultimo pixel ha superato il bordo, in entrambe le direzioni. (Con il primo pixel la freccia della hero spariva appena si iniziava a scorrere, perché la hero è alta quanto lo schermo)
- **Freccia in hero e approccio**: sempre ↓ (approccio ora `data-arrow="down"`); i cambi iniziano dallo slider
- **Mobile, barra del browser**: niente salti quando Chrome/Safari nasconde la barra. L'impaginazione JS si ricalcola solo se cambia la larghezza; hero/bio e parallasse usano un'altezza stabile (`viewH()`, 100svh) invece di `innerHeight`. Le altezze CSS erano già in `svh`
- **Clienti (CV)**: entrano come gruppo, ritardo tra le voci 20ms invece di 80 (`data-stagger-fast`)
- **Cursore sul footer** (sfondo Accent): bianco, anche il cursore del typewriter (`.theme-accent` / `.cursor-on-accent`)
- **Entrate**: titoli con GSAP SplitText (`data-split`: righe che salgono da una maschera, poi HTML ripristinato), `.reveal`, `data-stagger`; typewriter hero (solo ultima parola, sempre su una riga sua; parole definitive di Ivonne in `CONFIG.heroWords`, senza quelle già fisse nel titolo) e titolo footer → poi contatti
- **Smooth scroll**: Lenis sincronizzato al ticker GSAP (`CONFIG.scrollLerp`)
- **Librerie da CDN jsDelivr, versioni fisse**: gsap 3.15.1 (+ SplitText), lenis 1.3.30. Se il CDN non risponde i titoli compaiono senza animazione e lo scroll è quello nativo
- **Slider**: foto elencate nell'HTML (un sito statico non può leggere la cartella), gruppi da 3 su desktop / 1 su tablet e mobile, ad anello infinito (copie del primo e dell'ultimo gruppo ai lati; i pallini scelgono la via più breve). Ordine: **fisso** (`data-ordine="fisso"`), scelto da Ivonne numerando le foto in `content/` 01–12 (la seconda foto del laboratorio è esclusa). Senza l'attributo le foto si mescolano a ogni visita tenendo lontane (almeno 4 posti in anello) quelle dello stesso `data-gruppo` ("progetto/soggetto")
- **Parallasse**: slider e foto grande, `--parallax-range`
- **Tablet (768–1199)**, rifinito su dispositivi veri il 15/12/2026: hero un modulo sopra il centro (`--snap-shift`, letto da `snapLayout`) e non più alta tutto lo schermo: sotto il testo 3 moduli (`--snap-bottom`), approccio parte a un modulo (vuoto tra i due testi da 718 a 342px a 820×1180); slider a foto singola; about e portfolio in una colonna; CV in righe (co-founder · collaborazioni principali | precedenti · awards · clienti · insegnamento) sciogliendo le colonne con `display: contents`; footer riga 1 telefono | email, riga 2 ufficio | social, riga 3 privacy (stesso ordine in colonna su mobile, con `order`). `snapLayout` lavora nell'ordine visibile, non in quello dell'HTML
- **Approccio**: titoli con interlinea naturale (1.1em, non una riga per quadrato, richiesta del 15/12/2026); `snapLayout` aggancia comunque la prima riga del titolo e il paragrafo sotto alle linee del quadrettato (spinta in px esatti). Paragrafi liberi dal quadrettato (`data-snap="off"`); la prima riga parte a metà del quadrato sotto il titolo (indicazione di Ivonne). Su tablet i paragrafi arrivano a circa l'80% (col 1–10 e 3–12); su tablet orizzontale titoli 10/12 e paragrafi 7/12 (col 1–7 e 6–12). Titoli con `text-wrap: balance` (niente parole sole a fine titolo)
- **Body grande (`body-lg`) ovunque a interlinea 1.4 (28px)**, richiesta del 15/12/2026: non sta più sul ritmo da una cella. `snapLayout` aggancia al modulo l'inizio dei blocchi e i titoli; un testo che segue un testo a interlinea diversa torna sulla cella; righe uguali consecutive (es. CV) restano a 28px senza salti. Footer desktop: privacy allineato all'ultima base dell'indirizzo (`align-items: last baseline`)
- **CV desktop**: colonne non più fisse; larghe quanto il loro contenuto (`repeat(3, auto)`, `space-between`, gap minimo un modulo), così il vuoto tra i testi è quasi uguale (72/73px a 1280, 72/83 a 1512 e 1920). Le colonne 2 e 3 non partono più su una linea del quadrettato (CV senza quadrettato visibile)
- **Sezioni col quadrettato alte un numero intero di moduli** (`snapLayout` allunga il padding in fondo; hero e bio con `min-height` al modulo): la sezione successiva riparte sulla stessa linea, senza salti (era visibile nella privacy tra intestazione e testo, e tra hero e approccio)
- **Titoli SplitText**: gli a capo nascosti (`br-lg` sotto i 1200px) vengono tolti durante l'entrata, così le righe nascono già alla misura giusta
- **Slider e foto grande** alti il 70% dello schermo (arrotondato alla cella). Pallini ravvicinati, quello attivo nel colore Cursor; swipe su tablet/mobile (oltre 40px in orizzontale)
- **Valori**: i filetti stanno sulla linea del quadrettato un modulo sopra ogni termine (`--rule-y`, calcolato in `snapLayout`) e crescono da sinistra a destra all'entrata (`--rule-duration`)
- **Portfolio**: ogni progetto alto 4 celle, ¾ di cella sopra e 1¼ sotto (a occhio uguali). Lista a ritmo di cella (`data-rhythm="cell"`: si aggancia al modulo solo il primo progetto; la sezione non mostra il quadrettato). Il primo parte dall'occhiello, l'ultimo senza filetto
- **Link al passaggio del mouse** (footer): sottolineatura che cresce da sinistra, `--underline-duration`, spessore (`--ul-w`) 2px telefono ed email, 1.5px social, 1px privacy
- **Hero desktop**: testo dal margine sinistro (col 1–12, non più 2–12 come in Figma), richiesta del 15/12/2026
- **body-sm**: 14px (Figma 13, aumentato su richiesta)
- **privacy.html**: pagina d'appoggio, testo da far verificare (P.IVA da inserire; cita Netlify come hosting)
- Valori non da Figma: `tokens.css` (sezione movimento) e `CONFIG` in `js/main.js`
- `prefers-reduced-motion`: niente animazioni, parallasse né autoplay; testi completi subito

## Da fare
1. Test con server locale: `python3 -m http.server 8000` (il file aperto direttamente non carica JS e icone)
2. Logo header con `mix-blend-mode: difference`: confermato da Ayla il 15/12/2026, sostituito il 16/12/2026 dal colore testo del theme (vedi sotto)
3. Link social inseriti (instagram.com/ivonne_conzatti, linkedin.com/in/ivonne-conzatti); P.IVA in privacy (02360770222)
4. Contenuti inseriti dalla tabella `content/Elenco_Clienti.xlsx` (15/12/2026): portfolio = prima tabella di "Elenco progetti", awards in ordine di anno con il riconoscimento in grigio, clienti, insegnamento (un elemento per anno e istituto), co-founder corretto in BarberiConzatti.Design / barbericonzatti.design. Confermati il 15/12/2026: Corte Scaletta 2026, "Bjiouets" corretto così, gruppo di lavoro dei progetti non mostrato; foglio "Cestino" ignorato
5. Foto: originali in `content/` (non pubblicata, in `.gitignore`); per il sito in `assets/img/slider/` (WebP 1600px + -sm 800px, ~2,5 MB in tutto). La foto grande resta `single-image`. Foto di APT Garda (ph. Prugnola): credito non necessario. La foto del lago resta sia nello slider sia come foto grande (confermato)
6. Remote collegato (15/12/2026): `origin` = https://github.com/ivonneconzatti/ic-website-2026 (privato, branch `main`), push fatto con l'account `aylaparisi`. Netlify collegato al repository (ogni push pubblica https://ic-website-2026.netlify.app); per ora nessun dominio proprio ⚠️ `gh` ha anche l'account `apertostudio` autenticato (non attivo): verificare `gh auth status` prima di ogni operazione
7. Messa online (decisioni del 15/12/2026): resta su Netlify senza dominio proprio; **nascosto ai motori di ricerca** (meta robots in `index.html` e privacy, header `X-Robots-Tag` in `netlify.toml`) finché Ayla non dice di aprirlo; nessuna statistica delle visite (niente banner cookie)

## Messa online (pronto dal 15/12/2026)

Già fatto: librerie GSAP/SplitText/Lenis copiate in `assets/vendor/` (nessuna richiesta esterna, la privacy lo dice); favicon GIF animata (cerchietto come il centro del cursore nei 4 colori Cursor, rigenerabile con `python3 tools/favicon_gif.py favicon.gif`) + `favicon.ico` statico, `apple-touch-icon.png`, icone in `assets/icons/`, `site.webmanifest`; meta SEO, Open Graph (`assets/img/og-image.jpg`, 1200×630), dati strutturati Person (JSON-LD in `index.html`); `robots.txt`, `sitemap.xml`; `404.html` (percorsi assoluti); `netlify.toml` con header di sicurezza, cache, file interni (HANDOFF, README, tools/) bloccati con 404.

### Correzioni di testo (feedback di Ivonne)
Tutti i testi sono in `index.html` (privacy in `privacy.html`): si cambiano direttamente lì, il layout si adatta da solo (griglia ricalcolata da `snapLayout`). Se cambia la descrizione in apertura, aggiornare anche `description`, `og:description` e il JSON-LD nel `<head>`. Se cambia la data dell'informativa, aggiornare `[ aggiornata il … ]` in privacy.

### Collegare il dominio (quando deciso)
1. Netlify › sito › Domain management › Add a domain: inserire il dominio e seguire le istruzioni DNS (record del registrar o name server Netlify); HTTPS si attiva da solo
2. Sostituire `https://ic-website-2026.netlify.app` con il nuovo indirizzo in: `index.html` (canonical, og:url, og:image, JSON-LD url/image), `robots.txt`, `sitemap.xml` → `grep -rn "ic-website-2026.netlify.app" .`
3. Aprire ai motori di ricerca: togliere `<meta name="robots" content="noindex">` da `index.html` (lasciarlo in privacy e 404) e la riga `X-Robots-Tag` in `netlify.toml`
4. Commit, push (pubblica), poi Google Search Console: aggiungere il dominio e inviare `sitemap.xml`

## Feedback di Ivonne (16/12/2026)
- **Menu**: Home | Approccio | About | Portfolio in alto a destra (stessa riga del logo, stesso colore), link alle sezioni (`#top`, `#approccio`, `#about`, `#progetti` = colonna portfolio, con `scroll-margin-top` di due moduli). Sotto 768px hamburger che apre `#menu-mobile`: pannello a tutto schermo, fondo `--palette-cursor`, testo nero, voci in `.h2`, "chiudi" ed Esc, Lenis fermo mentre è aperto (js/main.js). Privacy e 404: solo "Home" a destra, niente hamburger
- About: testo nuovo (dal PDF di Ivonne); Alcalá Oliva: "Identità visiva e packaging per i mercati internazionali" al posto di "Brand design"
- CV: "Ivonne Conzatti + Luciano Barberi" in piccolo (`.cv-names`); awards: premio e istituzione di nuovo in riga col concorso (a capo naturali, senza vedove); clienti: luogo mai spezzato (`.clients-list`); insegnamento: aggiunto A.A. 2026/2027, Accademia di Belle Arti statale di Verona
- Valori: gli a capo restano automatici (dipendono dalla larghezza dello schermo)
- **Niente vedove** (js/main.js, in cima): in `main`, l'ultima parola di ogni paragrafo, voce o titolo (e di ogni riga chiusa da `<br>`) è legata alla precedente con uno spazio non divisibile: a capo vanno sempre almeno due parole. Esclusa la hero. Vale anche per i testi aggiunti in futuro, senza fare nulla
- **Scorrimento orizzontale su mobile**: lo causava il pulsante "www.barbericonzatti.design", più largo della colonna sui telefoni stretti. Ora `.button` ha `max-width: 100%` e sotto 768px il testo scala (`min(--fs-body-lg, 5.2vw)`)
- **Footer su mobile più compatto**: i contatti non si agganciano ai moduli (`snapLayout`, il quadrettato lì non si vede), due celle tra un contatto e l'altro, meno spazio sotto, copyright su una riga sua
- **Hero su mobile**: testo un modulo (un quadrotto) più in basso rispetto al centro (`--snap-shift: 1` sotto 768px)
- **About / portfolio**: il primo progetto non si aggancia al modulo (`snapLayout` lo salta), così parte sulla stessa riga del testo about in corsivo; stessa distanza dal titoletto in tutte le larghezze
- **Footer desktop**: privacy e copyright allineati al margine destro, sotto i social (`justify-self: end`)
- **Header senza negativo**: tolto `mix-blend-mode: difference`; logo, menu e hamburger prendono `--color-text-primary` del theme della sezione sotto l'header (`data-theme` impostato da js/main.js, regole in base.css accanto ai `.theme-*`), con la stessa dissolvenza dello sfondo. Sulle sezioni che sfumano e sulle foto vale il Mode del body
- **Navigazione su mobile**: una cella più in alto (header e pannello senza padding sopra); linee del burger alte quanto le maiuscole del logo (dalla loro sommità alla linea di base)

## Ultime sistemazioni prima della consegna (17/12/2026)
- **Approccio centrato su desktop**: ogni titolo è centrato sul suo testo (stessa distanza dal bordo prima della prima lettera e dopo la riga più lunga). `centerApproach` in js/main.js misura le righe e imposta `--ap-left` / `--ap-right`; titoletto e paragrafo partono (a destra: finiscono) dove il titolo. Si ricalcola al caricamento, con i font e a fine ridimensionamento. Cambiando i testi dei titoli il centraggio segue da solo
- **Valori sempre su bianco**: `data-bg="solid"` (come About e CV), niente dissolvenza dal nero né attesa per il contenuto; padding sopra e sotto due moduli invece di tre da tablet in su
- **Slider**: alto l'80% dello schermo (`round(nearest, 80svh, var(--u))`)
- **Valori più stretti e centrati su desktop**: blocco largo 10 moduli (5 termine + 5 descrizione, 720px), centrato. La descrizione sta sulla stessa linea di base del suo termine quando sono affiancati (`snapLayout`); i testi a meno di mezza cella di distanza contano come la stessa riga, da sinistra a destra (prima la descrizione poteva agganciarsi prima del termine e finire una linea più in alto, es. tablet 768)
