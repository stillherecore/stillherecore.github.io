const {test}=require('node:test');const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');const {runInNewContext}=require('node:vm');const {join}=require('node:path');
const source=readFileSync(join(__dirname,'../analytics.js'),'utf8');
const KEY='stillhere.aggregate.v1';
const TOKEN='test-fixture-not-a-live-token';
const testSource = source.replace(/const SITE_TOKEN = '[^']*';/,`const SITE_TOKEN = '${TOKEN}';`).replace(/const ENABLED = (true|false);/, 'const ENABLED = true;');
const disabledSource=source.replace(/const ENABLED = (true|false);/,'const ENABLED = false;');
function fixture({choice,script=testSource,url='https://stillherecore.github.io/',storageBlocked=false,embedded=false}={}){
 const elements=[], handlers={};
 class E{constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.listeners={};this.hidden=false;this.attrs={};this.textContent='';}setAttribute(k,v){this.attrs[k]=v;}addEventListener(t,fn){this.listeners[t]=fn;}append(...es){this.children.push(...es);}appendChild(e){this.children.push(e);return e;}focus(){}click(){this.listeners.click?.();}}
 const document={head:new E('head'),body:new E('body'),footer:new E('footer'),createElement(tag){const e=new E(tag);elements.push(e);return e;},querySelector(s){return s==='footer'?this.footer:null;}};
 const storage=new Map(choice?[[KEY,JSON.stringify({choice,until:Date.now()+1e6})]]:[]);
 const localStorage={getItem(k){if(storageBlocked)throw Error('disabled');return storage.get(k)||null;},setItem(k,v){if(storageBlocked)throw Error('disabled');storage.set(k,v);}};
 const location=new URL(url);location.reload=()=>{location.reloaded=true;};
 const window={addEventListener(t,fn){handlers[t]=fn;}};window.top=embedded?{}:window;
 runInNewContext(script,{window,document,URL,localStorage,location,Date,JSON,String});
 const scriptTags=()=>elements.filter(e=>e.tagName==='SCRIPT');
 const button=t=>{const e=elements.find(e=>e.tagName==='BUTTON'&&e.textContent===t);assert.ok(e,`Missing ${t}`);return e;};
 return {elements,storage,scriptTags,button,location,handlers};
}
test('no token/disabled config creates no UI, storage or external script',()=>{let f=fixture({script:disabledSource});assert.equal(f.elements.length,0);assert.equal(f.storage.size,0);assert.equal(f.scriptTags().length,0);});
test('first visit loads no beacon until explicit consent',()=>{let f=fixture();assert.equal(f.scriptTags().length,0);f.button('Allow statistics').click();assert.equal(f.scriptTags().length,1);const tag=f.scriptTags()[0];assert.equal(tag.type,'module');assert.equal(tag.src,'https://static.cloudflareinsights.com/beacon.min.js');assert.equal(JSON.parse(tag.attrs['data-cf-beacon']).token,TOKEN);f.button('Allow statistics').click();assert.equal(f.scriptTags().length,1);});
test('reject stores choice and never loads a beacon',()=>{let f=fixture();f.button('No thanks').click();assert.equal(f.scriptTags().length,0);assert.equal(JSON.parse(f.storage.get(KEY)).choice,'deny');assert.equal(fixture({choice:'deny'}).scriptTags().length,0);});
test('stored opt-in loads exactly one beacon on next content page',()=>assert.equal(fixture({choice:'allow',url:'https://stillherecore.github.io/films/rage-part-ii/'}).scriptTags().length,1));
test('stored opt-in does not load on other hostname or embedded content',()=>{assert.equal(fixture({choice:'allow',url:'https://other.example/'}).scriptTags().length,0);assert.equal(fixture({choice:'allow',embedded:true}).scriptTags().length,0);});
test('withdrawal reloads and stored refusal prevents loading again',()=>{let f=fixture({choice:'allow'});f.button('Statistics settings').click();f.button('No thanks').click();assert.equal(f.location.reloaded,true);assert.equal(JSON.parse(f.storage.get(KEY)).choice,'deny');assert.equal(fixture({choice:'deny'}).scriptTags().length,0);});
test('storage denied defaults to no beacon',()=>assert.equal(fixture({storageBlocked:true}).scriptTags().length,0));
test('refusal in another tab triggers reload of a running tracker',()=>{let f=fixture({choice:'allow'});f.storage.set(KEY,JSON.stringify({choice:'deny',until:Date.now()+1e6}));f.handlers.storage({key:KEY});assert.equal(f.location.reloaded,true);});

test('production owner token remains inert until consent',()=>{let f=fixture({script:source});assert.equal(f.scriptTags().length,0);assert.equal(f.storage.size,0);f.button('Allow statistics').click();assert.equal(f.scriptTags().length,1);assert.equal(JSON.parse(f.scriptTags()[0].attrs['data-cf-beacon']).token,'7fc9918729714fb9b8d5f6d899038049');});
