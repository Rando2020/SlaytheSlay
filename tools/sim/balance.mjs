// Balance simulator: plays real Combat Lab fights in headless Chromium with a simple heuristic bot
// and writes win rates, turns, HP lost, card usage and Sanctum draw counts.
//
//   npm install --no-save playwright@1 && npx playwright install chromium
//   node tools/sim/balance.mjs                      # full matrix, 6 fights per setup
//   node tools/sim/balance.mjs --fights 3 --heroes oath --encounters hex,king
//   node tools/sim/balance.mjs --chrome /usr/bin/google-chrome --workers 4
//   node tools/sim/balance.mjs --report        # rebuild report.md from saved results only
//
// Every finished fight is appended to output/balance/fights.jsonl, and a rerun skips setups that already have
// enough fights there, so a long run can be split up or resumed. Pass --fresh to start over.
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
const OUT = path.resolve(root, args.out ?? 'output/balance');
const LOG = path.join(OUT, 'fights.jsonl');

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
fs.mkdirSync(OUT, {recursive:true});
if (args.fresh) fs.rmSync(LOG, {force:true});
const readLog = () => fs.existsSync(LOG) ? fs.readFileSync(LOG, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line)) : [];
const done = new Map();
for (const r of readLog()) if (!r.error) done.set(r.setup + '|' + r.encounter, (done.get(r.setup + '|' + r.encounter) ?? 0) + 1);
const jobs = args.report ? [] : setups.flatMap(setup => encounters.flatMap(encounter =>
  Array.from({length:Math.max(0, FIGHTS - (done.get(label(setup) + '|' + encounter.keys.join(',')) ?? 0))}, () => ({setup, encounter}))));
console.log(`${jobs.length} fights to run`);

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

// Workers share one browser. A crashed page, context or browser is replaced and the fight retried once.
let browser = null, launching = null;
const getBrowser = async () => {
  if (browser?.isConnected()) return browser;
  launching ??= chromium.launch(args.chrome ? {executablePath:args.chrome} : {}).then(b => { browser = b; launching = null; return b; });
  return launching;
};
const errors = new Set();
let next = 0, finished = 0;
const started = Date.now();
async function openPage() {
  const context = await (await getBrowser()).newContext({viewport:{width:1280, height:800}, reducedMotion:'reduce'});
  await serveRepo(context);
  // The game paces its turns with setTimeout pauses for animation. Compress them (default 10x) so fights run faster;
  // the order of events is unchanged. --speed 1 plays at normal pace.
  const speed = Number(args.speed ?? 10);
  if (speed !== 1) await context.addInitScript(speed => {
    const original = window.setTimeout;
    window.setTimeout = (fn, ms = 0, ...rest) => original(fn, Math.floor((Number(ms) || 0) / speed), ...rest);
  }, speed);
  const page = await context.newPage();
  page.on('pageerror', error => errors.add(error.message));
  return {context, page};
}
if (jobs.length) await Promise.all(Array.from({length:Math.min(WORKERS, jobs.length)}, async () => {
  let session = null, used = 0;
  while (next < jobs.length) {
    const job = jobs[next++];
    let result;
    for (let attempt = 0; attempt < 2 && !result; attempt++) {
      try {
        if (!session || used >= 20) { await session?.context.close().catch(() => {}); session = await openPage(); used = 0; }
        used++;
        result = await fight(session.page, job);
      } catch (error) {
        await session?.context.close().catch(() => {});
        session = null;
        if (attempt === 1) result = {setup:label(job.setup), encounter:job.encounter.keys.join(','), kind:job.encounter.kind, error:error.message.split('\n')[0]};
      }
    }
    fs.appendFileSync(LOG, JSON.stringify(result) + '\n');
    if (++finished % 25 === 0) console.log(`${finished}/${jobs.length} fights, ${Math.round((Date.now() - started) / 1000)}s`);
  }
  await session?.context.close().catch(() => {});
}));
await browser?.close();
const results = readLog().filter(r => setups.some(s => label(s) === r.setup) && encounters.some(e => e.keys.join(',') === r.encounter));

// Report.
const mean = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
const pct = x => Math.round(x * 100) + '%';
const groupBy = (xs, key) => xs.reduce((m, x) => m.set(key(x), [...(m.get(key(x)) ?? []), x]), new Map());
const ok = results.filter(r => !r.error);
const row = rs => [pct(mean(rs.map(r => r.win ? 1 : 0))), mean(rs.map(r => r.turns)).toFixed(1), mean(rs.map(r => r.hpLost)).toFixed(1)];
let md = `# Balance simulation\n\n${ok.length} fights (up to ${FIGHTS} per setup and encounter), ${results.length - ok.length} errors, ` +
  `${results.filter(r => r.stuck).length} stuck. Starter decks at floor 3 (fights), 6 (elites) and 13 (boss). ` +
  'Heuristic bot, same for every setup: compare rows, do not read the numbers as player win rates.\n\n';
md += '## By setup\n\n| Setup | Win rate | Fights won | Elites won | Boss won | Avg turns | Avg HP lost | Sanctum cards per turn |\n|---|---|---|---|---|---|---|---|\n';
for (const [setup, rs] of groupBy(ok, r => r.setup)) {
  const by = kind => { const k = rs.filter(r => r.kind === kind); return k.length ? pct(mean(k.map(r => r.win ? 1 : 0))) : '–'; };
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
if (errors.size) md += `\n## Page errors\n\n${[...errors].map(e => '- `' + e + '`').join('\n')}\n`;
fs.writeFileSync(path.join(OUT, 'report.md'), md);
console.log(md);
