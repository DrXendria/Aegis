import { checkContrast } from './button-contrast.mjs';
// Render packaged popup files against synthetic browser APIs, separately from
// the real extension integration tests in browser-smoke.mjs.
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const b = await chromium.launch({channel:'chromium'});
try {
  const p = await b.newPage({viewport:{width:372,height:580}});
  p.setDefaultTimeout(3500);
  const errors = [];
  p.on('pageerror',err=>errors.push(err.message));
  await p.route('**/*',r=>{
    const url=new URL(r.request().url());
    const path='browser-extension'+url.pathname;
    return url.hostname==='example.test' && existsSync(path)?r.fulfill({path}):r.abort();
  });
  await p.addInitScript(()=>{
    const language = location.search.slice(1);
    const entries = [{id:'1',title:'Atlas',username:'deniz@example.org'},{id:'2',title:'Atlas İş',username:'team@example.org'}];
    const data = {entries, unlocked:true,accountId:'local',cards:[{id:'card',title:'Vega',number:'0000111122223333'}]};
    window.chrome = window.chrome || {};
    Object.assign(window.chrome,{
      i18n:{getUILanguage:()=>language},
      storage:{local:{get:async()=>({language,appearance:language==='tr'?'dark':'light'})},onChanged:{addListener(){}}},
      tabs:{query:async()=>[{id:1,url:'https://atlas.example'}]},
      runtime:{sendMessage:async({type,query})=>{
        if(type==='GET_TOKEN')return {ok:true,token:'fixture'};
        if(type==='BRIDGE_SEARCH') {
          if(query==='a')await new Promise(r=>setTimeout(r,300));
          return {ok:true,data:{...data,entries:query==='ab'?entries.slice(1):entries}};
        }
        return {ok:true,data};
      }}
    });
  });
  const dict = JSON.parse(await readFile('src/paper.json','utf8'));
  for(const [lang,t] of Object.entries(dict)){
    await p.goto('https://example.test/popup/popup.html?'+lang);
    await p.locator('.entry-title').first().waitFor();
    assert.equal(await p.locator('html').getAttribute('lang'),lang);
    assert.equal(await p.locator('#tab-logins').textContent(),t.passwords);
    assert.equal(await p.locator('.fill').first().textContent(),t.fill);
    assert.ok(await p.evaluate(()=>document.body.scrollWidth<=372),lang);
    if(process.env.AEGIS_PREVIEW && ['tr','en','ar'].includes(lang)) {
      await p.locator('body').screenshot({path:process.env.AEGIS_PREVIEW+'/popup-'+lang+'.png'});
    }
    if(['tr','en'].includes(lang)) await checkContrast(p.locator('.fill').first());
    if(lang==='tr'){
      await p.fill('#search-input','a');
      await p.fill('#search-input','ab');
      await p.waitForTimeout(450);
      assert.deepEqual(await p.locator('.entry-title').allTextContents(),['Atlas İş']);
      await p.click('#tab-cards');
      await p.locator('#cards-list .entry-title').waitFor();
      await p.click('#tab-sub');
      await p.locator('#sub-title').waitFor();
    }
  }
  assert.deepEqual(errors,[]);
  console.log('Popup locales, search, cards and subscriptions passed');
} finally {await b.close();}
