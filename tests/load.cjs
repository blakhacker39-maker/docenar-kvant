// Холодный запуск на одном локальном сервере без искусственной задержки сети.
const pw=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs');
(async()=>{
  const browser=await pw.chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']});
  const inputs=process.env.LOAD||'index.html modules/m01.html#hook modules/m01.html#lab modules/m07.html#theory modules/m17.html#hook';
  const report=[];
  try {
    for(const width of [390,1366]){
      const height=width===390?844:820;
      for(const leaf of inputs.split(' ')){
        const times=[];
        for(let i=0;i<Number(process.env.TRIALS||5);i++){
          const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:width===390,locale:'ru'});
          await page.addInitScript(()=>{
            let total=0,peak=0;
            const observer=new PerformanceObserver(list=>list.getEntries().forEach(e=>{total+=Math.max(0,e.duration-50);peak=Math.max(peak,e.duration);}));
            observer.observe({type:'longtask',buffered:true});window.longtasks=()=>({total,peak});
          });
          await page.goto(new URL(leaf,process.env.SITE).href);
          await page.evaluate(async()=>{
            await document.fonts.ready;await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
          });
          await page.waitForTimeout(230);
          times.push(await page.evaluate(()=>{
            const nav=performance.getEntriesByType('navigation')[0],data=performance.getEntriesByType('resource');
            const files=[nav,...data].filter(o=>o.name.startsWith('http'));
            return {fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0),
              dcl:Math.round(nav.domContentLoadedEventEnd),load:Math.round(nav.loadEventEnd),
              bytes:files.reduce((t,e)=>t+e.decodedBodySize,0),js:files.filter(o=>o.name.includes('.js')).reduce((t,e)=>t+e.decodedBodySize,0),
              requests:files.length,...longtasks()};
          }));
          await page.close();
        }
        const median=Object.fromEntries(Object.keys(times[0]).map(k=>[k,times.map(item=>item[k]).sort((a,b)=>a-b)[Math.floor(times.length/2)]]));
        console.log(width,leaf,JSON.stringify(median));report.push({width,leaf,times,median});
      }
    }
  }finally{await browser.close();}
  if(process.env.REPORT)fs.writeFileSync(process.env.REPORT,JSON.stringify(report,null,2));
})().catch(err=>{console.error(err);process.exitCode=1;});
