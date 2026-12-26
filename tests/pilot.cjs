const fs=require('node:fs'),path=require('node:path');
require('./browser.cjs')(async({p,ev,shot,goto,wait,click,check,l,assert,state,root,width,wk,out})=>{
  await goto('pilot.html');
  const initial=await ev(()=>Object.entries(localStorage));
  const req=[];p.on('request',r=>req.push(r.url()));
  async function pdf(key){
    if(width===1366&&!wk&&process.env.PRINT)await p.pdf({path:path.join(out,'pilot-'+key+'.pdf'),preferCSSPageSize:true,format:'A4',printBackground:true});
  }
  async function go(key){
    await ev(key=>location.hash=key,key);
    await wait(q=>document.querySelector('article')?.dataset.panel===q,key);
    await check();
  }
  for(const key of ['trial','in','out','key','review','errors','results']){
    await go(key);
    if(key==='in'||key==='out'){
      const body=await l('article').innerText();
      assert(!body.includes('Бланк А —')&&!body.includes('Ключ А:'));
      assert.equal(await l('.paper-issues>li').count(),5);assert.equal(await l('.options-print').count(),4);await shot('pilot-'+key);
    }
    if(key!=='results')await pdf(key);
  }
  assert.equal(await l('.pilot-comparison').count(),0);
  await click('.record-form .pri');assert.equal(await l('.record-form [aria-invalid=true]').count(),1);
  const s=l('.record-grid select');
  const fill=async values=>{for(let i=0;i<values.length;i++)await s.nth(i).selectOption(String(values[i]));};
  await fill([0,2,0,2]);await go('key');await go('results');
  assert.equal(await s.nth(0).inputValue(),'0');
  await fill([0,2,1,2,0,1,1,1,0,2]);
  await click('.record-form .pri');
  assert.match(await l('.form-help').innerText(),/А — 0 из 6, бланк Б — 6/);
  await l('#extra-count').fill('3');
  await fill([2,4,2,4,1,4,0,3,2,1]);await click('.record-form .pri');
  assert.match(await l('.form-help').innerText(),/А — 6 из 6, бланк Б — 1/);
  const totals=await l('.pilot-comparison>*').allTextContents();
  assert.deepEqual(totals.slice(-4),['Итого из 6','3','3,5','+0,5']);
  assert.match(await l('.tally').innerText(),/без пары — 3/);
  await check();await shot('pilot-scores',true);await pdf('results');
  const download=p.waitForEvent('download');
  await click('.download-summary');
  const csv=fs.readFileSync(await (await download).path(),'utf8');
  assert(csv.includes('"Итого из 6";"3";"3,5";"0,5"'));assert(!csv.includes('№ 1'));
  await click(l('.pair-log button').first());assert.equal(await l('.pair-log li').count(),1);
  assert.deepEqual((await l('.pilot-comparison>*').allTextContents()).slice(-4),['Итого из 6','6','1','-5']);
  assert.deepEqual(await ev(()=>Object.entries(localStorage)),initial);
  assert.deepEqual(req.filter(s=>!s.startsWith('blob:')&&!s.includes('/assets/')),[]);
  await p.reload();await p.waitForSelector('.record-grid');
  assert.equal(await l('.pair-log li').count(),0);
  console.log('7 pages, 2 pairs, 3 unpaired sheets, results and clearing');
});
