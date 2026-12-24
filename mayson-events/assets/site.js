(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rustig = matchMedia('(prefers-reduced-motion: reduce)');
  const bewaar = {
    lees(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
    zet(k, v) { try { sessionStorage.setItem(k, v); } catch { /* privémodus */ } },
  };

  const LAMPEN = {
    bruiloft: '#8fb0ff', verloving: '#ffe3a8', kinderfeest: '#ff5a4f',
    babyshower: '#ff62d6', verjaardag: '#b57bff', bedrijfsfeest: '#ffc83d',
  };
  const zetLamp = (feest) => {
    if (!LAMPEN[feest]) return;
    document.documentElement.style.setProperty('--lamp', LAMPEN[feest]);
    bewaar.zet('feest', feest);
  };

  /* ---- Netlify-label ----
     Onthoud of het er staat, zodat de kop bij een volgende pagina niet verspringt */
  const label = (aan) => {
    document.documentElement.classList.toggle('label', aan);
    bewaar.zet('label', aan ? '1' : '');
  };
  const kijkLabel = () => { if ($('#nl-badge-frame')) { label(true); zoekLabel.disconnect(); } };
  const zoekLabel = new MutationObserver(kijkLabel);
  zoekLabel.observe(document.documentElement, { childList: true, subtree: true });
  kijkLabel(); // het label kan er al staan voordat dit script draait
  addEventListener('load', () => setTimeout(() => {
    zoekLabel.disconnect();
    label(!!$('#nl-badge-frame'));
  }, 6000));

  /* ---- Menu en balk ---- */
  const balk = $('.balk'), nav = $('.nav'), menuknop = $('.menuknop');
  const smal = matchMedia('(max-width: 1080px)');
  const menu = (open) => {
    nav.classList.toggle('open', open);
    menuknop.setAttribute('aria-expanded', open);
    menuknop.textContent = open ? 'Sluiten' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
    $$('main, .voet, .app').forEach((e) => { e.inert = open; });
  };
  menuknop.addEventListener('click', () => menu(!nav.classList.contains('open')));
  /* Na een keuze blijft het menu gewoon open tot de nieuwe pagina er is. Zou het
     dichtschuiven, dan bevriest de telefoon het beeld halverwege die beweging. */
  nav.addEventListener('click', (e) => {
    const link = e.target.closest('.nav > a');
    if (!link || !smal.matches || e.ctrlKey || e.metaKey || e.shiftKey) return;
    $$('a', nav).forEach((a) => a.classList.toggle('gekozen', a === link));
    nav.classList.add('kiest');
  });
  /* Terug met de terugknop: de pagina komt uit het geheugen, dus menu meteen dicht */
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    nav.classList.remove('kiest');
    $$('.gekozen', nav).forEach((a) => a.classList.remove('gekozen'));
    if (!nav.classList.contains('open')) return;
    nav.style.transition = 'none';
    menu(false);
    nav.getBoundingClientRect();
    nav.style.transition = '';
  });
  smal.addEventListener('change', () => menu(false));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); menuknop.focus(); }
  });

  /* ---- Podium: de foto's schuiven als één strook ----
     Elke foto in `strook` heeft een plek (heel getal). `cam` is waar we kijken en
     beweegt als een veer naar `doel`. Een nieuwe keuze verlegt alleen het doel,
     dus ook halverwege een beweging loopt alles zonder sprong door. */
  const podium = $('.podium');
  const delen = $$('.deel');
  const vak = $('.podium__beeld');
  const VOLGORDE = Object.keys(LAMPEN);
  const VEER = 11.5;
  const fotos = new Map(vak ? $$('img', vak).map((i) => [i.dataset.feest, i]) : []);
  let strook = new Map([['bruiloft', 0]]);
  let gekozen = 'bruiloft'; // laatste keuze
  let huidig = 'bruiloft'; // foto waar de strook naartoe beweegt
  let cam = 0, doel = 0, snelheid = 0, klok = 0, beurt = 0;

  const tekenStrook = () => fotos.forEach((img, feest) => {
    const plek = strook.get(feest);
    const aan = plek !== undefined && Math.abs(plek - cam) < 1.5;
    img.classList.toggle('aan', aan);
    if (!aan) return;
    img.style.setProperty('--x', (plek - cam).toFixed(5));
    img.style.zIndex = plek + 10;
  });
  const rust = () => {
    klok = cam = doel = snelheid = 0;
    strook = new Map([[huidig, 0]]);
    tekenStrook();
  };
  const stap = (nu) => {
    if (!klok) return;
    const dt = Math.min(.05, Math.max(0, (nu - klok) / 1000));
    klok = nu;
    const af = cam - doel, t = (snelheid + VEER * af) * dt, demping = Math.exp(-VEER * dt);
    cam = doel + (af + t) * demping;
    snelheid = (snelheid - VEER * t) * demping;
    // Nooit voorbij de laatste foto, anders wordt de achtergrond zichtbaar
    const plekken = [...strook.values()], min = Math.min(...plekken), max = Math.max(...plekken);
    if (cam < min || cam > max) { cam = Math.min(max, Math.max(min, cam)); snelheid = 0; }
    if (Math.abs(cam - doel) < .0006 && Math.abs(snelheid) < .01) { rust(); return; }
    tekenStrook();
    requestAnimationFrame(stap);
  };
  const beweeg = () => {
    if (klok) return;
    klok = performance.now();
    requestAnimationFrame(stap);
  };
  const schuifNaar = (feest) => {
    const vooruit = VOLGORDE.indexOf(feest) > VOLGORDE.indexOf(huidig);
    const inBeeld = new Map([...strook].filter(([, plek]) => Math.abs(plek - cam) < 1));
    // Leg de foto direct naast wat nu in beeld is; foto's daar voorbij vervallen
    if (!inBeeld.has(feest)) inBeeld.set(feest, vooruit ? Math.ceil(cam) + 1 : Math.floor(cam) - 1);
    strook = inBeeld;
    doel = strook.get(feest);
    huidig = feest;
    beweeg();
  };

  const schuifIn = (el, kant, afstand, opties = {}) => {
    if (rustig.matches) return;
    el.beweging?.cancel();
    el.beweging = el.animate(
      [{ transform: `translateX(${kant * afstand}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards', ...opties },
    );
  };

  const vouwOpen = (feest, kant = 0) => delen.forEach((d) => {
    const open = d.dataset.feest === feest, info = $('.deel__info', d), img = $('img', d);
    d.classList.toggle('open', open);
    $('.deel__knop', d).setAttribute('aria-expanded', open);
    if (!open) info.beweging?.cancel();
    if (!open || !kant || rustig.matches) return;
    schuifIn(info, kant, 56, { delay: 300, duration: 700 });
    // Iets vergroot, zodat de foto tijdens het schuiven het vak blijft vullen
    img.beweging?.cancel();
    img.beweging = img.animate(
      [{ transform: `translateX(${kant * 7}%) scale(1.15)` }, { transform: 'none' }],
      { duration: 1000, easing: 'cubic-bezier(.16,1,.3,1)' },
    );
  });

  async function kies(feest, direct = false) {
    const radio = podium && $(`input[value="${feest}"]`, podium);
    if (!radio) return;
    const mijn = ++beurt;
    const kant = direct ? 0 : Math.sign(VOLGORDE.indexOf(feest) - VOLGORDE.indexOf(gekozen));
    gekozen = feest;
    radio.checked = true;
    zetLamp(feest);
    vouwOpen(feest, kant);
    const regel = $('.podium__regel'), label = $('.podium__label');
    regel.textContent = radio.dataset.regel;
    label.textContent = radio.dataset.knop;
    $('.podium__knop').href = `offerte-aanvragen/?feest=${feest}`;
    if (kant) {
      podium.classList.remove('intro');
      schuifIn(regel, kant, 44);
      schuifIn(label, kant, 30);
    }

    const img = fotos.get(feest);
    img.loading = 'eager';
    try { await img.decode(); } catch { /* toon de foto zodra hij er is */ }
    if (mijn !== beurt || feest === huidig) return;
    if (direct || rustig.matches) { huidig = feest; rust(); } else schuifNaar(feest);
  }

  /* ---- Vegen over de foto ---- */
  if (vak) {
    let veeg = null;
    const buur = (kant) => {
      const feest = VOLGORDE[VOLGORDE.indexOf(gekozen) + kant];
      return feest && fotos.get(feest).naturalWidth ? feest : null;
    };
    vak.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' || !e.isPrimary) return;
      veeg = { id: e.pointerId, x: e.clientX, dx: 0, v: 0, t: e.timeStamp, volgt: false };
    });
    vak.addEventListener('pointermove', (e) => {
      if (!veeg || e.pointerId !== veeg.id) return;
      const dx = e.clientX - veeg.x, dt = Math.max(1, e.timeStamp - veeg.t);
      veeg.v = .6 * ((dx - veeg.dx) / dt) + .4 * veeg.v;
      veeg.dx = dx;
      veeg.t = e.timeStamp;
      if (!veeg.volgt) {
        // Loopt er nog een beweging, dan telt alleen de veegrichting bij het loslaten
        if (Math.abs(dx) < 8 || klok || gekozen !== huidig || rustig.matches) return;
        podium.classList.remove('intro');
        veeg.volgt = true;
        veeg.x = e.clientX;
        veeg.dx = 0;
        vak.setPointerCapture(e.pointerId);
        for (const kant of [-1, 1]) if (buur(kant)) strook.set(buur(kant), kant);
      }
      const plekken = [...strook.values()];
      cam = Math.min(Math.max(...plekken), Math.max(Math.min(...plekken), -veeg.dx / vak.clientWidth));
      tekenStrook();
    });
    const los = (e) => {
      if (!veeg || e.pointerId !== veeg.id) return;
      const { dx, v, volgt } = veeg;
      veeg = null;
      const ver = Math.abs(dx) > vak.clientWidth * .22;
      const snel = Math.abs(v) > .35 && Math.abs(dx) > 16;
      const terug = Math.abs(v) > .2 && Math.sign(v) !== Math.sign(dx);
      if (volgt) {
        snelheid = -v * 1000 / vak.clientWidth;
        beweeg();
      }
      const naar = e.type === 'pointerup' && (ver || snel) && !terug && buur(-Math.sign(dx));
      if (naar) kies(naar);
    };
    vak.addEventListener('pointerup', los);
    vak.addEventListener('pointercancel', los);
  }

  const bekend = bewaar.lees('feest');
  if (podium) {
    podium.addEventListener('change', (e) => kies(e.target.value));
    if (bekend && LAMPEN[bekend]) kies(bekend, true); else vouwOpen('bruiloft');
    if (!bewaar.lees('intro')) { podium.classList.add('intro'); bewaar.zet('intro', '1'); }
    // De andere foto's alvast klaarzetten, zodat wisselen direct werkt
    addEventListener('load', () => $$('.podium__beeld img').forEach((i) => { i.loading = 'eager'; }));
  } else if (bekend) zetLamp(bekend);

  delen.forEach((d) => $('.deel__knop', d).addEventListener('click', () => {
    kies(d.dataset.feest);
    // De knop verdwijnt; zet toetsenbordgebruikers bij de inhoud
    $('.deel__info h3', d).focus({ preventScroll: true });
  }));

  /* ---- Lampen die aangaan bij het scrollen ---- */
  const kijk = new IntersectionObserver((r) => r.forEach((x) => {
    if (x.isIntersecting) { x.target.classList.remove('wacht'); kijk.unobserve(x.target); }
  }), { threshold: .3 });
  $$('[data-licht]').forEach((e) => { e.classList.add('wacht'); kijk.observe(e); });

  const foto = $('.opent');
  let gepland = false;
  const teken = () => {
    gepland = false;
    balk.classList.toggle('vast', scrollY > 40);
    if (!foto) return;
    const v = foto.getBoundingClientRect();
    const p = rustig.matches ? 1 : Math.min(1, Math.max(0, (innerHeight - v.top) / (innerHeight * .6)));
    foto.style.setProperty('--p', p.toFixed(4));
  };
  const plan = () => { if (!gepland) { gepland = true; requestAnimationFrame(teken); } };
  addEventListener('scroll', plan, { passive: true });
  addEventListener('resize', plan);
  teken();

  /* ---- Offerte in stappen ---- */
  const form = $('.offerteform');
  if (form) {
    const bladen = $$('.blad', form), stappen = $$('.voortgang li', form);
    const overzicht = $('.overzicht'), overzichtFoto = $('img', overzicht);
    let nu = 0;
    const toon = (n, focus = true) => {
      nu = n;
      overzicht.classList.toggle('klaar', n === bladen.length - 1);
      bladen.forEach((b, i) => { b.hidden = i !== n; });
      stappen.forEach((s, i) => {
        s.classList.toggle('aan', i <= n);
        if (i === n) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current');
      });
      if (focus) {
        $('h2', bladen[n]).focus({ preventScroll: true });
        scrollTo({ top: form.getBoundingClientRect().top + scrollY - 120 });
      }
    };
    const klopt = (b) => {
      const fout = $$('input, select, textarea', b).find((v) => !v.checkValidity());
      if (fout) fout.reportValidity();
      return !fout;
    };
    form.addEventListener('click', (e) => {
      if (e.target.closest('[data-verder]') && klopt(bladen[nu])) toon(nu + 1);
      if (e.target.closest('[data-terug]')) toon(nu - 1);
    });
    form.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || !e.target.matches('input') || nu === bladen.length - 1) return;
      e.preventDefault();
      if (klopt(bladen[nu])) toon(nu + 1);
    });

    const anders = $('#anders');
    const soort = () => {
      const w = $('input[name="evenement"]:checked', form);
      anders.hidden = w?.value !== 'Anders';
      $('input', anders).required = !anders.hidden;
      if (w?.dataset.feest) zetLamp(w.dataset.feest);
    };
    const alcohol = () => {
      if ($('input[name="alcohol"]:checked', form)?.value === 'Ja') $('input[value="Beveiliging"]', form).checked = true;
    };
    form.addEventListener('change', (e) => {
      if (e.target.name === 'evenement') soort();
      if (e.target.name === 'alcohol' || e.target.value === 'Beveiliging') alcohol();
    });

    /* Overzicht naast het formulier: leest mee met wat er is ingevuld */
    const gekozenIn = (naam) => $$(`input[name="${naam}"]:checked`, form).map((i) => i.value).join(', ');
    const leesMee = () => {
      const w = $('input[name="evenement"]:checked', form);
      const dag = form.datum.value && new Date(`${form.datum.value}T12:00`);
      const pakketKeuze = form.pakket.selectedIndex ? form.pakket.value : '';
      const regels = [
        ['Feest', w?.value === 'Anders' ? $('input', anders).value || 'Anders' : w?.value],
        ['Datum', dag && !Number.isNaN(+dag) && dag.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })],
        ['Gasten', form.gasten.value],
        ['Tijd', form.tijden.value],
        ['Op- en afbouw', gekozenIn('opbouw-afbouw')],
        ['Pakket', pakketKeuze],
        ['Alcohol', gekozenIn('alcohol')],
        ["Extra's", [gekozenIn('opties[]'), gekozenIn('live-entertainment[]')].filter(Boolean).join(', ')],
      ].filter(([, v]) => v);
      $('dl', overzicht).replaceChildren(...regels.map(([k, v]) => {
        const rij = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
        dt.textContent = k; dd.textContent = v; rij.append(dt, dd);
        return rij;
      }));
      $('.overzicht__leeg', overzicht).hidden = regels.length > 0;
      const naam = w?.dataset.foto ? `${w.dataset.foto}-720` : 'zaal-breed';
      if (!overzichtFoto.src.endsWith(`/${naam}.webp`)) overzichtFoto.src = `../assets/img/${naam}.webp`;
    };
    form.addEventListener('input', leesMee);
    form.addEventListener('change', leesMee);

    const vraag = new URLSearchParams(location.search);
    const feest = vraag.get('feest'), pakket = vraag.get('pakket');
    const keuze = LAMPEN[feest] && $(`input[data-feest="${feest}"]`, form);
    if (keuze) keuze.checked = true;
    if (pakket) {
      const optie = [...form.pakket.options].find((o) => o.dataset.pakket === pakket);
      if (optie) optie.selected = true;
    }
    const d = new Date();
    form.datum.min = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    soort();
    leesMee();
    toon(0, false);
  }

  /* ---- Versturen via Netlify Forms ---- */
  $$('form[data-netlify]').forEach((f) => f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const knop = $('[type="submit"]', f), melding = $('.melding', f), tekst = knop.textContent;
    knop.disabled = true; knop.textContent = 'Bezig met versturen';
    melding.hidden = true;
    try {
      const r = await fetch(location.pathname, {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(f)).toString(),
      });
      if (!r.ok) throw new Error(r.status);
      location.href = f.getAttribute('action');
    } catch {
      melding.hidden = false;
      knop.disabled = false; knop.textContent = tekst;
    }
  }));
})();
