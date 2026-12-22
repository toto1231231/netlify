/** Eigen tekeningen van producten, plat en in 48 × 48. De bodem ligt op y = 44, zodat alles op de band staat. */
const p = (fill: string, d: string): string => `<path fill="${fill}" d="${d}"/>`;
const o = (fill: string, x: number, y: number, r: number, ry = r): string => `<ellipse fill="${fill}" cx="${x}" cy="${y}" rx="${r}" ry="${ry}"/>`;

/** Kom met inhoud; de kleur van de kom blijft gelijk zodat de inhoud opvalt. */
const bowl = (fill: string, on: string): string => o('#dfe4e8', 24, 25, 20, 7) + o(fill, 24, 25, 18, 5.6) + on
  + p('#6cb2ff', 'M4 25c4 9 36 9 40 0 0 11-8 19-20 19S4 36 4 25z') + p('#4b8fdb', 'M31 30.500c8-1 12-3 13-5.500 0 11-8 19-20 19 6-3 8-8 7-13.500z');
const plate = (on: string): string => o('#c3cad1', 24, 38, 22, 6) + o('#eceff2', 24, 36.5, 22, 6) + on;
const jar = (fill: string, dark: string, lid: string): string => p(lid, 'M12 9h24v7H12z') + p(fill, 'M11 18h26v22a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4z') + p(dark, 'M31 18h6v22a4 4 0 0 1-4 4h-4c2-1 2-2 2-4z') + p('#f4f0e4', 'M11 24h26v12H11z') + p('#d8d1bf', 'M31 24h6v12h-6z');
const bottle = (fill: string, dark: string, lid: string, label = '#f4f0e4'): string => p(lid, 'M20 3h8v5h-8z') + p(fill, 'M20 9h8c0 7 5 7 5 14v18a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3V23c0-7 5-7 5-14z') + p(dark, 'M28 9c0 7 5 7 5 14v18a3 3 0 0 1-3 3h-3c1-1 1-2 1-3z') + p(label, 'M15 26h18v10H15z');
const glass = (fill: string, dark: string, top = ''): string => p('#b9c6d1', 'M11 8h26l-3 36H14z') + p(fill, 'M13.500 16h21L32.200 42H15.800z') + p(dark, 'M28 16h6.500L32.200 42H27z') + top;
const slab = (fill: string, dark: string, on = ''): string => p(dark, 'M5 28c0-9 9-14 20-14s19 5 19 13-8 17-20 17S5 38 5 28z') + p(fill, 'M5 26c0-9 9-14 20-14s19 5 19 12-8 15-20 15S5 35 5 26z') + on;

const ART = {
  snee: p('#c1803f', 'M10 21c-6-2-5-14 5-14h18c10 0 11 12 5 14v20a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z') + p('#f3d9a4', 'M14 18.500c-4-1-4-7.500 2-7.500h16c6 0 6 6.500 2 7.500V39a1 1 0 0 1-1 1H15a1 1 0 0 1-1-1z') + p('#d9ae6c', 'M19 18h3v2h-3zM27 24h3v2h-3zM18 30h3v2h-3zM27 34h3v2h-3z'),
  rogge: p('#5f3a20', 'M7 12h34v32H7z') + p('#8f5f39', 'M10 15h28v26H10z') + p('#c99560', 'M15 20h4v2h-4zM26 18h3v2h-3zM31 25h4v2h-4zM19 28h4v2h-4zM13 34h3v2h-3zM28 34h4v2h-4z'),
  broodje: p('#b9742f', 'M4 33c0-13 9-20 20-20s20 7 20 20c0 8-4 11-20 11S4 41 4 33z') + p('#dda152', 'M4 32c0-12 9-19 20-19s20 7 20 19c0 6-7 7-20 7S4 38 4 32z') + p('#f3cd8b', 'M12 25l8-7 3 2-8 8zM22 27l8-8 3 2-8 8z'),
  croissant: p('#dda152', 'M3 38C3 22 12 12 24 12s21 10 21 26c0 4-5 5-7 1-3-7-7-11-14-11s-11 4-14 11c-2 4-7 3-7-1z') + p('#b9742f', 'M16 14l3 15-4 3-7-13zM32 14l-3 15 4 3 7-13z'),
  beschuit: p('#b9742f', 'M4 30c0-6 9-10 20-10s20 4 20 10v4c0 6-9 10-20 10S4 40 4 34z') + o('#e9bf7c', 24, 30, 20, 10) + p('#c98d47', 'M14 27h3v2h-3zM22 24h3v2h-3zM31 28h3v2h-3zM19 33h3v2h-3zM28 34h3v2h-3z'),
  cracker: p('#c98d47', 'M8 8h32v36H8z') + p('#eac88d', 'M8 8h29v33H8z') + p('#b9813c', 'M14 14h3v3h-3zM22 14h3v3h-3zM30 14h3v3h-3zM14 23h3v3h-3zM22 23h3v3h-3zM30 23h3v3h-3zM14 32h3v3h-3zM22 32h3v3h-3zM30 32h3v3h-3z'),
  wafel: p('#cfc3a4', 'M5 30c0-6 9-10 19-10s19 4 19 10v5c0 5-9 9-19 9S5 40 5 35z') + o('#f0e8d2', 24, 30, 19, 10) + o('#d9ceb0', 16, 28, 3, 1.8) + o('#d9ceb0', 25, 25, 3, 1.8) + o('#d9ceb0', 33, 30, 3, 1.8) + o('#d9ceb0', 23, 34, 3, 1.8),
  wrap: p('#d9ae6c', 'M12 14l24-4 2 34H14z') + p('#f0d6a0', 'M12 14l20-3 1 33H14z') + p('#7fc062', 'M13 13c1-6 5-3 7-6 2 3 5-1 8 1 3-3 6 0 7 3z') + o('#e2574c', 24, 9, 4) + p('#f4f0e4', 'M13 27l22-3 1 20H14z') + p('#d8d1bf', 'M32 24.500l3-.5 1 20h-3.500z'),
  kaas: p('#ffe08a', 'M3 28 34 12c6 2 11 8 11 16z') + p('#f5bf3c', 'M3 28h42v16H3z') + p('#d6952a', 'M13 32a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM27 37a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM36 30a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'),
  mozzarella: p('#cfd6de', 'M6 30c0-10 8-16 18-16s18 6 18 16-8 14-18 14S6 40 6 30z') + p('#eef1f3', 'M6 28c0-9 8-14 18-14s18 5 18 14-9 12-18 12S6 37 6 28z') + p('#7fc062', 'M22 12c2-7 9-9 14-6-1 6-8 9-14 6z') + p('#5a9a45', 'M22 13c-5-5-12-3-14 1 4 4 10 4 14-1z'),
  ham: slab('#f2a0a6', '#c9606c', p('#fbd3d3', 'M12 25c2-6 9-8 15-7-5 1-10 3-12 8zM24 32c6 0 11-3 13-7 0 6-6 10-13 10z')),
  ei: p('#d8cdb8', 'M24 5c10 0 17 14 17 24s-7 15-17 15S7 39 7 29 14 5 24 5z') + p('#f6f1e6', 'M24 8c8 0 14 12 14 21s-6 12.500-14 12.500S10 38 10 29 16 8 24 8z') + o('#f59f2c', 24, 29, 8) + o('#ffd27a', 21.5, 26.5, 2.5),
  melk: p('#e6ebf0', 'M11 18h26v26H11z') + p('#c5cdd6', 'M29 18h8v26h-8z') + p('#8cc4ff', 'M11 18l5-8h16l5 8z') + p('#4b8fdb', 'M15 4h18v6H15zM11 26h26v10H11z') + p('#3a78c0', 'M29 26h8v10h-8z'),
  sap: glass('#ffa63d', '#e5862a', p('#f27aa4', 'M29 2h3l-4 20h-3z') + o('#ffd27a', 12, 11, 7) + o('#ffa63d', 12, 11, 5)),
  bier: p('#d9a441', 'M35 18h4a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h-4v-4h3a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-3z') + p('#f5bf3c', 'M9 14h26v30H9z') + p('#d6952a', 'M28 14h7v30h-7z') + p('#f4f0e4', 'M7 15c-3-6 3-9 6-7 2-5 9-5 11-1 4-3 9 0 8 3 6 0 5 8 0 7H11c-2 1-4 0-4-2z'),
  water: p('#4b8fdb', 'M20 3h8v5h-8z') + p('#a9d4f7', 'M20 9h8c0 6 6 6 6 13v19a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3V22c0-7 6-7 6-13z') + p('#7bb4e6', 'M28 9c0 6 6 6 6 13v19a3 3 0 0 1-3 3h-3c1-1 1-2 1-3z') + p('#4b8fdb', 'M14 26h20v10H14z') + p('#e6f3fd', 'M20 28.500l4 5 4-5v2.500l-4 4-4-4z'),
  blikje: p('#c5cdd6', 'M14 5h20l2 4H12z') + p('#e2574c', 'M12 9h24v31H12z') + p('#b93f37', 'M29 9h7v31h-7z') + p('#c5cdd6', 'M12 40h24l-2 4H14z') + p('#f4f0e4', 'M12 28c8 2 14-9 24-8v6c-9-1-15 10-24 8z'),
  koffie: p('#c5cdd6', 'M34 21h4a6 6 0 0 1 0 14h-5v-4h5a2 2 0 0 0 0-6h-4z') + p('#eceff2', 'M7 17h28v17c0 7-5 10-14 10S7 41 7 34z') + p('#c5cdd6', 'M28 17h7v17c0 6-4 9-10 10 3-3 3-6 3-10z') + o('#eceff2', 21, 17, 14, 4) + o('#6b4226', 21, 17, 12, 2.8) + p('#a5a6a3', 'M15 11c-3-3 2-4 0-8h2c2 4-2 5 0 8zM24 11c-3-3 2-4 0-8h2c2 4-2 5 0 8z'),
  yoghurt: bowl('#f6f1e6', o('#d8455f', 17, 23, 3.5) + o('#6a5bc4', 25, 21.5, 3.5) + o('#d8455f', 32, 24, 3.5)),
  havermout: bowl('#dfc08a', p('#f0d9ae', 'M12 24h4v2h-4zM20 22h4v2h-4zM18 27h4v2h-4z') + p('#f7cf45', 'M28 19a4 4 0 1 0 .1 0z') + o('#6a5bc4', 34, 25, 2.5)),
  rijst: bowl('#eef1f3', p('#eef1f3', 'M8 24c2-9 9-13 16-13s14 4 16 13c-8 4-24 4-32 0z') + p('#c5cdd6', 'M17 17h4v2h-4zM26 15h4v2h-4zM22 21h4v2h-4zM31 21h4v2h-4zM12 22h4v2h-4z')),
  bonen: bowl('#8f4a34', o('#b5654a', 14, 23, 4, 2.6) + o('#b5654a', 23, 21, 4, 2.6) + o('#b5654a', 32, 23.5, 4, 2.6) + o('#c97d60', 20, 26, 4, 2.4) + o('#c97d60', 28, 26.5, 4, 2.4)),
  salade: bowl('#5a9a45', p('#7fc062', 'M7 24c-1-7 5-9 8-6 1-7 9-8 11-3 5-4 11 0 9 5 5-1 6 3 5 5-9 5-25 5-33-1z') + o('#e2574c', 18, 22, 4) + o('#e2574c', 31, 23, 3.5) + p('#5a9a45', 'M23 14c1 4 0 8-2 11h3c2-3 2-8 1-11z')),
  pasta: plate(p('#f0c96a', 'M10 34c-2-8 5-14 14-14s16 6 14 14c-6 4-22 4-28 0z') + p('#c98f2e', 'M13 32c1-5 6-8 11-8v2c-5 0-8 2-9 7zM24 22c7 0 11 5 11 11h-2c0-5-3-9-9-9zM18 34c1-3 3-5 7-5v2c-3 0-4 2-5 4z') + p('#e2574c', 'M16 23c1-5 5-7 9-7s8 3 8 7c-3 3-13 3-17 0z')),
  aardappel: p('#a97c43', 'M4 32c0-9 8-17 20-17s20 6 20 15-7 14-20 14S4 41 4 32z') + p('#d3a562', 'M4 29c0-8 8-14 20-14s20 5 20 13-7 11-20 11S4 37 4 29z') + p('#a97c43', 'M14 25h3v2h-3zM26 21h3v2h-3zM33 28h3v2h-3zM20 32h3v2h-3z'),
  friet: p('#f7cf45', 'M12 10h5v20h-5zM19 5h5v24h-5zM26 8h5v22h-5zM33 12h4v18h-4z') + p('#d9a72c', 'M15.500 10H17v20h-1.500zM22.500 5H24v24h-1.500zM29.500 8H31v22h-1.500z') + p('#e2574c', 'M8 22c8 5 24 5 32 0l-4 22H12z') + p('#b93f37', 'M33 24.500c3-.5 5-1.500 7-2.500l-4 22h-6z'),
  snack: p('#8c5324', 'M5 30l24-18c8-5 18 6 11 13L19 42C10 48-2 37 5 30z') + p('#c1803f', 'M5 28l24-17c7-4 14 5 8 10L16 37C8 42-1 34 5 28z') + p('#e0a865', 'M12 28h3v2h-3zM20 24h3v2h-3zM28 17h3v2h-3zM17 32h3v2h-3z'),
  kip: p('#f0e8d2', 'M33 34l7 7c4-1 6 3 3 5-3 3-6 0-5-2l-7-7z') + p('#b9742f', 'M4 22C4 11 14 5 23 8c10 3 16 17 12 26-4 6-15 6-22 3C7 34 4 29 4 22z') + p('#dda152', 'M4 21C4 11 14 5 23 8c8 3 11 13 8 21-3 5-11 6-18 4S4 27 4 21z') + p('#f3cd8b', 'M10 18c2-5 7-7 12-6-4 1-8 4-9 8z'),
  vlees: slab('#b9483f', '#7d2c27', p('#f2c4b8', 'M10 22c3-6 11-7 15-7-4 2-10 3-12 9zM29 18c5 1 10 3 10 7s-6 8-11 9c4-4 7-6 6-9-1-2-4-4-5-7z') + o('#f2e6d0', 21, 27, 3.5, 2.6)),
  gehakt: plate(o('#8c4f2b', 15, 30, 8) + o('#a9643a', 14, 28, 6) + o('#8c4f2b', 33, 30, 8) + o('#a9643a', 32, 28, 6) + o('#8c4f2b', 24, 22, 8) + o('#b9744a', 23, 20, 6)),
  vis: p('#f08a5d', 'M3 27C10 16 24 14 34 25l9-8c2 7 2 14 0 21l-9-8C24 41 10 38 3 27z') + p('#d0673c', 'M3 27c9 7 22 8 31 1l9 10c1-4 1.500-7 1.500-10L43 38l-9-8C24 41 10 38 3 27z') + o('#111', 12, 25, 1.8) + p('#f9c0a2', 'M19 20c3 4 3 9 0 13h2.500c3-4 3-9 0-13zM26 21c2 3 2 8 0 11h2.500c2-4 2-8 0-11z'),
  garnaal: p('#f08a5d', 'M40 14C28 6 8 10 7 27c-1 11 10 18 20 17l1-7c-7 1-13-3-12-9 1-7 11-9 22-6z') + p('#f9c0a2', 'M14 15l6 7-2 2-7-6zM8 26l8 2v3l-8-1zM12 38l6-5 2 2-5 6z') + p('#d0673c', 'M26 36l10-2-3 5 4 5-11 0z') + o('#111', 34, 16, 1.5),
  tofu: p('#f0e8d2', 'M5 22l12-8h26v18l-10 12H5z') + p('#d9ceb0', 'M33 22l10-8v18l-10 12z') + p('#e4dabf', 'M5 22h28v22H5z') + p('#cbbf9f', 'M11 28h3v2h-3zM22 32h3v2h-3zM14 37h3v2h-3z'),
  boter: p('#c5cdd6', 'M2 38h44v3a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z') + p('#ffe08a', 'M6 24l8-6h28l-6 6z') + p('#f7cf45', 'M6 24h30v14H6z') + p('#d9a72c', 'M36 24l6-6v14l-6 6z'),
  olie: bottle('#c9c04a', '#a39a2e', '#5a7a35'),
  saus: bottle('#e2574c', '#b93f37', '#f4f0e4'),
  mayo: bottle('#f0e6b8', '#d6c98d', '#4b8fdb', '#4b8fdb'),
  pindakaas: jar('#c1803f', '#99602b', '#e2574c'), jam: jar('#c93a54', '#992a40', '#7fc062'), honing: jar('#f0a92e', '#c98420', '#8c5324'), choco: jar('#6b4226', '#4f2f1a', '#f4f0e4'), hummus: jar('#dcbf85', '#b99a5d', '#5a9a45'),
  chips: p('#f7cf45', 'M9 6l3 2 3-2 3 2 3-2 3 2 3-2 3 2 3-2 3 2 3-2-2 19 2 19-3-2-3 2-3-2-3 2-3-2-3 2-3-2-3 2-3-2-3 2 2-19z') + p('#d9a72c', 'M33 8l3-2 3 2-2 17 2 19-3-2-3 2c1-12 1-24 0-36z') + o('#e2574c', 23, 25, 9) + o('#ffe08a', 23, 25, 6, 4),
  koek: o('#a9682f', 24, 29, 19, 15) + o('#d39a55', 24, 27, 19, 15) + o('#5f3a20', 16, 22, 2.5) + o('#5f3a20', 26, 19, 2.5) + o('#5f3a20', 34, 27, 2.5) + o('#5f3a20', 22, 31, 2.5) + o('#5f3a20', 12, 31, 2) + o('#5f3a20', 31, 36, 2),
  chocolade: p('#8a5636', 'M10 4h28v26H10z') + p('#6b4226', 'M13 7h9v9h-9zM26 7h9v9h-9zM13 19h9v9h-9zM26 19h9v9h-9z') + p('#e2574c', 'M8 24l4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3v20H8z') + p('#f4f0e4', 'M8 32h32v6H8z'),
  reep: p('#4b8fdb', 'M2 20l4 2v-2h36v2l4-2v20l-4-2v2H6v-2l-4 2z') + p('#3a78c0', 'M2 40l4-2v2h36v-2l4 2V34H2z') + p('#f4f0e4', 'M12 25h24v8H12z'),
  noten: p('#8c5324', 'M12 10c8 0 12 8 10 16-2 6-7 8-11 6S2 24 4 18c1-5 4-8 8-8z') + p('#c1803f', 'M12 10c6 1 9 8 7 14-2 5-6 7-9 5S2 24 4 18c1-5 4-8 8-8z') + p('#a9743c', 'M34 16c7 2 11 9 9 16-2 8-9 13-17 12-7-1-9-8-4-10 4-2 7-1 7-6 0-6-1-13 5-12z') + p('#dcb377', 'M34 16c6 2 8 8 6 14-2 7-8 11-14 11-5 0-7-5-4-7 4-2 7-1 7-6 0-6-1-13 5-12z'),
  banaan: p('#f7cf45', 'M8 9c-3 20 10 34 31 33 4 0 6-4 3-6C29 35 18 26 16 8z') + p('#d9a72c', 'M8 17c1 17 13 27 31 25 3 0 4.500-2 4.300-4C27 40 13 33 8 17z') + p('#7a5a2b', 'M8 4h7l1 5H8z'),
  appel: p('#e2574c', 'M24 17C20 11 6 13 6 26c0 10 7 18 12 18 3 0 3-1 6-1s3 1 6 1c5 0 12-8 12-18 0-13-14-15-18-9z') + p('#b93f37', 'M34 14c8 10-1 24-10 29 3 0 3 1 6 1 5 0 12-8 12-18 0-7-4-11-8-12z') + p('#7a5a2b', 'M22.500 7h3v11h-3z') + p('#7fc062', 'M26 11c1-6 6-8 11-7 0 5-5 8-11 7z'),
  sinaasappel: o('#ff9d3d', 24, 27, 17) + p('#e07f22', 'M35 14c7 9 0 25-15 29.500C35 46 45 32 39.500 20c-1-2.500-2.500-4.500-4.500-6z') + o('#5a9a45', 24, 12, 3, 2) + p('#7fc062', 'M25 11c2-6 8-7 12-5-1 5-6 8-12 5z') + p('#ffc27d', 'M15 22h2v2h-2zM20 18h2v2h-2zM16 30h2v2h-2z'),
  druiven: p('#7a5a2b', 'M22.500 3h3v9h-3z') + p('#7fc062', 'M25 9c3-6 10-6 14-3-2 6-9 7-14 3z') + [[13, 17], [22, 16], [31, 17], [17, 25], [26, 25], [35, 24], [21, 33], [30, 33], [25, 40]].map(([x, y]) => o('#7a56b8', x!, y!, 5.5) + o('#a585d8', x! - 1.5, y! - 1.5, 1.7)).join(''),
  bessen: p('#5a9a45', 'M12 14l5-6 7 5 7-5 5 6-12 5z') + p('#d8344f', 'M8 20c0-8 10-7 16-5 6-2 16-3 16 5 0 10-10 24-16 24S8 30 8 20z') + p('#a92239', 'M35 14c4 1 5 3 5 6 0 10-10 24-16 24 7-6 13-19 11-30z') + p('#ffd27a', 'M15 21h2v3h-2zM23 20h2v3h-2zM19 28h2v3h-2zM28 27h2v3h-2zM23 35h2v3h-2z'),
  mango: p('#f59f2c', 'M10 34C2 22 14 6 29 8c11 2 17 14 12 24-6 14-24 16-31 2z') + p('#e2574c', 'M29 8c11 2 17 14 12 24-3 7-9 11-15 12 9-10 10-24 3-36z') + p('#7a5a2b', 'M26 4h3v6h-3z') + p('#7fc062', 'M28 7c2-4 8-5 11-3-2 5-7 6-11 3z'),
  avocado: p('#3f6b2e', 'M24 4c7 0 8 8 11 13 3 4 6 8 6 14 0 8-8 13-17 13S7 39 7 31c0-6 3-10 6-14 3-5 4-13 11-13z') + p('#d9e59a', 'M24 8c4 0 5 6 8 11 2 4 5 7 5 12 0 6-6 9.500-13 9.500S11 37 11 31c0-5 3-8 5-12 3-5 4-11 8-11z') + o('#7a4a2b', 24, 30, 7) + o('#a9693f', 22, 28, 2.2),
  broccoli: p('#a9cf7a', 'M19 26h11l3 14c1 3-1 4-3 4H19c-2 0-4-1-3-4z') + o('#5a9a45', 13, 21, 9) + o('#5a9a45', 35, 21, 9) + o('#5a9a45', 24, 13, 10) + o('#7fc062', 21, 12, 5) + o('#7fc062', 11, 19, 4) + o('#7fc062', 33, 19, 4) + o('#5a9a45', 24, 24, 8),
  paprika: p('#e2574c', 'M24 16c-4-5-17-3-17 9 0 9 4 19 10 19 3 0 4-2 7-2s4 2 7 2c6 0 10-10 10-19 0-12-13-14-17-9z') + p('#b93f37', 'M24 16c4 8 4 18 0 26 3 0 4 2 7 2 6 0 10-10 10-19 0-12-13-14-17-9z') + p('#5a9a45', 'M16 14c3-4 6-3 6-7 0-3 4-4 5-2 0 5 3 5 5 9-4 4-12 4-16 0z'),
  tomaat: p('#e2453a', 'M24 13c11-2 19 5 19 15s-8 16-19 16S5 38 5 28s8-17 19-15z') + p('#b8322a', 'M35 14c6 3 8 8 8 14 0 10-8 16-19 16 12-6 17-18 11-30z') + p('#5a9a45', 'M24 5l2 7 9-1-6 5 3 6-8-4-8 4 3-6-6-5 9 1z'),
  komkommer: p('#3f7a35', 'M4 32L30 8c8-5 17 6 11 13L18 43C9 48-3 40 4 32z') + p('#5a9a45', 'M4 30L30 8c6-4 12 3 8 8L14 38C7 42-1 36 4 30z') + o('#d3e8a4', 13, 35, 9) + o('#a9cf7a', 13, 35, 6) + p('#f0f5d0', 'M12 30h2v3h-2zM9 35h3v2H9zM14 36h3v2h-3zM12 38h2v2h-2z'),
  wortel: p('#7fc062', 'M30 17c-3-6 0-11 3-14 2 3 2 6 1 8 3-3 7-4 11-3-1 4-5 7-9 7 3 0 6 1 8 4-5 3-10 2-14-2z') + p('#ff9240', 'M33 24c3-6-5-12-10-8C14 24 6 34 3 43c-1 2 1 2 2 1 10-3 21-11 28-20z') + p('#d96f22', 'M33 24c2-3 1-7-1-8-5 11-16 22-27 28 10-3 21-11 28-20zM17 22l5 4-1.500 1.500-5-3.500zM11 31l5 3-1.500 1.500-5-3z'),
  ui: p('#c98a3b', 'M24 4c0 8 18 12 18 25 0 9-8 15-18 15S6 38 6 29C6 16 24 12 24 4z') + p('#a36a25', 'M24 4c0 8 18 12 18 25 0 9-8 15-18 15 8-6 11-20 0-40z') + p('#e8b566', 'M22 13c-7 9-9 20-4 29h-2C9 33 13 20 22 13z'),
  pizza: p('#c1803f', 'M4 12c12-9 28-9 40 0l-3 6H7z') + p('#f7cf45', 'M7 16c10-6 24-6 34 0L25 43c-1 1-1 1-2 0z') + o('#e2453a', 19, 20, 4.5) + o('#e2453a', 31, 20, 4) + o('#e2453a', 24, 31, 4) + p('#5a9a45', 'M24 15h4v2h-4zM17 27h3v2h-3zM28 26h3v2h-3z'),
  ijs: p('#c98d47', 'M14 24h20L25 44h-2z') + p('#e9bf7c', 'M14 24h16l-7 20z') + o('#f6c9d6', 24, 15, 12) + o('#fbe3ea', 20, 11, 4) + p('#f6c9d6', 'M10 20h28v5a3 3 0 0 1-5 1 3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-5-1z'),
  poeder: p('#2f343a', 'M12 5h24v7H12z') + p('#5b6470', 'M9 13h30v31H9z') + p('#454d57', 'M31 13h8v31h-8z') + p('#9ad683', 'M9 21h30v14H9z') + p('#f4f0e4', 'M15 26h14v4H15z'),
  soep: bowl('#e58a3a', p('#f4b06a', 'M12 25c4-3 8 2 12-1s8 2 12-1v2c-4 3-8-2-12 1s-8-2-12 1z') + p('#7fc062', 'M18 21h3v2h-3zM29 21h3v2h-3z')),
  doos: p('#d8ab72', 'M6 14h26v30H6z') + p('#ad7f49', 'M32 14l10-5v30l-10 5z') + p('#efcf9f', 'M6 14l10-5h26l-10 5z') + p('#f4f0e4', 'M10 24h18v14H10z') + p('#111', 'M12 26h1v10h-1zM14 26h2v10h-2zM17 26h1v10h-1zM20 26h2v10h-2zM23 26h1v10h-1zM25 26h1v10h-1z'),
  fles: bottle('#9ad683', '#75b35d', '#c5cdd6') + p('#111', 'M18 28h1v6h-1zM20 28h2v6h-2zM23 28h1v6h-1zM25 28h2v6h-2zM28 28h1v6h-1z'),
};
export type Art = keyof typeof ART;
export const ARTS = Object.keys(ART) as Art[];

/** Eerst op naam, want die zegt meer dan de soort. De volgorde telt: "kaasbroodje" is een broodje. */
const NAMES: [RegExp, Art][] = [
  [/pizza/, 'pizza'], [/chocolademelk|chocomel/, 'melk'], [/soep|bouillon/, 'soep'], [/chips|nacho|popcorn/, 'chips'], [/friet|patat|frites/, 'friet'], [/frikandel|kroket|bitterbal|kaassouffle|loempia|\bworst|hotdog/, 'snack'],
  [/pindakaas|peanut butter|notenpasta/, 'pindakaas'], [/hagelslag|chocopasta|chocoladepasta|nutella|vlokken/, 'choco'], [/hummus|houmous/, 'hummus'], [/\bjam\b|confiture/, 'jam'], [/honing|stroop\b/, 'honing'],
  [/whey|proteine ?poeder|protein powder/, 'poeder'], [/croissant/, 'croissant'], [/roggebrood/, 'rogge'], [/beschuit/, 'beschuit'], [/rijstwafel|maiswafel/, 'wafel'], [/knackebrod|cracker/, 'cracker'],
  [/broodje|bollen\b|\bbol\b|pistolet|stokbrood|baguette|hamburger|burger/, 'broodje'], [/wrap|tortilla|burrito|shoarma|falafel/, 'wrap'],
  [/sinaasappelsap|\bsap\b|smoothie|juice|limonade|ranja/, 'sap'], [/\bbier\b|pils|\bbeer\b|radler/, 'bier'], [/koffie|cappuccino|espresso|latte|\bthee\b|\btea\b/, 'koffie'], [/cola|energy|fanta|sprite|frisdrank|ice tea|cassis/, 'blikje'], [/water\b|\bspa\b/, 'water'],
  [/\bijs\b|ijsje|magnum/, 'ijs'], [/chocolade|chocolate/, 'chocolade'], [/koek|cookie|biscuit|speculaas|stroopwafel|taart|cake/, 'koek'],
  [/havermout|muesli|granola|cruesli|cornflakes|brinta/, 'havermout'], [/kwark|yoghurt|yogurt|skyr|huttenkase|cottage|\bvla\b|pudding/, 'yoghurt'], [/mozzarella|burrata/, 'mozzarella'], [/kaas|cheese|brie/, 'kaas'], [/melk\b|\bmilk\b|sojadrink|haverdrink|soja drink/, 'melk'],
  [/kikkererwt|bonen\b|linzen|kidney/, 'bonen'], [/spaghetti|pasta|penne|macaroni|lasagne|\bmie\b|noedels|noodles/, 'pasta'], [/rijst|couscous|quinoa|bulgur|risotto/, 'rijst'], [/aardappel|krieltjes|puree/, 'aardappel'],
  [/kip|kalkoen|chicken/, 'kip'], [/gehakt|meatball/, 'gehakt'], [/biefstuk|steak|rund|varken|karbonade|speklap|entrecote/, 'vlees'], [/\bham\b|salami|rookvlees|cervelaat|filet americain|bacon|\bspek/, 'ham'],
  [/garnaal|garnalen|scampi/, 'garnaal'], [/zalm|tonijn|\bvis\b|kabeljauw|haring|makreel|salmon|tuna/, 'vis'], [/tofu|tempeh|tempe\b/, 'tofu'], [/\bei\b|eieren|omelet/, 'ei'],
  [/boter|margarine|halvarine/, 'boter'], [/olie\b|\boil\b/, 'olie'], [/mayo|fritessaus|knoflooksaus/, 'mayo'], [/ketchup|curry|sambal|saus\b|mosterd/, 'saus'],
  [/amandel|walnoot|walnoten|cashew|noten\b|pinda|pecan|hazelnoot|pistache/, 'noten'], [/banaan|bananen/, 'banaan'], [/sinaasappel|mandarijn|grapefruit/, 'sinaasappel'], [/appel|\bpeer\b|peren/, 'appel'], [/druif|druiven|rozijn/, 'druiven'], [/aardbei|bessen|framboos|frambozen|bramen|kersen/, 'bessen'], [/mango|perzik|nectarine|abrikoos/, 'mango'], [/avocado|guacamole/, 'avocado'],
  [/broccoli|bloemkool|spruit|boerenkool/, 'broccoli'], [/paprika/, 'paprika'], [/tomaat|tomaten/, 'tomaat'], [/komkommer|courgette|augurk/, 'komkommer'], [/wortel|peentjes/, 'wortel'], [/\bui(en)?\b|sjalot/, 'ui'], [/spinazie|\bsla\b|salade|andijvie|rucola|groente/, 'salade'],
  [/\breep\b|\bbar\b/, 'reep'], [/brood|toast/, 'snee'],
];
const KIND_ART: Record<string, Art> = {
  chips: 'chips', knackebrod: 'cracker', beschuit: 'beschuit', cracker: 'cracker', wrap: 'wrap', croissant: 'croissant', bol: 'broodje', rogge: 'rogge', brood: 'snee', cottage: 'yoghurt', yoghurt: 'yoghurt',
  mozzarella: 'mozzarella', beleg: 'jam', kaas: 'kaas', vleeswaren: 'ham', ei: 'ei', koek: 'koek', reep: 'reep', chocolade: 'chocolade', noten: 'noten', olie: 'olie', saus: 'saus', ontbijt: 'havermout', pasta: 'pasta', drank: 'fles',
};
const plain = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function artOf(name: string, unit: 'g' | 'ml', kind = ''): Art {
  const text = plain(name);
  return NAMES.find(x => x[0].test(text))?.[1] ?? KIND_ART[kind] ?? (unit === 'ml' ? 'fles' : 'doos');
}
export const artSvg = (a: Art, cls = ''): string => `<svg class="art${cls}" viewBox="0 0 48 48" aria-hidden="true">${ART[a]}</svg>`;
