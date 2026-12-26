/* Задача на перенос. Пример раскрывается отдельно, запись и подсказки остаются на устройстве. */
(function(){
  'use strict';
  const Q=window.QB,{h,button,icon,link}=Q;
  Q.writing=function(m,st,mark){
    const t=m.transfer,writing=st.transfer||(st.transfer={text:''});
    const page=h('section',{class:'writing'});
    const heading=h('div',{class:'quiz-header'},[h('h2',{text:'Объясните своими словами'}),
      button('Как это работает',()=>{
        Q.dialog('Подсказки к объяснению',h('div',{class:'help-quiz'},[
          h('p',{text:'Запишите предположение, укажите важные условия и объясните связь между ними. Если есть расчёт, добавьте единицу измерения.'}),
          h('p',{text:'«Проверить ход мысли» сопоставляет фразы с примерами рассуждений по этой задаче и предлагает вопрос. Для некоторых ошибок есть отдельные подсказки.'}),
          h('p',{text:'Модель может пропустить верный ход или не заметить ошибку. Сопоставьте аргументы с разбором. Балл за объяснение вы ставите себе сами.'}),
          h('p',{text:'Текст обрабатывается в этом браузере. Если вы скачаете свой прогресс, ответ войдёт в файл.'})
        ]));
      },'help','link-btn noprint')]);
    const prompt=h('div',{class:'situation'},[
      h('div',{class:'situation-label'},[icon('note'),'Новая ситуация']),
      h('p',{html:t.q}),
      t.fig&&Q.exerciseFigure(t.fig)
    ]);
    const answer=h('textarea',{id:'written',class:'inp',rows:5,maxlength:3000,placeholder:'Я думаю, что… Это следует из… При таком условии…',
      'aria-describedby':'private storage-info',oninput:edited});
    answer.value=writing.text||'';
    const count=h('small',{'aria-hidden':'true'});
    const label=h('label',{for:'written'},[h('strong',{text:'Моё объяснение'}),count]);
    const privacy=h('small',{id:'private',text:'Пишите без имени и личных данных. Текст остаётся на устройстве.'});
    const status=h('small',{id:'storage-info'});
    const info=h('div',{class:'tiny-feedback'},[privacy,status]);
    const helper=h('div',{class:'guide-feedback','aria-live':'polite'});
    const guideBtn=button('Проверить ход мысли',()=>diagnose(true),'help','btn pri guide-request');
    const sampleBtn=button('Сверить с разбором',()=>{
      if(!sample.hidden){hide();return;}
      reveal(true);
    },'book','btn reveal-sample');
    sampleBtn.setAttribute('aria-controls','sample');
    sampleBtn.setAttribute('aria-expanded','false');
    const edit=button('Дополнить ответ',()=>{
      answer.focus();answer.setSelectionRange(answer.value.length,answer.value.length);
    },'note','link-btn noprint');
    const feedback=h('p',{class:'written-message',role:'status'});
    const actions=h('div',{class:'row thought-actions'},[guideBtn,sampleBtn]);
    const note=h('div',{class:'draft-work noprint'},[label,answer,info,actions,helper]);
    const levels=h('div',{class:'self-levels',role:'group','aria-label':'Моя оценка объяснения'});
    const grades=['Пока нет вывода','Есть вывод, нужна опора','Есть вывод и обоснование'];
    const buttons=grades.map((text,i)=>{
      const b=button('',()=>choose(i),null,'level-choice');
      b.replaceChildren(h('b',{text:i}),h('span',{text}),icon('check'));return b;
    });
    levels.append(...buttons);
    const copy=h('p',{class:'own-answer noprint'});
    const compare=h('div',{class:'match-text'},[
      h('h3',{text:'Пример рассуждения'}),h('div',{class:'sample-body',html:t.sample})
    ]);
    const sample=h('section',{class:'review-writing',hidden:true,id:'sample',tabindex:-1},[
      copy,compare,
      h('h3',{text:'Что проверить в своём решении'}),
      h('p',{class:'rubric',html:Q.firstUpper(t.r2)}),
      h('div',{class:'row spread noprint'},[h('strong',{text:'Моя оценка'}),edit]),levels,feedback
    ]);
    function refresh(){
      count.textContent=answer.value.length+' / 3000';
      const ready=typeof writing.self==='number'&&writing.self>=0&&writing.self<=2;
      for(const [i,b] of buttons.entries())b.setAttribute('aria-pressed',String(ready&&writing.self===i));
      copy.hidden=!answer.value.trim();
      copy.replaceChildren(h('b',{text:'Ваш ответ'}),h('span',{text:answer.value}));
      feedback.replaceChildren();
      if(ready) {
        feedback.append(h('span',{text:writing.self===2?'Оценка сохранена. Сформулируйте главный вывод занятия.':
          'Оценка сохранена. Можно уточнить объяснение и проверить его снова.'}),
          writing.self===2?link('#sum','К итогу','arrow','link-btn'):link('#example','Сравнить с примером','left','link-btn'));
      }
      status.textContent=Q.store.ok?(answer.value.trim()?'Черновик сохранён.':'Сохраняется в браузере.'):'До закрытия страницы.';
    }
    function hide(){
      sample.hidden=true;sampleBtn.setAttribute('aria-expanded','false');
      sampleBtn.replaceChildren(icon('book'),'Сверить с разбором');
    }
    function reveal(scroll){
      sample.hidden=false;
      sampleBtn.setAttribute('aria-expanded','true');
      sampleBtn.replaceChildren(icon('book'),'Скрыть разбор');
      refresh();
      if(scroll){
        sample.focus({preventScroll:true});
        sample.scrollIntoView({behavior:Q.reduced?'instant':'smooth',block:'start'});
      }
    }
    function edited(){
      if(writing.self!=null){
        delete writing.self;delete st.badges.transfer;mark(false);
      }
      writing.text=answer.value;
      delete writing.reviewed;
      helper.replaceChildren();hide();
      Q.store.save();refresh();
    }
    function choose(v){
      if(answer.value.trim().length<4||!/[а-яa-z0-9]/iu.test(answer.value)){
        feedback.textContent='Перед самооценкой запишите хотя бы короткий вывод.';return;
      }
      writing.self=v;Q.store.save();mark();
      if(v===2)Q.badge(m.id,'transfer');
      else if(st.badges.transfer){delete st.badges.transfer;Q.store.save();}
      refresh();
    }
    function diagnose(scroll){
      const raw=answer.value.trim();
      helper.replaceChildren();
      if(!raw){
        helper.append(h('div',{class:'fb info',text:'Напишите первое предположение. Для начала подумайте, какие условия в задаче важны.'}));
        if(scroll)answer.focus();return;
      }
      const report=Q.analyze(m.id,raw);
      const lead=report.flag?'Сверьте один момент':report.short?'Начните с условия':'Следующий вопрос';
      const title=h('strong',{text:lead});
      const question=h('p',{text:report.prompt});
      const suggestions=h('div',{class:'mentor-tip'+(report.flag?' flag':'')},[title,question]);
      const items=report.topics.map(entry=>{
        const topic=h('summary',{},[h('b',{text:entry.name}),h('span',{text:entry.found?'Есть фрагмент':'Подсказка'})]);
        const details=h('details',{class:'thought-point'},[topic]);
        if(entry.found)details.append(h('blockquote',{text:entry.snippet.slice(0,220)+(entry.snippet.length>220?'…':'')}));
        details.append(h('p',{text:entry.ask}));
        return details;
      });
      const intro=h('p',{class:'thought-intro',text:'Раскройте пункт, чтобы проверить довод. Похожая фраза может содержать ошибку.'});
      helper.append(suggestions,intro,...items);
      if(scroll){
        writing.reviewed=true;Q.store.save();
        suggestions.tabIndex=-1;suggestions.focus({preventScroll:true});
        suggestions.scrollIntoView({block:'nearest',behavior:Q.reduced?'instant':'smooth'});
      }
    }
    const reflection=h('details',{class:'rev self-box noprint'},[h('summary',{text:'Что уже получается'})]);
    const meter=h('div',{class:'outcomes'});
    m.results.forEach((goal,i)=>{
      const name='goal-'+i;
      const group=h('div',{role:'group','aria-labelledby':name,class:'confidence'});
      const update=()=>Array.from(group.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(st.self[i]===j)));
      for(const [j,text] of ['Пока нет','С опорой','Уверенно'].entries()){
        group.append(button(text,()=>{st.self[i]=j;Q.store.save();update();},null,'btn sm'));
      }
      update();
      meter.append(h('div',{},[h('p',{id:name,html:goal}),group]));
    });
    reflection.append(meter);
    page.append(heading,prompt,note,sample,reflection);
    if(writing.reviewed&&writing.text)diagnose(false);
    if(Number.isInteger(writing.self))reveal(false);
    refresh();
    return page;
  };
  Q.firstUpper=txt=>txt?txt[0].toUpperCase()+txt.slice(1):'Сравните вывод, условия и обоснование.';
})();
