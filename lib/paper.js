/* Бумажное занятие собирается только из опубликованного материала.
   Прогноз, попытки, параметры опыта и текст ответа из журнала сюда не передаются. */
(function(){
  'use strict';
  const Q=window.QB,{h,icon,button}=Q;
  const t=(tag,text,cl)=>h(tag,{text,class:cl});
  const r=(tag,html,cl)=>h(tag,{html,class:cl});
  const p=html=>r('p',html);
  const letters='АБВГДЕЖЗИКЛМ';
  const lines=n=>h('div',{class:'paper-lines'},Array.from({length:n},()=>h('i')));
  const note=(caption,body)=>h('div',{class:'paper-note'},[r('b',caption),r('span',body)]);
  const lead=(m,label)=>h('header',{},[
    t('strong','DOCENAR  /  КВАНТ'),t('span','Физика · XI класс'),
    t('b',label+' · '+m.id.slice(1))
  ]);
  const article=(m,id,name,...body)=>h('article',{class:'page-'+id,'data-number':m.n},[
    lead(m,name),t('h1',Q.TOC.byId[m.id].subject),...body
  ]);
  function choices(options,keys,mode='single'){
    return h('ol',{class:'paper-choices '+mode},keys.map((key,i)=>h('li',{},[
      t('b',letters[i]),r('span',options[key])
    ])));
  }
  function activity(m){
    const d=m.hook.predict;
    const analysis=h('section',{class:'paper-observations'},[
      t('h3','Мои наблюдения'),
      h('table',{},[
        h('thead',{},h('tr',{},['Что изменили','Что сохранили','Что получили'].map(s=>t('th',s)))),
        h('tbody',{},[0,1].map(()=>h('tr',{},[h('td'),h('td'),h('td')])))
      ])
    ]);
    return article(m,'activity','Наблюдение',
      t('h2','1   До опыта'),p(d.q),choices(d.o,d.o.map((v,i)=>i)),
      note('Мой довод',''),lines(1),
      t('h2','2   Работа с моделью'),h('ol',{class:'paper-tasks'},m.lab.tasks.map(task=>r('li',task))),
      analysis,note('Совпал ли прогноз с наблюдением?',''),lines(1),
      t('h2','3   Объяснение своими словами'),p(m.transfer.q),lines(4));
  }
  // На бумаге сопоставление и порядок надо перемешать так же, как в интерактивной практике.
  function arrangement(m,q){
    return Q.questionOrder(q.type==='order'?q.items:q.type==='match'?q.right:q.o||[],m.id+'-'+q.id);
  }
  function task(m,q,i){
    const head=h('div',{class:'paper-question'},[t('b',String(i+1)),r('span',q.q)]);
    const idx=arrangement(m,q);
    let field;
    if(q.type==='match'){
      const left=h('ol',{class:'paper-pair-list'},q.left.map(x=>r('li',x)));
      field=h('div',{class:'paper-match'},[left,choices(q.right,idx,'match')]);
    }else if(q.type==='single'||q.type==='multi'){
      field=choices(q.o,idx,q.type);
      if(q.type==='multi'&&!/все верн/iu.test(q.q))head.lastChild.append(t('span',' Отметьте все верные ответы.','paper-instruction'));
    }else if(q.type==='order'){
      field=choices(q.items,idx,'order');
      head.lastChild.append(t('span',' Порядок букв __________','paper-instruction'));
    }else {
      field=h('span',{class:'paper-blank'},[h('i'),r('span',q.unit||'')]);
      head.lastChild.append(field);field=null;
    }
    return h('li',{},[head,field]);
  }
  function practice(m){
    return article(m,'practice','Практика',
      t('p','Обведите буквы верных ответов. '+(m.quiz.some(q=>q.type==='match')?'В задании на соответствие впишите букву у каждого номера.':'Укажите ход вычислений и запишите результат в заданных единицах.'),'paper-help'),
      h('ol',{class:'papers-list'},m.quiz.map((q,i)=>task(m,q,i))),
      h('aside',{class:'work-space'},[t('span','Для вычислений')]));
  }
  function answer(m,q){
    const idx=arrangement(m,q),at=v=>letters[idx.indexOf(v)];
    if(q.type==='order')return q.items.map((s,i)=>at(i)).join(' → ');
    if(q.type==='match')return q.a.map((v,i)=>(i+1)+'–'+at(v)).join(', ');
    if(q.o)return [].concat(q.a).map(at).sort().join(', ');
    return Q.exerciseRule({...q})._key;
  }
  function keys(m){
    const d=m.hook.predict;
    return article(m,'answers','Ключи к листу',
      t('h2','Прогноз'),note('Ответ '+letters[d.a],d.why),
      t('h2','Практика'),h('ol',{class:'papers-list'},m.quiz.map((q,i)=>h('li',{},
        note((i+1)+'. '+answer(m,q),q.why||q.hint)))),
      t('h2','Объяснение'),p(m.transfer.sample),note('Проверьте',m.transfer.r2));
  }
  function formula([expr,legend]){
    return h('div',{class:'paper-formula'},[r('span','$'+expr+'$'),legend&&r('small',legend)]);
  }
  function figure(id,caption){
    const fig=Q.figs[id];
    return h('figure',{},[h('div',{raw:fig.svg()}),r('figcaption',caption||fig.cap||fig.alt)]);
  }
  function theory(m){
    const blocks=m.theory.map(b=>{
      const entries=[];
      for(const [k,v] of Object.entries(b)){
        if(k==='h')entries.push(r('h2',v));
        if(k==='p'||k==='p2')entries.push(...v.map(p));
        if(k==='list')entries.push(h('ul',{},v.map(s=>r('li',s))));
        if(k==='formula')entries.push(...(Array.isArray(v[0])?v:[v]).map(formula));
        if(k==='note')entries.push(note('Примечание',v));
        if(k==='warn')entries.push(note('Частая ошибка',v));
        if(k==='more')entries.push(note(v[0],v[1]));
      }
      if(b.fig)entries.push(figure(b.fig,b.cap));
      return h('section',{},entries);
    });
    const e=m.example;
    const worked=h('section',{class:'notes-example'},[
      t('h2','Решение задачи'),p(e.task),...e.steps.map(([s,v],i)=>note((i+1)+'. '+s,v)),note('Ответ',e.answer)
    ]);
    const glossary=h('dl',{class:'paper-terms'},m.glossary.map(([term,def])=>h('div',{},[r('dt',term),r('dd',def)])));
    return article(m,'notes','Конспект',
      r('p',m.question,'paper-lead'),...blocks,worked,t('h2','Главное'),...m.summary.map(p),t('h2','Словарь'),glossary);
  }
  function register(m){
    let selection='sheets';
    const book=h('div',{id:'paper-book',class:'paper-book'});
    document.body.append(book);
    function prepare(){
      const parts=selection==='theory'?[theory]:selection==='answers'&&Q.store.all().prefs.teach&&!Q.board?[keys]:
        selection==='practice'?[practice]:[activity,practice];
      book.replaceChildren(...parts.map(builder=>builder(m)));
    }
    document.addEventListener('qb:prepare-print',prepare);
    window.addEventListener('afterprint',()=>{selection='sheets';book.replaceChildren();});
    function pick(which){
      selection=which;
      prepare();
      window.print();
    }
    Q.printAll=function(){
      const content=h('div',{class:'paper-menu'});
      let close;
      const item=(id,name,info,ico)=>{
        const b=button('',()=>{close();pick(id);},ico,'nav-item');
        b.dataset.paper=id;
        b.append(h('span',{},[t('b',name),t('span',info)]),icon('print'));content.append(b);
      };
      item('sheets','Рабочий лист','Наблюдение, объяснение и семь заданий.','lab');
      item('practice','Только практика','Семь заданий на одном листе.','note');
      item('theory','Конспект','Теория, схемы, пример и словарь.','book');
      if(Q.store.all().prefs.teach&&!Q.board)item('answers','Ключи к листу','Только для преподавателя. Ответы и пояснения.','key');
      content.append(t('p','Личные ответы и черновики не печатаются. Выберите формат A4 и обычный масштаб.','paper-tip'));
      close=Q.dialog('Печать занятия',content,'paper-dialog');
    };
    // Метод для подготовки и контроля макетов без печати личных записей.
    Q.paper={prepare(which){selection=which;prepare();return book;}};
  }
  Q.registerPrint=register;
})();
