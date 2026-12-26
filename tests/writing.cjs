require('./browser.cjs')(async({p,l,assert,check,click,goto,state,goStep,context,shot,ev})=>{
  let cues=0,topics=0,largest=0;
  const hits=[],fonts=new Set();
  let protectedMode=false;
  context.on('request',req=>{
    const url=new URL(req.url());
    if(protectedMode&&req.method()==='GET'&&req.resourceType()==='font'&&url.origin===new URL(p.url()).origin&&
      /\/assets\/fonts\/(pt-serif|golos-text)-[a-z0-9-]+\.woff2$/.test(url.pathname)&&!url.search){
      fonts.add(url.pathname);return;
    }
    if(protectedMode||req.url().includes('privacy-1167')||req.postData()?.includes('privacy-1167'))hits.push(req.url());
  });
  const area=()=>l('#written');
  for(let n=1;n<=22;n++){
    const id='m'+String(n).padStart(2,'0');
    console.log(id);
    await goto('modules/'+id+'.html#transfer');await check(id);
    const read=async()=> (await state()).mods[id];
    protectedMode=true;
    const original=await ev(id=>{
      const t=QB.mods[id].transfer;
      const el=document.createElement('div');
      el.innerHTML=t.sample;
      return el.textContent;
    },id);
    const record=await ev(({id,original})=>{
      const field=document.querySelector('#written');
      const input=v=>{field.value=v;field.dispatchEvent(new Event('input',{bubbles:true}));};
      const b=document.querySelector('.guide-request');
      const start=performance.now();input(original);b.click();
      const elapsed=performance.now()-start;
      const goals=QB.criteria[id].goals.length;
      const evidence=document.querySelectorAll('.thought-point blockquote').length;
      if(goals!==evidence||document.querySelector('.mentor-tip.flag'))throw Error('sample '+id+' coverage '+evidence+'/'+goals);
      input('Пока не знаю. privacy-1167 <img src="x" onerror="alert(1)">');
      if(document.querySelector('.guide-feedback').innerText.trim())throw Error('stale entry');
      b.click();
      if(document.querySelector('.thought-point blockquote'))throw Error('irrelevant result');
      const first=QB.criteria[id].goals[0].phrases[0];
      input(first+' <svg onload="alert(1)">');
      b.click();
      for(const item of document.querySelectorAll('.thought-point'))item.open=true;
      if(document.querySelector('.guide-feedback :is(img,svg)'))throw Error('markup injection');
      if(!document.querySelector('blockquote'))throw Error('no evidence');
      return {goals,elapsed};
    },{id,original});
    topics+=record.goals;largest=Math.max(largest,record.elapsed);
    assert(!(await read()).steps.transfer);
    if(n===1||n===9||n===17){
      await area().fill(({1:'По-моему, если яркость повысится, энергия фотона возрастает.',9:'Если разделить 384 000 на скорость света, я получил 1,28 с.',17:'Единицы перевёл. 0,25 мЗв = 25 мкЗв.'})[n]);
      await click('.guide-request');
      assert.equal(await l('.mentor-tip.flag').count(),1);
      await check('flag');
      await shot('hint'+id,true);cues++;
    }
    await area().fill(original);await click('.guide-request');
    await click('.reveal-sample');
    assert(await l('#sample').isVisible());
    await click(l('.level-choice').nth(2));
    assert.equal((await read()).steps.transfer,1);
    assert.equal((await read()).transfer.self,2);
    assert.equal((await read()).badges.transfer,1);
    await click('.self-box summary');
    await click(l('.confidence .btn').first());
    assert.equal((await read()).self[0],0);
    await check('review '+id);
    protectedMode=false;
    await p.reload({waitUntil:'load'});
    assert.equal(await area().inputValue(),original);
    assert.equal(await l('.level-choice[aria-pressed=true] b').innerText(),'2');
    assert.equal(await l('.thought-point').count(),record.goals);
    await check('retained '+id);
    if(n===22){
      await shot('case-writing',true);
      await area().fill('Сопоставим данные.');
      assert(!(await read()).badges.transfer);
      assert(!(await read()).steps.transfer);
      assert(!await l('#sample').isVisible());
      assert.equal(await l('.guide-feedback p').count(),0);
      await goStep('lab');await goStep('transfer');
      assert.equal(await area().inputValue(),'Сопоставим данные.');
    }
  }
  assert.deepEqual(hits,[],'outgoing requests while responding');
  console.log({topics,cues,maxMs:Math.round(largest),appRequests:hits.length,fontFiles:fonts.size});
});
