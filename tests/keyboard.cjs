require('./browser.cjs')(async({p,l,ev,wait,goto,check,assert,arg,width})=>{
  const press=key=>p.keyboard.press(key);
  const on=(sel)=>ev(s=>document.activeElement.matches(s),sel);
  const which=()=>ev(()=>document.activeElement?.outerHTML.slice(0,135));
  const expect=async sel=>assert(await on(sel),'target '+sel+' / '+await which());
  async function tabTo(selector,max=75,key='Tab'){
    for(let i=0;i<max;i++){
      if(await on(selector))return;
      await press(key);
    }
    await expect(selector);
  }
  async function enter(sel){
    await tabTo(sel);
    await press('Enter');
  }
  await goto('modules/m01.html#hook');
  await press('Tab');await expect('.skip');
  await press('Enter');await expect('#main');
  assert.equal(new URL(p.url()).hash,'#hook');
  await enter('.instrument');await expect('dialog .modal-heading button');
  await press('Escape');await expect('.instrument');
  await tabTo('[name="pred"]');
  await press('Space');await press('ArrowDown');
  assert.equal(await l('[name="pred"]:checked').inputValue(),'1');
  await enter('.reason summary');
  await press('Tab');await expect('.reason textarea');
  await p.keyboard.type('private / 4');
  assert(!await l('dialog').count());
  await enter('.predict-actions .pri');
  assert.equal(await ev(()=>QB.store.mod('m01').predict.why),'private / 4');
  await press('/');await wait(()=>document.querySelector('.find-item'));
  await expect('dialog input[type=search]');
  await press('Escape');assert(!await l('dialog').count());
  await enter('.step-turn .pri');await wait(()=>!document.querySelector('#step-theory').hidden);
  await expect('#main');await enter('.zoom-detail');
  await tabTo('.zoom-buttons [aria-label="Увеличить"]');
  await press('Enter');assert.equal(await l('dialog output').textContent(),'150%');
  for(let i=0;i<5;i++)await press('Enter');
  await expect('.zoom-buttons [aria-label="Уменьшить"]');
  await press('Escape');await expect('.zoom-detail');
  await check('theory');
  await goto('modules/m01.html#q-q5');
  await enter('.pair-select');
  await expect('.pair-option');
  await press('Tab');await expect('.pair-option');
  await press('Enter');await expect('.pair-select');
  assert.equal(await ev(()=>QB.store.mod('m01').quiz.q5.value.filter(i=>i!=null).length),1);
  await enter('.pair-select');await press('Escape');await expect('.pair-select');
  await tabTo('.main-round .question-go:nth-child(6)',30,'Shift+Tab');
  await press('Enter');
  await wait(()=>!document.querySelector('#q-q6').hidden);
  await tabTo('.exercise-order .order-down');
  const before=await l('.exercise-order li').first().getAttribute('data-row');
  await press('Enter');
  assert.equal(await l('.exercise-order li').nth(1).getAttribute('data-row'),before);
  await expect('.exercise-order li:nth-child(2) .order-down');
  await check('practice');
  await goto('modules/m01.html#transfer');
  await enter('.menu-btn');
  await expect('dialog .modal-heading button');
  await press('Shift+Tab');await expect('dialog a[target=_blank]');
  await press('Tab');await expect('dialog .modal-heading button');
  await press('Escape');await expect('.menu-btn');
  await check('menu');
  console.log(arg,'keyboard, skip, forecast, search, dialogs, zoom, pairs, order, menu');
});
