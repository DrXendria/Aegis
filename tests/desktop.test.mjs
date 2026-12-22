import test from 'node:test';
import assert from 'node:assert/strict';
import { loadLocal } from '../scripts/load-local.mjs';

globalThis.window = globalThis;
const cryptoApi = await loadLocal('src/crypto.ts');
const totp = await loadLocal('src/totp.ts');
const seen = [];
globalThis.__TAURI_INTERNALS__ = {
  invoke: async (command, args) => {
    if (command === 'desktop_crypto') return true;
    assert.equal(command, 'vault_crypto');
    const { op, ...fields } = args.request;
    seen.push({ op, ...fields });
    if (op === 'derive' || op === 'unwrap') return 'opaque-handle';
    if (op === 'totp') return '123456';
    if (op === 'decrypt') throw new Error('Vault key unavailable');
    return {};
  }
};

test('desktop key operations send handles and propagate native errors', async () => {
  const key = await cryptoApi.deriveKeyFromMasterPassword('fixture', new Uint8Array(16));
  assert.equal(key, 'opaque-handle');
  assert.deepEqual(seen.at(-1), { op:'derive', salt:'AAAAAAAAAAAAAAAAAAAAAA==', password:'fixture', wrapping:false });
  await cryptoApi.encryptData('example', key);
  assert.deepEqual(seen.at(-1), { op:'encrypt', plaintext:'example', id:key });
  await assert.rejects(cryptoApi.decryptData('data','iv',key), /Vault key unavailable/);
  await cryptoApi.wrapVaultKeyWithRecoveryKey(key, 'test-key');
  assert.equal(seen.at(-1).password, 'TESTKEY');
  await cryptoApi.unwrapVaultKeyWithRecoveryKey({op:'clear',salt:'salt',iv:'iv',ciphertext:'ct'},'test-key');
  assert.equal(seen.at(-1).op,'unwrap');
  await cryptoApi.verifyPassword('p','expected','salt');
  assert.deepEqual(seen.at(-1), { op:'verify', password:'p', expected:'expected', salt:'salt' });
});

test('desktop TOTP sends the correct time counter and algorithm to Rust', async () => {
  const value = await totp.generateTotpCode('JBSWY3DPEHPK3PXP', 60000);
  assert.equal(value.code,'123456');
  assert.deepEqual(seen.at(-1), {op:'totp', algorithm:'SHA-1', digits:6, counter:2,
    secret:[72,101,108,108,111,33,222,173,190,239]});
});
