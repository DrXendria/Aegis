import { checkContrast } from './button-contrast.mjs';
// Run against the production bundle and isolated synthetic browser storage only.
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { loadLocal } from './load-local.mjs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const files = new Map();
globalThis.window = globalThis;
globalThis.localStorage = {
  getItem: name => files.get(name) ?? null,
  setItem: (name, value) => files.set(name, String(value)),
  removeItem: name => files.delete(name)
};
const store = await loadLocal('src/localStore.ts');
const { encryptData, deriveKeyFromMasterPassword } = await loadLocal('src/crypto.ts');
const {default: i18n} = await loadLocal('src/i18n.ts');
const account = await store.registerLocalAccount('deniz@example.org','test-profile');
const key = await deriveKeyFromMasterPassword('test-vault',store.deriveSaltForAccountId(account.id));
await store.verifyOrInitMasterKey(account,key,'test-vault');
const vault = await store.readVaultFile(account.id);
for (const [i,title,type,category] of [
  ['a','Atlas','password','social'],['b','Posta','password','work'],['c','Prizma','subscription','entertainment'],
  ['d','Kuzey','credit_card','work'],['e','Seyahat','secure_note','other']
]) {
  const secret = i==='d' ? JSON.stringify({number:'1234567890123456',expiry:'12/32',cvv:'111'}):'example';
  const entry = {id:i,title,type,category,username:'deniz',isFavorite:i!=='a',lastModified:Date.now(),
    encryptedPassword: await encryptData(secret,key),
    ...(i==='b'?{totpSecret:'JBSWY3DPEHPK3PXP'}:{}), ...(i==='c'?{cost:'25',currency:'TRY'}:{})};
  vault.entries[i] = { v:2,updatedAt:Date.now(),...await encryptData(JSON.stringify(entry),key) };
}
await store.writeVaultFile(account.id,vault);
const b = await chromium.launch({channel:'chromium'});
try {
  const p = await b.newPage({viewport:{width:800,height:600}});
  const errors = [];
  p.on('pageerror',err=>errors.push(err.message));
  p.setDefaultTimeout(5000);
  await p.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.hostname!=='aegis.test')return route.abort();
    const path='dist'+(url.pathname==='/'?'/index.html':url.pathname);
    return existsSync(path)?route.fulfill({path}):route.abort();
  });
  await p.addInitScript(seed=>{
    const lang = location.search.slice(1);
    if (!localStorage.length) for(const [name,value] of seed) localStorage.setItem(name,value);
    localStorage.setItem('i18nextLng',lang);
    localStorage.setItem('aegis_appearance',lang==='tr'?'light':'dark');
  },[...files]);
  const inside = async lang=>{
    const t=i18n.options.resources[lang].translation;
    await p.goto('https://aegis.test/?'+lang);
    await p.getByPlaceholder(t.login_master_pass,{exact:true}).fill('test-vault');
    await p.locator('form button[type=submit]').click();
    await p.locator('.paper-name').first().waitFor();
    assert.equal(await p.locator('html').getAttribute('lang'),lang);
    assert.equal(await p.locator('.paper-name').count(),5);
    assert.equal(await p.locator('html').getAttribute('dir'),i18n.dir(lang));
    assert.ok(await p.locator('.paper-bar nav').getByText(t.favorites,{exact:true}).count());
    assert.equal(await p.locator('.paper').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  };
  await inside('tr');
  const snap=async name=>{if(process.env.AEGIS_PREVIEW)await p.screenshot({path:process.env.AEGIS_PREVIEW+'/'+name+'.png'});};
  await snap('app');
  await checkContrast(p.locator('.paper-heading .primary'));
  await checkContrast(p.locator('.paper-bar nav [aria-pressed=true]'));
  const nav=n=>p.locator('.paper-bar nav button').nth(n).click();
  const type=n=>p.locator('.paper-options nav button').nth(n).click();
  await nav(1);
  assert.equal(await p.locator('.paper-name').count(),4);
  await type(3);
  await p.locator('.paper-name').first().click();
  await p.locator('.paper-buttons .primary').click();
  await p.locator('form input[value="1234567890123456"]').waitFor();
  await p.keyboard.press('Escape');
  await nav(0);
  await p.locator('.paper-options [data-menu]>.neon-btn').click();
  await p.locator('.paper-categories .paper-between').nth(3).locator('button').first().click();
  assert.equal(await p.locator('.paper-name').count(),2);
  await type(5);
  await p.locator('.paper-code').first().waitFor();
  await nav(2);
  await snap('security');
  await nav(3);
  await snap('settings');
  await checkContrast(p.locator('.neon-btn.danger').first());
  await p.locator('.paper-subnav button').last().click();
  const code = p.locator('.paper-bookmark');
  await code.waitFor();
  for (const width of [1695, 400]) {
    await p.setViewportSize({width,height:976});
    assert.ok(await code.evaluate(el => {
      const style = getComputedStyle(el);
      return el.scrollWidth <= el.clientWidth + 1 && style.color !== style.backgroundColor &&
        el.getBoundingClientRect().right <= innerWidth;
    }));
    if(width===1695) assert.ok((await code.boundingBox()).width > 600);
    await snap('mobile-'+width);
  }
  await p.setViewportSize({width:800,height:600});
  await nav(0);
  await p.locator('.paper-tools [data-menu]').first().locator('button').first().click();
  await p.locator('.paper-pop button').nth(1).click();
  assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
  await snap('dark');
  await checkContrast(p.locator('.paper-heading .primary'));
  await checkContrast(p.locator('.paper-bar nav [aria-pressed=true]'));
  for(const lang of Object.keys(i18n.options.resources)){
    if(lang!=='tr')await inside(lang);
    if(lang==='ar')await snap('rtl');
  }
  // Emulate Tauri's event transport, keeping the real window API and React dialog.
  await p.addInitScript(()=>{
    window.destroyCount = 0;
    window.__TAURI_INTERNALS__ = {
      metadata:{currentWindow:{label:'main'}},
      transformCallback:fn=>fn,
      invoke:async (command,args)=>{
        if(command==='desktop_crypto') return true;
        if(command==='plugin:event|listen' && args.event==='tauri://close-requested'){
          window.requestClose=()=>args.handler({event:args.event,id:1,payload:null});
          return 1;
        }
        if(command==='plugin:window|destroy') window.destroyCount++;
      }
    };
  });
  await p.goto('https://aegis.test/?tr');
  await p.waitForFunction(()=>typeof window.requestClose==='function');
  const prompt=p.locator('dialog.paper-quit');
  await p.evaluate(async()=>{await window.requestClose();await window.requestClose();});
  await prompt.waitFor();
  await p.keyboard.press('Escape');
  await prompt.waitFor({state:'hidden'});
  await p.evaluate(()=>window.requestClose());
  await prompt.getByText('İptal',{exact:true}).click();
  assert.equal(await p.evaluate(()=>window.destroyCount),0);
  await p.evaluate(()=>window.requestClose());
  await prompt.getByText('Kapat',{exact:true}).click();
  await p.waitForFunction(()=>window.destroyCount===1);
  assert.deepEqual(errors,[]);
  console.log('Paper vault smoke passed in 37 locales');
} finally { await b.close(); }
