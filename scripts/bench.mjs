import { loadLocal } from './load-local.mjs';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
globalThis.window = globalThis;
const { decryptData, encryptData } = await loadLocal('src/crypto.ts');
const { createBackup, readBackup } = await loadLocal('src/localStore.ts');
const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
const dir = await mkdtemp(join(tmpdir(), 'aegis-bench-'));
const file = join(dir, 'fixture');
const ms = start => Math.round(performance.now() - start);
const vault = { accountId: 'fixture', customCategories: [], entries: {} };
const encryptedPassword = await encryptData('synthetic', key);
console.log('entries,writeMs,loadDecryptMs,searchMs,sealVerifyMs,backupBytes,rssMiB');
try {
  let index = 0;
  for (const count of [100, 1000, 5000, 10000, 50000]) {
    while (index < count) {
      const id = String(index++);
      vault.entries[id] = { v: 2, updatedAt: Date.now(), ...await encryptData(JSON.stringify({
        id, title: 'fixture-' + id, type: 'password', username: 'example', encryptedPassword
      }), key) };
    }
    let start = performance.now();
    await writeFile(file, JSON.stringify(vault));
    const write = ms(start);
    start = performance.now();
    const restored = JSON.parse(await readFile(file, 'utf8'));
    const items = [];
    for (const { ciphertext, iv } of Object.values(restored.entries)) {
      items.push(JSON.parse(await decryptData(ciphertext, iv, key)));
    }
    const load = ms(start);
    start = performance.now();
    if (!items.some(item => item.title === 'fixture-' + (count - 1))) throw Error('Search failed');
    const search = ms(start);
    start = performance.now();
    const sealed = await createBackup(vault, key);
    if (Object.keys((await readBackup(sealed, key)).entries).length !== count) throw Error('Bad backup');
    console.log([count, write, load, search, ms(start), sealed.length, Math.round(process.memoryUsage().rss / 1048576)].join(','));
  }
} finally { await rm(dir, { recursive: true }); }
