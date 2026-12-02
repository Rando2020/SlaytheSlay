// Moves the inline <style> and <script> out of index.html into game.css and game.js, and points the tests at a
// helper that reassembles the old single-file text, so their source searches keep working unchanged.
// It is deterministic and safe to rerun on a newer main:
//
//   node tools/refactor/split-index.mjs          # split, then run node --test tests/*.cjs
//   node tools/refactor/split-index.mjs --check  # report what would change, write nothing
//
// game.css and game.js sit next to index.html, so every relative asset path (url(assets/...), assets/...) still
// resolves the same way. game.js stays a classic script in the same position, so load order is unchanged.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const check = process.argv.includes('--check');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const write = (file, text) => { if (!check) fs.writeFileSync(path.join(root, file), text); console.log((check ? 'would write ' : 'wrote ') + file); };

let html = read('index.html');
if (html.includes('<link rel="stylesheet" href="game.css">')) { console.log('index.html is already split'); process.exit(0); }

const styles = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)];
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
if (styles.length !== 1 || scripts.length !== 1) throw Error(`Expected one inline <style> and one inline <script>, found ${styles.length} and ${scripts.length}`);
const [styleTag, css] = styles[0];
const [scriptTag, js] = scripts[0];

html = html.replace(styleTag, '<link rel="stylesheet" href="game.css">').replace(scriptTag, '<script src="game.js"></script>');
write('game.css', css.replace(/^\n/, ''));
write('game.js', js.replace(/^\n/, ''));
write('index.html', html);

// The co-op room server only serves files on its allowlist.
const server = read('tools/coop-server.cjs');
if (!server.includes("'game.js'")) write('tools/coop-server.cjs', server.replace("'index.html', 'coop-online.js',", "'index.html', 'game.js', 'game.css', 'coop-online.js',"));

// Tests and tools that read index.html as text get the reassembled single-file source instead.
const helper = 'tests/helpers/game-source.cjs';
const readers = /(?:fs\.)?readFileSync\(\s*(?:path\.join\([^()]*index\.html'\s*\)|require\('node:path'\)\.join\([^()]*index\.html'\s*\)|path\.resolve\([^()]*index\.html'\s*\)|'index\.html')\s*,\s*'utf8'\s*\)/g;
for (const dir of ['tests', 'tools']) for (const name of fs.readdirSync(path.join(root, dir))) {
  if (!/\.c?js$/.test(name)) continue;
  const file = `${dir}/${name}`, text = read(file);
  if (!readers.test(text)) continue;
  readers.lastIndex = 0;
  const rel = path.relative(path.join(root, dir), path.join(root, helper)).replace(/\\/g, '/');
  write(file, text.replace(readers, `require('./${rel.replace(/^\.\//, '')}')()`.replace("require('./../", "require('../")));
}
