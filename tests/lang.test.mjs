// Every Vietnamese text in the interface and in the server's errors must have an English one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('..', import.meta.url), read = p => readFileSync(new URL(p, root), 'utf8');
const EN = vm.runInNewContext(read('web/lang.js').match(/const EN = (\{[\s\S]*?\n\});/)[0] + ' EN');
const accented = /[À-ÃÈ-ÊÌÍÒ-ÕÙÚÝà-ãè-êìíò-õùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ]/;

test('the interface', () => {
  const app = read('web/app.js') + read('web/home.js');
  const used = [...app.matchAll(/tr\('([^']*)'\)/g)].map(m => m[1]);
  assert.ok(used.length > 100);
  assert.deepEqual(used.filter(t => !EN[t]), []);
  const left = app.replace(/tr\('[^']*'\)/g, '').replace(/^\s*\/\/.*$/gm, '');
  assert.equal(accented.exec(left)?.input.slice(accented.exec(left).index - 30, accented.exec(left).index + 30), undefined);
  const page = [...read('web/index.html').matchAll(/(?:title|aria-label)="([^"]*)"|>([^<>]+)<\/button>/g)].map(m => m[1] ?? m[2]);
  assert.deepEqual(page.filter(t => accented.test(t) && !EN[t]), []);
});

test("the server's errors and themes", () => {
  const texts = readdirSync(new URL('src', root)).filter(f => f !== 'sample.rt').flatMap(f =>
    [...read('src/' + f).replace(/Names \{[\s\S]*?\n {8}\}/g, '').matchAll(/"([^"\n]*)"/g)].map(m => m[1].replace(': {}', '')));
  assert.deepEqual(texts.filter(t => accented.test(t) && !EN[t]), []);
});

test('no English text is still Vietnamese', () => {
  assert.deepEqual(Object.values(EN).filter(t => accented.test(t)), []);
});
