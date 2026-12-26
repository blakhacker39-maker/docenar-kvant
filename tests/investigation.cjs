require('./browser.cjs')(async({ev,l,p,click,check,shot,goStep,goto,width,height,state,assert})=>{
  const refresh=async()=>{await p.reload({waitUntil:'load'});await check();};
  const conclusion=async(mid)=>{
    await click(l('.compare-forecast .opt').nth(await ev(id=>QB.mods[id].hook.predict.a,mid)));
    await click('.compare-forecast .btn.pri');
    assert.equal((await state()).mods[mid].steps.lab,1);
  };
  await goto('modules/m21.html#lab');
  const correct=[0,1,2,3,4,1,4,0,3,2];
  for(let i=0;i<correct.length;i++){
    await click(l('.exercise-rail button').nth(i));
    if(i===0)await click(l('.model-choice').nth(1));
    if(i===5){
      await click(l('.model-choice').nth(0));
      assert.match(await l('.my-bench .fb.ok').innerText(),/волна/);
    }
    await click(l('.model-choice').nth(correct[i]));
    await check('observation '+i);
    assert.equal(await l('.my-bench .fb.ok').count(),1);
    if(i===5)await refresh();
  }
  await refresh();
  assert.equal(await l('.exercise-rail button.success').count(),10);
  assert.equal(await l('.case-review .link-btn').count(),1);
  await click('.case-review .link-btn');
  assert.match(await l('.model-observation h3').innerText(),/плёнке/);
  await conclusion('m21');
  await goStep('hook');
  await click(l('.prediction .opt').first());await click('.prediction .btn.pri');
  assert.equal((await state()).mods.m21.badges.predict,undefined);
  assert.equal((await state()).mods.m21.predict.late,true);
  await goStep('lab');assert.equal((await state()).mods.m21.badges.fix,undefined);
  await goto('modules/m22.html#hook');
  const answer=await ev(()=>QB.mods.m22.hook.predict.a);
  await click(l('.prediction .opt').nth((answer+1)%4));
  await click('.prediction .btn.pri');
  const pr=(await state()).mods.m22.predict;
  await goStep('lab');await check();
  const submit=()=>click('.evidence-form .btn.pri');
  const next=()=>click('.my-bench .fb.ok .link-btn');
  await submit();assert.equal(await l('.my-bench .input-error').count(),1);
  assert(!(await state()).mods.m22.lab.findings[1]);
  await click(l('.evidence-form .opt').nth(2));await submit();
  assert.match(await l('.my-bench .fb.no').innerText(),/по вертикали/);
  await click(l('.evidence-form .opt').first());await submit();
  await refresh();await next();
  const entry=l('.evidence-form input');
  assert.match(await l('.clue-top h3').innerText(),/Фото/);
  await entry.fill('2,55');await submit();
  assert.match(await l('.my-bench .fb.no').innerText(),/энергия фотона/);
  await entry.fill('<i>0,41</i>');await submit();
  assert.equal(await l('.my-bench .input-error').count(),1);
  await refresh();assert.equal(await entry.inputValue(),'<i>0,41</i>');
  await entry.fill('0,41');await submit();await next();
  await entry.fill('3');await entry.press('Enter');
  assert.match(await l('.my-bench .fb.no').innerText(),/число периодов/);
  await entry.fill('36.9');await submit();await next();await refresh();
  assert.equal(await l('.findings .finding').count(),3);
  assert.match(await l('.findings').innerText(),/37 лет/);
  await conclusion('m22');
  const student=(await state()).mods.m22;
  assert.equal(student.predict.at,pr.at);assert.equal(student.predict.first,pr.first);
  assert.equal(student.predict.final,answer);
  assert(student.badges.control && student.badges.fix);
  await refresh();await shot('investigation',true);
  await click(l('.finding').first());
  await check();
  await goto('modules/m01.html#lab');
  const plus=l('.my-bench .dial-step').nth(1);
  const verifyWavelength=async nm=>{
    assert.equal(await l('.my-bench output').first().textContent(),nm+' нм');
    const actual=Number((await l('.my-bench .ro b').first().textContent()).split(/\s/)[0].replace(',','.'));
    assert(Math.abs(actual-1239.842/nm)<.0051);
  };
  await verifyWavelength(400);
  await click(plus);await verifyWavelength(401);
  await click(l('.my-bench .dial-step').first());await verifyWavelength(400);
  const last=l('.my-bench .dial-step').last();
  await last.evaluate(el=>el.scrollIntoView({block:'center'}));
  await click(last);
  await shot('controls');
  if(width<=520&&height>=620){
    const b=await l('.my-bench .scene').boundingBox();
    assert(b.y>=0&&b.y+b.height<=height&&b.y+b.height<=(await last.boundingBox()).y+3);
  }
  await goto('modules/m09.html#lab');
  const test=async(value,inv,out)=>{
    await ev(v=>{
      const input=document.querySelector('.my-bench .sl input');
      input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}));
    },value);
    const ro=await l('.my-bench .ro b').allTextContents();
    assert.equal(ro[1],inv?'есть':'нет');
    assert.equal(ro[3],out?'есть пучок':'луча нет');
  };
  await test(0,false,false);await test(50,false,false);await test(60,true,false);
  await test(70,true,false);await test(75,true,true);await test(100,true,true);
  await click(l('.my-bench .seg button').last());
  await test(100,true,false);
  await click(l('.my-bench .seg button').first());
  await test(100,true,true);
  await check();await shot('laser');
});
