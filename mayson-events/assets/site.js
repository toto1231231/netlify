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
  nav.addEventListener('click', (e) => { if (e.target.closest('a') && smal.matches) menu(false); });
  smal.addEventListener('change', () => menu(false));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); menuknop.focus(); }
  });

  /* ---- Podium: licht uit, licht aan ---- */
  const podium = $('.podium');
  const delen = $$('.deel');
  let beurt = 0;

  const vouwOpen = (feest) => delen.forEach((d) => {
    const open = d.dataset.feest === feest;
    d.classList.toggle('open', open);
    $('.deel__knop', d).setAttribute('aria-expanded', open);
  });

  async function kies(feest, direct = false) {
    const radio = podium && $(`input[value="${feest}"]`, podium);
    if (!radio) return;
    const mijn = ++beurt;
    radio.checked = true;
    zetLamp(feest);
    vouwOpen(feest);
    $('.podium__regel').textContent = radio.dataset.regel;
    const knop = $('.podium__knop');
    knop.textContent = radio.dataset.knop;
    knop.href = `offerte-aanvragen/?feest=${feest}`;

    const oud = $('.podium__beeld img.aan');
    const nieuw = $(`.podium__beeld img[data-feest="${feest}"]`);
    if (oud === nieuw) return;
    nieuw.loading = 'eager';
    try { await nieuw.decode(); } catch { /* toon de foto zodra hij er is */ }
    if (mijn !== beurt) return;

    $$('.podium__beeld img').forEach((i) => { i.style.zIndex = ''; i.getAnimations().forEach((a) => a.cancel()); });
    const vorige = $('.podium__beeld img.aan');
    nieuw.classList.add('aan');
    nieuw.style.zIndex = 1;
    const klaar = () => $$('.podium__beeld img').forEach((i) => i.classList.toggle('aan', i === nieuw));
    if (direct || rustig.matches) return klaar();

    vorige?.animate([{ filter: 'none' }, { filter: 'brightness(.08)' }], { duration: 220, fill: 'forwards' });
    const val = nieuw.animate([
      { clipPath: 'polygon(42% 0, 58% 0, 58% 0, 42% 0)', filter: 'brightness(2.4)' },
      { clipPath: 'polygon(28% 0, 72% 0, 104% 100%, -4% 100%)', filter: 'brightness(1.5)', offset: .5 },
      { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', filter: 'brightness(1)' },
    ], { duration: 1050, delay: 160, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'backwards' });
    val.finished.then(() => {
      if (mijn !== beurt) return;
      klaar();
      vorige?.getAnimations().forEach((a) => a.cancel());
    }).catch(() => {});
  }

  const bekend = bewaar.lees('feest');
  if (podium) {
    podium.addEventListener('change', (e) => {
      podium.classList.remove('intro');
      kies(e.target.value);
    });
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
    const p = rustig.matches ? 1 : Math.min(1, Math.max(0, (innerHeight - v.top) / (innerHeight * .85)));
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
    let nu = 0;
    const toon = (n, focus = true) => {
      nu = n;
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
