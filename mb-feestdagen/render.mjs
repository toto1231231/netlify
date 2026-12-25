// node render.mjs            -> mb-feestdagen.mp4 + mb-feestdagen-eindbeeld.png
// node render.mjs --stills   -> alleen controlebeelden in stills/
// node render.mjs --stills 1.0,1.03   -> eigen tijden
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");

const map = dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
async function open() {
  const p = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on("pageerror", e => { console.error(e); process.exit(1); });
  await p.goto(pathToFileURL(join(map, "index.html")).href + "?render");
  await p.evaluate(() => window.ready);
  return p;
}
const schiet = async (p, t, path) => { await p.evaluate(t => render(t), t); await p.screenshot({ path }); };

const i = process.argv.indexOf("--stills");
if (i > 0) {
  const tijden = (process.argv[i + 1] ?? "0.6,1.2,1.9,2.7,3.5,7.5").split(",").map(Number);
  mkdirSync(join(map, "stills"), { recursive: true });
  const p = await open();
  for (const t of tijden) await schiet(p, t, join(map, "stills", `t${t.toFixed(2)}.png`));
} else {
  const frames = join(map, "frames"); rmSync(frames, { recursive: true, force: true }); mkdirSync(frames);
  const pages = await Promise.all(Array.from({ length: 4 }, open));
  const { duur, fps } = await pages[0].evaluate(() => ({ duur: CONFIG.duur, fps: CONFIG.fps }));
  const n = duur * fps; let next = 0;
  await Promise.all(pages.map(async p => { for (let f; (f = next++) < n;) await schiet(p, f / fps, join(frames, String(f).padStart(4, "0") + ".png")); }));
  await schiet(pages[0], 7.5, join(map, "mb-feestdagen-eindbeeld.png"));
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", fps, "-i", join(frames, "%04d.png"),
    "-vf", "scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p",
    "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", "16", "-level", "4.2", "-refs", "4", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-r", fps, "-an", "-movflags", "+faststart", join(map, "mb-feestdagen.mp4")].map(String), { stdio: "inherit" });
  if (r.status) process.exit(r.status);
}
await browser.close();
