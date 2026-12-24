// Bouwt alle pagina's van mayson-events/. Gebruik: node mayson-events-bron/build.mjs
// Teksten aanpassen? Doe dat hier en draai het script opnieuw.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const UIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'mayson-events');
// Map waarin de site staat: leeg op een eigen (sub)domein, '/map' als hij in een submap staat.
const BASIS = '';
const DOMEIN = 'https://mayson-events.nl';

const TEL = '+31 6 87344291', TELLINK = 'tel:+31687344291', MAIL = 'info@mayson.events';
const WA = 'https://wa.me/31687344291?text=' + encodeURIComponent('Hallo Mayson Events, ik heb een vraag over het huren van de zaal.');
const INSTA = 'https://www.instagram.com/mayson.events/', TIKTOK = 'https://www.tiktok.com/@mayson.events';

// Alle foto's: [breedte, hoogte, beschrijving]. Van elke foto staat er ook een -720.webp voor telefoons.
const FOTOS = {
  zilver: [1440, 1440, 'De zaal gedekt voor een bruiloft, met witte bloemen, ronde tafels en lichtblauwe strikken'],
  bride: [1440, 1920, 'De zaal met gouden en witte ballonnen, bloemblaadjes en lichtletters met het woord bride'],
  bar: [1242, 1242, 'De zwarte bar met gouden ledlicht, champagneglazen en zwart met gouden ballonnen'],
  baby: [1440, 1920, 'De zaal in zachtroze voor een babyshower, met roze ledpanelen, bloemen en een zoete tafel'],
  goud: [1440, 1400, 'Verjaardagsdiner aan een lange tafel met kaarsen, voor een gouden gordijn en ballonnen'],
  roze: [976, 976, 'Lange tafels met roze stoelen, kandelaars en een ballonnenslinger'],
  spiderman: [1080, 1080, 'Kinderfeest met een Spider-Man-achterwand, een boog van rode en blauwe ballonnen en een lichtgevend cijfer drie'],
  v35: [1440, 1800, 'Lichtgevend cijfer 35 naast een verjaardagstaart, in roze en paars licht'],
  rood: [1080, 1350, 'Lange gedekte tafels met kaarsen, de hele zaal in rood licht'],
  paars: [1080, 1350, 'Ronde gedekte tafels en een ballonnenwand, de hele zaal in paars licht'],
  langetafel: [1440, 1800, 'Lange witte tafel met witte stoelen bij de ramen, gedekt voor een diner'],
  beer: [1080, 1350, 'Grote knuffelbeer voor een boog van beige ballonnen en droogbloemen'],
  entree: [1440, 1800, 'De entree met rode loper, gouden paaltjes en de letters Mayson Events op de muur'],
  schilderen: [1440, 1800, 'Tafel met schildersezels en roze stoelen, klaar voor een kinderfeest'],
  catering: [1440, 1800, 'Warmhoudschalen op een wit gedekte buffettafel'],
  cocktails: [1440, 1800, 'Ronde toren met rode en oranje cocktails, munt en ananas'],
  fotobooth: [1440, 1800, 'Fotobooth met verlichte rand, op een rode loper tussen gouden paaltjes'],
  poffertjes: [1440, 1800, 'Bordjes poffertjes met poedersuiker'],
  vblauw: [1440, 1917, 'Donkerblauwe verjaardagsslinger boven twee taarten op witte zuilen'],
};

const FEESTEN = [
  { id: 'bruiloft', naam: 'Bruiloft', k: '#8fb0ff', foto: 'zilver', pos: '50% 60%', dpos: '50% 40%',
    regel: 'Jullie huwelijksfeest, van de eerste dans tot de laatste gast. Silver is er speciaal voor gemaakt.',
    knop: 'Offerte voor je bruiloft',
    tekst: 'Richt de zaal in zoals jullie dag eruit moet zien, van basisdecoratie tot een volledig thema. Het Silver Package is gemaakt voor bruiloften: 8 uur zaalhuur, 4 uur fotobooth en professionele begeleiding.',
    pakket: 'silver', plabel: 'Bekijk Silver Package' },
  { id: 'verloving', naam: 'Verloving', k: '#ffe3a8', foto: 'bride', pos: '50% 45%', dpos: '50% 60%',
    regel: 'Een ballonnenboog, een eigen banner en een welkomstbord met jullie namen.',
    knop: 'Offerte voor je verloving',
    tekst: 'Vier jullie ja-woord met beide families in één ruimte. In de Golden Experience zitten een luxe ballonnenboog, een gepersonaliseerde banner en een welkomstbord op maat, plus 2 uur extra om op te bouwen.',
    pakket: 'golden', plabel: 'Bekijk Golden Experience' },
  { id: 'kinderfeest', naam: 'Kinderfeest', k: '#ff5a4f', foto: 'spiderman', pos: '50% 100%', dpos: '50% 60%',
    regel: 'Candy Crew, schmink en een 360 booth. Jij geniet mee, wij ruimen op.',
    knop: 'Offerte voor je kinderfeest',
    tekst: 'Een verjaardag of schoolfeest waar jij niet de hele middag voor hoeft te rennen. De Kids Party Experience duurt 6 uur, inclusief schmink, Candy Crew, personeel en de eindschoonmaak.',
    pakket: 'kids', plabel: 'Bekijk Kids Party Experience' },
  { id: 'babyshower', naam: 'Babyshower', k: '#ff62d6', foto: 'beer', pos: '50% 72%', dpos: '46% 50%',
    regel: 'Zachte kleuren aan tafel en in het plafond, helemaal in jouw thema.',
    knop: 'Offerte voor je babyshower',
    tekst: 'Een lange tafel of juist losse zitjes: de opstelling kies je zelf. Meubilair, bar, keuken en ledverlichting zijn inbegrepen. Decoratie boek je erbij, van een basis tot een volledig thema.',
    pakket: '', plabel: 'Bekijk wat inbegrepen is' },
  { id: 'verjaardag', naam: 'Verjaardag', k: '#b57bff', foto: 'vblauw', breed: 'vblauw-breed', pos: '50% 0%', dpos: '50% 0%',
    regel: 'Diner, dansvloer of allebei, met de hele familie en al je vrienden.',
    knop: 'Offerte voor je verjaardag',
    tekst: 'Van een jubileum met de familie tot een feest tot laat. De Golden Experience geeft je 10 uur in de zaal, onbeperkt gebruik van de fotobooth en een dj die 2 tot 3 uur draait.',
    pakket: 'golden', plabel: 'Bekijk Golden Experience' },
  { id: 'bedrijfsfeest', naam: 'Bedrijfsfeest', k: '#ffc83d', foto: 'bar', pos: '55% 60%', dpos: '60% 50%',
    regel: 'Een borrel of personeelsfeest met een echte bar, statafels en begeleiding.',
    knop: 'Offerte voor je bedrijfsfeest',
    tekst: 'Een borrel, jubileum of personeelsfeest waarbij je collega\'s niet hoeven te sjouwen. In het Silver Package zitten 8 uur zaalhuur, 4 uur fotobooth, professionele begeleiding en de eindschoonmaak.',
    pakket: 'silver', plabel: 'Bekijk Silver Package' },
];

const PAKKETTEN = [
  { id: 'kids', naam: 'Kids Party Experience', uren: 6, tekst: 'Complete kinderexperience voor verjaardagen en schoolfeesten', kern: ['Candy Crew Food & Fun, met personeel', 'Professionele schminkservice', '360 Booth experience', 'Eindschoonmaak inbegrepen'],
    punten: ['Zaalhuur: 6 uur', 'Candy Crew Food & Fun', 'Professionele schminkservice', 'Personeel voor food & fun', '360 Booth experience', 'Luxe sfeerverlichting', 'Napoleonstoelen en tafels', 'Eindschoonmaak inbegrepen'] },
  { id: 'silver', naam: 'Silver Package', uren: 8, tekst: 'Luxe all-in package voor bruiloften en bedrijfsfeesten', kern: ['Fotobooth: 4 uur', 'Professionele begeleiding', 'Gepersonaliseerd Snapchat-filter', 'Eindschoonmaak inbegrepen'],
    punten: ['Zaalhuur: 8 uur', 'Fotobooth: 4 uur', 'Napoleonstoelen en tafels', 'Luxe sfeerverlichting', 'Gepersonaliseerd Snapchat-filter', 'Professionele begeleiding', 'Eindschoonmaak inbegrepen'] },
  { id: 'golden', naam: 'Golden Experience', uren: 10, tekst: 'Ultieme no-stress experience voor onvergetelijke momenten', kern: ['Fotobooth: onbeperkt gebruik', 'Dj-service (set van 2 tot 3 uur)', 'Luxe ballonnenboog en banner', 'Extra 2 uur opbouwtijd'],
    punten: ['Zaalhuur: 10 uur', 'Fotobooth: onbeperkt gebruik', 'Napoleonstoelen en tafels', 'Gepersonaliseerde banner', 'Luxe ballonnenboog', 'Dj-service (set van 2 tot 3 uur)', 'Luxe sfeerverlichting', 'Gepersonaliseerd Snapchat-filter', 'Welkomstbord op maat', 'Extra 2 uur opbouwtijd', 'Eindschoonmaak inbegrepen'] },
];

// \u00ad = plek waar een lang woord op telefoon mag afbreken
const VERGELIJK = [
  ['Zaalhuur', '6 uur', '8 uur', '10 uur'],
  ['Extra opbouw\u00adtijd', '', '', '2 uur'],
  ['Fotobooth', '', '4 uur', 'Onbe\u00adperkt'],
  ['360 Booth experience', 'Ja', '', ''],
  ['Napoleon\u00adstoelen en tafels', 'Ja', 'Ja', 'Ja'],
  ['Luxe sfeer\u00adverlichting', 'Ja', 'Ja', 'Ja'],
  ['Eind\u00adschoonmaak', 'Ja', 'Ja', 'Ja'],
  ['Candy Crew Food & Fun, met personeel', 'Ja', '', ''],
  ['Professio\u00adnele schmink\u00adservice', 'Ja', '', ''],
  ['Professio\u00adnele begeleiding', '', 'Ja', ''],
  ['Geperso\u00adnaliseerd Snapchat-filter', '', 'Ja', 'Ja'],
  ['Dj-service', '', '', 'Set van 2 tot 3 uur'],
  ['Luxe ballonnen\u00adboog', '', '', 'Ja'],
  ['Banner en welkomst\u00adbord op maat', '', '', 'Ja'],
];

const STAPPEN = [
  ['Offerte aanvragen', 'Je vult het formulier in en geeft jouw wensen door.'],
  ['Offerte en bespreking', 'We bellen je persoonlijk en/of sturen een offerte op maat.'],
  ['Contract en betaling', 'Na akkoord ontvang je het contract en betaal je de aanbetaling. Wij hanteren een borg.'],
  ['Boeking bevestigd', 'Na betaling staat jouw datum definitief vast.'],
];

const FAQ = [
  ['Wat is inbegrepen bij de zaalhuur?', 'Meubilair, bar, keukenvoorzieningen en luxe LED-verlichting.'],
  ['Hoeveel gasten kunnen er maximaal in de zaal?', 'De zaal is flexibel in te richten en geschikt voor groepen van 20 tot 150 personen, afhankelijk van de opstelling en het gekozen pakket.'],
  ['Mag ik eigen catering meenemen?', 'Ja, dit is mogelijk in overleg. Wij adviseren vaak onze partners voor catering, zodat alles soepel verloopt en je zorgeloos van je feest kunt genieten.'],
  ['Is de zaal toegankelijk voor iedereen?', 'De zaal bevindt zich op een verdieping die uitsluitend via de trap bereikbaar is.'],
  ['Is beveiliging verplicht?', 'Alleen wanneer er alcohol wordt geschonken.'],
  ['Kan ik extra uren bijboeken?', 'Ja, dit kan altijd in overleg.'],
  ['Is een geluidsinstallatie inbegrepen?', 'Nee, deze is optioneel.'],
  ['Hoe kan ik de zaal reserveren?', 'Je kunt eenvoudig een aanvraag doen via ons formulier of ons direct bellen. We reageren zo snel mogelijk om je reservering te bevestigen.'],
  ['Voor welke soorten feesten kan ik de zaal huren?', 'De zaal is geschikt voor verjaardagen, jubilea, borrels, babyshowers, bedrijfsfeesten en andere evenementen.'],
  ['Wat is inbegrepen bij de pakketten?', 'Afhankelijk van het gekozen pakket ontvang je zaalhuur, stoelen en tafels, sfeerverlichting, gebruik van de fotobooth en extra services zoals een dj, personeel of Candy Crew voor kids.'],
  ['Hoe lang kan ik de zaal huren?', 'Dit hangt af van het pakket: het Kids Party-pakket is 6 uur, het Silver-pakket 8 uur en het Golden-pakket 10 uur. Extra opbouwtijd is inbegrepen bij sommige pakketten.'],
  ['Vragen jullie een borg?', 'Ja. De borg dient als zekerheid dat de afspraken uit het contract en de geldende regels worden nageleefd. Na afloop inspecteren we de zaal. Is alles volgens afspraak verlopen, dan krijg je de borg binnen 1 tot 3 werkdagen terug.'],
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const volgIcoon = {
  Instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="16.9" cy="7.1" r=".6" fill="currentColor"/></svg>',
  TikTok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M13.5 3.5v11.6a3.9 3.9 0 1 1-3.9-3.9"/><path d="M13.5 3.5c.3 2.9 2.3 4.9 5.3 5.1"/></svg>',
};
const volg = () => [['Instagram', INSTA], ['TikTok', TIKTOK]].map(([n, u]) => `<a href="${u}">${volgIcoon[n]}<span>${n}</span></a>`).join('');
const waIcoon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 8.6c0 3.5 2.9 6.4 6.4 6.4l.8-1.7-2-1.1-1 .9a5 5 0 0 1-2.3-2.3l.9-1-1.1-2z"/></svg>';

const NAV = [['onze-zaal', 'Onze zaal'], ['pakketten', 'Pakketten'], ['services', 'Services'], ['onze-werkwijze', 'Werkwijze'], ['faq', 'FAQ'], ['contact', 'Contact']];

const foto = (r, naam, { sizes = '100vw', attrs = 'loading="lazy"' } = {}) => {
  const [w, h, alt] = FOTOS[naam];
  return `<img src="${r}assets/img/${naam}.webp" srcset="${r}assets/img/${naam}-720.webp 720w, ${r}assets/img/${naam}.webp ${w}w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" ${attrs}>`;
};

// Brede band van foto's met schuine naden, zoals de lampen in het plafond. lijst: [naam, uitsnede]
const band = (r, lijst) => `<div class="band">${lijst.map(([n, pos]) => foto(r, n, { sizes: '40vw', attrs: `loading="lazy" style="object-position:${pos}"` })).join('')}</div>`;

const vragenlijst = (lijst) => lijst.map(([v, a]) => `<details><summary>${v}</summary><p>${a}</p></details>`).join('\n');

const stappen = () => `<ol class="stappen" data-licht>
${STAPPEN.map(([t, p], i) => `<li class="stap" style="--i:${i}"><span class="stap__lamp"></span><h3>${t}</h3><p>${p}</p></li>`).join('\n')}
</ol>`;

const pakketten = (r, kort = false) => PAKKETTEN.map((p) => `<article class="pakket" id="${p.id}">
<div class="duur" data-licht><span class="duur__spoor"><span class="duur__buis" style="--uren:${p.uren}"></span></span><strong>${p.uren} uur</strong></div>
<div class="pakket__inhoud">
<div><h3>${p.naam}</h3><p class="zacht">${p.tekst}</p></div>
<ul class="punten">${(kort ? p.kern : p.punten).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
<div class="pakket__acties"><a class="knop" href="${r}offerte-aanvragen/?pakket=${p.id}">Offerte aanvragen<span class="verborgen"> voor ${p.naam}</span></a>${kort ? `<a href="${r}pakketten/#${p.id}">Alles in dit pakket<span class="verborgen">: ${p.naam}</span></a>` : ''}</div>
</div></article>`).join('\n');

const actie = (r) => `<section class="actie"><div class="binnen">
<h2>Tot 10% korting op alle pakketten</h2>
<div><p>Boek jouw feest deze maand en profiteer van tot 10% korting op elk pakket. De perfecte kans om jouw evenement compleet en voordelig te organiseren.</p>
<a class="knop knop--nacht" href="${r}offerte-aanvragen/">Offerte aanvragen</a>
<p class="klein">Bij actietarieven is geen restitutie mogelijk. <a href="${r}annuleringsvoorwaarden/">Lees de annuleringsvoorwaarden</a></p></div>
</div></section>`;

const slot = (r) => `<section class="slot vlak"><div class="binnen">
<div><h2>Vertel ons wat je gaat vieren</h2><p class="lees">Van sfeervolle zaal tot luxe decoratie en professionele begeleiding: wij maken jouw evenement helemaal compleet. Kies je feest en begin je aanvraag.</p></div>
<div><ul class="lampen__rij">${FEESTEN.map((f) => `<li><a class="lamp" style="--k:${f.k}" href="${r}offerte-aanvragen/?feest=${f.id}"><span class="lamp__paneel"></span><span class="lamp__naam">${f.naam}</span></a></li>`).join('')}</ul>
<p class="slot__bel">Liever eerst overleggen? Bel <a href="${TELLINK}">${TEL}</a> of <a href="${WA}">stuur een appje</a>.</p></div>
</div></section>`;

const melding = `<p class="melding" role="alert" hidden>Je bericht is niet verstuurd. Controleer je internetverbinding en probeer het opnieuw, of bel ${TEL}.</p>`;
const honing = '<p class="honing" aria-hidden="true"><label>Niet invullen <input name="bot-veld" tabindex="-1" autocomplete="off"></label></p>';

const voet = (r) => `<footer class="voet"><div class="binnen">
<div class="brief"><h2>Schrijf je in voor onze nieuwsbrief</h2>
<form name="nieuwsbrief" method="POST" action="${BASIS}/bedankt/?van=nieuwsbrief" data-netlify="true" netlify-honeypot="bot-veld">
<input type="hidden" name="form-name" value="nieuwsbrief">${honing}
<label class="veld" style="margin:0"><span>E-mailadres</span><input type="email" name="email" autocomplete="email" required></label>
<button class="knop" type="submit">Inschrijven</button>${melding}</form></div>
<div class="voet__rijen">
<div><img src="${r}assets/img/logo.webp" width="500" height="181" alt="Mayson Events" loading="lazy"><p>Feestzaal in Almere. Stijlvolle zaal, persoonlijke service en onvergetelijke evenementen.</p></div>
<div><h2>Contact</h2><ul><li><a href="${TELLINK}">${TEL}</a></li><li><a href="${WA}">WhatsApp</a></li><li><a href="mailto:${MAIL}">${MAIL}</a></li><li>Almere Poort, Nederland</li></ul></div>
<div><h2>Volg ons</h2><div class="volg">${volg()}</div></div>
<div><h2>Openingstijden</h2><p>Maandag tot en met zondag op afspraak</p></div>
<div><h2>Informatie</h2><ul><li><a href="${r}faq/">FAQ</a></li><li><a href="${r}privacyverklaring/">Privacyverklaring</a></li><li><a href="${r}algemene-voorwaarden/">Algemene voorwaarden</a></li><li><a href="${r}annuleringsvoorwaarden/">Annulerings&shy;voorwaarden</a></li></ul></div>
</div>
<p class="voet__onder"><span>© ${new Date().getFullYear()} Mayson Events</span></p>
</div></footer>`;

function pagina({ pad = '', titel, oms, body, ld, index = true }) {
  const r = pad ? '../' : '';
  const html = `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titel)}</title>
<meta name="description" content="${esc(oms)}">
${index ? `<link rel="canonical" href="${DOMEIN}/${pad ? pad + '/' : ''}">` : '<meta name="robots" content="noindex">'}
<meta property="og:title" content="${esc(titel)}">
<meta property="og:description" content="${esc(oms)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="nl_NL">
<meta property="og:image" content="${DOMEIN}/assets/img/deel.jpg">
<meta name="theme-color" content="#1a1811">
<link rel="icon" href="${r}assets/img/icoon.png">
<link rel="apple-touch-icon" href="${r}assets/img/apple-icoon.png">
<link rel="preload" href="${r}assets/fonts/tinos-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}assets/site.css">
<script>document.documentElement.classList.add('js');try{if(sessionStorage.getItem('label'))document.documentElement.classList.add('label')}catch{}</script>
<script src="${r}assets/site.js" defer></script>
${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ''}
</head>
<body>
<a class="skip" href="#inhoud">Naar de inhoud</a>
<header class="balk"><div class="binnen">
<a class="balk__logo" href="${r || './'}"><img src="${r}assets/img/logo.webp" width="500" height="181" alt="Mayson Events, naar home"></a>
<button class="menuknop" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
<nav class="nav" id="menu" aria-label="Hoofdmenu">
${NAV.map(([p, n]) => `<a href="${r}${p}/"${p === pad ? ' aria-current="page"' : ''}>${n}</a>`).join('\n')}
<a class="knop" href="${r}offerte-aanvragen/"${pad === 'offerte-aanvragen' ? ' aria-current="page"' : ''}>Offerte aanvragen</a>
<div class="volg nav__volg">${volg()}</div>
</nav>
<a class="balk__app" href="${WA}" aria-label="Stuur ons een WhatsApp-bericht" title="WhatsApp">${waIcoon}</a></div></header>
<main id="inhoud">
${body(r)}
</main>
${voet(r)}
<nav class="app" aria-label="Direct contact">${pad === 'offerte-aanvragen' ? '' : `<a class="knop offerte" href="${r}offerte-aanvragen/">Offerte aanvragen</a>`}<a class="knop whats" href="${WA}">${waIcoon}WhatsApp</a></nav>
</body>
</html>
`;
  const map = join(UIT, pad);
  mkdirSync(map, { recursive: true });
  writeFileSync(join(map, 'index.html'), html);
}

const kop = (r, { h1, p, knoppen = '', f, pos = '50% 50%' }) => `<section class="kop${f ? ' kop--foto' : ''}">
${f ? `<div class="kop__foto">${foto(r, f, { sizes: '(max-width: 820px) 100vw, 45vw', attrs: `fetchpriority="high" style="object-position:${pos}"` })}</div>` : ''}
<div class="binnen"><h1>${h1}</h1>${p ? `<p>${p}</p>` : ''}${knoppen ? `<div class="knoppen">${knoppen}</div>` : ''}</div></section>`;

/* ---------------- Home ---------------- */
const zaakLd = {
  '@context': 'https://schema.org', '@type': 'EventVenue', name: 'Mayson Events', url: DOMEIN + '/',
  description: 'Feestzaal in Almere Poort voor bruiloften, verlovingen, kinderfeesten, babyshowers, verjaardagen en bedrijfsfeesten.',
  telephone: '+31687344291', email: MAIL, maximumAttendeeCapacity: 150, image: DOMEIN + '/assets/img/deel.jpg',
  address: { '@type': 'PostalAddress', addressLocality: 'Almere', addressRegion: 'Flevoland', addressCountry: 'NL' },
  sameAs: [INSTA, TIKTOK],
};

pagina({
  titel: 'Feestzaal huren in Almere | Mayson Events',
  oms: 'Op zoek naar een stijlvolle feestzaal in Almere? Mayson Events verhuurt een zaal voor bruiloften, verjaardagen, kinderfeesten, babyshowers en bedrijfsfeesten, van 20 tot 150 gasten.',
  ld: zaakLd,
  body: (r) => `<section class="podium">
<div class="podium__beeld">
${FEESTEN.map((f, i) => `${f.breed ? `<picture><source media="(max-width: 820px)" srcset="assets/img/${f.breed}.webp">` : ''}<img${i ? '' : ' class="aan"'} data-feest="${f.id}" src="assets/img/${f.foto}.webp" srcset="assets/img/${f.foto}-720.webp 720w, assets/img/${f.foto}.webp ${FOTOS[f.foto][0]}w" sizes="(max-width: 820px) 100vw, 60vw" alt="${esc(FOTOS[f.foto][2])}" draggable="false" style="object-position:${f.pos}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>${f.breed ? '</picture>' : ''}`).join('\n')}
</div>
<div class="binnen podium__tekst">
<p class="welkom">Welkom bij Mayson Events</p>
<h1><span><i>Eén zaal,</i></span> <span><i>elk feest</i></span></h1>
<p class="podium__lead">Stijlvolle feestzaal in Almere Poort, voor 20 tot 150 gasten.</p>
<fieldset class="lampen"><legend>Wat ga je vieren?</legend><div class="lampen__rij">
${FEESTEN.map((f, i) => `<label class="lamp" style="--k:${f.k};--i:${i}"><input type="radio" name="feest" value="${f.id}"${i ? '' : ' checked'} data-regel="${esc(f.regel)}" data-knop="${esc(f.knop)}"><span class="lamp__paneel"></span><span class="lamp__naam">${f.naam}</span></label>`).join('\n')}
</div></fieldset>
<p class="podium__regel" aria-live="polite">${FEESTEN[0].regel}</p>
<div class="knoppen"><a class="knop podium__knop" href="offerte-aanvragen/?feest=bruiloft"><span class="podium__label">${FEESTEN[0].knop}</span></a><a class="knop knop--lijn" href="onze-zaal/">Bekijk de zaal</a></div>
</div></section>

<section class="volgstrook" aria-labelledby="volg-kop"><div class="binnen"><h2 id="volg-kop">Volg ons</h2><div class="volg">${volg()}</div></div></section>

<section class="licht"><div class="binnen belofte">
<p class="belofte__groot">In Almere Poort creëren we een stijlvolle en moderne setting voor jouw evenement. Met persoonlijke aandacht en flexibiliteit zorgen wij dat jouw feest precies wordt zoals jij het voor ogen hebt.</p>
<div><p>Met overzichtelijke pakketten en persoonlijke begeleiding ben je verzekerd van een geslaagd evenement zonder zorgen. Wij staan altijd klaar om je snel en professioneel te helpen.</p></div>
</div></section>

<section class="licht" style="padding-bottom:var(--ruim)" id="voor-wie"><div class="binnen">
<div class="wand-kop"><h2>Voor elk moment een andere zaal</h2><p class="lees">Dezelfde ruimte, steeds anders gedekt en verlicht. Kies jouw feest en zie wat erbij past.</p></div>
<div class="wand">
${FEESTEN.map((f, i) => `<article class="deel${i ? '' : ' open'}" data-feest="${f.id}" style="--k:${f.k}">
<img src="assets/img/d-${f.id}.webp" alt="" loading="lazy" style="object-position:${f.dpos}">
<button class="deel__knop" type="button" aria-expanded="${!i}"><span>${f.naam}</span></button>
<div class="deel__info"><h3 tabindex="-1">${f.naam}</h3><p>${f.tekst}</p><p><a href="${f.pakket ? `pakketten/#${f.pakket}` : 'services/'}">${f.plabel}</a></p><a class="knop knop--goud" href="offerte-aanvragen/?feest=${f.id}">${f.knop}</a></div>
</article>`).join('\n')}
</div></div></section>

<section class="licht" style="padding-bottom:var(--ruim)">
<div class="opent"><img src="assets/img/zaal-breed.webp" width="1440" height="1190" loading="lazy" alt="De hele zaal met roze ledpanelen in het plafond, witte stoelen en ramen rondom"></div>
<div class="binnen zaal"><div><h2>Kleur het licht, dek de tafels</h2>
<p style="margin-top:24px">Onze zaal in Almere Poort is modern, sfeervol en flexibel in te richten. Dankzij de luxe afwerking, sfeervolle verlichting en verschillende opstellingen is de zaal geschikt voor zowel kleine als grotere gezelschappen.</p>
<div class="knoppen"><a class="knop" href="onze-zaal/">Bekijk de zaal</a></div></div>
<dl class="lijst">
<div><dt>Meubilair</dt><dd>Napoleonstoelen, statafels, ronde en rechthoekige tafels</dd></div>
<div><dt>Bar en keuken</dt><dd>Met koelkast, airfryer en magnetron</dd></div>
<div><dt>Luxe ledverlichting</dt><dd>In de kleur van jouw feest</dd></div>
<div><dt>Airco en ventilatie</dt><dd>Efficiënte airco en betrouwbare ventilatie</dd></div>
</dl></div></section>
${band(r, [['rood', '45% 70%'], ['paars', '50% 60%'], ['zilver', '45% 50%']])}

<section class="vlak donker" id="pakketten"><div class="binnen">
<div class="pakketkop"><h2>Voor elk feest een passend pakket</h2><p class="zacht">Hoe langer de lamp, hoe langer je feest. Liever alleen de zaal? Dan kies je zelf <a href="services/">welke services</a> je toevoegt.</p></div>
${pakketten(r, true)}
</div></section>

${actie(r)}

<section class="vlak licht"><div class="binnen"><h2>Wat onze klanten zeggen</h2>
<div class="reviews">
<figure class="review review--groot"><blockquote>Wij hebben ons huwelijksfeest gevierd bij Mayson Events en alles was perfect! De zaal was prachtig ingericht en de service uitstekend.</blockquote><figcaption>Laura, Almere</figcaption></figure>
<figure class="review"><blockquote>Het Kids Party pakket was een groot succes. De kinderen hadden de tijd van hun leven met Candy Crew en schminkservice.</blockquote><figcaption>Sophie, Almere</figcaption></figure>
<figure class="review"><blockquote>Ons verjaardagsfeest was super gezellig! De DJ en fotobooth maakten het helemaal af. Echt een aanrader!</blockquote><figcaption>Kevin, Almere</figcaption></figure>
</div></div></section>

<section class="vlak donker"><div class="binnen"><h2>In vier stappen staat je datum vast</h2>${stappen()}</div></section>

<section class="vlak licht"><div class="binnen vragen">
<div class="vragen__kop"><h2>Goed om te weten</h2><div class="knoppen"><a class="knop knop--lijn" href="faq/">Alle vragen</a></div></div>
<div>${vragenlijst(FAQ.slice(0, 6))}</div></div></section>

${slot(r)}`,
});

/* ---------------- Onze zaal ---------------- */
pagina({
  pad: 'onze-zaal', titel: 'Onze feestzaal in Almere Poort | Mayson Events',
  oms: 'Een moderne feestzaal in Almere Poort voor 20 tot 150 personen, met bar, keuken, meubilair, ledverlichting en airco. Bekijk de zaal en vraag een offerte aan.',
  body: (r) => `${kop(r, { h1: 'Onze zaal', p: 'Modern, sfeervol en flexibel in te richten, voor 20 tot 150 personen in Almere Poort.', f: 'baby', pos: '50% 60%', knoppen: `<a class="knop" href="../offerte-aanvragen/">Offerte aanvragen</a><a class="knop knop--lijn" href="../contact/">Bezoek plannen</a>` })}
<section class="vlak licht"><div class="binnen tweeluik">
<div><h2>Altijd inbegrepen</h2><p class="lees">Dankzij de luxe afwerking, sfeervolle verlichting en verschillende opstellingsmogelijkheden is de zaal geschikt voor zowel kleine als grotere gezelschappen.</p>
<p class="letop" style="margin-top:28px"><strong>Let op:</strong> de zaal ligt op een verdieping die uitsluitend via de trap bereikbaar is.</p></div>
<dl class="lijst">
<div><dt>Meubilair</dt><dd>Napoleonstoelen, statafels, ronde tafels en rechthoekige tafels</dd></div>
<div><dt>Bar</dt><dd>Een vaste bar in de zaal</dd></div>
<div><dt>Keuken</dt><dd>Koelkast, airfryer en magnetron</dd></div>
<div><dt>Ledverlichting</dt><dd>Luxe verlichting voor de juiste sfeer</dd></div>
<div><dt>Airco en ventilatie</dt><dd>Efficiënte airco en betrouwbare ventilatie</dd></div>
</dl></div>
<div class="binnen" style="margin-top:28px"><p class="lees">Ook in huis: een mobiele, professionele dj-booth voor elk evenement. Geef in je aanvraag aan of je die wilt gebruiken.</p></div></section>
<section class="licht" style="padding-bottom:var(--ruim)"><div class="binnen"><h2 style="margin-bottom:40px">Zo zag de zaal er al uit</h2><div class="fotos">
${['bride', 'bar', 'roze', 'zilver', 'spiderman', 'goud', 'rood', 'langetafel', 'paars', 'beer', 'entree', 'schilderen'].map((n) => foto(r, n, { sizes: '(max-width: 560px) 100vw, 58vw' })).join('\n')}
</div></div></section>
${slot(r)}`,
});

/* ---------------- Pakketten ---------------- */
const cel = (x) => (x ? `<td><span class="sein aan"></span>${x}</td>` : '<td><span class="sein"></span><span class="verborgen">Niet inbegrepen</span></td>');
pagina({
  pad: 'pakketten', titel: 'Feestpakketten in Almere: Kids, Silver en Golden | Mayson Events',
  oms: 'Vergelijk de feestpakketten van Mayson Events in Almere: Kids Party Experience, Silver Package en Golden Experience. Compleet verzorgd, van 6 tot 10 uur.',
  body: (r) => `${kop(r, { h1: 'Pakketten', p: 'Compleet verzorgd voor elk type feest. Hoe langer de lamp, hoe langer je de zaal hebt.' })}
<section class="donker aansluitend"><div class="binnen"><h2 class="verborgen">De drie pakketten</h2>${pakketten(r)}</div></section>
${band(r, [['spiderman', '50% 60%'], ['langetafel', '50% 55%'], ['v35', '50% 30%']])}
<section class="vlak licht"><div class="binnen"><h2 id="vergelijk">Naast elkaar gelegd</h2><div class="tabel" tabindex="0" role="region" aria-labelledby="vergelijk"><table aria-labelledby="vergelijk">
<thead><tr><th scope="col"><span class="verborgen">Onderdeel</span></th>${['Kids Party', 'Silver', 'Golden'].map((n) => `<th scope="col">${n}</th>`).join('')}</tr></thead>
<tbody>${VERGELIJK.map(([n, ...c]) => `<tr><th scope="row">${esc(n)}</th>${c.map(cel).join('')}</tr>`).join('\n')}</tbody></table></div></div></section>
${actie(r)}
${slot(r)}`,
});

/* ---------------- Services ---------------- */
pagina({
  pad: 'services', titel: 'Services bij je feestzaal in Almere | Mayson Events',
  oms: 'Bepaal zelf welke extra\'s je toevoegt aan je zaalhuur in Almere: catering, dj-booth, fotobooth, 360° booth, fotograaf, decoratie, entertainment en beveiliging.',
  body: (r) => `${kop(r, { h1: 'Services', p: 'Je bepaalt volledig zelf welke extra\'s je wilt toevoegen. De basis is altijd inbegrepen.', f: 'bar', pos: '55% 60%' })}
<section class="vlak vlak--kort licht"><div class="binnen"><h2>Inbegrepen services</h2>
<ul class="punten punten--rij"><li>Keuken</li><li>Bar</li><li>Meubilair</li><li>Luxe LED-verlichting</li><li>Professionele begeleiding</li></ul></div></section>
<section class="vlak donker"><div class="binnen tweeluik"><div><h2>Optionele services</h2><p class="lees">Vink in je aanvraag aan wat je wilt, dan nemen we het mee in de offerte.</p>
<div class="knoppen" style="margin-top:28px"><a class="knop" href="../offerte-aanvragen/">Stel je aanvraag samen</a></div>
<div class="bijboeken">${[['catering', 'Catering'], ['cocktails', 'Cocktails'], ['fotobooth', 'Fotobooth'], ['poffertjes', 'Poffertjes']].map(([n, t]) => `<figure>${foto(r, n, { sizes: '(max-width: 820px) 46vw, 22vw' })}<figcaption>${t}</figcaption></figure>`).join('')}</div></div>
<dl class="lijst">
<div><dt>Geluidsinstallatie</dt><dd>Professionele speakers</dd></div>
<div><dt>Catering</dt><dd>Eigen catering is toegestaan in overleg, of via onze partners</dd></div>
<div><dt>Beveiliging</dt><dd>Optioneel, maar verplicht wanneer er alcohol wordt geschonken. Wij regelen dit professioneel en discreet.</dd></div>
<div><dt>Barbediening</dt><dd>Personeel achter de bar</dd></div>
<div><dt>Entertainment</dt><dd>Diverse mogelijkheden op aanvraag, zoals een live band, spelletjes voor kinderen of een mascotte</dd></div>
<div><dt>Booths</dt><dd>360° Booth, fotobooth en dj-booth</dd></div>
<div><dt>Fotograaf</dt><dd>Professionele fotograaf, optioneel bij te boeken</dd></div>
<div><dt>Decoratie</dt><dd>Basisdecoratie of volledige themadecoratie naar wens</dd></div>
</dl></div></section>
${slot(r)}`,
});

/* ---------------- Werkwijze ---------------- */
pagina({
  pad: 'onze-werkwijze', titel: 'Zo boek je onze feestzaal in Almere | Mayson Events',
  oms: 'In vier stappen boek je de feestzaal van Mayson Events in Almere: offerte aanvragen, bespreken, contract en aanbetaling, en je datum staat vast.',
  body: (r) => `${kop(r, { h1: 'Onze werkwijze', p: 'Van je eerste aanvraag tot een vaste datum, in vier stappen.' })}
<section class="donker aansluitend"><div class="binnen"><h2 class="verborgen">Stappenplan</h2>${stappen()}
<div class="knoppen" style="margin-top:56px"><a class="knop" href="../offerte-aanvragen/">Begin bij stap 1</a></div></div></section>
<section class="vlak licht"><div class="binnen vragen"><h2>Over geld en afspraken</h2><div>${vragenlijst([FAQ[11], FAQ[5], ['Kan ik mijn datum nog wijzigen?', 'Je mag eenmalig kosteloos de datum wijzigen, op basis van beschikbaarheid. Als de nieuwe datum niet beschikbaar is, gelden de <a href="../annuleringsvoorwaarden/">annuleringsvoorwaarden</a>.']])}</div></div></section>
${slot(r)}`,
});

/* ---------------- Offerte ---------------- */
const keuzes = (type, naam, lijst, verplicht) => `<div class="keuzes">${lijst.map((x) => {
  const [w, extra = ''] = Array.isArray(x) ? x : [x];
  return `<label class="keuze"><input type="${type}" name="${naam}" value="${esc(w)}"${verplicht ? ' required' : ''} ${extra}><span>${esc(w)}</span></label>`;
}).join('')}</div>`;
pagina({
  pad: 'offerte-aanvragen', titel: 'Offerte aanvragen voor je feestzaal in Almere | Mayson Events',
  oms: 'Vraag vrijblijvend een offerte aan voor de feestzaal van Mayson Events in Almere. We bellen je persoonlijk en/of sturen een offerte op maat.',
  body: () => `${kop('../', { h1: 'Offerte aanvragen', p: 'Vrijblijvend. We bellen je persoonlijk en/of sturen een offerte op maat.' })}
<section class="vlak vlak--kort licht"><div class="binnen aanvraag">
<form class="formulier offerteform" name="offerte" method="POST" action="${BASIS}/bedankt/" data-netlify="true" netlify-honeypot="bot-veld">
<input type="hidden" name="form-name" value="offerte">${honing}
<ol class="voortgang"><li>Je feest</li><li>Je wensen</li><li>Je gegevens</li></ol>

<div class="blad"><h2 tabindex="-1">Vertel over je feest</h2>
<fieldset><legend class="veldnaam">Soort evenement</legend>${keuzes('radio', 'evenement', [...FEESTEN.map((f) => [f.naam, `data-feest="${f.id}" data-foto="${f.foto}"`]), 'Anders'], true)}</fieldset>
<label class="veld" id="anders"><span>Wat ga je vieren?</span><input name="evenement-anders" maxlength="120"></label>
<div class="velden">
<label class="veld"><span>Datum</span><input type="date" name="datum" required></label>
<label class="veld"><span>Aantal gasten</span><input type="number" name="gasten" min="1" inputmode="numeric" required><small>De zaal is geschikt voor 20 tot 150 personen.</small></label>
</div>
<label class="veld"><span>Tijd van het evenement</span><input name="tijden" placeholder="Bijv. 19:00 - 01:00" required></label>
<fieldset><legend class="veldnaam">Tijd voor opbouw en afbouw</legend>${keuzes('radio', 'opbouw-afbouw', ['1 uur', '2 uur', '3 uur', '4 uur +'], true)}</fieldset>
<button class="knop stapknop" type="button" data-verder>Verder naar je wensen</button></div>

<div class="blad"><h2 tabindex="-1">Kies wat je nodig hebt</h2>
<label class="veld"><span>Pakket (optioneel)</span><select name="pakket"><option>Nog geen voorkeur</option><option>Alleen de zaal</option>${PAKKETTEN.map((p) => `<option data-pakket="${p.id}">${p.naam}</option>`).join('')}</select></label>
<fieldset><legend class="veldnaam">Ga je alcohol schenken?</legend>${keuzes('radio', 'alcohol', ['Ja', 'Nee'], true)}
<p class="hint" style="margin:-16px 0 28px">Beveiliging is alleen verplicht als je alcohol schenkt. Kies je ja, dan vinken we beveiliging voor je aan.</p></fieldset>
<fieldset><legend class="veldnaam">Extra's (optioneel)</legend>${keuzes('checkbox', 'opties[]', ['Geluidsinstallatie', 'Catering', 'Beveiliging', 'Barbediening', 'Entertainment', 'Fotograaf', 'Decoratie', '360° Booth', 'Fotobooth', 'DJ Booth'])}</fieldset>
<fieldset><legend class="veldnaam">Live entertainment (optioneel)</legend>${keuzes('checkbox', 'live-entertainment[]', ['Live band', 'Kids food fun', 'Kids entertainment spelletjes', 'Kids animatie / mascotte'])}</fieldset>
<div class="knoppen"><button class="knop stapknop" type="button" data-verder>Verder naar je gegevens</button><button class="knop knop--lijn stapknop" type="button" data-terug>Terug</button></div></div>

<div class="blad"><h2 tabindex="-1">Waar kunnen we je bereiken?</h2>
<label class="veld"><span>Naam</span><input name="naam" autocomplete="name" required></label>
<div class="velden">
<label class="veld"><span>Telefoonnummer</span><input type="tel" name="telefoon" autocomplete="tel" required></label>
<label class="veld"><span>E-mailadres</span><input type="email" name="email" autocomplete="email" required></label>
</div>
<label class="veld"><span>Vertel ons meer over jouw feest (optioneel)</span><textarea name="beschrijving"></textarea></label>
${melding}
<div class="knoppen"><button class="knop" type="submit">Offerte aanvragen</button><button class="knop knop--lijn stapknop" type="button" data-terug>Terug</button></div>
<p class="hint" style="margin-top:20px">We gebruiken je gegevens om je aanvraag te verwerken. Lees de <a href="../privacyverklaring/">privacyverklaring</a>.</p></div>
</form>
<aside class="overzicht" aria-label="Jouw aanvraag tot nu toe">
<img src="../assets/img/zaal-breed.webp" width="1440" height="1190" alt="">
<h2>Jouw aanvraag</h2><p class="overzicht__leeg">Wat je invult, zie je hier terug.</p><dl></dl></aside>
</div></section>`,
});

/* ---------------- FAQ ---------------- */
pagina({
  pad: 'faq', titel: 'Veelgestelde vragen over zaalhuur in Almere | Mayson Events',
  oms: 'Alles wat je wilt weten over het huren van de feestzaal van Mayson Events in Almere: gasten, catering, alcohol, borg, uren en toegankelijkheid.',
  ld: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  body: (r) => `${kop(r, { h1: 'Veelgestelde vragen', p: 'Alles wat je wilt weten over Mayson Events.' })}
<section class="vlak licht"><div class="binnen vragen"><div class="vragen__kop"><h2>Staat je vraag er niet bij?</h2><div class="knoppen"><a class="knop" href="${WA}">Stel hem via WhatsApp</a></div></div><div>${vragenlijst(FAQ)}</div></div></section>
${slot(r)}`,
});

/* ---------------- Contact ---------------- */
pagina({
  pad: 'contact', titel: 'Contact | Feestzaal Mayson Events in Almere', ld: zaakLd,
  oms: `Vragen over onze feestzaal in Almere, pakketten of beschikbaarheid? Bel of app ${TEL}, mail ${MAIL} of vul het formulier in.`,
  body: (r) => `${kop(r, { h1: 'Klaar om je feest te plannen?', p: 'Heb je vragen over onze zaal, pakketten of beschikbaarheid? Vul het formulier in of bel ons direct.' })}
<section class="vlak vlak--kort licht"><div class="binnen tweeluik tweeluik--klein">
<div><h2>Neem contact op</h2><dl class="lijst">
<div><dt>Telefoon</dt><dd><a href="${TELLINK}">${TEL}</a></dd></div>
<div><dt>WhatsApp</dt><dd><a href="${WA}">Stuur ons een appje</a></dd></div>
<div><dt>E-mail</dt><dd><a href="mailto:${MAIL}">${MAIL}</a></dd></div>
<div><dt>Locatie</dt><dd>Almere Poort, Nederland</dd></div>
<div><dt>Open</dt><dd>Maandag tot en met zondag op afspraak</dd></div>
<div><dt>Volg ons</dt><dd><a href="${INSTA}">Instagram</a> en <a href="${TIKTOK}">TikTok</a></dd></div>
</dl></div>
<form class="formulier" name="contact" method="POST" action="${BASIS}/bedankt/?van=contact" data-netlify="true" netlify-honeypot="bot-veld"><h2>Stuur ons een bericht</h2>
<input type="hidden" name="form-name" value="contact">${honing}
<div class="velden"><label class="veld"><span>Voornaam</span><input name="voornaam" autocomplete="given-name" required></label>
<label class="veld"><span>Achternaam</span><input name="achternaam" autocomplete="family-name" required></label></div>
<label class="veld"><span>E-mailadres</span><input type="email" name="email" autocomplete="email" required></label>
<label class="veld"><span>Bericht</span><textarea name="bericht" required></textarea></label>
${melding}<button class="knop" type="submit">Bericht versturen</button></form>
</div></section>`,
});

/* ---------------- Bedankt en 404 ---------------- */
pagina({
  pad: 'bedankt', titel: 'Bedankt | Mayson Events', oms: 'Je bericht is verstuurd.', index: false,
  body: (r) => `${kop(r, { h1: 'Het licht staat aan', p: 'Je bericht is verstuurd. We nemen zo snel mogelijk contact met je op.', f: 'bride', pos: '50% 40%', knoppen: `<a class="knop" href="../">Terug naar home</a><a class="knop knop--lijn" href="${INSTA}">Bekijk ons op Instagram</a>` })}`,
});

/* ---------------- Juridisch: letterlijk van de oude site ---------------- */
const jur = (delen) => `<section class="vlak licht"><div class="binnen"><div class="jurid">${delen.map(([h, ...x]) => `<h2>${h}</h2>${x.map((y) => (Array.isArray(y) ? `<ul>${y.map((z) => `<li>${z}</li>`).join('')}</ul>` : `<p>${y}</p>`)).join('')}`).join('\n')}</div></div></section>`;
const mailto = `<a href="mailto:${MAIL}">${MAIL}</a>`;

pagina({
  pad: 'algemene-voorwaarden', titel: 'Algemene voorwaarden | Mayson Events', oms: 'Regels en afspraken voor het gebruik van de diensten van Mayson Events.',
  body: (r) => kop(r, { h1: 'Algemene voorwaarden', p: 'Regels en afspraken voor het gebruik van onze diensten' }) + jur([
    ['1. Toepasselijkheid', 'Deze voorwaarden zijn van toepassing op alle reserveringen, boekingen en diensten van Mayson Events.'],
    ['2. Reservering en betaling', ['Een reservering is pas definitief na schriftelijke bevestiging en betaling van de aanbetaling', 'Betaling van het volledige bedrag dient te gebeuren volgens de afgesproken voorwaarden']],
    ['3. Annulering en wijziging', ['Annuleringen moeten schriftelijk worden doorgegeven', 'Afhankelijk van de annuleringstermijn kunnen annuleringskosten in rekening worden gebracht', 'Wijzigingen in datum, aantal gasten of diensten zijn afhankelijk van beschikbaarheid']],
    ['4. Gebruik van de zaal', ['De gebruiker dient de zaal en inventaris zorgvuldig te behandelen', 'Schade door de gebruiker kan in rekening worden gebracht']],
    ['5. Aansprakelijkheid', ['Mayson Events is niet aansprakelijk voor schade of verlies van persoonlijke eigendommen', 'Wij zijn niet aansprakelijk voor schade door overmacht of omstandigheden buiten onze controle']],
    ['6. Overige bepalingen', ['Klachten moeten binnen 7 dagen na het evenement schriftelijk worden gemeld', 'Op deze overeenkomst is Nederlands recht van toepassing']],
    ['Contact', `Bij vragen over de voorwaarden, neem contact op via: ${mailto}`],
  ]),
});
pagina({
  pad: 'annuleringsvoorwaarden', titel: 'Annuleringsvoorwaarden | Mayson Events', oms: 'De annuleringsvoorwaarden van Mayson Events: annuleren, datum wijzigen, overmacht en beveiliging.',
  body: (r) => kop(r, { h1: 'Annulerings&shy;voorwaarden' }) + jur([
    ['1. Annulering door de klant', 'Annuleringen moeten schriftelijk worden doorgegeven (via e-mail of WhatsApp).', '<strong>Normale tarieven:</strong>', ['Meer dan 30 dagen vóór het evenement: de klant ontvangt 50% van het betaalde bedrag terug.', 'Binnen 30 dagen vóór het evenement: geen restitutie.'], '<strong>Actietarieven:</strong>', ['Geen restitutie mogelijk.', 'De klant mag éénmalig kosteloos de datum wijzigen, op basis van beschikbaarheid.'], 'De aanbetaling maakt deel uit van het totaalbedrag.'],
    ['2. Wijziging van datum', ['Eenmalige datumwijziging mogelijk op basis van beschikbaarheid.', 'Als de nieuwe datum niet beschikbaar is, gelden de annuleringsvoorwaarden.']],
    ['3. Annulering door Mayson Events', ['Alleen bij overmacht / uitzonderlijke omstandigheden.', 'De klant ontvangt dan het volledige betaalde bedrag terug.']],
    ['4. Alcohol &amp; beveiliging', ['Wanneer er alcohol wordt geschonken, is beveiliging verplicht.', 'Als beveiliging wordt geweigerd, mag Mayson Events het evenement annuleren zonder restitutie.']],
  ]),
});
pagina({
  pad: 'privacyverklaring', titel: 'Privacyverklaring | Mayson Events', oms: 'Hoe Mayson Events omgaat met jouw persoonsgegevens.',
  body: (r) => kop(r, { h1: 'Privacy&shy;verklaring', p: 'Hoe wij omgaan met jouw persoonsgegevens' }) + jur([
    ['Inleiding', 'Bij Mayson Events hechten we veel waarde aan jouw privacy. Deze privacyverklaring legt uit welke persoonlijke gegevens we verzamelen, waarom we dit doen en hoe we deze beschermen.'],
    ['1. Welke gegevens we verzamelen', ['Naam en contactgegevens (e-mail, telefoon) bij het aanvragen van een offerte of nieuwsbrief', 'Gegevens over je evenement, zoals datum en aantal gasten', 'Ingevulde formulieren op onze website']],
    ['2. Waarom we deze gegevens verzamelen', ['Om je offerte-aanvragen of reserveringen te verwerken', 'Om je te informeren over nieuws, acties of evenementen (nieuwsbrief)', 'Voor het verbeteren van onze diensten en service']],
    ['3. Hoe we jouw gegevens bewaren en beveiligen', ['Gegevens worden veilig opgeslagen en alleen toegankelijk voor ons team', 'We nemen passende technische en organisatorische maatregelen om misbruik te voorkomen', 'We bewaren gegevens niet langer dan nodig is voor het doel waarvoor ze verzameld zijn']],
    ['4. Delen van gegevens met derden', 'We delen geen persoonlijke gegevens met derden, behalve indien dit nodig is voor de uitvoering van onze diensten (bijv. leveranciers)'],
    ['5. Jouw rechten', ['Je hebt het recht om je gegevens in te zien, te corrigeren of te verwijderen', 'Je kunt bezwaar maken tegen het gebruik van je gegevens voor marketingdoeleinden']],
    ['Contact', `Voor vragen over privacy, neem contact op via: ${mailto}`],
  ]),
});
console.log('Klaar');
