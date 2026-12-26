require('./browser.cjs')(async({p,click,goto,check,shot,l,ev,goStep,state,store,assert,root,key})=>{
  const text='Моя личная запись в прогнозе';
  const saved={mods:{m01:{steps:{hook:1,quiz:1},predict:{first:2,why:text},quiz:{q1:{first:true,ok:true}},
    transfer:{text:'Мой черновик',self:2}}},bm:['m01'],prefs:{teach:true},last:{m:'m01',s:'quiz'}};
  await goto();await store(saved);
  await goto('pilot.html?board=1#key');
  assert.equal(await l('.rubric-key, a[href="#key"]').count(),0);
  await goto('about.html?board=1#files');
  assert.equal(await l('.book-download,.guide-tab[href="#files"]').count(),0);
  await goto('modules/m01.html?board=1#hook');
  const assertClean=async()=>{
    assert(!await l('main').innerText().then(t=>t.includes(text)));
    assert.deepEqual(await state(),saved);
    assert(!await ev(()=>document.documentElement.classList.contains('teach')));
    assert.equal(await l('.board-exit').getAttribute('href'),'../teacher.html#m01');
    const lost=await ev(()=>[...document.querySelectorAll('a[href]')].filter(a=>a.origin===location.origin&&!a.search.includes('board=1')&&!a.matches('.board-exit')).map(a=>a.href));
    assert.deepEqual(lost,[]);await check();
  };
  await assertClean();
  assert.equal(await l('.mark-btn:visible').count(),0);
  await click('.menu-btn');
  assert(!await l('dialog').innerText().then(t=>t.includes('Показать ключи')));
  await p.keyboard.press('Escape');
  await click('.reason>summary');await l('.reason textarea').fill('Предположение группы');
  await click(l('.prediction .opt').first());
  await click('.predict-actions .btn');
  assert.equal(await l('.choice-note p').innerText(),'Предположение группы');
  await assertClean();
  await goStep('lab');await assertClean();await shot('board');
  await goStep('sum');await assertClean();
  assert(!await l('.teach-summary').isVisible());
  await click('.next-chapter');await p.waitForURL(new URL('modules/m02.html?board=1#hook',root).href);
  assert.deepEqual(await state(),saved);
  assert.equal(await ev(()=>QB.board),true);
  if(await l('.progress-trigger').isVisible())await click('.progress-trigger');
  else{await click('.menu-btn');await click(l('dialog button').filter({hasText:'О показе'}));}
  assert(await l('dialog').innerText().then(t=>t.includes('Личные записи скрыты')));
  await p.keyboard.press('Escape');
  await click('.board-exit');await p.waitForURL(new URL('teacher.html#m02',root).href);
  assert.deepEqual(await state(),saved);
  await goto('modules/m01.html#hook');
  assert.equal(await l('.choice-note p').innerText(),text);
  assert(await ev(()=>document.documentElement.classList.contains('teach')));
});
