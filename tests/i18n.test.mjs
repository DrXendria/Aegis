import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadLocal } from '../scripts/load-local.mjs';
import { runInNewContext } from 'node:vm';
globalThis.localStorage = {getItem:()=>null};
const {default:i18n} = await loadLocal('src/i18n.ts');
const {generatePassword} = await loadLocal('src/generator.ts');
const dictionaries = i18n.options.resources;
const popup = {};
runInNewContext(await readFile('browser-extension/locales.js','utf8'),popup);
const read = path => readFile(path,'utf8');
const source = (await Promise.all(['src/components/Vault.tsx','src/components/Login.tsx','src/App.tsx','src/components/ClosePrompt.tsx','src/localStore.ts','src/categories.ts'].map(read))).join('\n');
const extension = (await Promise.all(['browser-extension/popup/popup.js','browser-extension/popup/popup.html','browser-extension/content.js'].map(read))).join('\n');
const required = [...source.matchAll(/\bt\(\s*['"]([\w.]+)['"]|nameKey: '([\w.]+)'/g)].map(m=>m[1]||m[2]);
const extKeys = [...extension.matchAll(/(?:\btr\(|data-(?:i|placeholder)=)['"]([\w.]+)['"]/g)].map(m=>m[1]);
test('37 language bundles and popup dictionaries match, without fallback',()=>{
  assert.equal(Object.keys(dictionaries).length,37);
  for(const [lang,{translation:dict}] of Object.entries(dictionaries)){
    for(const k of new Set([...required,...Object.keys(dictionaries.en.translation)])){
      assert.ok(dict[k]?.trim(),lang+'/'+k);
    }
    const ext=popup.aegisLocales[lang];
    for(const k of new Set([...extKeys,...Object.keys(popup.aegisLocales.en)])){
      assert.ok(ext[k]?.trim(),lang+'/'+k);
      assert.equal(ext[k],dict[k],lang+'/'+k);
    }
  }
});
test('generator skips bytes outside the uniform sampling range',t=>{
  let calls=0;
  t.mock.method(crypto,'getRandomValues',arr=>arr.fill(++calls===1?255:0));
  assert.equal(generatePassword(12),'a'.repeat(12));
  assert.equal(calls,2);
});
