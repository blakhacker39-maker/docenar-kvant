/* Быстрая техническая проверка в текущем браузере. Не создаёт записей в журнале. */
(function(){
  'use strict';
  const Q=window.QB,{h,link,icon,button}=Q;
  const topics=Q.TOC.list;
  const status=h('p',{role:'status',text:'Подготавливаем список занятий…'});
  const progress=h('progress',{max:topics.length,value:0,'aria-label':'Проверено занятий'});
  const detail=h('details',{class:'qa-report'},[h('summary',{text:'Подробности по занятиям'})]);
  const out=h('ol');
  detail.append(out);
  const action=h('div',{class:'qa-controls noprint'});
  const summary=h('section',{class:'qa-panel'},[h('h1',{text:'Проверка устройства'}),status,progress,action]);
  const main=h('main',{id:'main',class:'qa-wrap'},[summary,
    h('p',{text:'Пробуем запустить модели, построить схемы, отобразить формулы и проверить задания на примерах ответов. Ваш журнал остаётся без изменений.'}),detail,
    h('p',{class:'qa-note',text:'Проверка помогает заметить недостающие файлы и ошибки запуска. Читаемость схем, точность решений и плавность работы проверяйте в самих занятиях.'})]);
  Q.topbar();document.body.append(main);Q.footer();
  let tot,rows;
  function fail(condition,message){if(condition)throw Error(message);}
  function sample(q){
    if(q.type==='single')return [[q.a],[(q.a+1)%q.o.length]];
    if(q.type==='multi'){
      const key=[].concat(q.a),other=q.o.findIndex((v,i)=>!key.includes(i));
      return [key,other<0?key.slice(1):[...key,other]];
    }
    if(q.type==='num')return [String(q.a).replace('.',','),String(Math.abs(q.a)*10+3)];
    if(q.type==='short')return [[].concat(q.a)[0],'нет такого ответа'];
    if(q.type==='match'){
      const wrong=q.a.slice();wrong[0]=(wrong[0]+1)%q.right.length;return [q.a.slice(),wrong];
    }
    const order=q.items.map((v,i)=>i);
    return [order,order.slice().reverse()];
  }
  const valid=html=>html&&!/(NaN|undefined|Infinity|\[object Object\])/.test(html);
  const load=m=>new Promise(resolve=>{
    if(Q.mods[m.id]){resolve();return;}
    const script=h('script',{src:'modules/data/'+m.id+'.js',onerror(){resolve();},onload(){resolve();}});
    document.head.append(script);
  });
  function runLesson(m,info){
    const errors=[];
    function attempt(what,fn){
      try{fn();}catch(e){errors.push(what+' — '+String(e.message||e).slice(0,140));}
    }
    if(!m)return ['Не удалось загрузить файл занятия'];
    attempt('Состав занятия',()=>{
      fail(m.id!==info.id||m.quiz.length!==7||m.scene!==info.scene,'проверьте данные и оглавление');
      fail(m.hook.predict.a!==info.predict,'прогноз не совпадает с оглавлением');
    });
    attempt('Практика',()=>{
      const more=Q.practiceBank(m).slice(m.quiz.length);
      fail(more.length!==3,'ожидались три дополнительных условия');
      for(const [j,q] of [...m.quiz,...more].entries()){
        if(j<m.quiz.length)tot.q++;else tot.more++;
        const before=errors.length;
        attempt('Задание '+(j+1),()=>{
          Q.exerciseRule(q);
          const [right,wrong]=sample(q);
          fail(!q._check(right).ok,'ключ отклонён');
          fail(q._check(wrong).ok,'ошибочный вариант принят');
          fail(q._check('').ok,'принят пустой ответ');
        });
        if(before!==errors.length)tot.qBad++;
      }
    });
    for(const test of [m.lab,...m.theory.filter(t=>t.sim)]){
      const host=h('div',{hidden:true});
      const previous=errors.length;
      tot.sim++;
      main.append(host);
      attempt('Модель',()=>{
        const fn=Q.sims[test.sim],noop=()=>{};
        fail(!fn,'нет модели '+test.sim);
        const api=fn(host,test.opts||{},{st:{},mid:m.id,demo:true,save:noop,badge:noop,observed:noop});
        fail(!host.children.length,'нет элементов управления');
        for(const [set] of test.explain||[]){
          api?.set?.(set);tot.demo++;
          fail(!valid(host.innerHTML),'ошибка параметров');
        }
      });
      if(previous!==errors.length)tot.simBad++;
      host.querySelectorAll('.scene').forEach(el=>el._release?.());host.remove();
    }
    const before=errors.length;
    attempt('Пошаговая схема',()=>{
      const d=Q.steps[m.scene],s={};
      fail(!d||!d.steps.length,'нет кадров');
      for(const p of d.params||[])s[p.k]=p.value;
      for(const [i,step] of d.steps.entries()){
        tot.sc++;
        Object.assign(s,step.set||{});
        for(const k of [0,.5,1]){
          const c={i,k,S:s,on:j=>j<i?1:j===i?k:0,time:1.35,step};
          for(const draw of [d.left,d.right].filter(Boolean)){
            const svg=draw(s,c);
            fail(typeof svg!=='string'||!valid(svg||' ')||(!svg&&k===1),'кадр '+(i+1));
          }
        }
      }
    });
    if(before!==errors.length)tot.simBad++;
    const figs=[m.hook,...m.theory,...m.quiz,m.transfer].map(x=>x.fig).filter(Boolean);
    for(const name of new Set(figs)){
      const old=errors.length;tot.fig++;
      attempt('Иллюстрация',()=>{
        const fig=Q.figs[name],svg=fig?.svg();
        fail(!valid(svg)||!svg.includes('<svg')||!fig.alt,'недоступна схема '+name);
      });
      if(old!==errors.length)tot.figBad++;
    }
    const raw=JSON.stringify(m);
    const math=raw.match(/\$[^$]+\$/g)||[];
    for(const expr of math){
      const prev=errors.length;tot.f++;
      attempt('Формула',()=>{
        const value=Q.fmt(JSON.parse('"'+expr+'"')).replace(/<[^>]+>/g,'');
        fail(!valid(value)||/[{}\\^]|_[a-zA-Zа-яА-Я0-9]/.test(value),'проверьте запись '+expr.slice(0,44));
      });
      if(prev!==errors.length)tot.fBad++;
    }
    attempt('Подсказки',()=>{
      const check=Q.analyze(m.id,'Как связать наблюдение с объяснением?');
      fail(!check?.prompt||!check.topics?.length,'нет критериев');
      tot.hints++;
    });
    return errors;
  }
  async function run(){
    progress.value=0;progress.hidden=false;rows=[];action.replaceChildren();
    detail.open=false;out.replaceChildren();status.removeAttribute('id');status.removeAttribute('data-ok');
    tot={q:0,qBad:0,more:0,sim:0,simBad:0,fig:0,figBad:0,f:0,fBad:0,sc:0,demo:0,hints:0};
    window.QA=null;
    const downloads=topics.map(load);
    for(const [i,info] of topics.entries()){
      await downloads[i];
      status.textContent='Проверяем '+(i+1)+' из '+topics.length+' · '+info.subject;
      await new Promise(resolve=>setTimeout(resolve,0));
      let errors;
      try{errors=runLesson(Q.mods[info.id],info);}catch(e){errors=[String(e.message||e).slice(0,160)];}
      if(errors.length)detail.open=true;
      rows.push([info.n,info.subject,errors.join(' · '),info.q]);
      const a=link('modules/'+info.id+'.html#hook',info.n+'. '+info.subject);
      out.append(h('li',{},[a,h('span',{class:errors.length?'issue':'pass'},[
        icon(errors.length?'help':'check'),errors.length?errors.join(' · '):'Пройдено'
      ])]));
      progress.value=i+1;
    }
    const ok=rows.every(r=>!r[2]);
    status.id='qa-result';status.dataset.ok=String(ok);
    status.textContent=ok?'Все занятия прошли проверку.':'Есть затруднения. Проверьте доступ к файлам и повторите проверку.';
    const reported=h('dl',{class:'qa-counts'},[
      ['Занятия',rows.length],['Задания',tot.q],['Дополнительно',tot.more],['Кадры',tot.sc],['Шаги опытов',tot.demo],['Подсказки',tot.hints]
    ].map(([key,value])=>h('div',{},[h('dt',{text:key}),h('dd',{text:value})])));
    summary.querySelector('dl')?.remove();progress.hidden=true;
    summary.insertBefore(reported,action);
    action.append(link('index.html#map','К занятиям','book','btn pri'),button('Повторить',run,'repeat'));
    window.QA={ok,tot,rows};
  }
  run();
})();
