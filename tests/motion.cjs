// Измеряет интервалы requestAnimationFrame, без предположений о реальном дисплее.
require('./browser.cjs')(async({arg,goto,p,l,click,wait,check,ev,assert})=>{
  const sample=async segment=>{
    const result=await ev(ms=>new Promise(resolve=>{
      let frames=[];
      const tick=t=>{
        frames.push(t);
        if(t-frames[0]<ms){requestAnimationFrame(tick);return;}
        const dt=frames.slice(1).map((v,i)=>v-frames[i]).sort((a,b)=>a-b);
        const pct=x=>+dt[Math.min(dt.length-1,Math.floor(dt.length*x))].toFixed(1);
        resolve({frames:dt.length,median:pct(.5),p95:pct(.95),max:pct(1),over50:dt.filter(v=>v>50.1).length});
      };
      requestAnimationFrame(tick);
    }),Number(process.env.SAMPLE||2350));
    console.log(segment,JSON.stringify(result));
  };
  await goto();
  if(await ev(()=>!!document.querySelector('.optical.paused')))await click('.freeze');
  const pose=()=>ev(()=>[...document.querySelectorAll('.ejected,.photon')].map(e=>{
    const css=getComputedStyle(e);
    return [css.opacity,css.transform,css.strokeDashoffset];
  }));
  const start=await pose();
  await sample('home');
  assert.notDeepEqual(await pose(),start);
  const track=()=>ev(()=>document.querySelector('.ejected').getAnimations().map(a=>[a.currentTime,a.playState]));
  const [prior]=await track();
  await click('.freeze');await p.waitForTimeout(75);
  const [paused]=await track();assert.equal(paused[1],'paused');assert(paused[0]>=prior[0]);
  const stop=await pose();
  await p.waitForTimeout(270);
  assert.deepEqual(await pose(),stop);
  await click('.freeze');
  await click('.to-catalog');await wait(()=>document.querySelector('.away'));
  await p.waitForTimeout(125);assert.equal((await track())[0][1],'paused');
  await check();
  await goto('modules/m01.html#lab');
  await sample('lab');
  await goto('modules/m07.html#theory');
  await sample('theory');
});
