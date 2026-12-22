import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

/** Schrijft sw.js met een lijst van alle bestanden, zodat de app na één keer laden offline werkt. */
function serviceWorker(): Plugin {
  return {
    name: 'hapklaar-sw',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const pub = readdirSync('public');
      const files = [...Object.keys(bundle).filter(f => f !== 'index.html'), ...pub];
      const hash = createHash('sha256').update(files.join());
      hash.update(readFileSync('index.html')).update(readFileSync('src/sw.js'));
      for (const f of pub) hash.update(readFileSync('public/' + f));
      const source = readFileSync('src/sw.js', 'utf8')
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace('__FILES__', JSON.stringify(['./', ...files.map(f => './' + f)]));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({ base: './', plugins: [serviceWorker()] });
