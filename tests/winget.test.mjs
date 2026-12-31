import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(path, 'utf8');
const policy = 'https://github.com/DrXendria/Aegis/blob/main/PRIVACY.md';

test('WinGet manifests share a schema version, license and published product policy', async () => {
  const schema = '1.28.0';
  const manifests = { version: '', installer: '.installer', defaultLocale: '.locale.en-US' };
  const versions = new Set();
  for (const [kind, suffix] of Object.entries(manifests)) {
    const text = await read('packaging/winget/DrXendria.Aegis' + suffix + '.yaml');
    const lines = text.split(/\r?\n/);
    assert.equal(lines[0], '# yaml-language-server: $schema=https://aka.ms/winget-manifest.' + kind + '.' + schema + '.schema.json');
    assert.ok(lines.includes('ManifestVersion: ' + schema));
    assert.ok(lines.includes('ManifestType: ' + kind));
    const version = lines.find(line => line.startsWith('PackageVersion: '));
    assert.ok(version);
    versions.add(version);
    if (kind === 'defaultLocale') {
      assert.ok(lines.includes('License: GPL-3.0-only'));
      assert.ok(lines.includes('LicenseUrl: https://github.com/DrXendria/Aegis/blob/main/LICENSE'));
      assert.ok(lines.includes('PrivacyUrl: ' + policy));
    }
  }
  assert.equal(versions.size, 1);
  assert.match(await read('PRIVACY.md'), /Aegis Vault product privacy policy/);
  assert.ok((await read('website/src/app/pages/privacy.component.ts')).includes(policy));
});
