// Runs tests/combat-interactions.html in headless Chromium and fails on any FAIL line.
// Files are served straight from the checkout through request interception, so no server is needed.
// Usage: node tools/ci/browser-suite.mjs [chrome-executable]
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const types = {html:'text/html', js:'text/javascript', mjs:'text/javascript', cjs:'text/javascript', css:'text/css',
  webp:'image/webp', png:'image/png', jpg:'image/jpeg', json:'application/json', svg:'image/svg+xml'};

export async function serveRepo(context) {
  await context.route('http://game.test/**', route => {
    const file = path.join(root, decodeURIComponent(new URL(route.request().url()).pathname));
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return route.fulfill({status:404, body:''});
    return route.fulfill({status:200, body:fs.readFileSync(file), contentType:types[path.extname(file).slice(1)] ?? 'application/octet-stream'});
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const browser = await chromium.launch(process.argv[2] ? {executablePath:process.argv[2]} : {});
  const context = await browser.newContext({viewport:{width:1280, height:900}});
  await serveRepo(context);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://game.test/tests/combat-interactions.html');
  await page.waitForSelector('#results[data-result]', {timeout:180000});
  const result = await page.$eval('#results', el => ({status:el.dataset.result, text:el.textContent}));
  console.log(result.text);
  if (errors.length) console.log('Page errors:\n' + errors.join('\n'));
  await browser.close();
  process.exit(result.status === 'pass' ? 0 : 1);
}
