// Контрольные значения и реальные манипуляции на мобильной и настольной раскладке.
require('./browser.cjs')(async({ev,l,click,p,check,goto,state,store,assert,shot})=>{
  let id;
  const bench='.my-bench ',ctrl=bench+'.ctrl ';
  const el=sel=>l(ctrl+sel);
  const open=async n=>{
    id='m'+String(n).padStart(2,'0');console.log(id);
    await goto('modules/'+id+'.html#lab');await check(id);
  };
  const record=async()=> (await state()).mods[id].lab;
  const read=async i=>el('.ro > div > b').nth(i).innerText();
  const vals=()=>el('input[type=range]').evaluateAll(nodes=>nodes.map(n=>+n.value));
  const select=i=>el('select').selectOption({index:i});
  const segment=i=>click(el('.seg button').nth(i));
  const slider=(i,v)=>el('input[type=range]').nth(i).evaluate((input,v)=>{
    input.value=v;
    if(+input.value!==v)throw new Error('cannot set '+input.id+' to '+v+' (got '+input.value+')');
    input.dispatchEvent(new Event('input',{bubbles:true}));
  },v);
  const setN=async(i,value)=>{
    await click(el('.exact').nth(i));await check('ввод');
    const input=l('.exact-form input');
    await input.fill(String(value));
    await input.press('Enter');
    assert.equal(await l('.exact-form').count(),0);
  };
  const approx=(a,b,tol=.01)=>assert(Math.abs(a-b)<tol,a+' vs '+b);
  const dec=async i=>Number((await read(i)).trim().split(/[\s\u00a0]/)[0].replace(',','.'));
  await open(1);
  const write=()=>click(el('.record-row .btn'));
  await write();
  for(let i=1;i<=7;i++){await slider(0,400+i);await write();}
  assert.equal(await l('.measure-list .fb.ok').count(),1);
  const original=(await record()).rows;
  assert.equal(original.length,8);
  await slider(0,600);await write();
  assert.equal((await record()).rows[0].l,401);
  await click(l(bench+'.measure-list .link-btn').filter({hasText:'Отменить'}));
  assert.deepEqual((await record()).rows,original);
  await slider(1,0);
  assert.match(await read(1),/нет эмиссии/);
  const old=await state();
  delete old.mods[id].lab.rows[0].U;
  await store(old);await p.reload();
  assert.equal((await record()).rows[0].U,null);
  await open(2);
  await setN(0,620);
  approx(await dec(1),2);
  const flux=await read(4);
  await setN(0,310);
  approx(await dec(1),4);
  assert.notEqual(flux,await read(4));
  await setN(1,50);approx(await dec(1),4);
  await setN(0,253);approx(await dec(1),4.9,.005);
  for(const [v,expected] of [[379,/ультра/],[380,/видимый/],[780,/видимый/],[781,/инфра/]]){
    await slider(0,v);assert.match(await read(3),expected);
  }
  await open(3);
  await write();
  await slider(1,80);await write();
  assert(!(await record()).observed);
  await setN(0,376);approx(await dec(4),1);
  await setN(3,'0,95');assert.equal(await read(5),'есть');
  await setN(3,'1.00');assert.equal(await read(5),'нет');
  assert((await record()).observed);
  await open(5);
  approx(await dec(0),1361/299792458*1e6);
  await click(el('.exact').nth(1));
  for(const [q,msg] of [['пять',/одно число/],['2',/пределами/],['0,57',/0,55 и 0,60/]]){
    await l('.exact-form input').fill(q);
    await click('.exact-form button');
    assert.match(await l('#value-error').innerText(),msg);
    assert.equal((await vals())[1],0);
  }
  await p.keyboard.press('Escape');
  await setN(1,'0,5');approx(await dec(0),1361*1.5/299792458*1e6);
  await setN(1,1);await setN(2,551);
  approx(await dec(1),5,.02);
  await setN(0,2722);approx(await dec(1),10,.02);
  await open(7);
  for(const [i,[area,mean]] of (await ev(()=>{
    const results=[];
    for(let n=1;n<=5;n++){
      let a=0,b=0;
      for(let j=0;j<40000;j++){
        const r=(j+.5)*.005,y=.005*(r*QB.P.hydrogenS(n,r))**2;
        a+=y;b+=y*r;
      }
      results.push([a,b]);
    }
    return results;
  })).entries()){
    approx(area,1,1e-7);approx(mean,1.5*(i+1)**2,1e-7);
  }
  await open(8);
  const initial=await read(2);
  await segment(1);
  assert.deepEqual(await vals(),[2,3]);
  assert.equal(await read(2),initial);
  assert.equal(await read(0),'Поглощение');
  await slider(0,4);
  assert.equal(await read(0),'Испускание');
  await slider(1,4);
  assert.equal(await read(0),'нет перехода');
  assert.equal(await read(1),'—');
  await open(11);
  approx(await dec(1),28.3,.01);
  await open(12);
  for(const [k,n] of [[0,1.11],[1,7.07],[2,7.68],[3,8.79],[4,8.79],[5,7.57]]){
    await click(el('button[data-nuclide]').nth(k));approx(await dec(0),n,.02);
  }

  await open(13);
  for(const [i,[a,z]] of [[1,1],[1,0],[1,0],[4,2],[1,0],[92,36]].entries()){
    await select(i);await slider(0,a);await slider(1,z);
    await click(el('.btn.pri'));
    assert.equal(await l(bench+'.fb.ok').count(),1);
    await check('реакция '+i);
  }
  assert.deepEqual(Object.keys((await record()).rx),['0','1','2','3','4','5']);
  await open(14);
  const step=async i=>click(el('.btn').nth(i));
  const current=()=>el('.chain-name').innerText();
  await select(3);await step(1);
  assert.match(await current(),/азот-14/i);
  await step(2);assert.match(await current(),/азот-14/i);
  await step(3);assert.deepEqual((await record()).chain,{base:3,trace:'b'});
  await p.reload();assert.match(await current(),/азот-14/i);
  await step(4);
  assert.match(await current(),/свинец-206/i);
  assert.match(await el('.cell-state').innerText(),/стабиль/);
  await select(2);
  await ev(()=>{for(let i=0;i<35;i++) document.querySelectorAll('.my-bench .ctrl .btn')[1].click();});
  assert.equal(await el('.input-error').count(),1);
  assert(!(await current()).includes('undefined'));
  await check('длинная цепочка');
  await open(15);
  approx(await dec(0),8.02,.0001);
  await slider(0,3.32);approx(await dec(1),10,.02);
  await select(3);await setN(0,'6,65');
  approx(await dec(0),28.8*6.65);
  assert((await dec(1))<1);
  await setN(0,8);await setN(1,100);
  approx(await dec(2),100/256,.001);
  await open(16);
  const tick=()=>step(0);
  await segment(5);
  for(let i=0;i<6;i++)await tick();
  const half=(await record()).sample;
  assert.equal(half.steps,6);assert.equal(half.fixed,false);
  const graph=await ev(()=>document.querySelector('.sample canvas').toDataURL());
  await p.reload();
  assert.equal(graph,await ev(()=>document.querySelector('.sample canvas').toDataURL()));
  await tick();await tick();
  assert.equal((await record()).samples.length,1);
  await p.reload();
  assert.equal((await record()).runs,1);
  await segment(3);
  assert.equal((await record()).sample.N0,2500);
  await ev(()=>{for(let j=0;j<20;j++) document.querySelector('.my-bench .ctrl .btn').click();});
  assert.equal(await el('.btn').first().isDisabled(),true);
  assert.equal((await record()).sample.steps,20);
  assert.equal(await l('.sample-log tbody tr').count(),2);
  await open(17);
  await slider(0,8);await slider(1,1);await slider(2,5);
  approx(await dec(1),1/2048,1e-6);
  await slider(0,.5);await slider(1,60);await slider(2,0);
  approx(await dec(1),240,1e-6);
  await open(18);
  await slider(1,20);
  for(const k of [.7,.95,1,1.1,1.3]){
    await slider(0,k);
    approx(await dec(1),100*k**20,.051);
    assert(!/× 0,00$/.test(await read(3)));
  }
  await open(19);
  for(const [i,n] of [17.59,3.27,26.73,173.3].entries()){
    await select(i);approx(await dec(1),n,.13);
  }
  await open(20);
  await slider(0,60);
  for(const [j,dir,r] of [[0,'вниз',20],[1,'вверх',20],[2,'вверх',20],[3,'вверх',10],[4,'нет',0],[5,'нет',0]]){
    await segment(j);
    assert.equal(await read(2),dir);
    if(r)approx(await dec(1),r,.1);
    else assert.match(await read(3),/нет/);
    const endY=await ev(()=>{
      const trail=[...document.querySelectorAll('.my-bench .scene path')].find(x=>x.getAttribute('d')?.startsWith('M100'));
      return trail?.getPointAtLength(trail.getTotalLength()).y;
    });
    assert(j===0?endY>220:j<4?endY<220:endY===220,'трек '+j+' y '+endY);
  }
});
