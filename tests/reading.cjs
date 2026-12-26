const fs=require('node:fs');
require('./browser.cjs')(async({p,l,click,goto,goStep,ev,wait,state,arg,check,shot,assert,width,out})=>{
  const issues=[],coverage={steps:0,figures:0,formula:0,examples:0};
  async function inspect(id){
    const info=await ev(()=>{
      const bad=[], content=document.querySelector('.step:not([hidden])');
      const r=e=>e.getBoundingClientRect(),visible=e=>r(e).width>1&&r(e).height>1;
      const width=document.documentElement.clientWidth;
      for(const item of content.querySelectorAll('button,summary,input,select,.f,svg,span[role=math],h2,h3,.sl>label,.fig,td')){
        if(!visible(item))continue;
        const v=r(item);
        if(v.left< -1.5||v.right>width+1.5||item.clientWidth>0&&item.scrollWidth-item.clientWidth>2 &&item.tagName!=='svg' && !item.matches('select, input')) {
          bad.push(['outside',item.className.baseVal||item.className, item.textContent.slice(0,62),[v.left,v.right].map(Math.round),item.clientWidth,item.scrollWidth]);
        }
      }
      for (const el of content.querySelectorAll('.f')) if(/[\\$^_{}]/.test(el.textContent))bad.push(['math',el.outerHTML.slice(0,245)]);
      for (const item of content.querySelectorAll('.fig>svg')) if(!item.getAttribute('aria-label'))bad.push(['alt',item.parentElement.innerText.slice(0,120)]);
      if(/NaN|undefined|Infinity|не удалось|не загрузил[а-яё]*/.test(content.innerText))bad.push(['text',content.innerText.slice(-90)]);
      return {bad,formula:content.querySelectorAll('.f').length,figures:content.querySelectorAll('.fig').length};
    });
    if(info.bad.length)issues.push({id,bad:info.bad});
    coverage.formula+=info.formula;coverage.figures+=info.figures;
    await check(id).catch(e=>issues.push({id,error:e.message.slice(0,160)}));
  }
  const begin=Number(process.env.FIRST||1),end=Number(process.env.LAST||22);
  for(let j=begin;j<=end;j++){
    const id='m'+String(j).padStart(2,'0');
    await goto('modules/'+id+'.html#theory');
    if(j===begin) {
      await shot('theory');
      await click('.ex-play');
      await wait(()=>document.querySelector('.ex-play').innerText==='Пауза');
      await click('.ex-play');
      const still=()=>ev(()=>document.querySelector('.ex-left>svg').innerHTML);
      const frozen=await still();
      await p.waitForTimeout(85);
      assert.equal((await still())===frozen,true,'left diagram on pause');
      const tabs=l('.ex-segment');
      await click(tabs.nth(1));
      const slider=l('.ex-slider');
      await slider.focus();
      await p.keyboard.press('Home');
      assert.equal(await slider.inputValue(),'0');
      await p.keyboard.press('End');
      assert.equal(await slider.inputValue(),'1000');
      const expected=await ev(()=>document.querySelector('.ex-title').textContent);
      await p.reload({waitUntil:'load'});
      assert.equal(await l('.ex-title').textContent(),expected);
      if(width<=760){
        await click('.pane-tab:last-child');
        assert(await l('.ex-left').isVisible());
        assert(!(await l('.ex-right').isVisible()));
        await click('.pane-tab:first-child');
      }
    }
    assert(await l('.ex-right .zoom-detail').count(),id+' no theory diagram');
    await click('.ex-right .zoom-detail');
    assert(await l('.zoom-scroll svg').isVisible());
    await click('.zoom-buttons [aria-label="Увеличить"]');
    assert.equal(await l('.zoom-buttons output').innerText(),'150%');
    await check(id+' zoom');
    await p.keyboard.press('Escape');
    assert(!(await l('dialog').isVisible()));
    const total=await l('.ex-choose option').count();
    for(let n=0;n<total;n++){
      if(n>0)await ev(()=>document.querySelector('.ex-next').click());
      else await l('.ex-choose').selectOption('0');
      const selected=await l('.ex-choose').inputValue();
      assert.equal(selected,String(n));
      await inspect(id+'.t'+n);coverage.steps++;
    }
    assert.equal((await state()).mods[id].steps.theory,1,id);
    await click('.ex-next');
    await click('.more-text summary:first-child >> nth=0');
    await ev(()=>document.querySelectorAll('.more-text details').forEach(el=>el.open=true));
    await inspect(id+'.article');
    if(await l('.more-text .fig-enlarge').count()){
      await click(l('.more-text .fig-enlarge').first());
      await check(id+' fig');await p.keyboard.press('Escape');
    }
    await goStep('example');
    const count=await l('.solution').count();
    assert(count>1,id);
    for(let n=0;n<count;n++) {
      await ev(()=>document.querySelector('.example-actions .btn').click());
      await wait(n=>document.querySelectorAll('.solution[open]').length===n+1 && (n+1===document.querySelectorAll('.solution').length ? document.querySelector('.example-actions .btn').hidden : true),n);
    }
    await wait(id=>QB.store.mod(id).steps.example===1,id);
    await inspect(id+'.example');coverage.examples++;
    if(j===begin){
      await ev(()=>scrollTo(0,0));await shot('worked',true);
      await p.reload({waitUntil:'load'});
      assert.equal(await l('.solution[open]').count(),count);
      await click('.example-actions .link-btn');await wait(()=>!document.querySelector('.solution[open]'));
    }
  }
  fs.writeFileSync(out+'/reading-'+arg+'.json',JSON.stringify({coverage,issues},null,1));
  console.log(arg,coverage,issues.length,issues.slice(0,2));
  assert.equal(issues.length,0);
});
