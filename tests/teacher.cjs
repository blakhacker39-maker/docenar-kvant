const fs=require('node:fs');
const path=require('node:path');
require('./browser.cjs')(async({p,ev,shot,goto,wait,click,check,l,assert,state,store,root,width,wk,out})=>{
  await goto('teacher.html');
  const route=async(id,expected)=>{
    await ev(id=>location.hash=id,id);
    await wait(([id,key])=>location.hash.slice(1)===id&&document.querySelector('[data-panel]')?.dataset.panel===key&&
      (!id.includes('m0')&&!id.includes('m1')&&!id.includes('m2')||document.querySelector('.plan-cover')?.src.includes(id.slice(-3))),[id,expected||'lesson']);
    await check(id);
  };
  const checkText=async()=>{
    const clipped=await ev(()=>{
      const a=document.querySelector('article');
      for(const d of a.querySelectorAll('details'))d.open=true;
      return Array.from(document.querySelectorAll('.guide-rail,.guide-tab,.guide-body *')).filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>[el.tagName,el.className,el.innerText.slice(0,72),el.scrollWidth-el.clientWidth]).slice(0,4);
    });
    assert.deepEqual(clipped,[],p.url()+' '+JSON.stringify(clipped));
  };
  const tab=async(hash,id)=>{
    if(width<=980)await click('.open-contents');
    await click((width<=980?'dialog ':'aside ')+'.guide-tab[href="#'+hash+'"]');
    await wait(q=>document.querySelector('article').dataset.panel===q,id||hash);
    await check();
  };
  const pdf=async(name)=>{
    if(wk||width!==1366||!process.env.PRINT)return;
    await p.pdf({path:path.join(out,'teacher-'+name+'.pdf'),preferCSSPageSize:true,format:'A4',printBackground:true});
  };
  await shot('teacher');
  await tab('plans');
  assert.equal(await l('.class-grid .class-card').count(),22);
  await shot('teacher-plans');
  for(const [q,n] of [['фото',2],['121',0],['яд',3],['тест0',0],['6',1]]){
    await l('#topic-query').fill(q);
    const count=await l('.class-card:visible').count();
    assert(n===0||n===1?count===n:count>=n,q+' '+count);
  }
  await p.keyboard.press('Enter');
  await wait(()=>!!document.querySelector('.plan-cover[src*="m06"]'));
  await click('.plan-duration a:last-child');await wait(()=>document.querySelectorAll('.plan-steps>li').length===3);
  await click('.show-class');await p.waitForURL(new URL('modules/m06.html?board=1&show=10#lab',root).href);
  await click('.board-exit');await p.waitForURL(new URL('teacher.html#demo-m06',root).href);
  assert.equal(await l('.plan-steps li').count(),3);
  for(let i=1;i<=22;i++){
    const id='m'+String(i).padStart(2,'0');
    for(const short of [false,true]){
      const hash=(short?'demo-':'')+id;
      await route(hash);
      await wait(([n,id])=>document.querySelectorAll('.plan-steps>li').length===n&&document.querySelector('.plan-cover')?.src.includes(id),[short?3:7,id]);
      const periods=await l('.plan-at').allTextContents();
      assert(periods.at(-1).endsWith(short?'–10 мин':'–45 мин'));
      for(let j=0;j<periods.length;j++)assert.equal(periods[j].split('–')[0],j?periods[j-1].split('–')[1].split(' ')[0]:'0');
      const info=await ev(()=>Array.from(document.querySelectorAll('.plan-steps li'),el=>[el.dataset.step,el.querySelector('a').href]));
      for(const [k,href] of info)assert(href.endsWith(id+'.html?board=1'+(short?'&show=10':'')+'#'+k));
      await checkText();await pdf(hash);
    }
  }
  await route('plan-m04');
  for(const k of ['map','assessment','support','session']){await tab(k);await checkText();await pdf(k);}
  const hidden='Личная запись';
  await store({mods:{m03:{quiz:{q1:{first:false,ok:true},q2:{first:true,ok:true},q3:{first:false,ok:false}},
    predict:{first:0,why:hidden},self:{0:0},transfer:{text:hidden,self:0},steps:{lab:1,quiz:1}},m05:{steps:{theory:1}}}});
  await p.reload();await p.waitForSelector('.session-topic');
  assert.equal(await l('.session-topic').count(),2);await checkText();
  assert(!(await l('.guide-body').innerText()).includes(hidden));
  const data=await l('.session-topic').first().locator('dd').allInnerTexts();
  assert.equal(data[3],'0 из 2');assert.deepEqual(data.slice(4),['1','1','1','4']);
  await shot('teacher-session');
  const file=p.waitForEvent('download',{timeout:6500});
  await click(l('article button').filter({hasText:'CSV'}));
  const csv=fs.readFileSync(await (await file).path(),'utf8');
  assert(!csv.includes(hidden));assert.equal(csv.split('\r\n').length,3);
  assert(csv.includes('"3";"1";"1";"1";"4";"0";"1"'));await check();
  console.log('44 plans, 22 lessons, 2 durations, private CSV, board and menu');
});
