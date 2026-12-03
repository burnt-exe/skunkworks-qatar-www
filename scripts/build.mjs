import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { locales } from '../src/content.mjs';
import { renderPage } from '../src/render.mjs';

const checkOnly = process.argv.includes('--check');
const outputs = [['index.html', locales.ar], ['en/index.html', locales.en]];

for (const [path, copy] of outputs) {
  const url = new URL('../' + path, import.meta.url);
  const expected = renderPage(copy);
  if (checkOnly) {
    const actual = await readFile(url, 'utf8').catch(() => '');
    if (actual !== expected) {
      throw new Error(`${path} is out of date. Run npm run build and commit both generated pages.`);
    }
  } else {
    await mkdir(fileURLToPath(new URL('.', url)), { recursive: true });
    await writeFile(url, expected);
  }
  console.log(`${checkOnly ? 'Verified' : 'Generated'} ${path} (${copy.locale}, ${copy.direction})`);
}
