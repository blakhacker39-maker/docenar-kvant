const pw = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = process.env.SITE || 'http://127.0.0.1:8851/docenar-kvant/';
const out = process.env.OUTPUT || require('node:os').tmpdir();
const key = 'docenar-kvant-v1';
async function suite(run) {
  const arg = process.argv[2] || 'cr1366';
  const wk = arg.startsWith('wk'), width = Number(arg.match(/\d+/)?.[0] || 1366);
  const height = ({320:568,375:667,390:844,768:1024,1366:820,1920:1080})[width] || 920;
  const browser = await (wk? pw.webkit : pw.chromium).launch(wk? {}:{
    executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']
  });
  try {
    const errors = [], http=[];
    const context=await browser.newContext({locale:'ru',viewport:{width,height},reducedMotion:arg.includes('move')?'no-preference':'reduce',
      isMobile:width<600,hasTouch:width<600,deviceScaleFactor:1,acceptDownloads:true});
    const p=await context.newPage();
    p.setDefaultTimeout(6000);
    p.on('pageerror',e=>errors.push([p.url(),String(e)]));
    p.on('console',m=>{if(m.type()==='error') errors.push([p.url(),m.text().slice(0,165)]);});
    p.on('response',r=>{if(r.status()>=400) http.push([r.url(),r.status()]);});
    const l = selector => p.locator(selector);
    const ev = (fn,param) => p.evaluate(fn,param);
    const click = async sel=>{const el=typeof sel==='string'?l(sel):sel;await el[width<600?'tap':'click']();};
    async function goto(url='index.html') {
      await p.goto(new URL(url,root).href,{waitUntil:'load',timeout:22000});
      await p.waitForFunction(()=>window.QB && document.querySelector('main'));
      await ev(()=>document.fonts.ready);
    }
    async function check(where=p.url()) {
      const info=await ev(()=>({w:innerWidth,width:document.documentElement.scrollWidth,
        paints:Array.from(document.querySelectorAll('svg [fill*="url("],svg [stroke*="url("],svg [clip-path*="url("],svg [mask*="url("],svg [filter*="url("]'))
          .flatMap(el=>Array.from(el.attributes,a=>a.value.match(/^url\(#([^)]+)\)/)?.[1]))
          .filter(id=>id&&!document.getElementById(id)),
        hidden:!!document.querySelector('.step:not([hidden])') && document.querySelector('.step:not([hidden])').innerText.length===0,
        bad:document.body.innerText.match(/.{0,20}(?:undefined|NaN|Infinity|не удалось запустить|не загрузилась).{0,40}/)?.[0] || ''}));
      assert(info.width<=info.w+1,where+' overflow '+JSON.stringify(info));
      assert.deepEqual(info.paints,[],where+' unbound SVG references '+info.paints.join(', '));
      assert(!info.hidden,where+' no text');assert.equal(info.bad,'',where);
      assert.deepEqual(errors,[],where+' '+JSON.stringify(errors));assert.deepEqual(http,[],where+' '+JSON.stringify(http));
    }
    async function shot(name,fullPage=false) {
      await p.screenshot({path:path.join(out,`${name}-${arg}.png`),fullPage,animations:'disabled'});
    }
    const wait=(fn,arg)=>p.waitForFunction(fn,arg);
    const goStep=async (step) => {
      await ev(k=>{if(location.hash!=='#'+k)location.hash=k;},step);
      await wait(k=>document.getElementById('step-'+k)?.hidden===false,step);
    };
    const state=async()=>ev(key=>JSON.parse(localStorage.getItem(key)),key);
    const store=async obj=>ev(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,obj]);
    await run({p,context,click,goto,check,shot,l,ev,wait,goStep,state,store,arg,width,height,key,wk,assert,root,out});
    await check();
    console.log(arg+' OK');
  } finally {await browser.close();}
}
module.exports = fn=>suite(fn).catch(e=>{console.error(e);process.exitCode=1;});
