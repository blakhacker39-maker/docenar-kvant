/* Проверка доступности. Укажите AXE_PATH с расположением файла axe.min.js. */
const fs=require('node:fs'),path=require('node:path');
require('./browser.cjs')(async({p,l,ev,wait,click,goto,check,goStep,assert,out,arg})=>{
  const report={},script=process.env.AXE_PATH||require.resolve('axe-core/axe.min.js');
  const target=path.join(out,(process.env.ACCESS||'audit')+'-'+arg+'.json');
  const all=process.env.FULL;
  let count=0;
  async function analyze(id){
    await check(id);
    const audit=await ev(async()=>{
      await document.fonts.ready;
      const report=await axe.run(document,{resultTypes:['violations'],selectors:true,iframes:false,runOnly:{
        type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}});
      return report.violations.map(v=>({id:v.id,n:v.nodes.length,help:v.help,impact:v.impact,
        nodes:v.nodes.slice(0,24).map(node=>[node.target.join(' '),node.failureSummary,node.html.slice(0,190)])}));
    });
    count++;
    if(audit.length)report[id]=audit;
    console.log(id,audit.map(a=>a.id+' '+a.n).join('; '));fs.writeFileSync(target,JSON.stringify(report,null,2));
  }
  const visit=async page=>{await goto(page);await p.addScriptTag({path:script});};
  await visit('index.html');
  await analyze('home');
  await click('.find-trigger');await p.waitForSelector('.find-item');await analyze('search');await p.keyboard.press('Escape');
  await click('.menu-btn');await analyze('menu');await p.keyboard.press('Escape');
  const pages={teacher:['lesson','map','plans','assessment','support','session'],pilot:['trial','in','key','results','review','errors'],
    about:['passport','video','files','guidance','data','course','access','models','sources','rights'],gallery:['all','m01']};
  for(const [name,keys] of Object.entries(pages)){
    await visit(name+'.html');
    for(const key of keys){
      await ev(k=>location.hash=k,key);
      if(name==='gallery')await wait(k=>k==='all'?!!document.querySelector('.model-card'):QB.active===k,key);
      else await wait(k=>document.querySelector('article')?.dataset.panel===k,key);
      await analyze(name+'-'+key);
    }
  }
  for(const n of (all?Array.from({length:22},(_,i)=>i+1):[1,7,13,21,22])){
    const id='m'+String(n).padStart(2,'0');
    await visit('modules/'+id+'.html#hook');
    const steps=(all||n===1)?['hook','theory','example','lab','quiz','transfer','sum']:['theory','lab','quiz'];
    for(const step of steps){
      await goStep(step);await analyze(id+'-'+step);
    }
    if(n===1){
      await goStep('quiz');
      for(let i of [1,4,5]){
        await click(l('.main-round .question-go').nth(i));await analyze('q'+(i+1));
      }
      await goStep('sum');await ev(()=>QB.printAll());await analyze('print-menu');await p.keyboard.press('Escape');
    }
  }
  console.log('screens',count,'findings',Object.keys(report).length);
  assert.equal(Object.keys(report).length,0);
});
