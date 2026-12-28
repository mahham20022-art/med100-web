// Production build, run in CI after the checks (the repo itself stays plain ES modules,
// so the app still runs unbuilt for local work).
//   - bundles and minifies js/app.js into build/ with content-hashed names; the question
//     banks, ICU bank and heavy screens become their own chunks, loaded when needed;
//   - minifies css/med100.css into build/ with a hashed name;
//   - rewrites index.html to load them (with modulepreload for the first-screen chunks);
//   - writes sw.js: hashed files are cached once and kept across deploys, so a deploy only
//     re-downloads the chunks that actually changed.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let esbuild;
for (const p of ['esbuild', '/opt/npm-tools/node_modules/esbuild']) { try { esbuild = require(p); break; } catch { /* next */ } }
if (!esbuild) { console.error('esbuild not found: npm i --no-save esbuild'); process.exit(1); }

rmSync('build', { recursive: true, force: true });
const js = await esbuild.build({
  entryPoints: ['js/app.js'], bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2020',
  outdir: 'build', entryNames: 'app-[hash]', chunkNames: 'c-[hash]', metafile: true, legalComments: 'none', logLevel: 'warning',
});
const css = await esbuild.build({
  entryPoints: ['css/med100.css'], bundle: true, minify: true, outdir: 'build', entryNames: 'med100-[hash]',
  loader: { '.woff': 'file', '.woff2': 'file', '.png': 'file', '.svg': 'file' }, assetNames: 'a-[hash]', metafile: true, logLevel: 'warning',
});

const outs = Object.entries(js.metafile.outputs);
const [entry, entryMeta] = outs.find(([, m]) => m.entryPoint === 'js/app.js');
const firstChunks = entryMeta.imports.filter((i) => i.kind === 'import-statement').map((i) => i.path);
const cssFile = Object.entries(css.metafile.outputs).find(([, m]) => m.entryPoint)[0];

let html = readFileSync('index.html', 'utf8');
const preload = [entry, ...firstChunks].map((f) => `<link rel="modulepreload" href="${f}">`).join('\n');
html = html.replace(/<link rel="stylesheet" href="css\/med100\.css[^"]*">/, `<link rel="stylesheet" href="${cssFile}">`)
  .replace('<script type="module" src="js/app.js"></script>', `${preload}\n<script type="module" src="${entry}"></script>`);
if (!html.includes(entry) || !html.includes(cssFile)) { console.error('index.html: script or stylesheet tag not found'); process.exit(1); }
writeFileSync('index.html', html);

const built = readdirSync('build').map((f) => `./build/${f}`);
const id = createHash('sha256').update(built.sort().join('|') + html).digest('hex').slice(0, 10);
const shell = ['./', './index.html', './install.js', './splash.js', './manifest.webmanifest', './icons/Icon-192.png',
  // posters and portraits only: the 3D models load with the first fight, the pixel art only without WebGL
  ...readdirSync('img/fight3d').filter((f) => /^(still|face)-/.test(f)).map((f) => `./img/fight3d/${f}`),
  './img/arcade/logo.png', './img/arcade/press-start.png', './img/arcade/insert-coin.png'];
let sw = readFileSync('sw.js', 'utf8');
sw = sw.replace(/const BUILD = '[^']*';/, `const BUILD = '${id}';`)
  .replace(/const SHELL_FILES = \[[\s\S]*?\];/, `const SHELL_FILES = ${JSON.stringify(shell, null, 1)};`)
  .replace(/const HASHED_FILES = \[[\s\S]*?\];/, `const HASHED_FILES = ${JSON.stringify(built, null, 1)};`);
writeFileSync('sw.js', sw);

// Mortal Rounds answer key for the live server: { "topic:id": first 12 hex of
// SHA-256("med100:" + qid + "|" + right option text) }, the same hash the app sends.
{
  const { getQuestionBank, loadBanks } = await import('../js/data/questions.js');
  const { ICU_QUESTIONS } = await import('../js/data/icu/questions.js');
  await loadBanks();
  const h = (qid, text) => createHash('sha256').update('med100:' + qid + '|' + text).digest('hex').slice(0, 12);
  const key = {};
  // Exactly the questions Mortal Rounds can show (the Daily Round is picked from these keys).
  for (const q of getQuestionBank()) { const qid = `${q.topicId}:${q.id}`; key[qid] = h(qid, q.options[q.correct]); }
  for (const q of ICU_QUESTIONS) { const qid = `icu:${q.topicSlug}:${q.id}`; key[qid] = h(qid, q.options[q.correct]); }
  writeFileSync('fight-key.json', JSON.stringify(key));
  console.log(`fight-key.json: ${Object.keys(key).length} questions`);
}

const gz = (f) => require('node:zlib').gzipSync(readFileSync(f)).length;
console.log(`build ${id}: ${built.length} files; first screen ${[entry, ...firstChunks].map((f) => `${f} ${(gz(f) / 1024).toFixed(0)}KB gz`).join(', ')}`);
