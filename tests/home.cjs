const { readFileSync } = require('node:fs');
require('./browser.cjs')(async ({p,click,goto,check,shot,l,ev,wait,state,store,arg,assert,width,height,key})=>{
  await goto();
  await check();
  const headings = await l('.part strong').allTextContents();
  assert.equal(headings.length,4);
  const isTopSeparated = () => ev(()=>{
    const brand=document.querySelector('.brand').getBoundingClientRect(), actions=document.querySelector('.nav-actions').getBoundingClientRect();
    return brand.right<actions.left && brand.bottom<=document.querySelector('.top').getBoundingClientRect().bottom;
  });
  assert(await isTopSeparated());
  const endOfHero = await l('.color-keys').evaluate(el=>el.getBoundingClientRect().bottom);
  assert(endOfHero<=height+2,`First experiment offscreen ${endOfHero} > ${height}`);
  await shot('home');
  await click('[data-nm="650"]');
  assert.match(await l('.outcome').innerText(),/650 нм · 1,91 эВ[\s\S]*не вылетают/);
  assert(!await l('.emission').isVisible());
  await click('[data-nm="400"]');
  assert.match(await l('.outcome').innerText(),/400 нм · 3,10 эВ[\s\S]*Электроны вылетают/);
  assert(await l('.emission').isVisible());
  await click('.freeze'); await click('.freeze');
  await click('.to-catalog');
  for (let i=0;i<4;i++){
    await click(l('.part').nth(i));assert.equal(await l('.list-row').count(),[5,4,11,2][i]);await check();
  }
  await click('[data-filter=all]'); assert.equal(await l('.list-row').count(),22);
  const rows = await ev(()=>[...document.querySelectorAll('.list-row')].map(a=>['.list-main','.lab-link'].map(k=>a.querySelector(k).getAttribute('href'))));
  rows.forEach(([a,b],i)=>{
    const url='modules/m'+String(i+1).padStart(2,'0')+'.html#';
    assert.equal(a,url+'hook');assert.equal(b,url+'lab');
  });
  await click('[data-bookmark=m11]');
  await click('[data-filter=saved]'); assert.equal(await l('.list-row').count(),1);
  assert.deepEqual((await state()).bm,['m11']);
  await click('[data-bookmark=m11]'); assert.equal(await l('.list-row').count(),0);
  await click('.map-title a');
  await wait(()=>document.querySelector('#help').open);
  await click('.menu-btn');
  await click(l('.nav-item').filter({hasText:'Словарь'}));
  assert.equal(await l('.dlg h2').innerText(),'Словарь');
  await l('.dlg input').fill('фотоэффект');await wait(()=>document.querySelector('.find-item'));assert(await l('.find-item').count()>0);
  await p.keyboard.press('Escape'); await wait(()=>!document.querySelector('dialog'));
  await click('.find-trigger');
  for (const q of ['фотоэффект','уравнение Эйнштейна','полураспад','энергия связи','протон','22','hν']) {
    await l('.dlg input').fill(q);assert(await l('.find-item').count()>=1,q);
  }
  for (const name of ['фотоэффект','05','занятие 06','Доза излучения']){
    const target=await ev(q=>QB.search(q)[0],name);
    assert.equal(target.k,'m');assert.equal(target.s,'hook');
  }
  await l('.dlg input').fill('фотоэффект');
  await click('.dlg [data-kind=q]');
  assert(await l('.find-item').count()>=1);
  await check();
  await shot('search');
  const dest=await l('.find-item').first().getAttribute('href');
  assert.match(dest,/modules\/m\d\d\.html#q-q\d/);
  await click(l('.find-item').first());
  await wait(()=>document.querySelector('#step-quiz:not([hidden])'));
  assert.equal(await l('#'+dest.split('#')[1]).count(),1);
  await check();
  await click('.top .brand');
  await wait(()=>document.querySelector('.begin'));
  assert.match(await l('.begin').textContent(),/Продолжить/);
  assert.equal(await l('.begin').getAttribute('href'),dest.split('#')[0]+'#quiz');
  await click('.menu-btn');
  await click(l('.nav-item').filter({hasText:'Мой прогресс'}));
  const saving=p.waitForEvent('download');
  await click('.dlg .btn.pri');
  const file=await saving, exported=JSON.parse(readFileSync(await file.path(),'utf8'));
  assert.equal(exported.app,'DOCENAR • КВАНТ');
  assert.equal(exported.data.last.s,'quiz');
  const before=await state();
  const bad = await ev(()=>{try {QB.store.import('{"data":{"mods":{"m53":1}}}');return false;}catch(_){return true;}});
  assert(bad); assert.deepEqual(await state(),before);
  await p.keyboard.press('Escape');
  await store({bm:['m04'],last:{m:'m04',s:'lab'},mods:{m04:{quiz:{q1:{tries:1,first:false,ok:true,value:[1]}},steps:{hook:1,theory:1,example:1},badges:{},lab:{}}},prefs:{}});
  await goto();
  assert.equal(await l('.begin').getAttribute('href'),'modules/m04.html#lab');
  assert.equal(await l('.list-row [aria-pressed=true]').count(),1);
  await click('.begin'); await wait(()=>document.querySelector('#step-lab:not([hidden])'));
  assert.equal((await state()).mods.m04.quiz.q1.first,false);
  await check();
  await ev(key=>localStorage.setItem(key,'{"mods":{"m01":{"quiz":false}},"bm":"broken","prefs":"broken","last":{"m":"m01","s":"bad"}}'),key);
  await goto();await check();
  assert.equal(await l('.begin').getAttribute('href'),'modules/m01.html#hook');
  console.log(arg, '4 chapters, 44 destinations, forecasts / search / bookmark / download / legacy import');
});
