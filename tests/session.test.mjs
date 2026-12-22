import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'vite';
const [bundle] = await build({
  configFile: false, logLevel: 'silent',
  build: { write: false, lib: { entry: 'src/session.ts', formats: ['es'] } }
});
const { expired, copySecret } = await import('data:text/javascript;base64,' +
  Buffer.from(bundle.output.find(file => file.isEntry).code).toString('base64'));

test('expiry checks elapsed wall time before accepting a resume event', () => {
  assert.equal(expired(100, 60100, 1), true);
  assert.equal(expired(100, 60099, 1), false);
  assert.equal(expired(100, 50, 0), true);
  assert.equal(expired(100, 90000, 0), false);
});

test('clipboard cleanup never removes a newer copy', async t => {
  let contents = '';
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
    writeText: async text => { contents = text; }, readText: async () => contents
  }});
  const pending = [];
  t.mock.method(globalThis, 'setTimeout', fn => { pending.push(fn); return 0; });
  await copySecret('temporary');
  contents = 'different';
  await pending.shift()();
  assert.equal(contents, 'different');
  await copySecret('temporary');
  await pending.shift()();
  assert.equal(contents, '');
});
