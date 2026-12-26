// Проверка именно действий с видимыми элементами, а также первого результата на повторном входе.
require('./browser.cjs')(async({ev,state,p,l,goto,check,click,shot,assert,arg})=>{
  const stats={};
  let training=0,correct=0;
  const slides='.main-round .sheet:not([hidden]) ';
  for(let n=1;n<=22;n++){
    const id='m'+String(n).padStart(2,'0');
    console.log(id);await goto('modules/'+id+'.html#q-q2');
    await check(id);
    const result=await ev(id=>{
      const m=QB.mods[id],$=query=>document.querySelector(query);
      const assert=(v,msg)=>{if(!v)throw Error(id+': '+msg);};
      const box='.main-round .sheet:not([hidden])';
      assert($(box).id==='q-q2','anchor');
      assert($('.main-round .question-go[aria-current]').innerText==='2','missing digits');
      const check=msg=>{
        const w=document.documentElement.scrollWidth;
        assert(w<=innerWidth+1,msg+' overflow '+w);
        for(const el of document.querySelectorAll('.sheet:not([hidden]) .opt,.sheet:not([hidden]) .condition,.sheet:not([hidden]) .answer-response,.sheet:not([hidden]) .pair-select,.pair-option,.question-go,.sheet:not([hidden]) .exercise-order li')){
          if(!el.clientWidth)continue;
          assert(el.scrollWidth<=el.clientWidth+2,msg+' clipped '+el.tagName+'.'+el.className+' '+el.innerText.slice(0,50)+' '+el.scrollWidth+'/'+el.clientWidth);
        }
      };
      const record=()=>QB.store.mod(id);
      function solve(q,card,correct){
        const $=sel=>card.querySelector(sel);
        const $$=sel=>Array.from(card.querySelectorAll(sel));
        const field=$('input.inp');
        if(q.type==='num'||q.type==='short'){
          field.value=q.type==='num'?(correct?String(q.a).replace('.',','):'−83729'):(correct?q.a[0].toUpperCase():'неверный ответ');
          field.dispatchEvent(new Event('input',{bubbles:true}));
        }else if(q.type==='order'){
          if(correct){
            for(let i=0;i<q.items.length;i++){
              for(let j=0;j<q.items.length;j++){
                const target=$('li[data-row="'+i+'"]');
                if($$('li[data-row]').indexOf(target)===i)break;
                target.querySelector('.order-up').click();
              }
            }
          }
        }else if(q.type==='match'){
          const pairs=$$('.pair-select');
          for(let i=0;i<q.left.length;i++){
            pairs[i].click();check(q.id+' pair '+i);
            const key=correct?q.a[i]:(q.a[i]+1)%q.right.length;
            const opt=document.querySelector('.pair-option[data-value="'+key+'"]');
            assert(opt,'no pair button');opt.click();
          }
        }else{
          const fields=$$('.opt input');
          if(!correct)fields.find((el,i)=>![].concat(q.a).includes(i))?.click()||(!fields.some(x=>x.checked)&&fields[0].click());
          else fields.forEach((el,i)=>{
            const hit=[].concat(q.a).includes(i);
            if(el.checked!==hit&&(q.type==='multi'||hit))el.click();
          });
        }
        const button=$('.check-answer');
        assert(!button.disabled,'disabled '+q.id+' '+correct);
        button.click();check(q.id+' '+correct);
        const answer=$('.answer-response .fb');
        assert(answer?.classList.contains(correct?'ok':'no'),q.id+' '+correct+' '+answer?.innerText);
        assert(!/undefined|NaN|Infinity/.test(card.innerText),'bad render '+q.id);
      }
      for(const [i,q] of m.quiz.entries()){
        const go=$('.main-round .question-go[data-question="'+q.id+'"]');
        assert(go.innerText===String(i+1)&&go.clientWidth>22,'button invisible '+q.id);
        go.click();check(q.id);
        const card=$(box);
        assert(card.id==='q-'+q.id,'selected '+q.id);
        if(q.type!=='order'){
          card.querySelector('.check-answer').click();
          assert(record().quiz[q.id].tries===0,'empty counted '+q.id);
        }
        if(q.type==='num'){
          const input=card.querySelector('input');
          input.value='1,2,3';input.dispatchEvent(new Event('input',{bubbles:true}));
          card.querySelector('.check-answer').click();
          assert(record().quiz[q.id].tries===0,'bad format counted '+q.id);
          assert(QB.P.checkNum(q._key.split(' ')[0],q.a,q.tol).ok,'bad rounded key '+q.id+' '+q._key);
        }
        solve(q,card,false);
        const r=record().quiz[q.id];
        assert(r.tries===1&&r.first===false&&!r.ok&&r.firstAt>0,'first try '+q.id);
        const original=JSON.stringify(r.firstValue);
        solve(q,card,true);
        assert(r.tries===2&&!r.first&&r.ok&&original===JSON.stringify(r.firstValue),'second try '+q.id);
      }
      assert(record().steps.quiz===1,'step not complete');
      assert($('.quiz-outcome').innerText.includes('решены'),'no mastery summary');
      $('.more-practice summary').click();$('.start-extra').click();
      assert(record().practice.current.length===3,'no variation');
      const variants=QB.practiceBank(m).filter(x=>record().practice.current.includes(x.id));
      for(const q of variants){
        assert(q.id.startsWith('practice-v'),'not distinct '+q.id);
        $('.repeat-round .question-go[data-question="'+q.id+'"]').click();
        const card=$('.repeat-round .sheet:not([hidden])');
        assert(card.id==='q-'+q.id,'wrong extra');
        solve(q,card,true);
        assert(record().practice.answers[q.id].ok,'extra result');
      }
      assert($('.start-extra').offsetHeight,'training not continuing');
      return {types:m.quiz.map(q=>q.type),count:variants.length};
    },id);
    result.types.forEach(t=>stats[t]=(stats[t]||0)+1);
    correct+=result.types.length;training+=result.count;
    const before=(await state()).mods[id];
    await p.reload({waitUntil:'load'});await check(id+' reload');
    const after=(await state()).mods[id];
    assert.deepEqual(before.quiz,after.quiz);
    assert.deepEqual(before.practice,after.practice);
    assert.equal(await l('.main-round .question-go[aria-current]').innerText(),'7');
    assert.equal(await l('.repeat-round .question-go[aria-current]').innerText(),'3');
    if(n===1){
      await click('.additional .start-extra');assert((await state()).mods[id].practice.repeat);
      await click('.more-practice summary');
      await click('.reset-quiz');await click('.dlg .amb');await check();
      assert.equal((await state()).mods[id].steps.quiz,undefined);
      assert.equal((await state()).mods[id].practice.round,2);
      for(const i of [1,2,4,5,6]){
        await click('.main-round [data-question=q'+i+']');
        await shot('exercise'+i,true);
        if(i===5){
          await click(l(slides+'.pair-select').first());
          await shot('pair');
          await click(l('.pair-option').first());
          await check('pair');
        }
      }
    }
  }
  assert.equal(correct,154);assert.equal(training,66);console.log({stats,correct,training});
});
