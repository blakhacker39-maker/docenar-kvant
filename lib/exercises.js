/* Один проверяющий модуль для практики, карточки преподавателя и автономной диагностики. */
(function(){
  'use strict';
  const Q=window.QB,{h,P}=Q;
  const labels={single:'Выберите один ответ',multi:'Отметьте все верные ответы',num:'Введите число',short:'Краткий ответ',
    match:'Соедините пары',order:'Восстановите порядок'};
  const result=(ok,msg='',invalid=false)=>({ok,msg,invalid});
  const index=(value,max)=>Number.isInteger(value)&&value>=0&&value<max;
  const whole=(v,max)=>Array.isArray(v)&&v.every(x=>index(x,max));
  const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
  const format=(num,q)=>{
    let d=q.dec??2;
    while(d<10&&!P.checkNum(Q.num(num,d),num,q.tol).ok)d++;
    const value=Q.num(num,d);
    return value+(q.unit?' '+q.unit:'');
  };
  function shuffle(a,id){
    const rand=P.rng([...id].reduce((v,c)=>(v*31+c.charCodeAt(0))|0,0));
    const out=a.map((v,i)=>i);
    for(let i=out.length-1;i>0;i--){
      const j=Math.floor(rand()*(i+1));
      [out[j],out[i]]=[out[i],out[j]];
    }
    if(out.every((v,i)=>v===i))out.reverse();
    return out;
  }
  function invalid(msg){return result(false,msg,true);}
  function rule(q){
    const ss=[].concat(q.a);
    if(q.type==='single'||q.type==='multi'){
      q._key=ss.map(i=>q.o[i]).join(' · ');
      q._check=v=>{
        if(!whole(v,q.o.length)||!v.length||new Set(v).size!==v.length||q.type==='single'&&v.length!==1)return invalid('Выберите ответ.');
        const extra=v.filter(i=>!ss.includes(i)).length,miss=ss.length-v.length+extra;
        if(!extra&&!miss)return result(true);
        if(q.type==='single')return result(false,q.err?.[v[0]]||'');
        return result(false,[extra?'Среди отмеченных есть лишнее.':'',miss?'Найдены не все верные ответы.':''].filter(Boolean).join(' '));
      };
    }else if(q.type==='num'){
      const tolerance=q.tol??.02;
      q._key=format(q.a,q);
      q._check=v=>{
        const r=P.checkNum(v,q.a,tolerance);
        if(r.bad)return invalid('Введите одно число'+(q.unit?' без единиц':'')+'. Подойдут записи 0,8 или 3.1e−2.');
        if(r.ok)return result(true);
        if(r.sign)return result(false,'Сравните знаки величин. Какой знак получится при подстановке?');
        if(r.power10)return result(false,'Проверьте степень десяти и единицы измерения. Значащие цифры совпадают.');
        return result(false);
      };
    }else if(q.type==='short'){
      q._key=ss[0];
      q._check=v=>typeof v==='string'&&v.trim()?result(ss.some(x=>P.norm(x)===P.norm(v))):invalid('Введите ответ.');
    }else if(q.type==='match'){
      q._key=q.left.map((x,i)=>x+' → '+q.right[ss[i]]).join(' · ');
      q._check=v=>{
        if(!whole(v,q.right.length)||v.length!==ss.length)return invalid('Выберите пару для каждой строки.');
        const errors=ss.filter((x,i)=>v[i]!==x).length;
        return result(errors===0,errors?'Проверьте пары. Число несовпадений — '+errors+'.':'');
      };
    }else if(q.type==='order'){
      q._key=q.items.join(' → ');
      q._check=v=>{
        if(!whole(v,q.items.length)||new Set(v).size!==q.items.length||v.length!==q.items.length)return invalid('Для каждой строки нужно своё место.');
        const mismatch=v.findIndex((x,i)=>x!==i);
        return result(mismatch<0,mismatch<0?'':'Проверьте шаг № '+(mismatch+1)+'. С него начинается расхождение.');
      };
    }else throw Error('Нет проверки для типа '+q.type);
    return q;
  }
  Q.exerciseRule=rule;
  Q.questionOrder=shuffle;

  function answerBody(q,rec,name,invalidate,submit){
    const {button,icon}=Q;
    const inputOf=(cls,node)=>h('div',{class:cls},node);
    const initial=rec.value;
    const noop=()=>{};
    if(q.type==='single'||q.type==='multi'){
      const fields=q.o.map((opt,i)=>h('input',{type:q.type==='single'?'radio':'checkbox',
        name,value:i,checked:Array.isArray(initial)&&initial.includes(i),onchange:invalidate}));
      const body=inputOf('answers-grid exercise-options',q.o.map((opt,i)=>h('label',{class:'opt'},[
        fields[i],h('span',{html:opt})
      ])));
      return {body,read:()=>fields.filter(el=>el.checked).map(el=>+el.value),
        mark(ok){
          for(const el of fields){
            el.parentNode.classList.toggle('bad',ok===false&&el.checked);
            el.parentNode.classList.toggle('good',ok===true&&el.checked);
          }
        }};
    }
    if(q.type==='num'||q.type==='short'){
      const numeric=q.type==='num';
      const tiny=q.unit?h('span',{html:q.unit}):null;
      const field=h('input',{class:'inp',maxlength:numeric?80:200,inputmode:numeric?'decimal':'text',type:'text',enterkeyhint:'done',autocomplete:'off',
        'aria-label':'Ответ'+(tiny?', '+tiny.textContent:''),oninput:invalidate,
        onkeydown(e){if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit();}}});
      if(typeof initial==='string')field.value=initial;
      const body=inputOf('variable',[inputOf('value-row',[field,tiny])]);
      if(numeric){
        function insert(t){
          field.setRangeText(t,field.selectionStart,field.selectionEnd,'end');
          field.focus({preventScroll:true});invalidate();
        }
        const neg=button('−',()=>insert('−'),null,'entry-key');
        const pow=button('×10ⁿ',()=>insert('×10^'),null,'entry-key');
        neg.setAttribute('aria-label','Вставить минус');pow.setAttribute('aria-label','×10ⁿ, ввести степень десяти');
        const scaled=/^·10/.test(q.unit||'');
        const msg=scaled?'Введите только число перед множителем.':q.tol===0?'Укажите точное число.':'Можно с запятой или точкой.';
        body.append(inputOf('entry-help',[neg,!scaled&&pow,h('small',{text:msg})]));
      }
      return {body,read:()=>field.value.trim(),mark:ok=>{
        if(ok==null)field.removeAttribute('aria-invalid');
        else field.setAttribute('aria-invalid',String(!ok));
      }};
    }

    if(q.type==='match'){
      const keys=shuffle(q.right,name);
      const current=q.left.map((_,i)=>index(initial?.[i],q.right.length)?initial[i]:null);
      const buttons=[],fields=[];
      function render(i){
        const v=current[i];
        buttons[i].replaceChildren(h('span',{html:v==null?'Выбрать пару':q.right[v]}),icon('expand'));
        buttons[i].classList.toggle('filled',v!=null);
      }
      function choose(i){
        let close;
        const options=keys.map(k=>{
          const action=button(h('span',{html:q.right[k]}),()=>{
            const changed=current[i]!==k;
            current[i]=k;render(i);if(changed)invalidate();
            close();buttons[i].focus({preventScroll:true});
          },null,'pair-option');
          action.dataset.value=k;
          action.setAttribute('aria-pressed',String(current[i]===k));
          if(current[i]===k)action.append(icon('check'));
          return action;
        });
        const prompt=h('div',{class:'pair-prompt',html:q.left[i]});
        close=Q.dialog('Пара '+(i+1)+' из '+q.left.length,inputOf('pair-list',[prompt,...options]),'pair-dialog');
        (options.find(el=>el.getAttribute('aria-pressed')==='true')||options[0]).focus({preventScroll:true});
      }
      const pairs=inputOf('pair-rows',q.left.map((item,i)=>{
        const label=h('span',{id:name+'-prompt'+i,html:item});
        const btn=button('',()=>choose(i),null,'pair-select');
        btn.id=name+'-value'+i;
        btn.setAttribute('aria-haspopup','dialog');
        btn.setAttribute('aria-labelledby',label.id+' '+btn.id);
        buttons.push(btn);
        render(i);
        const line=inputOf('pair-row',[label,btn]);fields.push(line);
        return line;
      }));
      const print=h('ol',{class:'print-options'},keys.map(k=>h('li',{html:q.right[k]})));
      return {body:inputOf('pair-field',[pairs,print]),read:()=>current.slice(),mark(ok){
        for(const [i,row] of fields.entries()){
          row.classList.toggle('good',ok!=null&&current[i]===q.a[i]);
          row.classList.toggle('bad',ok===false&&current[i]!==q.a[i]);
        }
      }};
    }
    const order=whole(initial,q.items.length)&&new Set(initial).size===q.items.length&&initial.length===q.items.length?initial.slice():shuffle(q.items,name);
    const list=h('ol',{class:'exercise-order'});
    const status=h('span',{class:'sr',role:'status'});
    function move(idx,d){
      const j=idx+d;
      if(!index(j,order.length))return;
      [order[idx],order[j]]=[order[j],order[idx]];
      render();invalidate();
      const btn=list.children[j].querySelectorAll('button')[d===1?1:0];
      (btn.disabled?list.children[j].querySelector('button:enabled'):btn).focus();
      status.textContent='Перенесено на место '+(j+1);
    }
    function render(){
      list.replaceChildren(...order.map((n,i)=>{
        const up=button('',()=>move(i,-1),'down','order-up'),down=button('',()=>move(i,1),'down','order-down');
        up.disabled=!i;down.disabled=i===order.length-1;
        up.setAttribute('aria-label','Поднять строку '+(i+1));down.setAttribute('aria-label','Опустить строку '+(i+1));
        return h('li',{'data-row':n},[h('b',{text:i+1}),h('span',{html:q.items[n]}),inputOf('order-controls',[up,down])]);
      }));
    }
    render();
    return {body:inputOf('order-box',[list,status]),read:()=>order.slice(),mark:noop};
  }

  function exercise(q,idx,mid,onChange,records,settings={}) {
    const {button}=Q;
    const data=records||Q.store.mod(mid).quiz;
    const rec=data[q.id]||(data[q.id]={first:null,tries:0,ok:null});
    const name=mid+'-'+q.id;
    rule(q);
    const note=h('div',{class:'answer-response','aria-live':'polite','aria-atomic':'true'});
    const entry=answerBody(q,rec,name,input,check);
    const count=h('small',{class:'entry-count'});
    const submit=button('Проверить',check,'check','btn pri check-answer');
    const label=h('span',{class:'qn',text:'Задание '+(idx+1)+'  ·  '+labels[q.type]});
    const legend=h('legend',{},[label,h('span',{class:'condition',html:q.q})]);
    const extras=h('div',{class:'exercise-actions noprint'},[submit,count]);
    const key=h('div',{class:'fb teach-only'},[h('b',{text:'Ключ'}),h('div',{html:q._key}),h('div',{html:q.why})]);
    const heading=h('fieldset',{},[legend,q.fig&&Q.exerciseFigure(q.fig),entry.body]);
    const card=h('article',{class:'q sheet',id:'q-'+q.id,'data-kind':q.type,tabindex:-1},[heading,extras,note,key]);
    function actions(){
      submit.disabled=rec.ok!=null;
      submit.hidden=rec.ok===true;
      count.textContent=rec.ok===true?'':rec.tries?'Попыток · '+rec.tries:'';
      extras.hidden=rec.ok===true;
    }
    function feedback(r){
      note.replaceChildren();entry.mark(r.ok);
      const box=h('div',{class:'fb '+(r.ok?'ok':'no')},[
        h('strong',{text:r.ok?'Верно':rec.tries>1?'Попробуйте ещё раз':'Нужно поправить'}),
        r.msg&&h('p',{html:r.msg})
      ]);
      if(r.ok){
        box.append(h('p',{html:q.why}));
        if(rec.first===false)box.append(h('small',{text:'Исправлено. Первый результат сохранён.'}));
      }else{
        if(q.hint)box.append(h('p',{html:q.hint}));
        if(rec.tries>=2)box.append(h('details',{class:'rev'},[h('summary',{text:'Разобрать решение'}),
          h('b',{html:q._key}),h('p',{html:q.why})]));
        if(q.back){
          const dest={lab:'К опыту',theory:'К теории',example:'К примеру'};
          box.append(Q.link('#'+q.back,dest[q.back]||'К объяснению','left','link-btn noprint'));
        }
      }
      note.append(box);actions();
    }
    function input(){
      const v=entry.read();
      if(rec.ok!=null&&(Array.isArray(v)&&Array.isArray(rec.value)?same(v,rec.value):v===rec.value))return;
      note.replaceChildren();entry.mark(null);rec.ok=null;rec.value=v;
      actions();Q.store.save();onChange();
    }
    function check(){
      if(rec.ok!=null)return;
      const v=entry.read(),r=q._check(v);
      if(r.invalid){
        note.replaceChildren(h('div',{class:'fb info',text:r.msg+' Попытка не засчитана.'}));
      }else{
        if(rec.first==null){
          rec.first=r.ok;rec.firstAt=Date.now();rec.firstValue=Array.isArray(v)?v.slice():v;
        }
        rec.tries++;rec.ok=r.ok;rec.value=v;
        Q.store.save();feedback(r);onChange(true);
      }
      if(settings.scroll!==false)note.scrollIntoView({behavior:Q.reduced?'instant':'smooth',block:'nearest'});
    }
    if(rec.ok!=null){
      const checkSaved=q._check(entry.read());
      if(!checkSaved.invalid&&checkSaved.ok===rec.ok)feedback(checkSaved);
      else if(rec.value!=null) rec.ok=null;
    }
    actions();
    return card;
  }
  Q.renderQ=exercise;

  /* Общая навигация для семи заданий и короткой дополнительной тренировки. */
  function round(m,items,records,active,{onSelect,onProgress,main}) {
    const {button,icon}=Q;
    const rail=h('nav',{class:'question-rail noprint','aria-label':main?'Номер задания':'Задание тренировки'});
    const status=h('p',{class:'quiz-status',role:'status'});
    const tally=h('div',{class:'quiz-tally noprint'},[status]);
    const previous=button('Назад',()=>show(current-1),'left','link-btn sheet-prev');
    const next=button('',advance,null,'btn sheet-next');
    const nav=h('div',{class:'sheet-turn noprint'},[previous,next]);
    const holder=h('div',{class:'sheets'});
    const area=h('div',{class:'round '+(main?'main-round':'repeat-round')},[rail,holder,nav,tally]);
    const entries=items.map(q=>records[q.id]||(records[q.id]={first:null,tries:0,ok:null}));
    const sheets=items.map((q,i)=>exercise(q,i,m.id,update,records,{scroll:false}));
    const buttons=items.map((q,i)=>{
      const opt=button(h('span',{text:i+1}),()=>show(i),null,'question-go');
      opt.dataset.question=q.id;opt.setAttribute('aria-controls',sheets[i].id);
      return opt;
    });
    rail.style.setProperty('--questions',items.length);
    rail.append(...buttons);holder.append(...sheets);
    const unanswered=entries.findIndex(r=>r.first==null);
    let current=index(active,items.length)?active:Math.max(0,unanswered);
    function update(checked=false){
      let tried=0,first=0,solved=0;
      entries.forEach((r,i)=>{
        if(r.first!=null)tried++;
        if(r.first)first++;
        if(r.ok)solved++;
        const state=r.ok?'solved':r.ok===false?'retry':r.value?.length?'begun':'new';
        const label={solved:'верно',retry:'есть ошибка',begun:'черновик',new:'без ответа'}[state];
        const b=buttons[i];
        if(i===current)b.setAttribute('aria-current','step');
        else b.removeAttribute('aria-current');
        b.dataset.state=state;
        b.setAttribute('aria-label','Задание '+(i+1)+', '+label);
        sheets[i].hidden=i!==current;
      });
      previous.disabled=!current;
      const r=entries[current], n=items.length;
      const ready=solved===n;
      const last=current===n-1;
      let action=r.ok===false?'Пропустить':r.ok?'Далее':'Следующее';
      if(last)action=ready?'К результату':entries.some((x,i)=>i!==current&&x.first==null)?'К пропущенным':'К исправлению';
      next.hidden=last&&!ready&&entries.every((x,i)=>x.ok||i===current);
      const text=action+' '+last;
      if(next.dataset.title!==text){
        next.dataset.title=text;next.replaceChildren(action,icon(last?'down':'arrow'));
      }
      next.classList.toggle('pri',!!r.ok);
      status.textContent='Решено '+solved+' из '+n+(main&&tried?'  ·  Сразу верно '+first+' из '+tried:'');
      onProgress({first,solved,tried,n,ready,entries,checked});
      if(checked) {
        const fb=sheets[current].querySelector('.answer-response');
        const a=fb.getBoundingClientRect(),b=nav.getBoundingClientRect();
        if(b.bottom>innerHeight-16||a.top<60){
          const y=b.bottom-a.top>innerHeight-100?a.top-94:b.bottom-innerHeight+24;
          window.scrollBy({top:y,behavior:Q.reduced?'instant':'smooth'});
        }
      }
    }
    function show(i,scroll=true){
      if(!index(i,items.length))return;
      current=i;update();
      if(!scroll)return;
      onSelect(i);
      sheets[i].focus({preventScroll:true});
      rail.scrollIntoView({block:'start',behavior:Q.reduced?'instant':'smooth'});
    }
    function advance(){
      if(current+1<items.length){show(current+1);return;}
      const pending=entries.findIndex((r,i)=>r.first==null&&i!==current);
      const fix=entries.findIndex((r,i)=>!r.ok&&i!==current);
      if(pending!==-1||fix!==-1)show(pending!==-1?pending:fix);
      else status.scrollIntoView({block:'center',behavior:Q.reduced?'instant':'smooth'});
    }
    update();
    return {area,show,get current(){return current;}};
  }

  Q.questionDeck=function(m,st,mark) {
    const {link,button,icon}=Q;
    const page=h('div',{class:'question-deck'});
    const head=h('div',{class:'quiz-header'},[h('h2',{text:'Практика'}),button('Как решать',()=>{
      Q.dialog('Как устроена практика',h('div',{class:'help-quiz'},[
        h('p',{text:'В каждом занятии семь заданий. Можно пропустить любое и вернуться по номеру.'}),
        h('p',{text:'Зелёная отметка означает верный ответ. Терракотовая точка напоминает об ошибке. Подчёркнут номер текущего задания.'}),
        h('p',{text:'Для результата учитывается первая проверка каждого задания. Если ответ пустой или число записано непонятно, попытка сохраняется за вами.'}),
        h('p',{text:'Исправляйте ответы после подсказки. После двух ошибок можно открыть разбор. Тренировка ниже не меняет первый результат.'})
      ]));
    },'help','link-btn noprint')]);
    const summary=h('div',{class:'quiz-outcome noprint'});
    let main;
    function address(i){
      const path='#q-'+m.quiz[i].id;
      st.question=i;Q.store.save();
      try{history.replaceState(history.state,'',path);}catch(_){/* Локальный просмотр без History API */ }
    }
    function start(){
      return round(m,m.quiz,st.quiz,st.question,{
        main:true,onSelect:address,
        onProgress({first,tried,ready,entries,n,checked}){
          if(checked)sync();
          summary.replaceChildren();
          if(tried!==n)return;
          const fix=entries.findIndex(r=>!r.ok);
          const message=ready?'Все семь заданий решены':first+' из '+n+' с первой попытки';
          const end=ready?h('a',{class:'btn pri',href:'#transfer'},['Применить знания',icon('arrow')]):
            button('Исправить № '+(fix+1),()=>main.show(fix),'restore','btn');
          const details=ready?'Теперь объясните новое явление своими словами.':'Исправьте ответы с подсказками. Первый результат сохранится.';
          summary.append(h('div',{},[h('strong',{text:message}),h('p',{text:details})]),end);
        }});
    }
    function sync(){
      const all=m.quiz.map(q=>st.quiz[q.id]);
      if(all.every(r=>r?.first!=null)){
        mark();
        if(all.filter(r=>r.first).length>=5)Q.badge(m.id,'quiz');
      }
    }
    main=start();
    page.append(head,main.area,summary);
    const practice=st.practice||(st.practice={answers:{},current:[],round:0});
    const bank=Q.practiceBank(m);
    practice.current=Array.from(new Set(practice.current.filter(id=>bank.some(q=>q.id===id))));
    const open=practice.current.length>0;
    const block=h('section',{class:'additional',id:'repeat-practice','aria-label':'Дополнительные задания'});
    const reset=button('Начать практику заново',()=>{
      let close;
      const yes=button('Очистить семь ответов',()=>{
        close();st.quiz={};delete st.badges.quiz;st.question=0;mark(false);
        const old=main.area;
        main=start();old.replaceWith(main.area);main.show(0);
      },null,'btn amb');
      close=Q.dialog('Начать заново?',h('div',{},[
        h('p',{text:'Будут очищены семь ответов этого занятия и их первые результаты. Дополнительная тренировка и остальные шаги сохранятся.'}),
        h('div',{class:'row'},[button('Отмена',()=>close()),yes])
      ]));
    },'restore','link-btn reset-quiz');
    page.append(h('details',{class:'more-practice noprint',open},[h('summary',{},[icon('repeat'),'Ещё тренировка']),block]),
      h('div',{class:'reset-wrap noprint'},reset));
    function extra(scroll=false){
      const items=practice.current.map(id=>bank.find(q=>q.id===id));
      block.replaceChildren();
      const again=button(items.length?'Ещё один подход':'Начать тренировку',()=>{
        Q.practiceRound(bank,practice,st.quiz);
        practice.active=0;Q.store.save();extra(true);
      },null,'btn start-extra');
      if(items.length){
        const notice=practice.repeat?'Повторение знакомых условий':'Новые условия';
        const description=h('p',{class:'extra-info',text:'Подход '+practice.round+'  ·  '+notice});
        const deck=round(m,items,practice.answers,practice.active,{
          onSelect(i){practice.active=i;Q.store.save();},onProgress({ready}){again.hidden=!ready;}
        });
        block.append(description,deck.area);
        if(scroll)deck.show(0);
      }else block.append(h('p',{text:'До трёх заданий за подход. Первый результат останется прежним.'}));
      block.append(again);
    }
    extra();
    page._refresh=target=>{
      const i=m.quiz.findIndex(q=>q.id===target);
      main.show(i===-1?main.current:i,false);st.question=main.current;
      sync();
    };
    return page;
  };
})();
