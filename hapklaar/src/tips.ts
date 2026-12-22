import { parse } from './dates';

/** Zelf geschreven; de hoeveelheden zijn in december 2026 vergeleken met voedingscentrum.nl. */
export const TIPS: [string, string][] = [
  ['Groente telt snel op', 'Volwassenen krijgen het advies om 250 gram groente per dag te eten. Een deel al bij de lunch nemen maakt dat makkelijker.'],
  ['Twee stuks fruit', 'Het advies is 200 gram fruit per dag, ongeveer twee stuks. Heel fruit vult beter dan sap.'],
  ['Weeg je olie een keer', 'Een eetlepel olie is zo’n 10 gram en dus ongeveer 90 kcal. Eén keer afwegen geeft je een goed gevoel voor de hoeveelheid.'],
  ['Droog of gekookt?', 'Rijst en pasta nemen bij het koken veel water op. Kies in de app dus ‘gekookt’ als je weegt wat er op je bord ligt.'],
  ['Drinken zonder calorieën', 'Water, thee en koffie zonder suiker tellen nauwelijks mee. Frisdrank en sap tellen vaak harder mee dan je denkt.'],
  ['Vezels', 'De richtlijn is minimaal 30 gram vezels per dag voor mannen en ongeveer 25 gram voor vrouwen. Volkorenbrood, peulvruchten en groente helpen daarbij.'],
  ['Peulvruchten', 'Reken op minstens 250 gram peulvruchten per week. Een blik kikkererwten door een salade of saus is al een heel eind.'],
  ['Zout zit vooral in pakjes', 'Het advies is maximaal 6 gram zout per dag. Veel daarvan zit al in kant-en-klare producten, brood en kaas.'],
  ['Weeg jezelf niet elke dag', 'Je gewicht schommelt door vocht en eten. Eén keer per week, op dezelfde dag, laat beter zien welke kant het op gaat.'],
  ['Rustig aan werkt ook', 'Ongeveer een halve kilo per week is een gangbaar tempo om af te vallen. Langzamer is ook gewoon vooruitgang.'],
  ['Schep een portie op', 'Doe chips of noten in een klein bakje en zet de zak weg. Dan bepaal je vooraf hoeveel je eet.'],
  ['Hoe vaak eten?', 'Voor afvallen maakt het weinig uit of je drie keer eet of vaker. Het gaat om wat je over de hele dag eet.'],
  ['Eén keer vis', 'Het advies is om één keer per week vis te eten, het liefst een vette soort zoals zalm of haring.'],
  ['Eén dag zegt weinig', 'Ga je een dag over je doel, dan is er niets mis. Kijk liever naar hoe het over een hele week gaat.'],
  ['Niets overslaan', 'Schrijf ook de kleine dingen op, zoals een koekje bij de koffie. Juist die vergeet je het makkelijkst.'],
];
export const tipFor = (day: string): [string, string] => {
  const d = parse(day), n = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  return TIPS[n % TIPS.length]!;
};
