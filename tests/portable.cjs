// Требуется локальный автономный выпуск. Проверяем открытие именно с file:// при выключенной сети.
const {pathToFileURL}=require('node:url');
const path=require('node:path'),fs=require('node:fs');
require('./browser.cjs')(async({p,ev,click,wait,raw,goto,state,key,check,l,context,assert,shot,width,arg,out})=>{
  let bundle=path.resolve(process.env.PORTABLE||'downloads/DOCENAR-KVANT.html');
  if(!process.env.PORTABLE){
    await goto('modules/m03.html#hook');
    await click('.reason>summary');await l('.reason textarea').fill('Личная пометка $391-2');
    await click('.menu-btn');
    const received=p.waitForEvent('download');
    await click('dialog a[download="DOCENAR-KVANT.html"]');
    const file=await received;
    assert.equal(file.suggestedFilename(),'DOCENAR-KVANT.html');
    const saved=path.join(out,'saved-'+arg+'.html');
    await file.saveAs(saved);
    const buf=fs.readFileSync(saved);
    assert(!buf.includes('Личная пометка $391-2'));
    assert(buf.equals(fs.readFileSync(bundle)));
    bundle=saved;
  }
  const mock=!!process.env.MOCK_FILE;
  const url=mock?'https://offline.invalid/DOCENAR-KVANT.html':pathToFileURL(bundle).href;
  const open=async(target='',ref='')=>{
    await p.goto(url+(target?'?page='+target:'')+ref,{waitUntil:'load'});
    await wait(()=>typeof QB==='object'&&document.querySelector('main'));
    await ev(()=>document.fonts.ready);
  };
  const navigation=async target=>{
    await wait(target=>window.KV_FILE?.page===target&&document.querySelector('main'),target);
    await check(target);
  };
  const web=[];
  await context.route(/^https?:/,async route=>{
    const r=route.request();
    if(mock&&r.isNavigationRequest()&&r.url().split(/[?#]/)[0]===url)
      return route.fulfill({path:bundle,contentType:'text/html; charset=UTF-8'});
    web.push(r.url());await route.abort();
  });
  if(mock)await context.setOffline(true);
  await open();await check();
  await click('.menu-btn');assert.equal(await l('dialog a[download]').count(),0);await p.keyboard.press('Escape');
  await shot('portable');
  assert.equal(await ev(()=>document.querySelector('.apparatus').naturalWidth>600),true);
  await click('.find-trigger');await l('dialog input').fill('фотоэффект');await wait(()=>!!document.querySelector('.find-item'));
  await click(l('.find-item').first());await navigation('modules/m01.html');
  assert.equal(await ev(()=>location.hash),'#hook');
  await wait(()=>document.querySelector('.instrument img')?.naturalWidth===1000);
  await click('.reason>summary');await l('.reason textarea').fill('Офлайн прогноз');
  await click(l('.prediction .opt').first());await click('.predict-actions .btn');
  assert(await ev(()=>QB.store.all().mods.m01.predict.why==='Офлайн прогноз'));
  const ok=await ev(()=>QB.store.ok);
  console.log('storage',ok);
  await click(l('.brand').first());await navigation('index.html');
  if(ok)assert.equal((await state()).mods.m01.predict.why,'Офлайн прогноз');
  await open('modules/m07.html','#theory');
  await l('.orb-stage').scrollIntoViewIfNeeded();
  await p.waitForSelector('.orb-stage[data-backend]',{timeout:14500});
  console.log('orbital',await l('.orb-stage').getAttribute('data-backend'));
  await check();
  await open('teacher.html','#demo-m05');await click('.show-class');
  await navigation('modules/m05.html');assert(await ev(()=>QB.board&&QB.brief));
  await click('.board-exit');await navigation('teacher.html');
  assert.equal(await ev(()=>location.hash),'#demo-m05');
  await open('about.html','#passport');await wait(()=>document.querySelector('figure img')?.naturalWidth>100);await check();
  await open('qa.html');await p.waitForSelector('#qa-result',{timeout:26000});
  assert(await ev(()=>QA.ok),JSON.stringify(await ev(()=>QA.rows.filter(a=>a[2]))));
  await open('modules/m01.html','#hook');
  if(ok)assert.equal(await l('.choice-note p').innerText(),'Офлайн прогноз');
  await check();assert.deepEqual(web,[]);
  const reopened=await context.newPage();await reopened.goto(url);
  await reopened.waitForFunction(()=>window.QB&&document.querySelector('main'));
  if(ok)assert.equal(await reopened.evaluate(()=>QB.store.all().mods.m01.predict.why),'Офлайн прогноз');
  await reopened.close();
  console.log('offline',url,'no external requests');
});
