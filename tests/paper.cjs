/* Здесь печать ограничена браузерными событиями. Настоящие PDF создаёт prints.cjs. */
require('./browser.cjs')(async({p,ev,wait,click,goto,store,check,state,l,out,assert,wk,arg})=>{
  const setup=()=>ev(()=>{
    const book=document.querySelector('#paper-book');
    window.output=[];
    window.print=()=>{
      window.dispatchEvent(new Event('beforeprint'));
      output.push({names:[...book.children].map(el=>el.className),private:book.textContent.includes('закрытый текст')});
      window.dispatchEvent(new Event('afterprint'));
    };
  });
  const info=()=>ev(()=>({logs:output,clear:!document.getElementById('paper-book').children.length}));
  await goto('modules/m01.html#transfer');
  await l('#written').fill('закрытый текст');
  await setup();
  await click('.menu-btn');await click(l('.nav-item').filter({hasText:'Распечатать'}));
  assert.equal(await l('.paper-dialog [data-paper]').count(),3);
  await click('[data-paper=practice]');await ev(()=>window.print());
  await ev(()=>QB.pref('teach',true));
  await ev(()=>QB.printAll());await click('[data-paper=answers]');
  await ev(()=>QB.printAll());await click('[data-paper=theory]');
  await ev(()=>window.print());
  const student=await info();
  assert(student.clear && !student.logs.some(v=>v.private));
  assert.deepEqual(student.logs.map(v=>v.names),[['page-practice'],['page-activity','page-practice'],['page-answers'],
    ['page-notes'],['page-activity','page-practice']]);
  await goto('modules/m01.html?board=1#lab');
  await setup();
  await ev(()=>QB.printAll());
  assert.equal(await l('[data-paper=answers]').count(),0);
  await click('button[data-paper=sheets]');
  assert.deepEqual((await info()).logs[0].names,['page-activity','page-practice']);
  let compared=0;
  for(let n=1;n<=22;n++){
    const id='m'+String(n).padStart(2,'0');
    await goto('modules/'+id+'.html#quiz');
    const result=await ev(()=>{
      const key=QB.paper.prepare('answers'), m=QB.mods[QB.active];
      const keys=[...key.querySelectorAll('.papers-list li b')].map(b=>b.textContent.replace(/^\d+\.\s*/,''));
      const paper=QB.paper.prepare('practice');
      const rows=[...paper.querySelectorAll('.papers-list > li')];
      const plain=s=>{const node=QB.h('span',{html:s});return node.textContent;};
      const assertions=[];
      for(const [i,q] of m.quiz.entries()){
        const answers=[...rows[i].querySelectorAll('.paper-choices li')].map(li=>li.children[1].textContent);
        const expected=q.type==='order'?q.items:q.type==='match'?q.a.map(v=>q.right[v]):q.o?[].concat(q.a).map(v=>q.o[v]):null;
        if(expected){
          const positions=[...keys[i].matchAll(/[А-ИКЛМ]/g)].map(match=>'АБВГДЕЖЗИКЛМ'.indexOf(match[0]));
          const mapped=positions.map(j=>answers[j]), desired=expected.map(plain);
          if(q.type==='multi'){mapped.sort();desired.sort();}
          if(JSON.stringify(mapped)!==JSON.stringify(desired))throw Error(m.id+' '+i+' '+keys[i]+' '+mapped+' '+desired);
        }else if(!keys[i]?.trim()) throw Error(m.id+' missing key '+i);
        assertions.push(i);
      }
      window.dispatchEvent(new Event('afterprint'));
      return assertions.length;
    });
    assert.equal(result,7);compared+=result;await check(id);
  }
  console.log(arg,compared,'answer keys, native print events, privacy and class mode');
});
