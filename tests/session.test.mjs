import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'vite';
const [bundle] = await build({
  configFile: false, logLevel: 'silent',
  build: { write: false, lib: { entry: 'src/session.ts', formats: ['es'] } }
});
const { expired, copySecret, watchSession } = await import('data:text/javascript;base64,' +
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

for (const [name, ua, hidden, gap, event, expected] of [
  ['Android background', 'Android', true, 1, 'visibilitychange', true],
  ['iPhone background', 'iPhone', true, 1, 'visibilitychange', true],
  ['iPad desktop UA', 'Macintosh', true, 1, 'visibilitychange', true],
  ['desktop background', 'Linux', true, 1, 'visibilitychange', false],
  ['mobile foreground', 'Android', false, 1, 'visibilitychange', false],
  ['resume before limit', 'Linux', false, 19999, 'focus', false],
  ['resume at limit', 'Linux', false, 20000, 'focus', true],
  ['first key after suspend', 'Linux', false, 30000, 'keydown', true],
  ['page discarded', 'Linux', false, 1, 'pagehide', true]
]) {
  test(name, t => {
    const win = new EventTarget();
    const doc = Object.assign(new EventTarget(), { hidden });
    for (const [key, value] of Object.entries({
      window: win, document: doc,
      navigator: { userAgent: ua, platform: ua === 'Macintosh' ? 'MacIntel' : ua, maxTouchPoints: 5 }
    })) {
      const original = Object.getOwnPropertyDescriptor(globalThis, key);
      Object.defineProperty(globalThis, key, { configurable: true, value });
      t.after(() => {
        if (original) Object.defineProperty(globalThis, key, original);
        else delete globalThis[key];
      });
    }
    let now = 0;
    t.mock.method(Date, 'now', () => now);
    let calls = 0;
    const stop = watchSession(0, () => calls++);
    now += gap;
    try {
      (event === 'visibilitychange' ? doc : win).dispatchEvent(new Event(event));
      assert.equal(calls, Number(expected));
    } finally { stop(); }
    win.dispatchEvent(new Event('pagehide'));
    assert.equal(calls, Number(expected));
  });
}
