import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

function worker() {
  const data = { aegisToken: 'test' };
  const storage = {
    get: async () => structuredClone(data),
    set: async value => Object.assign(data, value),
    remove: async key => { delete data[key]; }
  };
  let handle;
  const event = { addListener() {} };
  const context = vm.createContext({
    URL, crypto, TextEncoder, TextDecoder, atob, btoa, setInterval: () => 1,
    chrome: {
      tabs: { onRemoved: event, onUpdated: event, onActivated: event },
      runtime: { onMessage: { addListener(fn) { handle = fn; } } },
      storage: { local: storage, session: storage }
    }
  });
  vm.runInContext(readFileSync('browser-extension/service-worker.js', 'utf8'), context);
  context.message = (id, action) => new Promise(resolve =>
    handle({ type: 'PENDING_SAVE_' + action, host: 'example.org', payload: { id } }, { tab: { id } }, resolve));
  context.send = message => new Promise(resolve => handle(message, { tab: { id: 1 } }, resolve));
  return context;
}

test('pending prompts are isolated per tab', async () => {
  const w = worker();
  await w.message(1, 'SET');
  await w.message(2, 'SET');
  assert.equal((await w.message(1, 'GET')).pendingSave.payload.id, 1);
  await w.message(1, 'CLEAR');
  assert.equal((await w.message(2, 'GET')).pendingSave.payload.id, 2);
});

test('sync retains concurrent additions, unrelated accounts and legacy items', async () => {
  const w = worker();
  await w.saveOfflineCache([], [], 'A');
  await w.saveOfflineQueue([{ kind: 'card' }, { accountId: 'B', id: 'other' }]);
  await w.enqueueOfflineSave('card', { operation_id: 'first', number: '1234' });
  w.bridgeFetch = async (path, options) => {
    if (path === '/health') return { ok: true, data: { unlocked: true, accountId: 'A' } };
    assert.equal(JSON.parse(options.body).operation_id, 'first');
    await w.enqueueOfflineSave('card', { operation_id: 'second', number: '5678' });
    return { ok: true, data: { committed: true } };
  };
  await w.flushOfflineQueueIfOnline();
  assert.deepEqual(Array.from(await w.loadOfflineQueue(), x => x.id), [undefined, 'other', 'second']);
});

test('unconfirmed writes remain queued', async () => {
  const w = worker();
  await w.saveOfflineQueue([{ id: 'first', accountId: 'A', body: {} }]);
  w.bridgeFetch = async () => ({ ok: true, data: { unlocked: true, accountId: 'A' } });
  await w.flushOfflineQueueIfOnline();
  assert.equal((await w.loadOfflineQueue()).length, 1);
});

test('a desktop lock revokes offline reads and writes until a new snapshot', async () => {
  const w = worker();
  await w.saveOfflineCache([], [], 'A');
  assert.equal((await w.loadOfflineCache()).accountId, 'A');
  w.fetch = async () => ({ ok: false, status: 423, json: async () => ({}) });
  await w.bridgeFetch('/cards');
  assert.equal(await w.loadOfflineCache(), null);
  await assert.rejects(w.enqueueOfflineSave('card', { operation_id: 'x' }));
  await w.saveOfflineCache([], [], 'B');
  assert.equal((await w.loadOfflineCache()).accountId, 'B');
});

test('an unconfirmed online save never dismisses its prompt', async () => {
  const w = worker();
  await w.message(1, 'SET');
  w.bridgeFetch = async () => ({ ok: true, status: 200, data: { accountId: 'A', unlocked: true } });
  const result = await w.send({ type: 'BRIDGE_SAVE', title: 'example.org', password: 'test' });
  assert.equal(result.ok, false);
  assert.equal((await w.message(1, 'GET')).pendingSave.payload.id, 1);
});

test('a committed save stays successful if cache refresh fails', async () => {
  const w = worker();
  w.bridgeFetch = async () => ({ ok: true, data: { committed: true, accountId: 'A', unlocked: true } });
  w.refreshOfflineSnapshot = async () => { throw new Error('quota'); };
  const result = await w.send({ type: 'BRIDGE_SAVE_CARD', number: '1234' });
  assert.equal(result.ok, true);
});

test('a new pairing cannot silently orphan pending writes', async () => {
  const w = worker();
  await w.saveOfflineQueue([{ id: 'pending', accountId: 'A' }]);
  await w.send({ type: 'SET_TOKEN', token: 'other' });
  assert.equal(await w.getToken(), 'test');
  assert.equal((await w.loadOfflineQueue()).length, 1);
});

test('offline suggestions use the saved hostname, not the account label', () => {
  const w = worker();
  const entry = { title: 'Work', host: w.hostFromTitle('https://www.Example.org/login') };
  assert.equal(w.domainMatches(entry, 'example.org'), true);
  assert.equal(w.domainMatches(entry, 'shop.example.org'), false);
  assert.equal(w.domainMatches(entry, 'example.net'), false);
  assert.equal(w.domainMatches({ title: 'Example' }, 'example.org'), false);
});
