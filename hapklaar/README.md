# Hapklaar

Persoonlijk voedingsdagboek als web-app voor het beginscherm van de iPhone. Alles staat op het toestel zelf (IndexedDB).

- `npm run dev` start lokaal, `npm test` draait de tests, `npm run build` maakt `dist/`.
- Netlify: Base directory `hapklaar`. De rest staat in `netlify.toml`.
- Gegevens horen bij het webadres. Verander het adres van de site dus niet.

Klaar: dagboek en opslag, persoonlijk plan en doelen, verbrande kcal. Volgt: barcode en Open Food Facts, weekoverzicht, back-up.

Plan (`src/plan.ts`): Mifflin-St Jeor maal een factor per uur van de dag. Maximaal 2 kg per week eraf, maar het berekende dagdoel gaat nooit onder 1.500 kcal; de einddatum schuift dan op. Zelf ingevulde doelen zijn minimaal 1.200 kcal.
