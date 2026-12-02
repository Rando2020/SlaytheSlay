'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createCoopServer} = require('../tools/coop-server.cjs');

const root = path.join(__dirname, '..');
const ctx = vm.createContext({document:{addEventListener(){}}});
for (const name of ['assets/maps/act01/registry.js', 'src/act-map.js'])
  vm.runInContext(fs.readFileSync(path.join(root, name), 'utf8'), ctx);
const map = vm.runInContext('ActMap', ctx);

// Every device in an online room loads the game from the co-op server, so the
// host's map can only show what that server is willing to hand out.
test('online co-op serves every map asset, including the room symbols', async t => {
  const server = createCoopServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const files = new Set(Object.values(map.act.art).flatMap(group => Object.values(group)));
  assert.ok([...files].some(file => file.endsWith('.svg')), 'expected the room symbols to be SVG files');
  for (const file of files) {
    const res = await fetch(base + map.act.root + file);
    await res.arrayBuffer();
    assert.equal(res.status, 200, map.act.root + file + ' is not served in online co-op');
    assert.match(res.headers.get('content-type'), /^image\//, map.act.root + file + ' has the wrong type');
  }
  const symbol = await fetch(base + map.act.root + map.act.art.icons.combat);
  await symbol.arrayBuffer();
  assert.equal(symbol.headers.get('content-type'), 'image/svg+xml');
  assert.match(symbol.headers.get('content-security-policy'), /sandbox/);
});
