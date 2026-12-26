const path=require('node:path');
require('./browser.cjs')(async({p,click,goto,ev,l,out,check,arg,assert,wait,width,goStep})=>{
  if(arg.includes('cpu'))await p.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(t,...args){return t.startsWith('webgl')?null:get.call(this,t,...args);};
  });
  await goto('modules/m07.html#theory');
  const init=await ev(()=>performance.getEntriesByType('resource').filter(r=>r.name.includes('three.min')).length);
  assert.equal(init,0,'3D library requested without an orbital in view');
  const stats=await ev(()=>{
    const data={};
    for(const key of ['1s','2s','2p','3d']){
      const {pos,positive,outer}=QB.orbitalSample(key,40000);
      let z=0,r=0,up=0,positiveCount=0,radSq=0;
      for(let j=0;j<positive.length;j++){
        let t=Math.hypot(pos[3*j],pos[3*j+1],pos[3*j+2]);
        z+=pos[3*j+1];r+=t*outer/.99;up+=pos[3*j+1]>0;positiveCount+=positive[j];radSq+=(pos[3*j+1]/t)**2;
      }
      data[key]=[r/positive.length,radSq/positive.length,up/positive.length,positiveCount/positive.length,z/positive.length];
    }
    return data;
  });
  for(const [name,expectedR,expectedSq] of [['1s',1.5,1/3],['2s',6,1/3],['2p',5,.6],['3d',10.5,11/21]]){
    const [R,sq,up,positive,z]=stats[name];
    assert.ok(Math.abs(R/expectedR-1)<.018 && Math.abs(sq-expectedSq)<.01 && Math.abs(up-.5)<.01 && Math.abs(z)<.01,name+JSON.stringify(stats[name]));
    if(name==='1s') assert.equal(positive,1);
    else assert(positive>.01&&positive<.99);
  }
  const stage=l('.orb-stage');
  await stage.scrollIntoViewIfNeeded();
  await wait(()=>document.querySelector('.orb-stage')?.dataset.backend);
  const backend=await stage.getAttribute('data-backend');
  if(arg.includes('cpu'))assert.equal(backend,'projection');
  if(arg.includes('move')){
    await click('.orb-buttons button:first-child');
    assert.equal(await l('.orb-buttons button:first-child').getAttribute('aria-pressed'),'false');
  }
  const snap=label=>stage.screenshot({path:path.join(out,'orb-'+arg+'-'+label+'.png')});
  for(const key of ['1s','2s','2p','3d']){
    await click('.orb-state[data-state="'+key+'"]');
    await check(key); await snap(key);
  }
  await click('.orb-buttons button:nth-child(2)');
  await snap('slab');
  await click('.orb-buttons button:nth-child(4)');
  await stage.press('ArrowLeft'); await stage.press('ArrowUp');
  const didLose=await ev(()=>{
    const canvas=document.querySelector('.orb-stage canvas');
    const ext=canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context');
    if(!ext)return false;ext.loseContext();return true;
  });
  if(didLose){
    await wait(()=>document.querySelector('.orb-stage').dataset.backend==='projection');
    assert.equal(await l('.orb-buttons button:nth-child(2)').getAttribute('aria-pressed'),'true');
    await snap('lost');await check('context loss');
  }
  await goStep('lab'); await check('lab');
  await goStep('theory'); await stage.scrollIntoViewIfNeeded();
  assert.equal(await l('.orb-state[aria-pressed=true]').getAttribute('data-state'),'3d');
  await p.reload({waitUntil:'load'});
  await l('.orb-stage').scrollIntoViewIfNeeded();
  await wait(()=>document.querySelector('.orb-stage')?.dataset.backend);
  assert.equal(await l('.orb-state[aria-pressed=true]').getAttribute('data-state'),'3d');
  console.log(arg,backend,didLose,'four states, radial + angular distributions, slice, zoom, rotate, resume');
});
