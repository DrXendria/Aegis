import test from 'node:test';
import assert from 'node:assert/strict';
import { loadLocal } from '../scripts/load-local.mjs';

globalThis.window = globalThis;
const files = new Map();
globalThis.localStorage = {
  getItem: name => files.get(name) ?? null,
  setItem: (name, value) => files.set(name, String(value)),
  removeItem: name => files.delete(name)
};
const store = await loadLocal('src/localStore.ts');
const { deriveKeyFromMasterPassword, encryptData, decryptData } = await loadLocal('src/crypto.ts');

async function setup(name) {
  const account = await store.registerLocalAccount(name + '@example.org', 'profile-pass');
  const key = await deriveKeyFromMasterPassword('original', store.deriveSaltForAccountId(account.id));
  const { recoveryKey } = await store.verifyOrInitMasterKey(account, key, 'original');
  const vault = await store.readVaultFile(account.id);
  const entry = { id: 'first', title: name, encryptedPassword: await encryptData('şifre 🔑', key) };
  vault.entries.first = { v: 2, updatedAt: Date.now(), ...await encryptData(JSON.stringify(entry), key) };
  await store.writeVaultFile(account.id, vault);
  return { account, key, recoveryKey };
}

test('master password rotation and offline recovery preserve both layers and isolate accounts', async () => {
  const { account, key, recoveryKey } = await setup('first');
  const other = await setup('other');
  const before = await store.readVaultFile(other.account.id);
  const id = account.id;
  const changed = await store.changeLocalMasterPassword(id, 'original', 'replacement');
  assert.equal((await store.verifyOrInitMasterKey(account, key)).valid, false);
  assert.equal((await store.verifyOrInitMasterKey(account, changed.newKey)).valid, true);
  const rotated = await store.readVaultFile(id);
  await assert.rejects(store.recoverMasterPasswordWithRecoveryKey(id, recoveryKey, 'invalid'));
  assert.deepEqual(await store.readVaultFile(id), rotated);
  const recovered = await store.recoverMasterPasswordWithRecoveryKey(id, changed.newRecoveryKey, 'recovered');
  assert.equal((await store.verifyOrInitMasterKey(account, changed.newKey)).valid, false);
  const doc = (await store.readVaultFile(id)).entries.first;
  const entry = JSON.parse(await decryptData(doc.ciphertext, doc.iv, recovered.newKey));
  const secret = entry.encryptedPassword;
  assert.equal(await decryptData(secret.ciphertext, secret.iv, recovered.newKey), 'şifre 🔑');
  assert.deepEqual(await store.readVaultFile(other.account.id), before);
});
