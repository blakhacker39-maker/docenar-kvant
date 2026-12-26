require('./browser.cjs')(async({ev,goto,l,click,state,goStep,check,p,assert,shot,root})=>{
  let vocab=0,refs=0;
  for(let i=1;i<=22;i++){
    const id='m'+String(i).padStart(2,'0');
    await goto('modules/'+id+'.html#sum');await check(id);
    const read=async()=> (await state()).mods[id];
    assert.deepEqual((await read()).steps,{sum:1});
    assert.equal(await l('.results-list a').count(),6);
    assert(!await l('.teach-summary').isVisible());
    const result=await ev(id=>{
      const m=QB.mods[id],all=m.glossary;
      const $=sel=>document.querySelector(sel);
      const validate=()=>{
        if(document.documentElement.scrollWidth>innerWidth+1)throw Error('ширина '+id);
        for(const el of document.querySelectorAll('.recap .btn,.recap .link-btn,.recap .answer-keys li,.recap a,.recap .definition,.recap p,.recap .takeaways li,.recall-work h4,.word-list dt,.word-list dd')){
          if(el.clientWidth&&el.scrollWidth>el.clientWidth+2)throw Error(['text',id,el.innerText,el.clientWidth,el.scrollWidth].join(' '));
        }
      };
      for(let k=0;k<all.length;k++){
        if(!$('.definition').hidden)throw Error('open card');
        $('.define').click();
        if(!$('.definition').innerText.length||!$('.flash-card h4').innerText.length)throw Error('no word');
        validate();
        $('.term-keep').click();
        $('.term-next').click();
      }
      $('.term-prev').click();$('.term-keep').click();
      const prior=$('.flash-card h4').innerText;
      for(const d of document.querySelectorAll('.recap details'))d.open=true;
      validate();QB.pref('teach',true);validate();
      if(!$('.teach-summary').offsetHeight||document.querySelectorAll('.answer-keys li').length!==7)throw Error('teacher');
      QB.pref('teach',false);
      return {vocab:all.length,refs:document.querySelectorAll('.more-links a').length,prior};
    },id);
    vocab+=result.vocab;refs+=result.refs;
    await check(id);
    assert.equal((await read()).draft.knownTerms.length,result.vocab-1);
    const target=await l('.next-chapter').getAttribute('href');
    assert.equal(target,i===22?'../index.html#map':'m'+String(i+1).padStart(2,'0')+'.html#hook');
    if(i===11){
      await p.reload();
      assert.equal(await l('.flash-card h4').innerText(),result.prior);
      await click('.define');await shot('terms',true);
      await click('.results-list a[href="#hook"]');
      await p.waitForSelector('#step-hook:not([hidden])');
      await goStep('sum');
      await click('.next-chapter');
      await p.waitForURL(new URL('modules/m12.html#hook',root).href);
    }
  }
  console.log({vocab,refs});
});
