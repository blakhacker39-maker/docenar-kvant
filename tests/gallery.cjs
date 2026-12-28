const path=require('node:path');
require('./browser.cjs')(async({goto,p,ev,wait,state,store,l,click,width,shot,check,wk,out,assert})=>{
  await goto('gallery.html');
  const baseline={prefs:{},bm:['m07'],mods:{m07:{steps:{hook:1},draft:{scene:{index:4}}}}};
  await store(baseline);await p.reload();await p.waitForSelector('.model-card');await check();
  const overlap=await ev(()=>document.querySelector('h1').getBoundingClientRect().top-document.querySelector('.top').getBoundingClientRect().bottom);
  assert(overlap>0);await shot('gallery',true);
  assert.equal(await l('.model-card').count(),22);
  const filter=l('.gallery-filters button');
  for(const [i,n] of [22,5,4,11,2].entries()){
    await click(filter.nth(i));assert.equal(await l('.model-card:visible').count(),n);
  }
  await click(filter.first());await click(l('.model-card').first());
  let frames=0;
  for(let i=1;i<=22;i++){
    const id='m'+String(i).padStart(2,'0');await wait(id=>QB.active===id&&!!document.querySelector('.explainer'),id);
    await check(id);
    const total=await l('.ex-segment').count();frames+=total;
    assert.equal(await l('.ex-choose').inputValue(),'0');assert.equal(await l('.explainer').count(),1);
    await wait(()=>document.querySelector('.ex-right>svg').innerHTML.length>123).catch(()=>{throw Error(id+' right panel blank');});
    assert(await l('.ex-left>svg').count());
    if(i===3)await shot('galmodel',true);
    await l('.ex-choose').selectOption(String(total-1));
    await click('.ex-next');
    assert(await ev(()=>document.activeElement.classList.contains('lesson-key')));
    await check(id);
    if(i===7||i===22){
      await click('.model-tools .link-btn');await wait(()=>!!document.querySelector('.model-card'));
      assert.equal(await l('.model-card:focus').getAttribute('href'),'#'+id);
      await click('.model-card:focus');await wait(id=>QB.active===id,id);
    }
    if(i<22)await click('.model-tools nav a:last-child');
  }
  assert.equal(frames,125);assert.deepEqual(await state(),baseline);
  await goto('gallery.html?s=photo1&lo=1');assert.equal(await l('.diagram-pair').getAttribute('data-show'),'left');
  await goto('about.html');await shot('about',true);
  for (let k of ['passport','files','video','course','models','guidance','access','data','sources','rights']){
    await ev(k=>location.hash=k,k);await wait(k=>document.querySelector('[data-panel]')?.dataset.panel===k,k);
    await ev(()=>document.querySelectorAll('main details').forEach(d=>d.open=true));
    await check(k);assert.equal(await l('main h2').count(),1);
    if(k==='video'){
      assert.equal(await l('video').getAttribute('src'),null);
      assert.equal(await l('video source').count(),0);
      assert(await l('.presentation-start').isVisible());
      assert.equal(await l('video track').getAttribute('kind'),'captions');
      assert.equal(await l('.video-chapters button').count(),14);
      await shot('video',true);continue;
    }
    if(k==='files'){
      assert.equal(await l('.book-download').count(),6);
      await ev(()=>QB.pref('teach',true));await wait(()=>document.querySelector('.book-answers a'));
      assert.equal(await l('.book-download').count(),7);await shot('downloads',true);
      await ev(()=>QB.pref('teach',false));await wait(()=>document.querySelector('.book-answers p'));
      continue;
    }
    if(wk||width!==1366||!process.env.PRINT)continue;
    await p.pdf({path:path.join(out,'about-'+k+'.pdf'),format:'A4',preferCSSPageSize:true,printBackground:true});
  }
  await ev(()=>location.hash='access');await wait(()=>document.querySelector('[data-panel]')?.dataset.panel==='access');
  await click('main .guide-panel button');assert(await l('dialog').isVisible());await p.keyboard.press('Escape');
  await check();
  console.log('22 models, 125 frames, shared state untouched, 10 sections');
});
