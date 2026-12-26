require('./browser.cjs')(async ({p,click,goto,check,shot,l,ev,wait,state,store,arg,assert,width,height,key})=>{
  const activate=k=>wait(s=>document.querySelector('#step-'+s+':not([hidden])'),k);
  const mobile=width<=980;
  const step=async k=>{
    if (mobile) await click('.open-steps');
    await click((mobile?'.steps-dialog':'.lesson-index')+' .step-link[href="#'+k+'"]');
    await activate(k);
  };
  for(let n=1;n<=22;n++){
    const id='m'+String(n).padStart(2,'0');
    await goto('modules/'+id+'.html');
    await check(id);
    assert.equal(await l('h1').count(),1);
    assert.equal(await l('.lesson-index .step-link[aria-current]').count(),1);
    const pic=await l('.instrument img').evaluate(e=>[e.complete,e.naturalWidth,e.naturalHeight]);
    assert.deepEqual(pic,[true,1000,640],id);
    await click('.instrument');
    assert(await l('.plate img').isVisible());
    await check(id+' image');
    if(n===19)await shot('star');
    await p.keyboard.press('Escape');
    await click('.story-more>summary');
    await click('.lesson-goals>summary');
    await check(id+' opened');
    await click('.predict-actions .btn');
    assert(await l('.input-error').isVisible());
    const text='Мой вариант <b>интересно</b> & λ';
    await click('.reason>summary');await l('.reason textarea').fill(text);
    const choice=l('.prediction .opt').first();
    await click(choice);
    if(n===1) {
      await p.reload({waitUntil:'load'}); await activate('hook');
      assert.equal(await l('.reason textarea').inputValue(),text);
      assert(await l('.prediction input').first().isChecked());
    }
    await click('.predict-actions .btn');
    assert.equal(await l('.choice-note p').innerText(),text);
    assert.equal((await state()).mods[id].predict.first,0);
    assert.equal((await state()).mods[id].steps.hook,1);
    await check(id+' saved');
    if(n===1||n===22){
      await click('.prediction .btn');await activate('theory');
      assert.equal((await state()).mods[id].steps.theory,undefined);
      await step('lab'); await check(id+' lab');
      assert.equal((await state()).mods[id].steps.lab,undefined);
      await step('transfer');await check(id+' transfer');
      if(mobile)assert(await l('.open-steps').isVisible());
      await step('hook');
      await click('.mark-btn'); assert((await state()).bm.includes(id));
      await step('theory');
    }
  }
  await goto('modules/m01.html');
  await activate('theory');
  await step('hook');
  await shot('predict');
  await ev(()=>location.hash='toString');
  await activate('hook');
  console.log(arg,'22 forecasts, images, dialogs, validation, draft restore, per-lesson resume, book­marks');
});
