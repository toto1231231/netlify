// node maak.js  -> brandbook.html
const fs = require('fs');
const LOGO = Object.fromEntries(['goud', 'wit', 'nacht'].map((k) => [k, fs.readFileSync(`logo-${k}.svg`, 'utf8')]));
const PAD = LOGO.goud.match(/ d="([^"]+)"/)[1];
const logo = (kleur = 'var(--goud)', cls = '') => `<svg class="logo ${cls}" viewBox="0 0 5000 1810" style="color:${kleur}" role="img" aria-label="Mayson Events"><use href="#logo"/></svg>`;

const FEEST = [
  ['Bruiloft', '#8fb0ff', 'zilver', '50% 60%', 'Gedekte tafels en bloemen'],
  ['Verloving', '#ffe3a8', 'bride', '50% 60%', 'Lichtletters en ballonnen'],
  ['Kinderfeest', '#ff5a4f', 'spiderman', '0% 50%', 'Het hele decor in thema'],
  ['Babyshower', '#ff62d6', 'beer', '50% 50%', 'Ballonnenboog en knuffelbeer'],
  ['Verjaardag', '#b57bff', 'blauw', '50% 20%', 'Slinger en taart samen'],
  ['Bedrijfsfeest', '#ffc83d', 'bar', '40% 50%', 'De bar, klaar voor de borrel'],
];
const lampen = (aan = -1, cls = '') => `<div class="lampen ${cls}">${FEEST.map(([n, k], i) => `<span class="lamp${aan === 'alle' || aan === i ? ' aan' : ''}" style="--k:${k}"></span>`).join('')}</div>`;

const KLEUR = [
  ['Nacht', '#1A1811', '26, 24, 17', '0, 8, 35, 90', 'Achtergrond en tekst'],
  ['Crème', '#FAF0DF', '250, 240, 223', '0, 4, 11, 2', 'Rustige achtergrond'],
  ['Zand', '#CDBFAA', '205, 191, 170', '0, 7, 17, 20', 'Kleine tekst op nacht'],
  ['Goud', '#A48244', '164, 130, 68', '0, 21, 59, 36', 'Het logo'],
  ['Geel', '#EDBC61', '237, 188, 97', '0, 21, 59, 7', 'Knoppen en sierschrift'],
  ['Olijf', '#222016', '34, 32, 22', '0, 6, 35, 87', 'Tweede donkere vlak'],
  ['Brons', '#70582D', '112, 88, 45', '0, 21, 60, 56', 'Kleine tekst op crème'],
];

const P = [];
const pag = (cls, inhoud) => P.push([cls, inhoud]);

/* 1 omslag */
pag('nacht omslag', `<div class="naad" style="background-image:url(img/bride.jpg);background-position:50% 62%"></div>
<div class="omslag__tekst">${logo()}<div><p class="script">Eén zaal, elk feest</p><h1>Brandbook</h1>${lampen('alle')}</div></div>`);

/* 2 idee */
pag('creme idee', `<div class="band"><i style="background-image:url(img/rood.jpg);background-position:50% 66%"></i><i style="background-image:url(img/paars.jpg);background-position:50% 74%"></i><i style="background-image:url(img/zilver.jpg);background-position:50% 62%"></i></div>
<div class="twee"><h2>Eén zaal,<br>elk feest</h2><div><p class="groot">Het is altijd dezelfde zaal. Het licht, de tafels en de aankleding maken er elke keer een ander feest van.</p><p>Dat is het idee achter alles wat Mayson Events maakt. Je laat eerst het feest zien en dan pas de zaal. De feestzaal staat in Almere Poort en is er voor 20 tot 150 gasten.</p></div></div>`);

/* 3 overzicht */
pag('creme', `<h2>De huisstijl in het kort</h2>
<div class="kort">
<section><h3>Dit was er al</h3><div class="kort__rij"><div class="staal nachtvlak">${logo()}</div><p><b>Het gouden logo</b>Verandert niet.</p></div>
<div class="kort__rij"><div class="staal kleurrij">${['#A48244', '#EDBC61', '#70582D', '#CDBFAA', '#FAF0DF'].map((k) => `<i style="background:${k}"></i>`).join('')}</div><p><b>Goud, geel, brons, zand en crème</b>Warm en feestelijk.</p></div>
<div class="kort__rij"><div class="staal nachtvlak"><span class="kap" style="font-size:44px">FEEST</span><span class="script" style="font-size:44px">Feest</span></div><p><b>Klassieke kapitalen en sierschrift</b>Voor titels en één sierregel.</p></div></section>
<section><h3>Dit is erbij gekomen</h3><div class="kort__rij"><div class="staal nachtvlak"><span class="lamp aan" style="--k:#8fb0ff;width:150px;height:42px"></span></div><p><b>De lamp</b>De schuine vorm van de ledpanelen in het plafond.</p></div>
<div class="kort__rij"><div class="staal nachtvlak">${lampen('alle')}</div><p><b>Een kleur per feest</b>Zes feesten, zes lampen.</p></div>
<div class="kort__rij"><div class="staal nachtvlak"><span style="font-size:36px;font-weight:600">Aa Bb Cc</span></div><p><b>Hanken Grotesk</b>Een rustige letter voor gewone tekst.</p></div></section>
</div>`);

/* 4 logo */
pag('nacht', `<div class="logopag"><div class="vrij"><b class="vrij__e e1">E</b><b class="vrij__e e2">E</b><b class="vrij__e e3">E</b><b class="vrij__e e4">E</b>${logo()}</div>
<div class="kolom"><h2>Logo</h2><p>Twee regels, in goud op een donkere achtergrond. Dit is de versie die je bijna altijd gebruikt.</p>
<dl><div><dt>Vrije ruimte</dt><dd>Aan elke kant minstens de hoogte van de letter E uit Events.</dd></div>
<div><dt>Kleinste maat</dt><dd>Op een scherm 110 pixels breed, op papier 25 millimeter.</dd></div>
<div><dt>Heel kleine plekken</dt><dd>Gebruik alleen de gouden M, zoals bij een profielfoto.</dd></div></dl></div></div>`);

/* 5 logo goed / fout */
pag('creme', `<h2>Logo goed en fout</h2>
<div class="vakken">
<figure><div class="vak" style="background:var(--nacht)">${logo()}</div><figcaption><b class="wel">Goed</b>Goud op nacht</figcaption></figure>
<figure><div class="vak" style="background:var(--creme);box-shadow:inset 0 0 0 1px #d9c9a8">${logo('var(--nacht)')}</div><figcaption><b class="wel">Goed</b>Nacht op crème, bijvoorbeeld op papier</figcaption></figure>
<figure><div class="vak" style="background:linear-gradient(rgb(26 24 17/.62),rgb(26 24 17/.62)),url(img/zilver.jpg) 50% 55%/cover">${logo('#fff')}</div><figcaption><b class="wel">Goed</b>Wit op een foto die donkerder is gemaakt</figcaption></figure>
<figure><div class="vak fout" style="background:url(img/langetafel.jpg) 50% 60%/cover">${logo()}</div><figcaption><b class="niet">Fout</b>Goud op een drukke, lichte foto</figcaption></figure>
<figure><div class="vak fout" style="background:var(--nacht)"><div style="transform:scale(1.28,.62)">${logo()}</div></div><figcaption><b class="niet">Fout</b>Uitgerekt of platgedrukt</figcaption></figure>
<figure><div class="vak fout" style="background:var(--nacht)"><span class="namaak">Mayson<br>Events</span></div><figcaption><b class="niet">Fout</b>Nagetypt in een andere letter of kleur</figcaption></figure>
</div>`);

/* 6 kleuren */
pag('kleuren', `<div class="kleurvlak">${KLEUR.map(([n, h, r, c, g], i) => `<section class="k${i}" style="background:${h};color:${['#FAF0DF', '#1A1811', '#1A1811', '#1A1811', '#1A1811', '#FAF0DF', '#FAF0DF'][i]}"><h3>${n}</h3><p>${g}</p>${i ? '' : '<p class="drukker">De CMYK-waarden zijn omgerekend vanaf het scherm. Vraag je drukker om een proefdruk.</p>'}<p class="code"><b>${h}</b><span>RGB ${r}</span><span>CMYK ${c}</span></p></section>`).join('')}</div>`);

/* 7 lampkleuren */
pag('nacht', `<div class="kop2"><h2>Een kleur<br>per feest</h2><p>In het plafond van de zaal zitten ledpanelen. In de huisstijl heeft elk feest zijn eigen lampkleur. Gebruik er één per ontwerp, naast goud en nacht.</p></div>
<div class="lampgroot">${FEEST.map(([n, k]) => `<div><span class="lamp aan" style="--k:${k}"></span><h3>${n}</h3><p>${k.toUpperCase()}</p></div>`).join('')}</div>
<p class="onderregel">Gaat het over Mayson zelf en niet over één feest? Zet dan alle zes lampen op een rij. Gebruik lampkleuren niet voor tekst op crème, want dat is slecht te lezen.</p>`);

/* 8 letters */
pag('creme letters', `<h2>Letters</h2>
<div class="letter"><p class="kap" style="font-size:118px;line-height:1">ELK FEEST</p><div><h3>Times New Roman</h3><p>Voor titels, in hoofdletters. Gratis vervanger voor websites en online ontwerpen: Tinos.</p></div></div>
<div class="letter"><p style="font-size:62px;font-weight:500;line-height:1.1">Wat ga je vieren?</p><div><h3>Hanken Grotesk</h3><p>Voor alle gewone tekst, knoppen en prijzen. Gratis via Google Fonts.</p></div></div>
<div class="letter"><p class="script" style="font-size:112px;color:var(--brons)">Welkom</p><div><h3>Pinyon Script</h3><p>Voor één korte sierregel per ontwerp. Nooit in hoofdletters en nooit voor lange tekst. Gratis via Google Fonts.</p></div></div>`);

/* 9 letters in gebruik */
pag('nacht gebruik', `<div class="naad" style="background-image:url(img/blauw.jpg);background-position:50% 12%"></div>
<div class="gebruik__t"><div class="maat"><p class="script" style="font-size:60px">Vier het bij Mayson</p><small>Pinyon Script, maat 60, geel</small></div>
<div class="maat"><p class="kap" style="font-size:116px;line-height:.98">JOUW<br>VERJAARDAG</p><small>Titel, maat 116, ongeveer twee keer de sierregel</small></div>
<div class="maat"><p style="font-size:30px;line-height:1.45;max-width:15.5em">Diner, dansvloer of allebei, met de hele familie en al je vrienden.</p><small>Tekst, maat 30, ruime regelafstand</small></div>
<div class="maat"><span class="knop">Offerte aanvragen</span><small>Knop, geel met donkere tekst en rechte hoeken</small></div></div>`);

/* 10 de lamp */
pag('creme', `<div class="kop2"><h2>De lamp<br>als vorm</h2><p>Een rechthoek met schuine zijkanten, net als de panelen in het plafond. Boven leunt hij 12% naar rechts. Nooit naar links en nooit met ronde hoeken.</p></div>
<div class="vormen">
<figure><div class="vormvak nachtvlak"><div class="tekening"><span class="lamp aan" style="--k:#ffe3a8"></span><i></i><i></i><b>12%</b><b>12%</b></div></div><figcaption><b>De vorm</b>Links en rechts even schuin.</figcaption></figure>
<figure><div class="vormvak nachtvlak">${lampen(3)}</div><figcaption><b>Als keuze</b>Het gekozen feest brandt, de rest is gedimd.</figcaption></figure>
<figure><div class="vormvak nachtvlak"><div class="duur"><span style="width:60%"></span><small>6 uur</small><span style="width:80%"></span><small>8 uur</small><span style="width:100%"></span><small>10 uur</small></div></div><figcaption><b>Als tijd</b>Hoe langer de lamp, hoe langer het feest.</figcaption></figure>
<figure><div class="vormvak" style="display:flex;padding:0;gap:0;background:var(--nacht)"><div class="band klein"><i style="background-image:url(img/paars.jpg)"></i><i style="background-image:url(img/zilver.jpg)"></i></div></div><figcaption><b>Als naad</b>Tussen twee foto's, of tussen foto en tekst.</figcaption></figure>
</div>`);

/* 11 foto's */
pag('nacht fotos', `<div class="foto2"><figure><div style="background:url(img/ohbaby.jpg) 42% 36%/205%"></div><figcaption><b class="niet">Zo niet</b>Te ver ingezoomd. Je ziet niet welk feest het is.</figcaption></figure>
<figure><div style="background:url(img/beer.jpg) 50% 50%/cover"></div><figcaption><b class="wel">Zo wel</b>Het hele decor in beeld. Meteen een babyshower.</figcaption></figure></div>
<div class="kolom"><h2>Foto's</h2><ol class="regels"><li><b>Laat het hele feest zien.</b> Ga een paar stappen achteruit.</li><li><b>Kies één ding dat het feest vertelt,</b> zoals een taart, een cijfer of lichtletters.</li><li><b>Zet de ledlampen aan</b> en gebruik geen flits.</li><li><b>Fotografeer staand,</b> en houd boven en onder ruimte vrij voor tekst.</li><li><b>Gasten herkenbaar in beeld?</b> Vraag eerst toestemming.</li></ol></div>`);

/* 12 foto per feest */
pag('creme', `<h2>Een foto per feest</h2>
<div class="zes">${FEEST.map(([n, k, f, pos, t]) => `<figure><img src="img/${f}.jpg" alt="${n}" style="object-position:${pos}"><figcaption><span class="lamp aan" style="--k:${k}"></span><h3>${n}</h3><p>${t}</p></figcaption></figure>`).join('')}</div>`);

/* 13 toon */
pag('geel', `<div class="kop2"><h2>Zo klinkt Mayson</h2><p>Als iemand die het feest al voor zich ziet. We zeggen je en jij, en jullie tegen een stel. Kort, warm en concreet.</p></div>
<table><thead><tr><th>Zo wel</th><th>Zo niet</th></tr></thead><tbody>
<tr><td>Jullie huwelijksfeest, van de eerste dans tot de laatste gast.</td><td>Wij bieden een totaalconcept voor uw bruiloft.</td></tr>
<tr><td>Jij geniet mee, wij ruimen op.</td><td>U wordt door ons volledig ontzorgd.</td></tr>
<tr><td>Voor 20 tot 150 gasten.</td><td>Voor kleine en grote gezelschappen.</td></tr>
<tr><td>Offerte aanvragen</td><td>Klik hier voor meer informatie</td></tr></tbody></table>
<p class="onderregel">Vertel eerst over het feest en dan over de zaal. Geef per bericht één ding om te doen: een offerte aanvragen of appen.</p>`);

/* 14 social */
pag('nacht social', `<div class="kolom"><h2>Instagram<br>en TikTok</h2><p>Eén foto, één titel, één lampkleur. De titel staat onderaan op een donker vlak met de schuine naad.</p>
<dl><div><dt>Bericht</dt><dd>1080 bij 1350 pixels</dd></div><div><dt>Story en TikTok</dt><dd>1080 bij 1920 pixels. Houd boven en onder ongeveer 300 pixels vrij van tekst, want daar staan knoppen.</dd></div><div><dt>Profielfoto</dt><dd>De gouden M op nacht</dd></div></dl></div>
<div class="mocks">
<div class="post" style="--k:#ffe3a8"><div class="mfoto" style="background-image:url(img/bride.jpg);background-position:50% 66%"></div><div class="mtekst"><span class="lamp aan"></span><p class="kap">JA GEZEGD?</p><p>Vier jullie verloving in Almere Poort.</p></div></div>
<div class="story" style="--k:#ff62d6"><div class="mfoto" style="background-image:url(img/beer.jpg);background-position:44% 50%"></div><div class="mtekst"><span class="lamp aan"></span><p class="kap">BABYSHOWER</p><p>Vraag je offerte aan</p></div></div>
<div class="story" style="--k:#ff5a4f"><div class="mfoto" style="background-image:url(img/spiderman.jpg);background-position:50% 50%"></div><div class="mtekst"><span class="lamp aan"></span><p class="kap">KINDERFEEST</p><p>Wij ruimen op</p></div></div>
<div class="profiel"><svg viewBox="0 0 1000 1000"><use href="#logo" transform="translate(212 242) scale(.56)" clip-path="url(#em)"/></svg></div></div>`);

/* 15 website */
pag('creme site', `<div class="kolom"><h2>Website</h2><p>De bezoeker kiest een feest. Daarna gaan foto, licht, tekst en knop mee naar dat feest.</p><ul class="lijst"><li>Geel is voor de knop: offerte aanvragen</li><li>Ontwerp eerst voor de telefoon, dan voor de computer</li><li>Foto's schuiven, tekst blijft rustig staan</li></ul><p><a href="https://mayson-events.netlify.app">mayson-events.netlify.app</a></p></div>
<img class="pc" src="img/s-pc.jpg" alt="De website op een computer"><img class="tel" src="img/s-babyshower.jpg" alt="De website op een telefoon">`);

/* 16 drukwerk */
pag('zand druk', `<div class="kop2"><h2>Drukwerk</h2><p>Veel lege ruimte en hooguit één sierregel. Vraag bij goud altijd eerst een proefdruk: op papier valt het anders uit dan op een scherm.</p></div>
<div class="tafel"><div class="kaart voor">${logo()}</div>
<div class="kaart achter"><p class="kap" style="font-size:30px">Eén zaal, elk feest</p><p>+31 6 87344291<br>info@mayson.events<br>mayson-events.nl</p>${lampen('alle')}</div>
<div class="bord"><p class="script">Welkom bij de verloving van</p><p class="kap">NAAM<br>&amp; NAAM</p>${logo()}</div>
<p class="label l1"><b>Visitekaartje</b>85 bij 55 millimeter. Voorkant nacht, achterkant crème.</p><p class="label l2"><b>Welkomstbord</b>Staand, 50 bij 70 centimeter. Namen in kapitalen, de rest klein.</p></div>`);

/* 17 check */
pag('nacht slot', `<div class="naad" style="background-image:url(img/zaal-breed.jpg);background-position:50% 50%"></div>
<div class="slot__t"><h2>Klaar?<br>Loop dit na</h2><ol class="regels"><li>Zie je in één oogopslag welk feest het is?</li><li>Staat het hele decor op de foto?</li><li>Eén lampkleur, of alle zes op een rij?</li><li>Heeft het logo genoeg ruimte om zich heen?</li><li>Weet je meteen wat je moet doen?</li></ol>
<p class="contact"><a href="https://www.instagram.com/mayson.events/">Instagram: mayson.events</a><br><a href="https://www.tiktok.com/@mayson.events">TikTok: @mayson.events</a><br><a href="mailto:info@mayson.events">info@mayson.events</a></p></div>`);

const css = fs.readFileSync('boek.css', 'utf8');
const netjes = (h) => h.replace(/([a-z])'s\b/g, '$1’s');
fs.writeFileSync('brandbook.html', `<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><title>Mayson Events brandbook</title><style>${css}</style></head><body>
<svg width="0" height="0" style="position:absolute"><defs><path id="logo" fill="currentColor" fill-rule="evenodd" d="${PAD}"/><clipPath id="em"><rect x="0" y="0" width="1015" height="900"/></clipPath></defs></svg>
${P.map(([c, h], i) => `<article class="pag ${c}">${netjes(h)}${i ? `<span class="nr">${i + 1}</span>` : ''}</article>`).join('\n')}</body></html>`);
console.log(P.length, 'paginas');
