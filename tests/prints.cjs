/* Отпечатки Chromium. Укажите PRINT=1 и папку OUTPUT для сохранения всех комплектов. */
const path=require('node:path'),fs=require('node:fs');
require('./browser.cjs')(async({p,ev,wait,click,goto,store,check,state,l,out,assert,wk})=>{
  if(wk)return;
  const dir=path.join(out,process.env.PRINT_DEST||'lesson-print');
  fs.mkdirSync(dir,{recursive:true});
  await goto('index.html');
  const ids=(process.env.LESSONS||Array.from({length:22},(_,i)=>i+1).join(',')).split(',').map(n=>'m'+n.padStart(2,'0'));
  for(const id of ids){
    const saved={mods:{[id]:{steps:{hook:1},predict:{first:0,why:'ЛИЧНЫЙ ПРОГНОЗ'},transfer:{text:'ЛИЧНЫЙ ЧЕРНОВИК'},quiz:{q1:{ok:false,first:false,tries:1,value:'ЛИЧНОЕ РЕШЕНИЕ'}}}}};
    await store(saved);await goto('modules/'+id+'.html#hook');
    const prep=async()=>{
      await ev(()=>document.dispatchEvent(new Event('qb:prepare-print')));
      await ev(()=>document.fonts.ready);await check(id);
    };
    const save=async(name)=>{
      const pdf=await p.pdf({format:'A4',preferCSSPageSize:true,printBackground:true});
      if(process.env.PRINT)fs.writeFileSync(path.join(dir,name+'.pdf'),pdf);
      console.log(name,pdf.length);assert(pdf.length>14000);
    };
    await prep();await save(id);
    await check();
    await ev(()=>QB.pref('teach',true));
    await ev(()=>QB.paper.prepare('answers'));await save(id+'-key');
    await ev(()=>QB.paper.prepare('theory'));await save(id+'-notes');
    await check();
    const data=await state();
    assert.equal(data.mods[id].predict.why,'ЛИЧНЫЙ ПРОГНОЗ');
  }
});
