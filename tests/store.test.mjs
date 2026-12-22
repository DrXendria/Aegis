import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'vite';

const result = await build({
  configFile: false, logLevel: 'silent',
  build: { write: false, minify: false, lib: { entry: 'src/localStore.ts', formats: ['es'] } }
});
const bundle = result[0].output.find(chunk => chunk.isEntry);
const { applyEntryWrite, registerLocalAccount, deleteLocalAccount, readVaultFile, verifyOrInitMasterKey, writeVaultFile, getActiveAccount } =
  await import('data:text/javascript;base64,' + Buffer.from(bundle.code).toString('base64'));
const files = new Map();
const file = 'aegis_fs_vault_test.aegis';
const vault = { format: 'aegis-local-v2', accountId: 'test', entries: {}, keyCheck: { ciphertext: 'x', iv: 'y' } };
globalThis.window = globalThis;
globalThis.localStorage = {
  getItem: key => files.get(key) ?? null,
  setItem: (key, value) => files.set(key, value),
  removeItem: key => files.delete(key)
};
beforeEach(() => files.clear());

test('first unlock only initializes a new account', async () => {
  assert.equal(await readVaultFile('test'), null);
  await assert.rejects(verifyOrInitMasterKey({ id: 'test', recoveryHash: 'existing' }), /ERR_VAULT_NOT_FOUND/);
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt','decrypt']);
  const account = { id: 'test', email: 'example@example.org' };
  assert.equal((await verifyOrInitMasterKey(account, key)).valid, true);
  assert.equal((await verifyOrInitMasterKey(account, key)).valid, true);
});

test('damaged files never trigger initialization', async () => {
  for (const raw of ['', '{', 'null', '{}', JSON.stringify({ ...vault, accountId: 'other' })]) {
    files.set(file, raw);
    files.set(file + '.bak', '{');
    await assert.rejects(verifyOrInitMasterKey({ id: 'test' }), /ERR_STORE_DAMAGED/);
    assert.equal(files.get(file), raw);
  }
});

test('valid backup survives the first repair write', async () => {
  files.set(file, '{');
  files.set(file + '.bak', JSON.stringify(vault));
  const recovered = await readVaultFile('test');
  assert.deepEqual(recovered, vault);
  await writeVaultFile('test', recovered);
  assert.equal(files.get(file + '.bak'), JSON.stringify(vault));
});

test('damaged account index is reported', async () => {
  files.set('aegis_active_account_id', 'test');
  files.set('aegis_fs_accounts.json', '{}');
  await assert.rejects(getActiveAccount(), /ERR_STORE_DAMAGED/);
});

test('failed first vault write restores account recovery metadata', async () => {
  const account = { id: 'test', email: 'test@example.org' };
  const index = 'aegis_fs_accounts.json';
  files.set(index, JSON.stringify([account]));
  const set = localStorage.setItem;
  localStorage.setItem = (key, value) => {
    if (key === file) throw new Error('disk full');
    set(key, value);
  };
  try {
    const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt','decrypt']);
    await assert.rejects(verifyOrInitMasterKey(account, key, 'test password'), /disk full/);
    assert.deepEqual(JSON.parse(files.get(index)), [account]);
  } finally {
    localStorage.setItem = set;
  }
});

test('lost save reply cannot undo a later edit or deletion after reload', async () => {
  const original = { ciphertext: 'first', iv: 'one', v: 2, updatedAt: 1 };
  const first = applyEntryWrite(vault, 'entry', original, 'op-1');
  const edited = applyEntryWrite(first, 'entry', { ...original, ciphertext: 'second' });
  await writeVaultFile('test', edited);
  const restored = await readVaultFile('test');
  assert.equal(applyEntryWrite(restored, 'entry', original, 'op-1'), null);
  assert.equal(restored.entries.entry.ciphertext, 'second');
  assert.equal(applyEntryWrite({ ...restored, entries: {} }, 'entry', original, 'op-1'), null);
});

test('failed deletion keeps account accessible, successful deletion clears its caches', async () => {
  const account = await registerLocalAccount('test@example.org', 'example-password');
  const primary = 'aegis_fs_vault_' + account.id + '.aegis';
  const cache = 'aegis_local_backup_' + account.id;
  files.set(primary, 'sample');
  files.set(cache, 'sample');
  const remove = localStorage.removeItem;
  localStorage.removeItem = key => {
    if (key === primary) throw new Error('read-only');
    remove(key);
  };
  try {
    await assert.rejects(deleteLocalAccount(account.id, 'example-password'), /read-only/);
    assert.equal((await getActiveAccount()).id, account.id);
    assert.equal(files.get(cache), 'sample');
  } finally {
    localStorage.removeItem = remove;
  }
  await deleteLocalAccount(account.id, 'example-password');
  assert.equal(files.has(cache), false);
  assert.equal(files.has(primary), false);
  assert.equal(await getActiveAccount(), null);
});

const credentials = await build({
  configFile: false, logLevel: 'silent',
  build: { write: false, minify: false, lib: { entry: 'src/credentialData.ts', formats: ['es'] } }
});
const { credentialHost, parseCsvRows } = await import('data:text/javascript;base64,' +
  Buffer.from(credentials[0].output.find(chunk => chunk.isEntry).code).toString('base64'));

test('import preserves password spaces, commas, quotes and line breaks', () => {
  const rows = parseCsvRows('title,password\r\nexample," a,""b""\nc "\r\nexample,  other  ');
  assert.equal(rows[1][1], ' a,"b"\nc ');
  assert.equal(rows[2][1], '  other  ');
  assert.throws(() => parseCsvRows('example,"broken'));
});

test('import keeps only a normalized website host for matching', () => {
  assert.equal(credentialHost('https://www.Example.org/login?foo=1'), 'example.org');
  assert.equal(credentialHost('shop.example.org'), 'shop.example.org');
  assert.equal(credentialHost('Example'), undefined);
  assert.equal(credentialHost('Work Account'), undefined);
});

test('cold read rolls back interrupted account and vault changes together', async () => {
  const account = { id: 'test', email: 'before@example.org' };
  files.set('aegis_active_account_id', 'test');
  files.set('aegis_fs_accounts.json', '[]');
  files.set(file, 'invalid');
  files.set('aegis_fs_transaction', JSON.stringify({
    filename: 'vault_test.aegis', previous: [JSON.stringify([account]), null, JSON.stringify(vault), null]
  }));
  assert.deepEqual(await getActiveAccount(), account);
  assert.deepEqual(await readVaultFile('test'), vault);
  assert.equal(files.has('aegis_fs_transaction'), false);
});
