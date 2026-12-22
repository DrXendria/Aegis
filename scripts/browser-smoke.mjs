// Uses temporary browser profiles and a synthetic loopback bridge. No real vault.
import { execFile, spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import assert from 'node:assert/strict';

const extension = resolve('browser-extension');
let locked = false;
const server = createServer((req,res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Aegis-Token');
  if (req.method === 'OPTIONS') return res.end();
  if (req.url.startsWith('/fixture')) {
    res.setHeader('Content-Type','text/html');
    return res.end('<form><input id="email" type="email"><input id="secret" type="password"></form>');
  }
  const data = { ok:true, protocol:1, accountId:'fixture', unlocked:!locked, cards:[],
    entries:[{ id:'fixture', title:'127.0.0.1',host:'127.0.0.1',username:'local@example.org',password:'synthetic' }] };
  if (locked && req.url !== '/health') {
    res.statusCode = 423;
    data.entries = [];
  }
  res.setHeader('Content-Type','application/json');
  res.end(JSON.stringify(data));
});
const base = 'http://127.0.0.1:41937/fixture';
server.listen(41937,'127.0.0.1');
await once(server,'listening');
async function exercise(name, navigate, evaluate, shortcut) {
  locked = false;
  await navigate(base);
  const menu = "Boolean(document.getElementById('aegis-vault-autofill-host'))";
  for (let i=0;i<60 && !(await evaluate(menu));i++) await delay(100);
  assert.ok(await evaluate(menu),name+' extension did not present matches');
  await shortcut();
  for (let i=0;i<30 && !(await evaluate("document.querySelector('#secret').value"));i++) await delay(100);
  assert.equal(await evaluate("document.querySelector('#secret').value"),'synthetic');
  locked = true;
  await navigate(base+'?locked');
  await delay(800);
  assert.equal(await evaluate(menu),false);
  console.log(name+' passed: suggestions, fill, locked state');
}
async function nativeTest() {
  if (!process.env.AEGIS_NATIVE) return;
  const data = Buffer.from(JSON.stringify({ path: '/health', token: '' }));
  const length = Buffer.alloc(4);
  if (new Uint8Array(new Uint32Array([1]).buffer)[0]) length.writeUInt32LE(data.length);
  else length.writeUInt32BE(data.length);
  const reply = await new Promise((ok, fail) => {
    const child = execFile(process.env.AEGIS_NATIVE, [], { encoding: 'buffer', timeout: 5000 },
      (error, out) => error ? fail(error) : ok(out));
    child.stdin.end(Buffer.concat([length, data]));
  });
  const parsed = JSON.parse(reply.subarray(4));
  assert.equal(parsed.status, 200);
  assert.equal(parsed.data.protocol, 1);
  console.log('Native stdio to synthetic bridge passed');
}

async function chromiumTest() {
  const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const context = await chromium.launchPersistentContext('',{
    channel:'chromium', headless:true, args:['--disable-extensions-except='+extension,'--load-extension='+extension]
  });
  try {
    const page = await context.newPage();
    await exercise('Chromium',url=>page.goto(url),expr=>page.evaluate(expr),
      ()=>page.keyboard.press('Control+Shift+l'));
  } finally { await context.close(); }
}
async function firefoxTest() {
  const driver = spawn(process.env.GECKODRIVER || 'geckodriver',['--port','0','--host','127.0.0.1'],{stdio:['ignore','pipe','pipe']});
  const log = await Promise.race([once(driver.stdout,'data'),once(driver.stderr,'data')]);
  const address = String(log[0]).match(/127\.0\.0\.1:\d+/)?.[0];
  let sid='';
  async function call(path,json,method='POST') {
    const res=await fetch('http://'+address+path,{method,headers:{'Content-Type':'application/json'},
      body:json && JSON.stringify(json), signal:AbortSignal.timeout(35000)});
    const {value}=await res.json();
    if(!res.ok) throw Error(value.message);
    return value;
  }
  try {
    const session = await call('/session',{capabilities:{alwaysMatch:{'moz:firefoxOptions':{
      args:['-headless'],prefs:{'extensions.update.enabled':false,'app.update.enabled':false,
        'network.captive-portal-service.enabled':false,'network.connectivity-service.enabled':false}
    }}}});
    sid = '/session/'+session.sessionId;
    const addon=execFileSync('zip',['-qr','-','.'],{cwd:extension}).toString('base64');
    await call(sid+'/moz/addon/install',{addon,temporary:true});
    await exercise('Firefox',url=>call(sid+'/url',{url}),expr=>call(sid+'/execute/sync',{script:'return '+expr,args:[]}),
      ()=>call(sid+'/actions',{actions:[{type:'key',id:'kbd',actions:[
        {type:'keyDown',value:'\uE009'},{type:'keyDown',value:'\uE008'},
        {type:'keyDown',value:'l'},{type:'keyUp',value:'l'},
        {type:'keyUp',value:'\uE008'},{type:'keyUp',value:'\uE009'}
      ]}]}));
  } finally {
    if(sid) await call(sid,undefined,'DELETE').catch(()=>{});
    driver.kill();
  }
}
try {
  for (const test of [nativeTest, chromiumTest, firefoxTest]) {
    try { await test(); } catch(e) { console.error(test.name,e.message); process.exitCode=1; }
  }
} finally { server.close(); server.closeAllConnections(); }
