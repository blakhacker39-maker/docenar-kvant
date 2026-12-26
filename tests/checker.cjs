require('./browser.cjs')(async({p,ev,state,goto,assert,l,shot,click,check,wait})=>{
  await goto('index.html');
  const saved=await state();
  await goto('qa.html');
  await p.waitForSelector('#qa-result',{timeout:26000});
  const validate=async()=>{
    const {tot,ok,rows}=await ev(()=>window.QA);
    console.log(tot,rows.filter(r=>r[2]).slice(0,6));
    assert(ok);assert.equal(rows.length,22);assert.equal(tot.q,154);
    assert.equal(tot.more,66);assert.equal(tot.sc,125);assert.equal(tot.demo,116);
    assert.equal(tot.hints,22);assert.deepEqual(await state(),saved);await check();
  };
  await validate();await shot('checker');
  await click('.qa-controls button');await p.waitForSelector('#qa-result',{timeout:26000});
  await validate();await click('summary');await check();
});
