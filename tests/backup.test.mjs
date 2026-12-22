import test from 'node:test';
import assert from 'node:assert/strict';
import { loadLocal } from '../scripts/load-local.mjs';
globalThis.window = globalThis;
const { createBackup, readBackup, transferBackup, deriveSaltForAccountId } = await loadLocal('src/localStore.ts');
const { encryptData, decryptData, deriveKeyFromMasterPassword } = await loadLocal('src/crypto.ts');
const source = await deriveKeyFromMasterPassword('old-pass', deriveSaltForAccountId('source'));
const target = await deriveKeyFromMasterPassword('new-pass', deriveSaltForAccountId('target'));
const dest = { format:'aegis-local-v2', accountId:'target', keyCheck:await encryptData('AEGIS_KEY_VALID_V2', target) };
const item = { id:'id', title:'My login', encryptedPassword:await encryptData('  örnek 🧩  ',source) };
const entries = { id: { v:2, ...await encryptData(JSON.stringify(item),source) } };
const raw = await createBackup({ accountId:'source', customCategories:[{id:'x',name:'Private category'}], entries },source);
const legacy = JSON.stringify({ format:'aegis-encrypted-v2', totalEntries:1, encryptedEntries:entries });
for (const [format, data] of [['v2',legacy],['v3',raw]]) {
  test(format + ' transfer preserves the nested password and verifies the destination', async () => {
    const moved = await transferBackup(data,'old-pass',dest,'new-pass','source');
    await assert.rejects(readBackup(moved,source));
    const record = (await readBackup(moved,target)).entries.id;
    const {encryptedPassword} = JSON.parse(await decryptData(record.ciphertext,record.iv,target));
    assert.equal(await decryptData(encryptedPassword.ciphertext, encryptedPassword.iv,target),'  örnek 🧩  ');
  });
}
test('encrypted metadata, corruption, unsupported format and wrong account',async () => {
  assert.equal(raw.includes('Private category'),false);
  assert.equal((await readBackup(raw,source)).customCategories[0].name,'Private category');
  for (const edit of [{accountId:'other'},{format:'v9'},{ciphertext:'broken'}]) {
    await assert.rejects(readBackup(JSON.stringify({...JSON.parse(raw),...edit}),source));
  }
  await assert.rejects(readBackup(legacy.replace('"totalEntries":1','"totalEntries":0'),source));
  await assert.rejects(transferBackup(raw,'old-pass',dest,'incorrect'));
});
