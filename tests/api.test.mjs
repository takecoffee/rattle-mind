// Runs the built server on a spare port with a temporary data folder. Usage: node --test tests/api.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import { spawn, execFileSync } from 'node:child_process';

const PORT = 4899;
const DISTRO = process.env.RATTLE_DISTRO ?? 'Ubuntu-24.04';
const wsl = (...args) => ['-d', DISTRO, '--', ...args];
let server, folder;

function start() {
  server = spawn('wsl.exe', wsl('./build/rattle-mind', String(PORT), folder, 'web'), { stdio: 'ignore' });
}
function raw(method, path, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body);
    const req = http.request({ host: '127.0.0.1', port: PORT, path, method, agent: false,
      headers: { Host: `localhost:${PORT}`, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data), ...headers } },
      res => { let t = ''; res.setEncoding('utf8'); res.on('data', c => t += c); res.on('end', () => resolve({ status: res.statusCode, text: t })); });
    req.on('error', reject); req.end(data);
  });
}
async function call(path, body = {}) {
  const r = await raw('POST', '/api/' + path, body);
  return { status: r.status, ...JSON.parse(r.text) };
}
async function up() {
  for (let i = 0; i < 100; i++) {
    try { await call('maps'); return; } catch { await new Promise(r => setTimeout(r, 100)); }
  }
  throw new Error('the server did not start');
}
async function stop() {
  execFileSync('wsl.exe', wsl('pkill', '-f', `rattle-mind ${PORT}`));
  await new Promise(r => setTimeout(r, 300));
}
async function fresh() {
  const { id } = await call('create', { title: 'T' });
  const op = (name, rest = {}) => call('op', { map: id, op: name, ...rest });
  return { id, op, view: () => call('open', { map: id }) };
}
const byText = (v, t) => v.sheet.topics.find(x => x.text === t);

before(async () => {
  folder = execFileSync('wsl.exe', wsl('mktemp', '-d', '/tmp/rattle-mind-test.XXXXXX')).toString().trim();
  start(); await up();
});
after(stop);

test('first run has the sample, with its styles', async () => {
  const { maps, themes } = await call('maps');
  assert.equal(maps[0].title, 'Getting Started');
  assert.ok(themes.length >= 5);
  const v = await call('open', { map: maps[0].id });
  assert.equal(byText(v, 'My Project').children.length, 5);
  assert.equal(byText(v, 'Deadline: Friday').style.color, '#ff5f57');
  assert.equal(byText(v, 'Next step?').style.shape, 'diamond');
  assert.equal(v.sheet.floating.length, 1);
});

test('add, edit, delete, undo and redo', async () => {
  const { op, view } = await fresh();
  let v = await op('add_child', { id: 1, text: 'A' });
  const a = v.select[0];
  v = await op('add_sibling', { id: a, text: 'B' });
  const b = v.select[0];
  v = await op('add_sibling', { id: a, text: 'first', before: true });
  assert.deepEqual(v.sheet.topics.find(t => t.id === 1).children.slice(3), [v.select[0], a, b]);
  v = await op('text', { id: a, text: 'Đỉnh "cũ" \\ 😀\n<b>' });
  assert.equal(v.sheet.topics.find(t => t.id === a).text, 'Đỉnh "cũ" \\ 😀\n<b>');
  v = await op('delete', { ids: [a, b] });
  assert.equal(v.sheet.topics.find(t => t.id === a), undefined);
  v = await op('undo');
  assert.ok(v.sheet.topics.find(t => t.id === b));
  v = await op('redo');
  assert.ok(!v.sheet.topics.find(t => t.id === b));
  for (let i = 0; i < 5; i++) v = await op('undo');
  assert.equal(v.canUndo, false);
  assert.equal((await view()).sheet.topics.length, 4);
});

test('the central topic stays, and a branch cannot move into itself', async () => {
  const { op, view } = await fresh();
  await op('delete', { ids: [1] });
  assert.equal((await view()).sheet.topics.length, 4);
  const c = (await op('add_child', { id: 2, text: 'c' })).select[0];
  assert.equal((await op('move', { ids: [2], parent: c })).status, 422);
  assert.equal((await op('move', { ids: [1], parent: 3 })).status, 422);
  let v = await op('move', { ids: [c, 4], parent: 1, before: 2 });
  assert.deepEqual(v.sheet.topics.find(t => t.id === 1).children, [c, 4, 2, 3]);
  v = await op('float', { id: c, x: 10, y: 20 });
  assert.deepEqual(v.sheet.floating, [c]);
  v = await op('move', { ids: [c], parent: 2 });
  assert.deepEqual(v.sheet.floating, []);
  v = await op('add_parent', { id: 3, text: 'P' });
  assert.deepEqual(byText(v, 'P').children, [3]);
});

test('copy, paste, duplicate and links', async () => {
  const { op } = await fresh();
  await op('style', { ids: [2], key: 'color', value: '#ff0000' });
  await op('copy', { ids: [2] });
  let v = await op('paste', { id: 3 });
  assert.equal(v.sheet.topics.find(t => t.id === v.select[0]).own.color, '#ff0000');
  v = await op('paste_text', { id: 4, text: 'x\n\ty\n\t\tz\nw' });
  assert.equal(v.select.length, 2);
  assert.equal(byText(v, 'z').parent, byText(v, 'y').id);
  await op('duplicate', { id: 2 });
  await op('link_add', { from: 2, to: 3 });
  const { id } = await fresh();
  assert.ok(id);
  v = await op('delete', { ids: [2] });
  const l = await call('layout', { map: v.map, sizes: [] });
  assert.equal(l.links.length, 0);
});

test('bad styles and operations are refused', async () => {
  const { op } = await fresh();
  for (const [key, value] of [['color', 'red;x'], ['fill', '#12345'], ['size', '9999'], ['shape', 'x'], ['onload', '1']])
    assert.equal((await op('style', { ids: [2], key, value })).status, 422, key);
  assert.equal((await op('nothing')).status, 422);
  assert.equal((await op('add_child', { id: 999, text: '' })).status, 422);
  assert.equal((await call('open', { map: '../../etc/passwd' })).status, 422);
  assert.equal((await raw('POST', '/api/op', '{"a":')).status, 400);
});

test('no structure makes topics overlap', async () => {
  const { id, op } = await fresh();
  await op('paste_text', { id: 2, text: 'a\n\tb\n\tc\n\t\td\ne' });
  await op('paste_text', { id: 3, text: 'a\n\tb\n\tc\nd' });
  await op('boundary', { id: 2 });
  const all = ['map', 'right', 'left', 'brace', 'down', 'tree', 'timeline', 'fishbone', 'table', 'matrix'];
  for (const value of all) for (const inner of ['', ...all]) {
    await op('sheet_set', { key: 'structure', value });
    const v = await op('style', { ids: [3], key: 'structure', value: inner });
    const sizes = v.sheet.topics.map(t => ({ id: t.id, w: 60 + t.id * 7, h: 24 + (t.id % 3) * 10 }));
    const l = await call('layout', { map: id, sizes });
    assert.equal(l.nodes.length, v.sheet.topics.length);
    if (!/brace|table|matrix/.test(value + inner)) assert.equal(l.lines.length, l.nodes.length - 1);
    assert.equal(new Set(l.nodes.map(n => n.id)).size, l.nodes.length);
    for (const n of l.nodes) assert.ok(n.w >= sizes.find(s => s.id === n.id).w - .1 && n.h >= sizes.find(s => s.id === n.id).h - .1, `${value}/${inner}: ${n.id} is too small`);
    for (const a of l.nodes) for (const b of l.nodes) if (a.id < b.id)
      assert.ok(a.x + a.w <= b.x + .2 || b.x + b.w <= a.x + .2 || a.y + a.h <= b.y + .2 || b.y + b.h <= a.y + .2, `${value}/${inner}: ${a.id} and ${b.id}`);
    for (const line of l.lines) assert.ok(!/NaN|inf/.test(line.d));
  }
});

test('every line shape draws, and text styles are kept', async () => {
  const { id, op } = await fresh();
  await op('add_child', { id: 2, text: 'x' });
  const seen = new Set();
  for (const value of ['rounded', 'elbow', 'straight', 'curve', 'fold', 'arc', 'bight']) {
    await op('sheet_set', { key: 'line', value });
    const { lines } = await call('layout', { map: id, sizes: [] });
    assert.equal(lines.length, 4);
    for (const l of lines) assert.match(l.d, /^M[-\d. LQC]+$/);
    seen.add(lines[0].d);
  }
  assert.equal(seen.size, 7);
  for (const [key, value] of [['weight', '600'], ['case', 'upper'], ['borderStyle', 'dash'], ['shape', 'parallel']])
    assert.equal((await op('style', { ids: [2], key, value })).sheet.topics.find(t => t.id === 2).style[key], value);
  // The sheet's structure wins over one set earlier on the central topic.
  await op('style', { ids: [1], key: 'structure', value: 'left' });
  const v = await op('sheet_set', { key: 'structure', value: 'table' });
  assert.equal(v.sheet.topics.find(t => t.id === 1).own.structure, undefined);
});

test('bold in older files becomes a weight', async () => {
  const text = JSON.stringify({ format: 'rattle-mind', title: 'x', sheets: [{ id: 1, root: 1, topics: [{ id: 1, style: { bold: '0' } }] }] });
  const { id } = await call('create', { kind: 'json', text });
  assert.equal((await call('open', { map: id })).sheet.topics[0].own.weight, '500');
});

test('collapsing hides a branch', async () => {
  const { id, op } = await fresh();
  await op('paste_text', { id: 2, text: 'a\nb' });
  const v = await op('collapse', { id: 2 });
  assert.equal(v.sheet.topics.find(t => t.id === 2).hidden, 2);
  assert.equal((await call('layout', { map: id, sizes: [] })).nodes.length, 4);
});

test('new maps and sheets are named in the chosen language', async () => {
  const { id } = await call('create', { lang: 'en' });
  const v = await call('open', { map: id });
  assert.equal(v.title, 'New map');
  assert.deepEqual(v.sheet.topics.map(t => t.text), ['Central Topic', 'Main Topic 1', 'Main Topic 2', 'Main Topic 3']);
  assert.equal((await call('op', { map: id, op: 'sheet_add', lang: 'en' })).sheet.title, 'Map 2');
  assert.equal((await call('op', { map: id, op: 'sheet_copy', lang: 'en' })).sheet.title, 'Map 2 (copy)');
  assert.equal((await call('open', { map: (await call('create')).id })).title, 'Bản đồ mới');
});

test('sheets', async () => {
  const { op } = await fresh();
  let v = await op('sheet_copy');
  assert.equal(v.sheets.length, 2);
  v = await op('sheet_add');
  assert.equal(v.sheet.topics.length, 1);
  v = await op('sheet_delete', { sheet: v.sheet.id });
  v = await op('sheet_delete', { sheet: v.sheet.id });
  assert.equal((await op('sheet_delete', { sheet: v.sheet.id })).status, 422);
});

test('exports can be imported again', async () => {
  const { maps } = await call('maps');
  const sample = maps.find(m => m.title === 'Getting Started').id;
  const json = await call('export', { map: sample, kind: 'json' });
  const copy = await call('create', { kind: 'json', text: json.text });
  assert.equal((await call('export', { map: copy.id, kind: 'json' })).text, json.text);
  const { id, op } = await fresh();
  await op('paste_text', { id: 2, text: '1. a\n\tb\n\t\tc' });
  const md = (await call('export', { map: id, kind: 'md' })).text;
  const back = await call('create', { kind: 'outline', text: md });
  assert.equal((await call('export', { map: back.id, kind: 'md' })).text, md);
});

test('templates are previewed without being saved, and maps say when they changed', async () => {
  const before = (await call('maps')).maps;
  assert.ok(before.every(m => m.modified > 0));
  const text = JSON.stringify({ format: 'rattle-mind', title: 'x', sheets: [{ id: 1, root: 1, structure: 'matrix', topics: [{ id: 1, children: [2] }, { id: 2 }] }] });
  assert.equal((await call('preview', { text })).sheet.structure, 'matrix');
  assert.equal((await call('preview', { text, sizes: [] })).nodes.length, 2);
  assert.equal((await call('preview', { text: '{}' })).status, 422);
  assert.equal((await call('maps')).maps.length, before.length);
});

test('damaged files are refused', async () => {
  const sheet = (topics, root = 1) => JSON.stringify({ format: 'rattle-mind', title: 'x', sheets: [{ id: 1, root, topics }] });
  for (const text of ['{}', '[', sheet([]), sheet([{ id: 1, children: [1] }]), sheet([{ id: 1, children: [2] }]),
    sheet([{ id: 1, children: [2] }, { id: 2, children: [1] }]), sheet([{ id: 1 }, { id: 2 }]), '['.repeat(9999)])
    assert.equal((await call('create', { kind: 'json', text })).status, 422);
});

test('other sites are kept out', async () => {
  assert.equal((await raw('GET', '/', undefined, { Host: 'evil.example' })).status, 403);
  assert.equal((await raw('POST', '/api/maps', {}, { Origin: 'http://evil.example' })).status, 403);
  assert.equal((await raw('POST', '/api/maps', {}, { 'Content-Type': 'text/plain' })).status, 403);
  assert.equal((await raw('GET', '/../src/main.rt')).status, 404);
  assert.match((await raw('GET', '/logo.svg')).text, /^<svg/);
});

test('an idle connection blocks nobody', async () => {
  const idle = net.connect(PORT, '127.0.0.1');
  await new Promise(r => idle.once('connect', r));
  assert.equal((await call('maps')).status, 200);
  idle.destroy();
});

test('maps survive a restart, and deleting keeps a copy', async () => {
  const { id, op } = await fresh();
  await op('text', { id: 1, text: 'còn đây' });
  await stop(); start(); await up();
  assert.ok(byText(await call('open', { map: id }), 'còn đây'));
  await call('delete', { map: id });
  assert.equal((await call('open', { map: id })).status, 422);
  assert.match(execFileSync('wsl.exe', wsl('ls', `${folder}/trash`)).toString(), new RegExp(id));
});

test('a large map stays quick', async () => {
  const { id, op } = await fresh();
  const text = Array.from({ length: 2000 }, (_, i) => '\t'.repeat(i % 5) + 'topic ' + i).join('\n');
  await op('paste_text', { id: 2, text });
  const t = Date.now();
  const v = await op('add_child', { id: 1, text: 'q' });
  await call('layout', { map: id, sizes: v.sheet.topics.map(t => ({ id: t.id, w: 80, h: 24 })) });
  const ms = Date.now() - t;
  console.log(`2000 topics: ${ms} ms for a change and its layout`);
  assert.ok(ms < 1500);
});
