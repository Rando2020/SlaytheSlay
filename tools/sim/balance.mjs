// Balance simulator: plays real Combat Lab fights in headless Chromium with a simple heuristic bot
// and writes win rates, turns, HP lost, card usage and Sanctum draw counts.
//
//   npm install --no-save playwright@1 && npx playwright install chromium
//   node tools/sim/balance.mjs                      # full matrix, 6 fights per setup
//   node tools/sim/balance.mjs --fights 3 --heroes oath --encounters hex,king
//   node tools/sim/balance.mjs --chrome /usr/bin/google-chrome --workers 4
//
// Each fight starts a fresh run with the hero's starter deck at a fixed floor (3 for fights, 6 for elites,
// 13 for the boss), so results compare heroes, gods and rules on equal footing. They are not full-run win rates.
// The bot is deliberately simple and the same for every setup: treat its numbers as relative, not absolute.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, arg, i, all) =>
  arg.startsWith('--') ? [...pairs, [arg.slice(2), all[i + 1]?.startsWith('--') || all[i + 1] === undefined ? 'true' : all[i + 1]]] : pairs, []));
const FIGHTS = Number(args.fights ?? 6);
const WORKERS = Number(args.workers ?? 4);
const OUT = path.join(root, args.out ?? 'output/balance');

const ENCOUNTERS = [
  {keys:['spore'], kind:'fight'}, {keys:['tick','tick'], kind:'fight'}, {keys:['scrap'], kind:'fight'},
  {keys:['rustjaw'], kind:'fight'}, {keys:['spore','tick'], kind:'fight'}, {keys:['mask'], kind:'fight'},
  {keys:['scrap','spore'], kind:'fight'}, {keys:['mask','tick'], kind:'fight'}, {keys:['rustjaw','tick'], kind:'fight'},
  {keys:['spore','spore'], kind:'fight'},
  {keys:['warden'], kind:'elite'}, {keys:['hex'], kind:'elite'}, {keys:['jugg'], kind:'elite'}, {keys:['knight'], kind:'elite'},
  {keys:['king'], kind:'boss'}
];
const FLOOR = {fight:3, elite:6, boss:13};
const SETUPS = [
  {hero:'aether'}, {hero:'bellfounder'}, {hero:'oath', oath:''},
  ...['aurel','varran','orun','mora'].flatMap(oath => [{hero:'oath', oath, sanctum:'return'}, {hero:'oath', oath, sanctum:'cycle'}])
];
const label = s => s.hero === 'oath' ? `oath:${s.oath || 'unsworn'}${s.sanctum ? ':' + s.sanctum : ''}` : s.hero;

const heroFilter = args.heroes?.split(','), encounterFilter = args.encounters?.split(',');
const setups = SETUPS.filter(s => !heroFilter || heroFilter.includes(s.hero) || heroFilter.includes(label(s)));
const encounters = ENCOUNTERS.filter(e => !encounterFilter || encounterFilter.includes(e.keys.join(',')) || e.keys.some(k => encounterFilter.includes(k)));
const jobs = setups.flatMap(setup => encounters.flatMap(encounter => Array.from({length:FIGHTS}, () => ({setup, encounter}))));

const types = {html:'text/html', js:'text/javascript', mjs:'text/javascript', cjs:'text/javascript', css:'text/css',
  webp:'image/webp', png:'image/png', jpg:'image/jpeg', json:'application/json', svg:'image/svg+xml'};
async function serveRepo(context) {
  await context.route('http://game.test/**', route => {
    const file = path.join(root, decodeURIComponent(new URL(route.request().url()).pathname));
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return route.fulfill({status:404, body:''});
    return route.fulfill({status:200, body:fs.readFileSync(file), contentType:types[path.extname(file).slice(1)] ?? 'application/octet-stream'});
  });
}

// The bot. Pure function of the inspected state, so it is the same for every setup.
function choose(state) {
  const {actions} = state;
  if (state.dialog) {
    const pick = actions.findIndex(a => a.action === 'mpick');
    return pick >= 0 ? pick : actions.findIndex(a => a.action === 'mclose');
  }
  const cards = new Map(state.hand.map(c => [c.uid, c]));
  const alive = state.enemies.filter(e => e.hp > 0);
  const incoming = alive.reduce((sum, e) => sum + (e.intent?.a ?? 0) * (e.intent?.x ?? 1), 0);
  const exposed = incoming > (state.block ?? 0);
  const weakest = alive.slice().sort((a, b) => a.hp + a.block - (b.hp + b.block))[0];
  const score = action => {
    if (action.type !== 'play') return -Infinity;
    const card = cards.get(action.uid);
    let s = 0;
    if (card.type === 'pow') s = 50;
    else if (card.type === 'skl' && !card.targeted) s = exposed ? 40 : 10;
    else if (card.type === 'atk' || card.targeted) s = 30 + (action.target === weakest?.index ? 5 : 0);
    else s = 5;
    if (card.cost === 0) s += 3;
    if (card.tier) s += 2;
    return s;
  };
  let best = -1, bestScore = -Infinity;
  actions.forEach((action, i) => { const s = score(action); if (s > bestScore) { best = i; bestScore = s; } });
  return best >= 0 ? best : actions.findIndex(a => a.type === 'endTurn');
}

async function fight(page, {setup, encounter}) {
  const params = new URLSearchParams({dev:'combat', hero:setup.hero, oath:setup.oath ?? '', encounter:encounter.keys.join(','),
    floor:String(FLOOR[encounter.kind])});
  if (setup.sanctum === 'cycle') params.set('sanctum', 'cycle');
  await page.goto('http://game.test/index.html?' + params);
  await page.waitForFunction(() => window.hollowLab?.inspect().screen === 'combat', null, {timeout:30000});
  let state = await page.evaluate(() => hollowLab.inspect());
  const hpStart = state.hp, plays = {}, divinePerTurn = [];
  let turn = 0, steps = 0;
  while (state.screen === 'combat' && steps < 600) {
    if (state.busy && !state.dialog) { await page.waitForTimeout(40); state = await page.evaluate(() => hollowLab.inspect()); continue; }
    if (!state.dialog && state.turn !== turn) { turn = state.turn; divinePerTurn.push(state.hand.filter(c => c.tier > 0).length); }
    const index = choose(state);
    if (index < 0) break;
    const action = state.actions[index];
    if (action.type === 'play') { const name = state.hand.find(c => c.uid === action.uid).name; plays[name] = (plays[name] ?? 0) + 1; }
    state = await page.evaluate(([r, i]) => hollowLab.act(r, i), [state.revision, index]);
    steps++;
  }
  const win = state.screen === 'reward';
  return {setup:label(setup), encounter:encounter.keys.join(','), kind:encounter.kind, win, stuck:!win && state.screen === 'combat',
    turns:turn, hpStart, hpEnd:win ? state.hp : 0, hpLost:hpStart - (win ? state.hp : 0), plays, divinePerTurn};
}

const browser = await chromium.launch(args.chrome ? {executablePath:args.chrome} : {});
const results = [], errors = [];
let next = 0;
const started = Date.now();
await Promise.all(Array.from({length:Math.min(WORKERS, jobs.length)}, async () => {
  const context = await browser.newContext({viewport:{width:1280, height:800}, reducedMotion:'reduce'});
  await serveRepo(context);
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  while (next < jobs.length) {
    const job = jobs[next++];
    try { results.push(await fight(page, job)); }
    catch (error) { results.push({setup:label(job.setup), encounter:job.encounter.keys.join(','), kind:job.encounter.kind, error:error.message}); }
    if (results.length % 25 === 0) console.log(`${results.length}/${jobs.length} fights, ${Math.round((Date.now() - started) / 1000)}s`);
  }
  await context.close();
}));
await browser.close();

// Report.
fs.mkdirSync(OUT, {recursive:true});
fs.writeFileSync(path.join(OUT, 'fights.json'), JSON.stringify({fights:FIGHTS, results, pageErrors:[...new Set(errors)]}, null, 1));
const mean = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
const pct = x => Math.round(x * 100) + '%';
const groupBy = (xs, key) => xs.reduce((m, x) => m.set(key(x), [...(m.get(key(x)) ?? []), x]), new Map());
const ok = results.filter(r => !r.error);
const row = rs => [pct(mean(rs.map(r => r.win ? 1 : 0))), mean(rs.map(r => r.turns)).toFixed(1), mean(rs.map(r => r.hpLost)).toFixed(1)];
let md = `# Balance simulation\n\n${ok.length} fights (${FIGHTS} per setup and encounter), ${results.length - ok.length} errors, ` +
  `${results.filter(r => r.stuck).length} stuck. Starter decks at floor 3 (fights), 6 (elites) and 13 (boss). ` +
  'Heuristic bot, same for every setup: compare rows, do not read the numbers as player win rates.\n\n';
md += '## By setup\n\n| Setup | Win rate | Fights won | Elites won | Boss won | Avg turns | Avg HP lost | Sanctum cards per turn |\n|---|---|---|---|---|---|---|---|\n';
for (const [setup, rs] of groupBy(ok, r => r.setup)) {
  const by = kind => pct(mean(rs.filter(r => r.kind === kind).map(r => r.win ? 1 : 0)));
  const [win, turns, hp] = row(rs);
  md += `| ${setup} | ${win} | ${by('fight')} | ${by('elite')} | ${by('boss')} | ${turns} | ${hp} | ${mean(rs.flatMap(r => r.divinePerTurn)).toFixed(2)} |\n`;
}
md += '\n## By encounter (all setups)\n\n| Encounter | Win rate | Avg turns | Avg HP lost |\n|---|---|---|---|\n';
for (const [encounter, rs] of groupBy(ok, r => r.encounter)) md += `| ${encounter} | ${row(rs).join(' | ')} |\n`;
md += '\n## Most played cards per setup\n\n';
for (const [setup, rs] of groupBy(ok, r => r.setup)) {
  const totals = {};
  rs.forEach(r => Object.entries(r.plays).forEach(([name, n]) => { totals[name] = (totals[name] ?? 0) + n; }));
  const top = Object.entries(totals).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, n]) => `${name} ${(n / rs.length).toFixed(1)}`);
  md += `- **${setup}**: ${top.join(', ')} (plays per fight)\n`;
}
if (errors.length) md += `\n## Page errors\n\n${[...new Set(errors)].map(e => '- `' + e + '`').join('\n')}\n`;
fs.writeFileSync(path.join(OUT, 'report.md'), md);
console.log(md);
