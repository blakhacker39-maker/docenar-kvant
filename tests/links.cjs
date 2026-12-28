// Собирает реальные ссылки открытых страниц, смена всех шагов и заданий
// идёт через адресную строку. Запускается только на локальной копии.
const fs=require('node:fs'),path=require('node:path');
require('./browser.cjs')(async({p,context,goto,click,ev,l,goStep,wait,check,assert,root,out,arg})=>{
  const linkMap=new Map(),done=new Set(),foreign=new Set(),mismatches=[];
  const remember=(link,place)=>{
    if(!link.startsWith(root)){
      if(!link.startsWith('https://'))mismatches.push([link,place]);
      foreign.add(link);return;
    }
    const url=new URL(link);
    for(const [k,v] of url.searchParams)if(!(k==='board'&&v==='1'||k==='show'&&v==='10'||url.href===root+'downloads/DOCENAR-KVANT.mp4?v=20261228b'))mismatches.push([link,place]);
    if(url.searchParams.has('show'))assert.equal(url.searchParams.get('board'),'1');
    url.search='';const key=url.href.slice(root.length);
    const list=linkMap.get(key)||[];list.push(place);linkMap.set(key,list);
  };
  const inspect=async place=>{
    for(const href of await ev(()=>[...document.querySelectorAll('a[href]')].map(a=>a.href)))remember(href,place);
    done.add(place);await check(place);
  };
  const go=async id=>ev(hash=>new Promise(resolve=>{
    if(location.hash==='#'+hash)return resolve();
    window.addEventListener('hashchange',()=>resolve(),{once:true});location.hash=hash;
  }),id);
  const page=async path=>{
    await goto(path);await inspect(path);
    if(await l('#main').count())done.add(path+'#main');
  };
  await page('index.html');
  await click('.menu-btn');await inspect('index.html');await p.keyboard.press('Escape');
  for(const k of ['part-1','part-2','part-3','part-4','help','program','about','structure','map']){
    await go(k);
    assert(await ev(k=>k.startsWith('part-')?document.querySelector('.parts [aria-pressed=true]')===document.querySelectorAll('.part')[+k[5]-1]:
      document.getElementById(k)?.getClientRects().length>0,k),'#'+k);
    await inspect('index.html#'+k);
  }
  await click('.find-trigger');await wait(()=>QB.INDEX);
  const index=await ev(()=>QB.INDEX.map(r=>new URL(QB.moduleUrl(QB.TOC.byId[r.m],r.s||'hook'),location.href).href));
  for(const url of index)remember(url,'search');
  await p.keyboard.press('Escape');
  const {topics,steps}=await ev(()=>({topics:QB.TOC.list.map(m=>m.id),steps:QB.STEPS.map(s=>s[0])}));
  let tasks=0;
  for(const id of topics){
    const leaf='modules/'+id+'.html';
    await page(leaf);
    for(const step of steps){
      await goStep(step);
      await inspect(leaf+'#'+step);
      if(step==='quiz'){
        for(const q of await ev(id=>QB.mods[id].quiz.map(q=>'q-'+q.id),id)){
          await go(q);
          const visible=await ev(q=>document.getElementById(q)?.getClientRects().length>0,q);
          assert(visible,leaf+'#'+q);tasks++;done.add(leaf+'#'+q);
        }
      }
    }
  }
  for(const leaf of ['teacher.html','pilot.html','about.html','gallery.html','qa.html']){
    await page(leaf);
    const gallery=leaf==='gallery.html',teacher=leaf==='teacher.html';
    const nav=await ev(()=>[...document.querySelectorAll('a.guide-tab[href^="#"]')].map(a=>a.hash.slice(1)));
    if(teacher)nav.push('start','demos','demo',...topics,...topics.map(k=>'demo-'+k),...topics.map(k=>'plan-'+k));
    if(gallery)nav.push(...topics,'all');
    for(const key of nav){
      await go(key);
      if(gallery)assert.equal(await ev(()=>QB.active),key==='all'?undefined:key);
      else {
        const match=key.match(/m\d\d$/);
        const expected=match||key==='start'||key==='demo'?'lesson':key==='demos'?'plans':key;
        assert.equal(await l('#guide-body').getAttribute('data-panel'),expected);
        if(match)assert((await l('.show-class').getAttribute('href')).includes('/'+match[0]+'.html'));
      }
      if(key==='files'){await ev(()=>QB.pref('teach',true));await wait(()=>document.querySelector('.book-answers a'));}
      await inspect(leaf+'#'+key);
      if(key==='files')await ev(()=>QB.pref('teach',false));
    }
  }
  for(const [key,from] of linkMap){
    if(done.has(key))continue;
    if(key==='downloads/DOCENAR-KVANT.html'){
      const r=await context.request.head(root+key);
      assert.equal(r.status(),200);assert(+r.headers()['content-length']>2000000);continue;
    }
    if(/^downloads\/DOCENAR-KVANT-[A-Za-z]+\.pdf$/.test(key)){
      const r=await context.request.head(root+key);
      assert.equal(r.status(),200);assert(+r.headers()['content-length']>20000);continue;
    }
    if(key==='downloads/DOCENAR-KVANT.mp4'){
      const r=await context.request.head(root+key);assert.equal(r.status(),200);
      assert(+r.headers()['content-length']>1000000);continue;
    }
    if(/\.txt$/.test(key)){
      const r=await context.request.get(root+key);
      assert.equal(r.status(),200);assert((await r.text()).length>32);continue;
    }
    mismatches.push([key,from[0]]);
  }
  console.log({views:done.size,unique:linkMap.size,external:foreign.size,records:index.length,tasks,mismatches:mismatches.slice(0,6)});
  fs.writeFileSync(path.join(out,'external-'+arg+'.txt'),[...foreign].sort().join('\n')+'\n');
  assert.equal(tasks,154);assert.equal(mismatches.length,0);
});
