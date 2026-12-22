import type { Food } from './types';

/* naam | kcal | eiwit | koolhydraten | vet | portie | portienaam | ml — ongeveer, per 100 g of ml */
const RAW = `Volkorenbrood|240|11|39|3|35|snee
Witbrood|255|9|49|2|35|snee
Havermout|370|13|59|7|50|portie
Witte rijst, gekookt|140|3|31|0.3|180|portie
Zilvervliesrijst, gekookt|125|2.7|26|1|180|portie
Pasta, gekookt|150|5|30|1|200|portie
Volkoren pasta, gekookt|140|6|26|1.2|200|portie
Couscous, gekookt|125|4|25|0.5|180|portie
Aardappel, gekookt|80|2|17|0.1|200|portie
Zoete aardappel, gekookt|80|1.4|18|0.1|200|portie
Wrap, tarwe|305|8.5|52|7|62|wrap
Rijstwafel|383|8|81|3|9|wafel
Kipfilet, bereid|160|31|0|3.5|120|portie
Kipfilet, rauw|110|23|0|1.5|150|portie
Kipdij, bereid|205|25|0|11.5|120|portie
Rundergehakt, bereid|253|25|0|17|100|portie
Mager rundergehakt, rauw|156|21|0|8|120|portie
Biefstuk, bereid|161|29|0|5|120|portie
Zalm, rauw|201|20|0|13.5|125|moot
Gerookte zalm|189|22|0.5|11|50|portie
Tonijn in water, uitgelekt|109|25|0|1|110|blik
Garnalen|91|20|0.5|1|100|portie
Ei, gekookt|143|12.5|0.7|10|55|ei
Tofu|128|13|1|8|100|portie
Halfvolle melk|47|3.5|4.8|1.5|250|glas|ml
Volle melk|62|3.3|4.6|3.4|250|glas|ml
Magere kwark|54|9|4|0.2|250|bakje
Skyr|62|11|4|0.2|200|bakje
Magere yoghurt|36|4.3|4.5|0.1|200|schaaltje
Griekse yoghurt 10%|123|4.5|3.8|10|150|schaaltje
Hüttenkäse|97|12|2.5|4.3|100|half bakje
Kaas 48+|365|23|0|30.5|20|plak
Kaas 30+|282|30|0|18|20|plak
Boter|740|0.6|0.7|82|5|voor 1 snee
Olijfolie|900|0|0|100|10|eetlepel
Pindakaas|625|24|14|52|15|voor 1 snee
Amandelen|615|21|7|53|25|handje
Walnoten|705|15|7|68|25|handje
Cashewnoten|610|18|27|48|25|handje
Banaan|88|1.2|20|0.3|120|banaan
Appel|53|0.3|12|0.2|135|appel
Sinaasappel|45|0.9|9|0.2|130|sinaasappel
Druiven|69|0.6|16|0.2|100|trosje
Aardbeien|30|0.8|5|0.3|125|half bakje
Blauwe bessen|52|0.7|10.5|0.5|125|bakje
Mango|63|0.7|14|0.4|150|halve
Avocado|190|1.9|2|19.5|75|halve
Broccoli|30|3.3|1.5|0.4|200|portie
Spinazie|20|2.5|0.5|0.5|200|portie
Paprika|27|1|4.5|0.3|150|paprika
Tomaat|19|0.8|3|0.3|80|tomaat
Komkommer|12|0.7|1.3|0.1|100|kwart
Wortel|35|0.8|6.5|0.2|100|portie
Ui|35|1|6.5|0.1|80|ui
Kikkererwten, blik|120|7|16|2.5|130|half blik
Bruine bonen, blik|110|7.5|16|0.6|130|half blik
Linzen, gekookt|110|9|16|0.4|150|portie
Hummus|284|7|10|24|30|portie
Jam|240|0.4|58|0.1|15|voor 1 snee
Honing|321|0.4|80|0|10|theelepel
Hagelslag, puur|455|5|63|19|15|voor 1 snee
Melkchocolade|535|7|57|31|25|rijtje
Pure chocolade 70%|575|8|38|43|25|rijtje
Chips, naturel|534|6|51|34|30|bakje
Friet, gebakken|290|4|37|14|150|portie
Frikandel|255|13|8|19|80|frikandel
Kroket|242|8|21|14|70|kroket
Pizza margherita|236|10|31|8|330|pizza
Mayonaise|700|1|3|76|15|eetlepel
Ketchup|100|1.3|23|0.1|15|eetlepel
Wheypoeder|390|78|6|6|30|schep
Cola|42|0|10.6|0|330|blikje|ml
Sinaasappelsap|43|0.7|9.5|0.1|200|glas|ml
Pils 5%|43|0.4|3|0|300|glas|ml
Koffie, zwart|1|0.1|0|0|150|kop|ml`;

export const BASE: Food[] = RAW.split('\n').map(line => {
  const [name, kcal, p, c, f, portion, pn, unit] = line.split('|');
  return {
    name: name!, brand: '', unit: unit === 'ml' ? 'ml' : 'g',
    kcal: Number(kcal), p: Number(p), c: Number(c), f: Number(f),
    portion: Number(portion), pn: pn!, pid: '', src: 'base', code: '', url: '',
  };
});
