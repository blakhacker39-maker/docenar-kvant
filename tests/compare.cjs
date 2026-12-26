// Две версии на однотипных локальных серверах. Новый контекст для каждого
// запуска, переменный порядок пар, одинаковые адреса, анимация включена.
const pw=require(process.env.PLAYWRIGHT_MODULE||'playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const before=process.env.BEFORE||'http://127.0.0.1:8850/docenar-kvant/';
const after=process.env.SITE||'http://127.0.0.1:8851/docenar-kvant/';
const scenes=(process.env.LOAD||'index.html modules/m01.html#hook modules/m01.html#lab modules/m07.html#theory modules/m17.html#hook').split(' ');
async function sample(browser,width,root,scene){
  const page=await browser.newPage({locale:'ru',viewport:{width,height:width===390?844:820},isMobile:width===390,deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
    await page.addInitScript(()=>{
      let total=0,peak=0;
      new PerformanceObserver(list=>list.getEntries().forEach(e=>{peak=Math.max(peak,e.duration);total+=Math.max(0,e.duration-50);})).observe({type:'longtask',buffered:true});
      window.blocked=()=>({total,peak});
      const hash=location.hash.slice(1);
      const whenReady=new MutationObserver(()=>{
        const el=document.querySelector(hash?'#step-'+hash+':not([hidden])':'main');
        if(!el || !el.childElementCount)return;
        if(!hash&&!(el.querySelector('h1')&&el.querySelector('a[href]')))return;
        if(hash==='lab'&&!el.querySelector('input[type=range]'))return;
        if(hash==='theory'&&!el.querySelector('svg'))return;
        whenReady.disconnect();
        window.constructed=performance.now();
        window.settled=new Promise(resolve=>requestAnimationFrame(async()=>{
          const visible=Array.from(el.querySelectorAll('img')).filter(i=>i.getBoundingClientRect().top<innerHeight&&i.offsetWidth>0);
          await Promise.all([document.fonts.ready,...visible.map(i=>i.decode().catch(()=>null))]);
          requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(Math.round(performance.now()))));
        }));
      });
      whenReady.observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
    });
    await page.goto(new URL(scene,root).href);
    await page.waitForFunction(()=>!!window.settled,null,{timeout:5000});
    const ready=await page.evaluate(()=>window.settled);
    await page.waitForTimeout(165);
    assert.deepEqual(errors,[]);
    return await page.evaluate(ready=>{
      const nav=performance.getEntriesByType('navigation')[0],files=[nav,...performance.getEntriesByType('resource')].filter(o=>o.name.startsWith('http'));
      const size=arr=>arr.reduce((sum,x)=>sum+x.decodedBodySize,0);
      return {fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0),built:Math.round(constructed),ready,
        load:Math.round(nav.loadEventEnd),bytes:size(files),js:size(files.filter(e=>e.name.endsWith('.js'))),requests:files.length,...blocked()};
    },ready);
  }finally{await page.close();}
}
(async()=>{
  const browser=await pw.chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']});
  const count=Number(process.env.TRIALS||9);
  const report={browser:browser.version(),before,after,count,samples:[]};
  try{
    let pair=0;
    for(const width of [390,1366]){
      for(const scene of scenes){
        const sampleGroup={width,scene,before:[],after:[],median:{}};
        for(let j=0;j<count;j++){
          const order=pair++%2===0?['before','after']:['after','before'];
          for(const key of order)sampleGroup[key].push(await sample(browser,width,report[key],scene));
        }
        for(const key of ['before','after']){
          const measures=sampleGroup[key];
          sampleGroup.median[key]=Object.fromEntries(Object.keys(measures[0]).map(k=>[k,measures.map(o=>o[k]).sort((a,b)=>a-b)[Math.floor(count/2)]]));
        }
        report.samples.push(sampleGroup);
        console.log(width,scene,JSON.stringify(sampleGroup.median));
        if(process.env.REPORT)fs.writeFileSync(process.env.REPORT,JSON.stringify(report,null,2));
      }
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
