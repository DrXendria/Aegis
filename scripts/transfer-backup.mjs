import { readFile, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { loadLocal } from './load-local.mjs';

async function prompt(label) {
  if (!process.stdin.isTTY) throw new Error('Use an interactive terminal');
  const muted = new Writable({ write(_chunk, _encoding, done) { done(); } });
  const input = createInterface({ input: process.stdin, output: muted, terminal: true, historySize: 0 });
  process.stderr.write(label);
  try { return await input.question(''); }
  finally { input.close(); process.stderr.write('\n'); }
}

try {
  const [backup, destination, output, legacyId] = process.argv.slice(2);
  if (!backup || !destination || !output || !output.endsWith('.json')) {
    throw new Error('Usage: npm run backup:transfer -- source.json destination.aegis new-output.json [legacy-source-id]');
  }
  globalThis.window = globalThis;
  const { transferBackup } = await loadLocal('src/localStore.ts');
  const raw = await readFile(backup, 'utf8');
  const target = JSON.parse(await readFile(destination, 'utf8'));
  const result = await transferBackup(raw, await prompt('Source master password: '), target,
    await prompt('Destination master password: '), legacyId);
  await writeFile(output, result, { flag: 'wx', mode: 0o600 });
  console.log('Encrypted file created. Import it into the destination vault.');
} catch (error) {
  console.error(error instanceof SyntaxError ? 'Invalid JSON' : error.message);
  process.exitCode = 1;
}
