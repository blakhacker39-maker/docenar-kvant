// Переход на другой шаг до загрузки модели, ошибка связи и повтор.
require('./browser.cjs')(async({context,assert,root,ev,p,click,l,check,goto,goStep,wait,state})=>{
  await goto('modules/m04.html#hook');
  const files=()=>ev(()=>performance.getEntriesByType('resource').map(r=>r.name.split('/').pop()).filter(s=>s.endsWith('.js')));
  assert.equal((await files()).some(f=>/^(steps|lab|sims2|practice|writing|sc1)\.js$/.test(f)),false);
  const gate=async (pat,go)=>{
    let release;
    const lock=new Promise(r=>release=r);
    await p.route(pat,async route=>{await lock; await route.continue();},{times:1});
    const result=p.waitForResponse(pat);
    await go();
    release();await result;
  };
  await gate('**/sims2.js',async()=>{
    await ev(()=>location.hash='lab');
    await l('.part-status').waitFor({state:'visible'});
    await check('slow network');
    await goStep('example');
    assert.equal((await state()).last.s,'example');
  });
  await wait(()=>QB.sims.planck);
  assert.equal(await l('.step:not([hidden])').getAttribute('id'),'step-example');
  await goStep('lab');
  await goStep('theory');
  await goStep('transfer');await goStep('quiz');await goStep('theory');
  assert.equal(await l('.my-bench').count(),1);
  const list=await files();
  assert.equal(new Set(list).size,list.length,list.join(' '));
  console.log(list.length+' scripts for five steps');
  // Отказы в новой вкладке ожидаемы. Ошибок исполнения при этом быть не должно.
  const tab=await context.newPage(), errors=[];
  tab.on('pageerror',e=>errors.push(e.message));tab.setDefaultTimeout(5500);
  await tab.route('**/steps.js',route=>route.abort(),{times:1});
  await tab.goto(new URL('modules/m01.html#theory',root).href);
  const retry=tab.locator('.part-status button');
  await retry.waitFor({state:'visible'});
  assert.equal((await state()).last.m,'m04');
  await retry.click();
  await tab.locator('.ex-play').waitFor({state:'visible'});
  assert.equal((await state()).last.s,'theory');
  assert.equal((await state()).last.m,'m01');
  assert.deepEqual(errors,[]);
  await tab.close();
});
