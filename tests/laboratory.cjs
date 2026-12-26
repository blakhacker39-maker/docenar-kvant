// Самостоятельные опыты. Убедиться, что объяснение не трогает журнал или награды.
require('./browser.cjs')(async({ev,p,l,check,click,goto,goStep,state,shot,assert,arg})=>{
  let demos=0,actions=0;
  const range=(input,v)=>input.evaluate((el,x)=>{el.value=x;el.dispatchEvent(new Event('input',{bubbles:true}));},v);
  const q='.my-bench ',c=q+'.ctrl ';
  const ranges=()=>l(c+'input[type=range]');
  const issues=[];
  for(let n=1;n<=20;n++){
    const id='m'+String(n).padStart(2,'0');
    console.log(id);
    await goto('modules/'+id+'.html#lab');
    await check(id);
    const record=async()=> (await state()).mods[id];
    const spec=await ev(id=>QB.mods[id].lab,id);
    const guess=await ev(id=>QB.mods[id].hook.predict.a,id);
    await click(l('.compare-forecast .opt').nth(guess));await click('.compare-forecast .btn.pri');
    await check('early '+id);
    assert.equal(await l('.compare-forecast .fb.ok').count(),0);
    assert.equal(await l('.observe-first').count(),1);
    await click('.observe-first .link-btn');
    assert.equal(await ev(()=>document.activeElement.classList.contains('lab-picker')),true);
    const before=await record();
    assert.equal(before.lab.answer,undefined);
    assert.equal(before.draft.prediction2,guess);
    assert(!before.badges.control&&!before.steps.lab&&!before.lab.observed);
    const result=await ev(()=>{
      const rows=[];
      const detect=(name,site)=>{
        const box=site.getBoundingClientRect();
        const texts=Array.from(site.querySelectorAll('text')).filter(el=>el.textContent.trim()&&el.getBoundingClientRect().width>0&&+getComputedStyle(el).opacity!==0&&getComputedStyle(el).visibility!=='hidden');
        for(const [i,el] of texts.entries()){
          const r=el.getBoundingClientRect();
          const issue=(type)=>{const str=type+' '+el.textContent;if(!rows.some(e=>e[1]===str))rows.push([name,str]);};
          if(r.left<box.left-1||r.top<box.top-1||r.right>box.right+1||r.bottom>box.bottom+1)issue('edge');
          for(const prev of texts.slice(0,i)){
            const a=prev.getBoundingClientRect();
            if(Math.min(a.right,r.right)-Math.max(a.left,r.left)>1.5&&Math.min(a.bottom,r.bottom)-Math.max(a.top,r.top)>2)
              issue(prev.textContent+' overlaps');
          }
        }
      };
      const validate=(el,label)=>{
        if(el.innerHTML.match(/\b(NaN|undefined|Infinity)\b/))throw Error('nonfinite '+label);
        if(document.documentElement.scrollWidth>window.innerWidth+1)throw Error('overflow '+label);
        for(const svg of el.querySelectorAll('svg[viewBox]:not(.ico svg)'))detect(label,svg);
      };
      const controls='.my-bench .ctrl';
      const bench=document.querySelector('.my-bench');
      validate(bench,'base');
      const intro=document.querySelector('.lab-switch button:last-child');intro.click();
      const next=document.querySelector('.lab-prompt .ex-next');
      const m=Object.values(QB.mods)[0];
      for(let i=0;i<m.lab.explain.length;i++){
        if(i>0)next.click();
        let current=document.querySelector('.guide-bench');
        if(!current)throw Error('ended before '+i);
        if(current.querySelector('.ctrl button:enabled,.ctrl input:enabled,.ctrl select:enabled'))throw Error('active controls in demo');
        validate(current,'demo '+(i+1));
        if(i>0){
          const sl=Array.from(current.querySelectorAll('input[type=range],select')).map(x=>x.value);
          const nums=current.querySelector('.ro')?.textContent;
          document.querySelector('.lab-prompt .ex-prev').click();
          next.click();current=document.querySelector('.guide-bench');
          if(JSON.stringify(sl)!==JSON.stringify(Array.from(current.querySelectorAll('input[type=range],select')).map(x=>x.value)))throw Error('mismatched controls '+i);
          if(m.id!=='m16'&&nums!==current.querySelector('.ro')?.textContent)throw Error('mismatched numbers '+i);
        }
      }
      const sample=document.querySelector('.guide-bench');
      const change=(el,type='input')=>{el.dispatchEvent(new Event(type,{bubbles:true}));};
      for(const field of sample.querySelectorAll('.ctrl select')){
        for(const op of field.options){field.value=op.value;change(field,'change');validate(sample,op.textContent);}
      }
      for(const group of sample.querySelectorAll('.ctrl .seg')){
        for(const b of group.querySelectorAll('button')){
          b.disabled=false;b.click();validate(sample,b.textContent);b.disabled=true;
        }
      }
      const axes=Array.from(sample.querySelectorAll('.ctrl input[type=range]'));
      for(const inp of axes){
        const old=inp.value;
        for(const side of ['min','max']){
          inp.value=inp[side];change(inp);validate(sample,inp.id+': '+side);
        }
        inp.value=old;change(inp);
      }
      for(const side of ['min','max']){
        for(const field of axes){field.value=field[side];change(field);}
        validate(sample,'all '+side);
      }
      next.click();
      if(bench!==document.querySelector('.my-bench'))throw Error('lost original bench');
      if(JSON.stringify(QB.store.mod(m.id)).includes('undefined'))throw Error('bad state');
      return rows;
    });
    if(result.length)issues.push({id,items:result});
    await check('demo '+id);
    assert.deepEqual(await record(),before,'journal changed while showing '+id);
    demos+=spec.explain.length;
    await ev(()=>{
      const input=document.querySelector('.lab-notebook textarea');
      input.value='Мои числа 0,7 <strong>не тег</strong>';input.dispatchEvent(new Event('input',{bubbles:true}));
      document.querySelector('.lab-picker').click();
      document.querySelectorAll('.prompt-choice')[2].click();
    });
    assert.equal((await record()).lab.task,2);
    if(n===1){
      await click('.record-row .btn');
      await click(l('.lab-presets .btn').nth(1));
      await click('.record-row .btn');
      assert.equal((await record()).lab.rows[1].I,80);
      assert.equal(await l('.measure-list .fb.ok').count(),1);
      await click(l('.lab-presets .btn').nth(3));
      await click(l('.lab-presets .btn').first());
      await click('.record-row .btn');
      assert.equal(await l('.measure-list .fb.no').count(),1);
      await ev(()=>document.querySelector('.graph-rev').open=true);
      await click('.lab-chart .lab-zoom');
      await click('.zoom-buttons button[aria-label="Увеличить"]');
      assert.equal(await l('.zoom-buttons output').textContent(),'150%');
      await p.keyboard.press('Escape');
    }else if(n===3){
      await click('.record-row .btn');
      await click(l('.lab-presets .btn').nth(1));
      await click('.record-row .btn');
      assert.match(await l('.measure-list .fb.ok').innerText(),/отсутствует/);
      assert.equal((await record()).lab.rows[1].U,.8);
    }else if(n===4){
      assert(!/2,10/.test(await l(q+'.scene').innerText()));
      for(const x of [180,200,300,400,500]){
        await range(ranges().first(),x);
        await click(l(c+'.btn').first());
      }
      await click(l(c+'.btn').nth(1));
      assert.equal((await record()).lab.planck.pts[0].length,5);
      assert.match(await l(c+'.fb.ok').innerText(),/10/);
      const prev=await record();
      await click('.lab-switch button:last-child');
      for(let i=0;i<5;i++) await click('.lab-prompt .ex-next');
      await shot('planck',true);
      await click('.lab-switch button:first-child');
      assert.deepEqual(await record(),prev);
    }else if(n===6)await click(l(c+'.btn').first());
    else if(n===13){
      for(const el of await ranges().all()) await range(el,1);
      await click(c+'.btn.pri');
    }else if(n===14)await click(l(c+'.btn').first());
    else if(n===16){
      for(let i=0;i<8;i++)await click(l(c+'.btn').first());
      assert.equal((await record()).lab.runs,1);
      await click(l(c+'.btn').nth(1));
      await goStep('example');
      await goStep('lab');
      assert(!/Пауза/.test(await l(c+'.row').first().innerText()));
    }else if(await ranges().count()){
      const el=ranges().first();
      await range(el,await el.evaluate(x=>x.value===x.max?x.min:x.max));
    }else{
      const el=l(c+'select').first();
      await el.selectOption({index:await el.evaluate(x=>x.selectedIndex===0?1:0)});
    }
    await check('work '+id);
    const journal=await record();
    assert(journal.lab.observed,id+' did not record manual action '+JSON.stringify(journal.lab));
    assert(!journal.steps.lab);assert.equal(await l('.observe-first').count(),0);
    const a=await ev(id=>QB.mods[id].hook.predict.a,id);
    await click(l('.compare-forecast .opt').nth(a));await click('.compare-forecast .btn.pri');
    assert.equal((await record()).steps.lab,1,id+' no step');
    assert.equal((await record()).badges.fix,undefined);
    await ev(()=>{
      const host=document.querySelector('.my-bench');
      for(const el of host.querySelectorAll('.ctrl input[type=range]')){
        for(const side of ['min','max']){
          el.value=el[side];el.dispatchEvent(new Event('input',{bubbles:true}));
          if(/\b(NaN|undefined|Infinity)\b/.test(host.innerHTML))throw Error('range '+el.id+' '+side);
        }
      }
    });
    const last=await record();
    await p.reload({waitUntil:'load'});
    await check('reload '+id);
    assert.deepEqual((await record()).lab,last.lab,id+' changed after reload');
    assert.equal(await l('.lab-notebook textarea').inputValue(),'Мои числа 0,7 <strong>не тег</strong>');
    assert.equal(await l('.compare-forecast .fb.ok').count(),1);
    actions++;
  }
  console.log(JSON.stringify({actions,demos,issues}));
  assert.deepEqual(issues,[],'SVG collisions');
});
